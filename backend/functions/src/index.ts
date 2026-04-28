// ============================================================
// SafeStay — Firebase Cloud Functions Entry Point
// Handles incident lifecycle, escalation, notifications
// ============================================================

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { TriageEngine } from '../../ai/triageEngine';
import { CompanionEngine } from '../../ai/companionEngine';
import { FCMService } from '../../notifications/fcmService';
import type {
  Incident,
  AuditEntry,
  AnalyticsRecord,
  ConversationTurn,
  CompanionMessageRequest,
} from '../../../shared/types';
import {
  generateId,
  calculateResponseTime,
  calculateResolutionTime,
  isLifeThreatening,
} from '../../../shared/utils';
import { ESCALATION_DEFAULTS, DEMO_VENUE_ID } from '../../../shared/constants';

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();
const rtdb = admin.database();

// Initialize AI engines
const GEMINI_KEY = functions.config().gemini?.apikey || process.env.GEMINI_API_KEY || '';
const triageEngine = new TriageEngine(GEMINI_KEY);
const companionEngine = new CompanionEngine(GEMINI_KEY);
const fcmService = new FCMService(admin.messaging());

// ============================================================
// TRIGGER: New Incident Created
// ============================================================
export const onIncidentCreated = functions
  .runWith({ timeoutSeconds: 60, memory: '512MB' })
  .firestore.document('incidents/{incidentId}')
  .onCreate(async (snap, context) => {
    const incident = snap.data() as Incident;
    const { incidentId } = context.params;

    console.log(`[onIncidentCreated] Processing incident: ${incidentId}`);

    try {
      // 1. Run AI triage
      const triageResult = await triageEngine.classifyIncident(
        incident.guestInputRaw || 'Emergency',
        incident.roomNumber,
        incident.floorNumber
      );

      // 2. Get escalation thresholds for venue
      const venueSnap = await db.doc(`venues/${incident.venueId}`).get();
      const venue = venueSnap.data();
      const thresholds = venue?.escalationThresholds ?? {
        tier1Seconds: ESCALATION_DEFAULTS.TIER1_SECONDS,
        tier2Seconds: ESCALATION_DEFAULTS.TIER2_SECONDS,
        criticalTier1Seconds: ESCALATION_DEFAULTS.CRITICAL_TIER1_SECONDS,
        criticalTier2Seconds: ESCALATION_DEFAULTS.CRITICAL_TIER2_SECONDS,
      };

      const tier1Secs = isLifeThreatening(triageResult.severity)
        ? thresholds.criticalTier1Seconds
        : thresholds.tier1Seconds;

      const escalationDeadline = new Date(
        Date.now() + tier1Secs * 1000
      ).toISOString();

      // 3. Find available staff member with matching role
      const staffQuery = await db
        .collection('staff')
        .where('venueId', '==', incident.venueId)
        .where('role', '==', triageResult.suggestedStaffRole)
        .where('isAvailable', '==', true)
        .limit(1)
        .get();

      let assignedStaffId: string | undefined;
      let assignedStaffName: string | undefined;

      if (!staffQuery.empty) {
        const staffDoc = staffQuery.docs[0];
        assignedStaffId = staffDoc.id;
        assignedStaffName = staffDoc.data().name;
        // Mark staff as busy
        await staffDoc.ref.update({
          isAvailable: false,
          currentIncidentId: incidentId,
        });
      } else {
        // Fallback: get any available staff
        const fallbackQuery = await db
          .collection('staff')
          .where('venueId', '==', incident.venueId)
          .where('isAvailable', '==', true)
          .limit(1)
          .get();

        if (!fallbackQuery.empty) {
          const staffDoc = fallbackQuery.docs[0];
          assignedStaffId = staffDoc.id;
          assignedStaffName = staffDoc.data().name;
          await staffDoc.ref.update({
            isAvailable: false,
            currentIncidentId: incidentId,
          });
        }
      }

      const auditEntry: AuditEntry = {
        timestamp: new Date().toISOString(),
        actorId: 'system',
        actorRole: 'admin',
        action: 'AI triage completed and incident assigned',
        newValue: JSON.stringify({
          crisisType: triageResult.crisisType,
          severity: triageResult.severity,
          assignedTo: assignedStaffName ?? 'unassigned',
        }),
      };

      // 4. Update incident with AI results
      await snap.ref.update({
        crisisType: triageResult.crisisType,
        severity: triageResult.severity,
        keyFacts: triageResult.keyFacts,
        suggestedStaffRole: triageResult.suggestedStaffRole,
        calmMessage: triageResult.calmMessage,
        staffBrief: triageResult.staffBrief,
        detectedLanguage: triageResult.language,
        status: assignedStaffId ? 'assigned' : 'pending',
        assignedStaffId: assignedStaffId ?? null,
        assignedStaffName: assignedStaffName ?? null,
        escalationDeadline,
        updatedAt: new Date().toISOString(),
        auditTrail: admin.firestore.FieldValue.arrayUnion(auditEntry),
      });

      // 5. Write to RTDB for fast live updates
      await rtdb.ref(`liveIncidents/${incidentId}`).set({
        status: assignedStaffId ? 'assigned' : 'pending',
        severity: triageResult.severity,
        crisisType: triageResult.crisisType,
        assignedStaffName: assignedStaffName ?? null,
        escalationDeadline,
        updatedAt: Date.now(),
      });

      // 6. Send FCM notification to assigned staff
      if (assignedStaffId) {
        const staffData = (await db.doc(`staff/${assignedStaffId}`).get()).data();
        if (staffData?.fcmToken) {
          await fcmService.sendIncidentNotification(
            staffData.fcmToken,
            incidentId,
            incident.venueId,
            triageResult,
            incident.roomNumber,
            incident.floorNumber
          );
        }
      }

      // 7. Open AI Companion with initial message
      const openingMessage = companionEngine.getOpeningMessage(
        triageResult.crisisType,
        triageResult.severity
      );
      const initialTurn: ConversationTurn = {
        role: 'assistant',
        text: openingMessage,
        timestamp: new Date().toISOString(),
      };
      await snap.ref.update({
        companionTranscript: admin.firestore.FieldValue.arrayUnion(initialTurn),
      });

      console.log(`[onIncidentCreated] Incident ${incidentId} processed successfully`);
    } catch (error) {
      console.error(`[onIncidentCreated] Error:`, error);
    }
  });

