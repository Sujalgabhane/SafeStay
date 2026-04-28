// ================================================================
// SafeStay Cloud Functions — AI Triage + Escalation Engine
// ================================================================
import * as functions from 'firebase-functions/v2';
import * as admin from 'firebase-admin';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';

admin.initializeApp();
const db = admin.firestore();

// ── Types ──────────────────────────────────────────────────────
type CrisisType = 'medical' | 'fire' | 'security' | 'harassment' | 'maintenance' | 'unknown';
type StaffRole = 'nurse' | 'security' | 'manager' | 'maintenance' | 'supervisor';

interface TriageResult {
  crisisType: CrisisType;
  severity: number;
  keyFacts: string[];
  suggestedStaffRole: StaffRole;
  calmMessage: string;
  staffBrief: string;
}

// ── Escalation timeouts per severity (seconds) ─────────────────
const ESCALATION_TIMEOUTS: Record<number, number> = {
  5: 30,   // Life-threatening → 30s
  4: 60,   // Critical         → 60s
  3: 90,   // Moderate         → 90s
  2: 120,  // Low              → 120s
  1: 180,  // Minimal          → 180s
};

// ── Staff role → crisis type mapping ──────────────────────────
const ROLE_MAP: Record<CrisisType, StaffRole> = {
  medical:     'nurse',
  fire:        'security',
  security:    'security',
  harassment:  'manager',
  maintenance: 'maintenance',
  unknown:     'manager',
};

// ================================================================
// 1. onIncidentCreated — AI Triage via Gemini
// ================================================================
export const onIncidentCreated = functions.firestore.onDocumentCreated(
  'venues/{venueId}/incidents/{incidentId}',
  async (event) => {
    const incident = event.data?.data();
    if (!incident || incident.triageCompleted) return;

    const incidentRef = event.data!.ref;
    const { venueId, incidentId } = event.params;

    try {
      // Call Gemini for triage
      const triage = await runAITriage(incident.guestInputRaw, incident.detectedLanguage ?? 'en');

      // Determine escalation deadline
      const deadlineSecs = ESCALATION_TIMEOUTS[triage.severity] ?? 60;
      const escalationDeadline = new Date(Date.now() + deadlineSecs * 1000).toISOString();

      // Update incident with triage results
      await incidentRef.update({
        crisisType: triage.crisisType,
        severity: triage.severity,
        keyFacts: triage.keyFacts,
        suggestedStaffRole: triage.suggestedStaffRole,
        calmMessage: triage.calmMessage,
        staffBrief: triage.staffBrief,
        escalationDeadline,
        status: 'pending',
        triageCompleted: true,
        updatedAt: new Date().toISOString(),
        auditTrail: admin.firestore.FieldValue.arrayUnion({
          timestamp: new Date().toISOString(),
          actorId: 'system',
          actorRole: 'system',
          action: `AI triage completed — crisisType:${triage.crisisType} severity:${triage.severity}`,
        }),
      });

      // Notify available staff
      await notifyAvailableStaff(venueId, triage.suggestedStaffRole, incidentId, triage);

      // Schedule escalation check
      await scheduleEscalationCheck(venueId, incidentId, deadlineSecs);

      functions.logger.info(`Triage complete for ${incidentId}: ${triage.crisisType} S${triage.severity}`);
    } catch (err) {
      functions.logger.error('Triage failed', err);
      // Fallback: mark as unknown/manual
      await incidentRef.update({
        crisisType: 'unknown', severity: 3,
        staffBrief: 'AI triage unavailable — manual review required',
        status: 'pending', triageCompleted: true,
        updatedAt: new Date().toISOString(),
      });
    }
  }
);

