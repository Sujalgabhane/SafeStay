// ── Staff Routes ────────────────────────────────────────────
import { Router, Request, Response } from 'express';
import * as admin from 'firebase-admin';

export const staffRouter = Router();
const db = admin.firestore();

staffRouter.get('/', async (req: Request, res: Response) => {
  const { venueId } = req.query;
  try {
    let q: FirebaseFirestore.Query = db.collection('staff');
    if (venueId) q = q.where('venueId', '==', venueId);
    const snap = await q.get();
    return res.json({ staff: snap.docs.map(d => d.data()) });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

staffRouter.patch('/:id/availability', async (req: Request, res: Response) => {
  const { isAvailable } = req.body;
  try {
    await db.doc(`staff/${req.params.id}`).update({ isAvailable });
    return res.json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to update availability' });
  }
});

staffRouter.patch('/:id/location', async (req: Request, res: Response) => {
  const { lat, lng, floor } = req.body;
  try {
    await db.doc(`staff/${req.params.id}`).update({
      'location.lat': lat, 'location.lng': lng, 'location.floor': floor,
      'location.lastUpdated': new Date().toISOString(),
    });
    return res.json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to update location' });
  }
});