// ============================================================
// TRIGGER: Incident Status Updated
// ============================================================
export const onIncidentUpdated = functions.firestore
  .document('incidents/{incidentId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as Incident;
    const after = change.after.data() as Incident;
    const { incidentId } = context.params;

    // Update RTDB live snapshot
    await rtdb.ref(`liveIncidents/${incidentId}`).update({
      status: after.status,
      updatedAt: Date.now(),
      assignedStaffName: after.assignedStaffName ?? null,
    });

    // If resolved: free staff + export analytics
    if (before.status !== 'resolved' && after.status === 'resolved') {
      if (after.assignedStaffId) {
        await db.doc(`staff/${after.assignedStaffId}`).update({
          isAvailable: true,
          currentIncidentId: null,
        });
      }
      await exportToAnalytics(after, incidentId);
    }
  });

// ============================================================
// SCHEDULED: Escalation Engine (every 30 seconds)
// ============================================================
export const escalationEngine = functions.pubsub
  .schedule('every 1 minutes')
  .onRun(async (_context) => {
    const now = new Date().toISOString();
    console.log('[EscalationEngine] Running escalation check at', now);

    // Find incidents past their escalation deadline
    const overdueQuery = await db
      .collection('incidents')
      .where('status', 'in', ['pending', 'assigned', 'escalated_tier1'])
      .where('escalationDeadline', '<=', now)
      .get();

    const batch = db.batch();
    const updates: Promise<void>[] = [];

    for (const doc of overdueQuery.docs) {
      const incident = doc.data() as Incident;
      const incidentId = doc.id;

      if (incident.escalationLevel === 0 || incident.status === 'pending') {
        // Tier 1 escalation
        console.log(`[EscalationEngine] Escalating ${incidentId} to Tier 1`);

        const venueSnap = await db.doc(`venues/${incident.venueId}`).get();
        const venue = venueSnap.data();
        const t2Secs = vehicle_tier2_seconds(incident, venue);

        const newDeadline = new Date(Date.now() + t2Secs * 1000).toISOString();

        const auditEntry: AuditEntry = {
          timestamp: new Date().toISOString(),
          actorId: 'system',
          actorRole: 'admin',
          action: 'Auto-escalated to Tier 1 (Supervisor notified)',
          previousValue: 'escalationLevel:0',
          newValue: 'escalationLevel:1',
        };

        batch.update(doc.ref, {
          status: 'escalated_tier1',
          escalationLevel: 1,
          escalationDeadline: newDeadline,
          updatedAt: new Date().toISOString(),
          auditTrail: admin.firestore.FieldValue.arrayUnion(auditEntry),
        });

        // Notify supervisor
        updates.push(notifySupervisor(incident, incidentId, 1));
      } else if (incident.escalationLevel === 1) {
        // Tier 2 escalation
        console.log(`[EscalationEngine] Escalating ${incidentId} to Tier 2`);

        const auditEntry: AuditEntry = {
          timestamp: new Date().toISOString(),
          actorId: 'system',
          actorRole: 'admin',
          action: 'Auto-escalated to Tier 2 — Emergency services contact prepared',
          previousValue: 'escalationLevel:1',
          newValue: 'escalationLevel:2',
        };

        batch.update(doc.ref, {
          status: 'escalated_tier2',
          escalationLevel: 2,
          updatedAt: new Date().toISOString(),
          auditTrail: admin.firestore.FieldValue.arrayUnion(auditEntry),
        });

        // Notify supervisor again + all available staff
        updates.push(notifySupervisor(incident, incidentId, 2));
      }
    }

    await batch.commit();
    await Promise.allSettled(updates);
    console.log(`[EscalationEngine] Processed ${overdueQuery.size} incidents`);
  });