// ================================================================
// 2. runAITriage — Gemini 1.5 Flash structured triage
// ================================================================
async function runAITriage(input: string, lang: string): Promise<TriageResult> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? functions.params.defineString('GEMINI_API_KEY').value());
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    safetySettings: [
      { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
    ],
    generationConfig: { responseMimeType: 'application/json' },
  });

  const prompt = `You are a hotel emergency AI triage system. Analyze this guest emergency report and return a JSON object.

Guest input (lang: ${lang}): "${input}"

Return this EXACT JSON schema:
{
  "crisisType": "medical" | "fire" | "security" | "harassment" | "maintenance" | "unknown",
  "severity": 1-5 (5=life-threatening, 4=critical, 3=moderate, 2=low, 1=minimal),
  "keyFacts": ["fact1", "fact2", "fact3"] (max 5, concise bullet points),
  "suggestedStaffRole": "nurse" | "security" | "manager" | "maintenance" | "supervisor",
  "calmMessage": "Short calm message for guest to show immediately (max 2 sentences)",
  "staffBrief": "Brief for responder staff (include location if mentioned, severity clues, key actions)"
}

Rules:
- severity 5: any mention of cardiac, fire, violence, weapon, no breathing, unconscious
- severity 4: chest pain, smoke, forced entry, injury, flooding structural
- severity 3: harassment, suspicious person, minor injury, leak
- For non-English input, still produce English output for staffBrief but match calmMessage to detected language`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  try {
    const parsed = JSON.parse(text) as TriageResult;
    // Ensure role matches crisis type
    parsed.suggestedStaffRole = ROLE_MAP[parsed.crisisType] ?? 'manager';
    return parsed;
  } catch {
    throw new Error(`Failed to parse Gemini response: ${text.substring(0, 200)}`);
  }
}

// ================================================================
// 3. notifyAvailableStaff — FCM push to role-matched staff
// ================================================================
async function notifyAvailableStaff(
  venueId: string, role: StaffRole, incidentId: string, triage: TriageResult
) {
  const staffSnap = await db
    .collection(`venues/${venueId}/staff`)
    .where('role', '==', role)
    .where('isAvailable', '==', true)
    .limit(3)
    .get();

  if (staffSnap.empty) {
    functions.logger.warn(`No available ${role} staff for ${incidentId}`);
    // Auto-escalate to supervisor
    await db.doc(`venues/${venueId}/incidents/${incidentId}`).update({
      status: 'escalated_tier1',
      escalationLevel: 1,
      updatedAt: new Date().toISOString(),
      auditTrail: admin.firestore.FieldValue.arrayUnion({
        timestamp: new Date().toISOString(), actorId: 'system', actorRole: 'system',
        action: `Auto-escalated: no available ${role} staff`,
      }),
    });
    return;
  }

  const notifyPromises = staffSnap.docs.map(async (staffDoc) => {
    const staff = staffDoc.data();
    if (!staff.fcmToken) return;

    const urgencyEmoji = triage.severity >= 4 ? '🚨' : triage.severity >= 3 ? '⚠️' : '📋';
    return admin.messaging().send({
      token: staff.fcmToken,
      notification: {
        title: `${urgencyEmoji} ${capitalize(triage.crisisType)} Emergency — Sev ${triage.severity}`,
        body: triage.staffBrief.substring(0, 120),
      },
      data: {
        incidentId,
        venueId,
        crisisType: triage.crisisType,
        severity: String(triage.severity),
        action: 'open_incident',
      },
      android: { priority: triage.severity >= 4 ? 'high' : 'normal' },
      apns: { payload: { aps: { sound: triage.severity >= 4 ? 'emergency.wav' : 'default' } } },
    });
  });

  await Promise.allSettled(notifyPromises);
}

// ================================================================
// 4. scheduleEscalationCheck — Cloud Task / scheduled function
// ================================================================
async function scheduleEscalationCheck(venueId: string, incidentId: string, delaySecs: number) {
  // In production: use Cloud Tasks or Cloud Scheduler
  // For demo: store escalation check in Firestore queue collection
  await db.collection('escalation_queue').add({
    venueId, incidentId,
    scheduledAt: new Date().toISOString(),
    checkAt: new Date(Date.now() + delaySecs * 1000).toISOString(),
    status: 'pending',
  });
}

