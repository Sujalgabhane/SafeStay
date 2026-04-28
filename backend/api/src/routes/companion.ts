// ── Companion Routes ─────────────────────────────────────────
import { Router, Request, Response } from 'express';
import * as admin from 'firebase-admin';
import { CompanionEngine } from '../../../ai/companionEngine';
import type { Incident, ConversationTurn } from '../../../../shared/types';

export const companionRouter = Router();
const db = admin.firestore();
const companion = new CompanionEngine(process.env.GEMINI_API_KEY ?? '');

companionRouter.post('/message', async (req: Request, res: Response) => {
  const { incidentId, message } = req.body;
  if (!incidentId || !message) {
    return res.status(400).json({ error: 'incidentId and message required' });
  }

  try {
    const snap = await db.doc(`incidents/${incidentId}`).get();
    if (!snap.exists) return res.status(404).json({ error: 'Incident not found' });

    const incident = snap.data() as Incident;
    const history = incident.companionTranscript ?? [];

    const response = await companion.processMessage(history, message, {
      crisisType: incident.crisisType,
      severity: incident.severity,
      roomNumber: incident.roomNumber,
      keyFacts: incident.keyFacts,
    });

    const userTurn: ConversationTurn = { role: 'user', text: message, timestamp: new Date().toISOString() };
    const aiTurn: ConversationTurn = { role: 'assistant', text: response.reply, timestamp: new Date().toISOString(), extractedFacts: response.extractedFacts };

    const updates: Record<string, unknown> = {
      companionTranscript: admin.firestore.FieldValue.arrayUnion(userTurn, aiTurn),
      updatedAt: new Date().toISOString(),
    };
    if (response.extractedFacts.length > 0) {
      updates.keyFacts = admin.firestore.FieldValue.arrayUnion(...response.extractedFacts);
    }

    await snap.ref.update(updates);

    return res.json({ reply: response.reply, extractedFacts: response.extractedFacts });
  } catch (err) {
    console.error('[companion/message]', err);
    return res.status(500).json({ reply: "I'm still here with you. Help is on the way.", extractedFacts: [] });
  }
});