// ============================================================
// HTTP: AI Companion Message Handler
// ============================================================
export const companionMessage = functions
  .runWith({ timeoutSeconds: 30 })
  .https.onCall(async (data: CompanionMessageRequest, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
    }

    const { incidentId, message } = data;

    try {
      const incidentSnap = await db.doc(`incidents/${incidentId}`).get();
      if (!incidentSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Incident not found');
      }

      const incident = incidentSnap.data() as Incident;
      const history = incident.companionTranscript ?? [];

      // Add user message to history
      const userTurn: ConversationTurn = {
        role: 'user',
        text: message,
        timestamp: new Date().toISOString(),
      };

      // Get AI response
      const response = await companionEngine.processMessage(
        history,
        message,
        {
          crisisType: incident.crisisType,
          severity: incident.severity,
          roomNumber: incident.roomNumber,
          keyFacts: incident.keyFacts,
        }
      );

      // Add AI reply to history
      const assistantTurn: ConversationTurn = {
        role: 'assistant',
        text: response.reply,
        timestamp: new Date().toISOString(),
        extractedFacts: response.extractedFacts,
      };

      // Build update
      const updates: Record<string, unknown> = {
        companionTranscript: admin.firestore.FieldValue.arrayUnion(userTurn, assistantTurn),
        updatedAt: new Date().toISOString(),
      };

      if (response.extractedFacts.length > 0) {
        updates.keyFacts = admin.firestore.FieldValue.arrayUnion(...response.extractedFacts);
      }
      if (response.updatedSeverity != null) {
        updates.severity = response.updatedSeverity;
      }
      if (response.updatedCrisisType != null) {
        updates.crisisType = response.updatedCrisisType;
      }

      await incidentSnap.ref.update(updates);

      return {
        reply: response.reply,
        extractedFacts: response.extractedFacts,
      };
    } catch (error) {
      console.error('[companionMessage] Error:', error);
      throw new functions.https.HttpsError(
        'internal',
        "I'm still here with you. Help is on the way."
      );
    }
  });

