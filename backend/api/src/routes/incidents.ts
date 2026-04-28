// ============================================================
// SafeStay — Incident Routes
// ============================================================

import { Router, Request, Response } from 'express';
import * as admin from 'firebase-admin';
import { z } from 'zod';
import { TriageEngine } from '../../../ai/triageEngine';
import type { Incident, AuditEntry } from '../../../../shared/types';
import { generateIncidentId, generateId } from '../../../../shared/utils';
import { ESCALATION_DEFAULTS } from '../../../../shared/constants';

export const incidentRouter = Router();
const db = admin.firestore();

const GEMINI_KEY = process.env.GEMINI_API_KEY ?? '';
const triage = new TriageEngine(GEMINI_KEY);

// ── Validation Schemas ──────────────────────────────────────
const CreateIncidentSchema = z.object({
  venueId: z.string().min(1),
  roomNumber: z.string().min(1),
  floorNumber: z.string().min(1),
  guestId: z.string().min(1),
  guestInputRaw: z.string().min(1).max(2000),
  guestInputType: z.enum(['button', 'voice', 'text']),
});

const UpdateStatusSchema = z.object({
  status: z.enum(['pending', 'assigned', 'acknowledged', 'en_route', 'on_scene', 'resolved']),
  staffId: z.string().min(1),
  notes: z.string().optional(),
});

// ── POST /incidents — Create new incident ───────────────────
incidentRouter.post('/', async (req: Request, res: Response) => {
  const parse = CreateIncidentSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'Invalid request', details: parse.error.flatten() });
  }

  const { venueId, roomNumber, floorNumber, guestId, guestInputRaw, guestInputType } = parse.data;

  try {
    const incidentId = generateIncidentId();
    const now = new Date().toISOString();

    // Run AI triage
    const triageResult = await triage.classifyIncident(guestInputRaw, roomNumber, floorNumber);

    // Determine escalation deadline
    const tier1Secs = triageResult.severity === 5
      ? ESCALATION_DEFAULTS.CRITICAL_TIER1_SECONDS
      : ESCALATION_DEFAULTS.TIER1_SECONDS;

    const escalationDeadline = new Date(Date.now() + tier1Secs * 1000).toISOString();

    const auditEntry: AuditEntry = {
      timestamp: now,
      actorId: guestId,
      actorRole: 'guest',
      action: `Incident created via ${guestInputType}`,
    };

    const incident: Partial<Incident> = {
      incidentId,
      venueId,
      roomNumber,
      floorNumber,
      guestId,
      guestInputRaw,
      guestInputType,
      detectedLanguage: triageResult.language,
      crisisType: triageResult.crisisType,
      severity: triageResult.severity,
      keyFacts: triageResult.keyFacts,
      suggestedStaffRole: triageResult.suggestedStaffRole,
      calmMessage: triageResult.calmMessage,
      staffBrief: triageResult.staffBrief,
      status: 'pending',
      escalationLevel: 0,
      escalationDeadline,
      createdAt: now,
      updatedAt: now,
      auditTrail: [auditEntry],
      companionTranscript: [],
    };

    await db.doc(`incidents/${incidentId}`).set(incident);

    return res.status(201).json({
      success: true,
      incidentId,
      calmMessage: triageResult.calmMessage,
      crisisType: triageResult.crisisType,
      severity: triageResult.severity,
    });
  } catch (err) {
    console.error('[POST /incidents]', err);
    return res.status(500).json({ error: 'Failed to create incident' });
  }
});

// ── GET /incidents/:id — Get incident ───────────────────────
incidentRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const snap = await db.doc(`incidents/${req.params.id}`).get();
    if (!snap.exists) return res.status(404).json({ error: 'Incident not found' });
    return res.json(snap.data());
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch incident' });
  }
});

// ── PATCH /incidents/:id/status — Update status ─────────────
incidentRouter.patch('/:id/status', async (req: Request, res: Response) => {
  const parse = UpdateStatusSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'Invalid request', details: parse.error.flatten() });
  }

  const { status, staffId, notes } = parse.data;
  const incidentId = req.params.id;

  try {
    const now = new Date().toISOString();
    const staffSnap = await db.doc(`staff/${staffId}`).get();
    const staffName = staffSnap.data()?.name ?? 'Unknown Staff';

    const auditEntry: AuditEntry = {
      timestamp: now,
      actorId: staffId,
      actorRole: 'staff',
      action: `Status updated to ${status}`,
      newValue: status,
    };

    const update: Record<string, unknown> = {
      status,
      updatedAt: now,
      auditTrail: admin.firestore.FieldValue.arrayUnion(auditEntry),
    };

    // Set appropriate timestamp
    if (status === 'acknowledged') update.acknowledgedAt = now;
    if (status === 'en_route') update.enRouteAt = now;
    if (status === 'on_scene') update.onSceneAt = now;
    if (status === 'resolved') {
      update.resolvedAt = now;
      if (notes) update.resolutionSummary = notes;
    }
    if (notes) update.notes = notes;

    await db.doc(`incidents/${incidentId}`).update(update);
    return res.json({ success: true, status, updatedAt: now });
  } catch (err) {
    console.error('[PATCH /incidents/:id/status]', err);
    return res.status(500).json({ error: 'Failed to update status' });
  }
});

// ── GET /incidents — List incidents for venue ───────────────
incidentRouter.get('/', async (req: Request, res: Response) => {
  const { venueId, status, limit = '50' } = req.query;

  try {
    let query: FirebaseFirestore.Query = db.collection('incidents');
    if (venueId) query = query.where('venueId', '==', venueId);
    if (status) query = query.where('status', '==', status);
    query = query.orderBy('createdAt', 'desc').limit(Number(limit));

    const snap = await query.get();
    const incidents = snap.docs.map((d) => d.data());
    return res.json({ incidents, count: incidents.length });
  } catch (err) {
    console.error('[GET /incidents]', err);
    return res.status(500).json({ error: 'Failed to list incidents' });
  }
});

// ── POST /incidents/:id/rating — Guest rating ───────────────
incidentRouter.post('/:id/rating', async (req: Request, res: Response) => {
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be 1–5' });
  }

  try {
    await db.doc(`incidents/${req.params.id}`).update({
      guestRating: rating,
      updatedAt: new Date().toISOString(),
    });
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save rating' });
  }
});
