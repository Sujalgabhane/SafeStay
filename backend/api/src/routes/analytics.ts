// ============================================================
// SafeStay — Analytics Routes
// ============================================================

import { Router, Request, Response } from 'express';
import * as admin from 'firebase-admin';
import type { AnalyticsRecord } from '../../../../shared/types';

export const analyticsRouter = Router();
const db = admin.firestore();

// ── GET /analytics/summary — Dashboard analytics ─────────────
analyticsRouter.get('/summary', async (req: Request, res: Response) => {
  const { venueId, days = '30' } = req.query;

  try {
    const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000)
      .toISOString()
      .substring(0, 10);

    let query: FirebaseFirestore.Query = db.collection('analytics')
      .where('date', '>=', since);

    if (venueId) query = query.where('venueId', '==', venueId);

    const snap = await query.get();
    const records = snap.docs.map((d) => d.data() as AnalyticsRecord);

    // Aggregate by crisis type
    const byType: Record<string, number> = {};
    const byFloor: Record<string, number> = {};
    const byHour: Record<number, number> = {};
    const byDay: Record<number, number> = {};
    let totalResponse = 0;
    let totalResolution = 0;
    let responseCount = 0;
    let resolutionCount = 0;
    let escalatedCount = 0;
    let totalRating = 0;
    let ratingCount = 0;
    const severityDist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    for (const r of records) {
      byType[r.crisisType] = (byType[r.crisisType] ?? 0) + 1;
      byFloor[r.floorNumber] = (byFloor[r.floorNumber] ?? 0) + 1;
      byHour[r.hour] = (byHour[r.hour] ?? 0) + 1;
      byDay[r.dayOfWeek] = (byDay[r.dayOfWeek] ?? 0) + 1;
      severityDist[r.severity] = (severityDist[r.severity] ?? 0) + 1;

      if (r.responseTimeSeconds != null) {
        totalResponse += r.responseTimeSeconds;
        responseCount++;
      }
      if (r.resolutionTimeSeconds != null) {
        totalResolution += r.resolutionTimeSeconds;
        resolutionCount++;
      }
      if (r.wasEscalated) escalatedCount++;
      if (r.guestRating != null) {
        totalRating += r.guestRating;
        ratingCount++;
      }
    }

    return res.json({
      totalIncidents: records.length,
      byType,
      byFloor,
      byHour,
      byDay,
      severityDistribution: severityDist,
      averageResponseTimeSeconds: responseCount > 0 ? Math.round(totalResponse / responseCount) : null,
      averageResolutionTimeSeconds: resolutionCount > 0 ? Math.round(totalResolution / resolutionCount) : null,
      escalationRate: records.length > 0 ? Math.round((escalatedCount / records.length) * 100) : 0,
      averageGuestRating: ratingCount > 0 ? (totalRating / ratingCount).toFixed(1) : null,
      periodDays: Number(days),
    });
  } catch (err) {
    console.error('[GET /analytics/summary]', err);
    return res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// ── GET /analytics/records — Raw records ─────────────────────
analyticsRouter.get('/records', async (req: Request, res: Response) => {
  const { venueId, limit = '100' } = req.query;

  try {
    let query: FirebaseFirestore.Query = db.collection('analytics')
      .orderBy('createdAt', 'desc')
      .limit(Number(limit));

    if (venueId) query = query.where('venueId', '==', venueId);

    const snap = await query.get();
    return res.json({ records: snap.docs.map((d) => d.data()) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch records' });
  }
});