// ================================================================
// 5. onEscalationCheck — runs on escalation_queue write
// ================================================================
export const onEscalationQueued = functions.firestore.onDocumentCreated(
  'escalation_queue/{queueId}',
  async (event) => {
    const queue = event.data?.data();
    if (!queue) return;

    const { venueId, incidentId, checkAt } = queue;
    const delayMs = Math.max(0, new Date(checkAt).getTime() - Date.now());

    // Wait for deadline
    await new Promise(resolve => setTimeout(resolve, Math.min(delayMs, 540_000)));

    // Check current incident status
    const incidentRef = db.doc(`venues/${venueId}/incidents/${incidentId}`);
    const incidentSnap = await incidentRef.get();
    const incident = incidentSnap.data();

    if (!incident) return;

    // Only escalate if still unacknowledged
    const noResponse = !['acknowledged', 'en_route', 'on_scene', 'resolved'].includes(incident.status);
    if (!noResponse) {
      await event.data!.ref.update({ status: 'done' });
      return;
    }

    const newLevel = (incident.escalationLevel ?? 0) + 1;
    const newStatus = newLevel >= 2 ? 'escalated_tier2' : 'escalated_tier1';

    await incidentRef.update({
      status: newStatus,
      escalationLevel: newLevel,
      updatedAt: new Date().toISOString(),
      auditTrail: admin.firestore.FieldValue.arrayUnion({
        timestamp: new Date().toISOString(), actorId: 'system', actorRole: 'system',
        action: `Auto-escalated to Tier ${newLevel} — no staff response`,
      }),
    });

    // Notify supervisor
    if (newLevel === 1) await notifySupervisor(venueId, incidentId, incident);
    // Tier 2: notify general manager + potentially call emergency services
    if (newLevel >= 2) await notifyEmergencyProtocol(venueId, incidentId, incident);

    await event.data!.ref.update({ status: 'done' });
    functions.logger.warn(`Escalated ${incidentId} to Tier ${newLevel}`);
  }
);

async function notifySupervisor(venueId: string, incidentId: string, incident: admin.firestore.DocumentData) {
  const supervisors = await db.collection(`venues/${venueId}/staff`)
    .where('role', 'in', ['supervisor', 'manager']).limit(2).get();

  const sends = supervisors.docs.map(doc => {
    const { fcmToken, name } = doc.data();
    if (!fcmToken) return Promise.resolve();
    return admin.messaging().send({
      token: fcmToken,
      notification: {
        title: `⚠️ ESCALATED: ${capitalize(incident.crisisType)} — Room ${incident.roomNumber}`,
        body: `No staff response after ${ESCALATION_TIMEOUTS[incident.severity]}s. Immediate action required.`,
      },
      data: { incidentId, venueId, action: 'escalation_alert' },
      android: { priority: 'high' },
    });
  });
  await Promise.allSettled(sends);
}

async function notifyEmergencyProtocol(venueId: string, incidentId: string, incident: admin.firestore.DocumentData) {
  // Tier 2: Log for external emergency services handoff
  await db.collection('emergency_protocol_log').add({
    venueId, incidentId, severity: incident.severity,
    crisisType: incident.crisisType, roomNumber: incident.roomNumber,
    triggeredAt: new Date().toISOString(),
    action: 'TIER2_EMERGENCY_SERVICES_STANDBY',
  });
}

// ================================================================
// 6. onStaffStatusUpdate — real-time staff location + availability
// ================================================================
export const onStaffStatusUpdate = functions.https.onCall(
  { enforceAppCheck: false },
  async (request) => {
    const { staffId, venueId, isAvailable, location, incidentId } = request.data;

    if (!staffId || !venueId) {
      throw new functions.https.HttpsError('invalid-argument', 'staffId and venueId required');
    }

    const staffRef = db.doc(`venues/${venueId}/staff/${staffId}`);
    const updates: Record<string, unknown> = {
      isAvailable: isAvailable ?? false,
      updatedAt: new Date().toISOString(),
    };
    if (location) updates.location = { ...location, lastUpdated: new Date().toISOString() };
    if (incidentId !== undefined) updates.currentIncidentId = incidentId;

    await staffRef.update(updates);
    return { success: true };
  }
);