// ============================================================
// HTTP: Manual Force Escalate (Admin)
// ============================================================
export const forceEscalate = functions.https.onCall(async (data, context) => {
  if (!context.auth?.token?.role === ('admin' as unknown)) {
    throw new functions.https.HttpsError('permission-denied', 'Admin only');
  }

  const { incidentId, adminId } = data;
  const incidentRef = db.doc(`incidents/${incidentId}`);
  const incident = (await incidentRef.get()).data() as Incident;

  const auditEntry: AuditEntry = {
    timestamp: new Date().toISOString(),
    actorId: adminId,
    actorRole: 'admin',
    action: 'Manual force-escalate by coordinator',
  };

  await incidentRef.update({
    status: 'escalated_tier2',
    escalationLevel: 2,
    updatedAt: new Date().toISOString(),
    auditTrail: admin.firestore.FieldValue.arrayUnion(auditEntry),
  });

  await notifySupervisor(incident, incidentId, 2);
  return { success: true };
});

// ============================================================
// Analytics Export
// ============================================================
async function exportToAnalytics(incident: Incident, incidentId: string) {
  try {
    const record: AnalyticsRecord = {
      analyticsId: generateId('ana'),
      venueId: incident.venueId,
      incidentId,
      crisisType: incident.crisisType,
      severity: incident.severity,
      floorNumber: incident.floorNumber,
      roomNumber: incident.roomNumber,
      responseTimeSeconds: calculateResponseTime(incident.createdAt, incident.acknowledgedAt) ?? undefined,
      acknowledgeTimeSeconds: calculateResponseTime(incident.createdAt, incident.acknowledgedAt) ?? undefined,
      resolutionTimeSeconds: calculateResolutionTime(incident.createdAt, incident.resolvedAt) ?? undefined,
      escalationLevel: incident.escalationLevel,
      wasEscalated: incident.escalationLevel > 0,
      staffRole: incident.suggestedStaffRole,
      guestRating: incident.guestRating,
      hour: new Date(incident.createdAt).getHours(),
      dayOfWeek: new Date(incident.createdAt).getDay(),
      date: incident.createdAt.substring(0, 10),
      createdAt: new Date().toISOString(),
    };

    await db.collection('analytics').doc(record.analyticsId).set(record);
    console.log(`[Analytics] Exported incident ${incidentId}`);
  } catch (err) {
    console.error('[Analytics] Export failed:', err);
  }
}

// ============================================================
// Helpers
// ============================================================
function vehicle_tier2_seconds(
  incident: Incident,
  venue: FirebaseFirestore.DocumentData | undefined
): number {
  const thresholds = venue?.escalationThresholds ?? {};
  if (isLifeThreatening(incident.severity)) {
    return thresholds.criticalTier2Seconds ?? ESCALATION_DEFAULTS.CRITICAL_TIER2_SECONDS;
  }
  return (thresholds.tier2Seconds ?? ESCALATION_DEFAULTS.TIER2_SECONDS) -
    (thresholds.tier1Seconds ?? ESCALATION_DEFAULTS.TIER1_SECONDS);
}

async function notifySupervisor(
  incident: Incident,
  incidentId: string,
  tier: 1 | 2
): Promise<void> {
  try {
    const supervisors = await db
      .collection('staff')
      .where('venueId', '==', incident.venueId)
      .where('role', '==', 'supervisor')
      .get();

    for (const sup of supervisors.docs) {
      const token = sup.data().fcmToken;
      if (token) {
        await fcmService.sendEscalationNotification(
          token,
          incidentId,
          incident,
          tier
        );
      }
    }
  } catch (err) {
    console.error('[notifySupervisor] Error:', err);
  }
}