// ================================================================
// 7. onIncidentAcknowledged — triggered by staff app action
// ================================================================
export const acknowledgeIncident = functions.https.onCall(
  { enforceAppCheck: false },
  async (request) => {
    const { incidentId, venueId, staffId, staffName, newStatus } = request.data;

    if (!incidentId || !venueId || !staffId) {
      throw new functions.https.HttpsError('invalid-argument', 'incidentId, venueId, staffId required');
    }

    const validStatuses = ['acknowledged', 'en_route', 'on_scene', 'resolved'];
    if (!validStatuses.includes(newStatus)) {
      throw new functions.https.HttpsError('invalid-argument', `Invalid status: ${newStatus}`);
    }

    const incidentRef = db.doc(`venues/${venueId}/incidents/${incidentId}`);
    const now = new Date().toISOString();

    const timestampField: Record<string, string> = {
      acknowledged: 'acknowledgedAt',
      en_route: 'enRouteAt',
      on_scene: 'onSceneAt',
      resolved: 'resolvedAt',
    };

    await incidentRef.update({
      status: newStatus,
      assignedStaffId: staffId,
      assignedStaffName: staffName,
      [timestampField[newStatus]]: now,
      updatedAt: now,
      auditTrail: admin.firestore.FieldValue.arrayUnion({
        timestamp: now, actorId: staffId, actorRole: 'staff',
        action: `${staffName}: ${newStatus.replace('_', ' ')}`,
      }),
    });

    // Update staff availability
    await db.doc(`venues/${venueId}/staff/${staffId}`).update({
      isAvailable: newStatus === 'resolved',
      currentIncidentId: newStatus === 'resolved' ? null : incidentId,
    });

    // If resolved, compute analytics record
    if (newStatus === 'resolved') {
      await computeAnalyticsRecord(venueId, incidentId);
    }

    return { success: true };
  }
);

// ================================================================
// 8. computeAnalyticsRecord — post-resolution analytics
// ================================================================
async function computeAnalyticsRecord(venueId: string, incidentId: string) {
  const incidentSnap = await db.doc(`venues/${venueId}/incidents/${incidentId}`).get();
  const inc = incidentSnap.data();
  if (!inc) return;

  const created = new Date(inc.createdAt);
  const acknowledged = inc.acknowledgedAt ? new Date(inc.acknowledgedAt) : null;
  const resolved = inc.resolvedAt ? new Date(inc.resolvedAt) : null;

  const responseTimeSeconds = acknowledged ? Math.round((acknowledged.getTime() - created.getTime()) / 1000) : null;
  const resolutionTimeSeconds = resolved ? Math.round((resolved.getTime() - created.getTime()) / 1000) : null;

  await db.collection(`venues/${venueId}/analytics`).add({
    analyticsId: `ana_${incidentId}`,
    venueId, incidentId,
    crisisType: inc.crisisType, severity: inc.severity,
    floorNumber: inc.floorNumber, roomNumber: inc.roomNumber,
    responseTimeSeconds, acknowledgeTimeSeconds: responseTimeSeconds, resolutionTimeSeconds,
    escalationLevel: inc.escalationLevel ?? 0,
    wasEscalated: (inc.escalationLevel ?? 0) > 0,
    staffRole: inc.suggestedStaffRole,
    hour: created.getHours(), dayOfWeek: created.getDay(),
    date: created.toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
  });
}

// ================================================================
// 9. AI Companion chat endpoint
// ================================================================
export const aiCompanionChat = functions.https.onCall(
  { enforceAppCheck: false },
  async (request) => {
    const { message, incidentId, venueId, conversationHistory } = request.data;

    const incidentSnap = await db.doc(`venues/${venueId}/incidents/${incidentId}`).get();
    const incident = incidentSnap.data();
    if (!incident) throw new functions.https.HttpsError('not-found', 'Incident not found');

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemContext = `You are SafeStay AI Companion — a calm, empathetic emergency support agent.
Current situation: ${incident.crisisType} emergency, severity ${incident.severity}/5.
Staff status: ${incident.assignedStaffName ?? 'being dispatched'} — status: ${incident.status}.
Calm message to reinforce: "${incident.calmMessage}"

Rules:
- Be concise (max 2-3 sentences per response)
- Keep guest calm and give actionable guidance
- Never say you are an AI assistant, only SafeStay AI Companion
- If severity 5, prioritize physical safety instructions above all`;

    const chat = model.startChat({
      history: (conversationHistory ?? []).map((turn: { role: string; text: string }) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.text }],
      })),
      systemInstruction: systemContext,
    });

    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    // Save turn to transcript
    await db.doc(`venues/${venueId}/incidents/${incidentId}`).update({
      companionTranscript: admin.firestore.FieldValue.arrayUnion(
        { role: 'user', text: message, timestamp: new Date().toISOString() },
        { role: 'assistant', text: responseText, timestamp: new Date().toISOString() }
      ),
    });

    return { response: responseText };
  }
);

// ── Utils ──────────────────────────────────────────────────────
function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
