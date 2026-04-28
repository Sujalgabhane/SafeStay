// ============================================================
// SafeStay — Seed Data Script
// Run: npx ts-node seed.ts
// ============================================================

import * as admin from 'firebase-admin';
import type { Venue, Room, StaffMember, Incident, AnalyticsRecord } from '../../shared/types';
import { generateId } from '../../shared/utils';
import { DEMO_VENUE_ID } from '../../shared/constants';

// Use service account or default credentials
admin.initializeApp({
  projectId: process.env.FIREBASE_PROJECT_ID || 'safestay-demo',
});

const db = admin.firestore();

// ============================================================
// Demo Venue
// ============================================================
const DEMO_VENUE: Venue = {
  venueId: DEMO_VENUE_ID,
  name: 'The Grand Meridian Hotel',
  address: '1 Meridian Plaza, Harbor District',
  city: 'San Francisco',
  country: 'US',
  totalFloors: 12,
  totalRooms: 200,
  emergencyPhone: '+1-415-911-0001',
  escalationThresholds: {
    tier1Seconds: 60,
    tier2Seconds: 120,
    criticalTier1Seconds: 30,
    criticalTier2Seconds: 60,
  },
  mapCenter: { lat: 37.7749, lng: -122.4194 },
};

// ============================================================
// Demo Rooms (Floors 1–5)
// ============================================================
const DEMO_ROOMS: Room[] = [
  { roomId: 'room_101', venueId: DEMO_VENUE_ID, roomNumber: '101', floorNumber: '1', guestName: 'James Whitmore', qrCode: 'QR101', coordinates: { lat: 37.7750, lng: -122.4193 } },
  { roomId: 'room_102', venueId: DEMO_VENUE_ID, roomNumber: '102', floorNumber: '1', guestName: 'Maria Santos', qrCode: 'QR102', coordinates: { lat: 37.7750, lng: -122.4192 } },
  { roomId: 'room_201', venueId: DEMO_VENUE_ID, roomNumber: '201', floorNumber: '2', guestName: 'Alex Chen', qrCode: 'QR201', coordinates: { lat: 37.7751, lng: -122.4193 } },
  { roomId: 'room_202', venueId: DEMO_VENUE_ID, roomNumber: '202', floorNumber: '2', guestName: 'Priya Nair', qrCode: 'QR202', coordinates: { lat: 37.7751, lng: -122.4192 } },
  { roomId: 'room_301', venueId: DEMO_VENUE_ID, roomNumber: '301', floorNumber: '3', guestName: 'François Leroy', qrCode: 'QR301', coordinates: { lat: 37.7752, lng: -122.4193 } },
  { roomId: 'room_302', venueId: DEMO_VENUE_ID, roomNumber: '302', floorNumber: '3', guestName: 'Sophie Müller', qrCode: 'QR302', coordinates: { lat: 37.7752, lng: -122.4192 } },
  { roomId: 'room_401', venueId: DEMO_VENUE_ID, roomNumber: '401', floorNumber: '4', guestName: 'Carlos Rivera', qrCode: 'QR401', coordinates: { lat: 37.7753, lng: -122.4193 } },
  { roomId: 'room_501', venueId: DEMO_VENUE_ID, roomNumber: '501', floorNumber: '5', guestName: 'Yuki Tanaka', qrCode: 'QR501', coordinates: { lat: 37.7754, lng: -122.4193 } },
  { roomId: 'room_601', venueId: DEMO_VENUE_ID, roomNumber: '601', floorNumber: '6', guestName: 'Ahmed Al-Rashid', qrCode: 'QR601', coordinates: { lat: 37.7755, lng: -122.4193 } },
  { roomId: 'room_701', venueId: DEMO_VENUE_ID, roomNumber: '701', floorNumber: '7', guestName: 'Emma Johnson', qrCode: 'QR701', coordinates: { lat: 37.7756, lng: -122.4193 } },
];

// ============================================================
// Demo Staff
// ============================================================
const DEMO_STAFF: StaffMember[] = [
  {
    staffId: 'staff_nurse_001',
    venueId: DEMO_VENUE_ID,
    name: 'Dr. Sarah Mitchell',
    role: 'nurse',
    email: 'sarah.mitchell@grandmeridian.com',
    phone: '+1-415-555-0101',
    isAvailable: true,
    fcmToken: 'demo_fcm_token_nurse_001',
    location: { lat: 37.7748, lng: -122.4194, floor: '1', lastUpdated: new Date().toISOString() },
  },
  {
    staffId: 'staff_security_001',
    venueId: DEMO_VENUE_ID,
    name: 'Marcus Thompson',
    role: 'security',
    email: 'marcus.thompson@grandmeridian.com',
    phone: '+1-415-555-0102',
    isAvailable: true,
    fcmToken: 'demo_fcm_token_security_001',
    location: { lat: 37.7749, lng: -122.4195, floor: '2', lastUpdated: new Date().toISOString() },
  },
  {
    staffId: 'staff_maintenance_001',
    venueId: DEMO_VENUE_ID,
    name: 'Tony Garcia',
    role: 'maintenance',
    email: 'tony.garcia@grandmeridian.com',
    phone: '+1-415-555-0103',
    isAvailable: true,
    fcmToken: 'demo_fcm_token_maintenance_001',
    location: { lat: 37.7750, lng: -122.4194, floor: 'B1', lastUpdated: new Date().toISOString() },
  },
  {
    staffId: 'staff_manager_001',
    venueId: DEMO_VENUE_ID,
    name: 'Jennifer Walsh',
    role: 'manager',
    email: 'jennifer.walsh@grandmeridian.com',
    phone: '+1-415-555-0104',
    isAvailable: true,
    fcmToken: 'demo_fcm_token_manager_001',
    location: { lat: 37.7749, lng: -122.4193, floor: 'L', lastUpdated: new Date().toISOString() },
  },
  {
    staffId: 'staff_supervisor_001',
    venueId: DEMO_VENUE_ID,
    name: 'Robert Harrington',
    role: 'supervisor',
    email: 'robert.harrington@grandmeridian.com',
    phone: '+1-415-555-0105',
    isAvailable: true,
    fcmToken: 'demo_fcm_token_supervisor_001',
    location: { lat: 37.7748, lng: -122.4192, floor: 'L', lastUpdated: new Date().toISOString() },
  },
];

// ============================================================
// Demo Incidents (realistic seeded data)
// ============================================================
const now = Date.now();
const mins = (m: number) => now - m * 60 * 1000;

const DEMO_INCIDENTS: Partial<Incident>[] = [
  // 1. Active medical emergency (high severity)
  {
    incidentId: 'inc_med_001',
    venueId: DEMO_VENUE_ID,
    roomNumber: '301',
    floorNumber: '3',
    guestId: 'guest_francois',
    guestInputRaw: 'I have severe chest pain and I cannot breathe properly. I am alone.',
    guestInputType: 'text',
    detectedLanguage: 'en',
    crisisType: 'medical',
    severity: 5,
    keyFacts: ['Chest pain', 'Difficulty breathing', 'Guest alone', 'Room 301 Floor 3'],
    suggestedStaffRole: 'nurse',
    calmMessage: 'Help is on the way immediately. Please sit down, unlock your door if you can, and keep breathing slowly.',
    staffBrief: 'LIFE-THREATENING: Guest in Room 301 reporting severe chest pain and breathing difficulty. Alone. Possible cardiac event.',
    status: 'en_route',
    assignedStaffId: 'staff_nurse_001',
    assignedStaffName: 'Dr. Sarah Mitchell',
    createdAt: new Date(mins(8)).toISOString(),
    updatedAt: new Date(mins(6)).toISOString(),
    acknowledgedAt: new Date(mins(7)).toISOString(),
    enRouteAt: new Date(mins(6)).toISOString(),
    escalationLevel: 0,
    escalationDeadline: new Date(mins(8) + 30 * 1000).toISOString(),
    auditTrail: [
      { timestamp: new Date(mins(8)).toISOString(), actorId: 'system', actorRole: 'admin', action: 'Incident created via text input' },
      { timestamp: new Date(mins(8) + 5000).toISOString(), actorId: 'system', actorRole: 'admin', action: 'AI triage completed — crisisType:medical severity:5' },
      { timestamp: new Date(mins(7)).toISOString(), actorId: 'staff_nurse_001', actorRole: 'staff', action: 'Acknowledged incident' },
      { timestamp: new Date(mins(6)).toISOString(), actorId: 'staff_nurse_001', actorRole: 'staff', action: 'En route to room 301' },
    ],
    companionTranscript: [
      { role: 'assistant', text: "I'm here with you. Help is on the way immediately. Are you alone right now?", timestamp: new Date(mins(8)).toISOString() },
      { role: 'user', text: "Yes I'm alone, chest pain is very bad", timestamp: new Date(mins(7) - 30000).toISOString() },
      { role: 'assistant', text: 'Please sit or lie down right now. Unlock your door if you can, and keep breathing slowly. Dr. Sarah Mitchell is already on the way.', timestamp: new Date(mins(7) - 25000).toISOString() },
    ],
  },

  // 2. Security threat (active)
  {
    incidentId: 'inc_sec_001',
    venueId: DEMO_VENUE_ID,
    roomNumber: '501',
    floorNumber: '5',
    guestId: 'guest_yuki',
    guestInputRaw: 'Someone is trying to force open my room door. Please help.',
    guestInputType: 'voice',
    detectedLanguage: 'en',
    crisisType: 'security',
    severity: 4,
    keyFacts: ['Forced entry attempt', 'Guest locked in room 501', 'Floor 5'],
    suggestedStaffRole: 'security',
    calmMessage: 'Security is on the way. Lock your door and move away from it. Do not open the door.',
    staffBrief: 'Forced entry attempt on Room 501, Floor 5. Guest locked inside. Immediate security response required.',
    status: 'acknowledged',
    assignedStaffId: 'staff_security_001',
    assignedStaffName: 'Marcus Thompson',
    createdAt: new Date(mins(4)).toISOString(),
    updatedAt: new Date(mins(3)).toISOString(),
    acknowledgedAt: new Date(mins(3)).toISOString(),
    escalationLevel: 0,
    escalationDeadline: new Date(mins(4) + 60 * 1000).toISOString(),
    auditTrail: [
      { timestamp: new Date(mins(4)).toISOString(), actorId: 'system', actorRole: 'admin', action: 'Incident created via voice input' },
      { timestamp: new Date(mins(3) - 30000).toISOString(), actorId: 'system', actorRole: 'admin', action: 'AI triage completed' },
      { timestamp: new Date(mins(3)).toISOString(), actorId: 'staff_security_001', actorRole: 'staff', action: 'Acknowledged incident' },
    ],
    companionTranscript: [
      { role: 'assistant', text: "Lock your door right now and step away from it. Security is already moving to your floor.", timestamp: new Date(mins(4)).toISOString() },
      { role: 'user', text: "I locked it but they're still trying", timestamp: new Date(mins(3) - 45000).toISOString() },
      { role: 'assistant', text: "Good. Stay away from the door and call out if you hear security arrive. Marcus is on his way now.", timestamp: new Date(mins(3) - 40000).toISOString() },
    ],
  },

  // 3. Fire / smoke escalated
  {
    incidentId: 'inc_fire_001',
    venueId: DEMO_VENUE_ID,
    roomNumber: '202',
    floorNumber: '2',
    guestId: 'guest_priya',
    guestInputRaw: 'There is smoke coming from under the bathroom door and I smell burning.',
    guestInputType: 'text',
    detectedLanguage: 'en',
    crisisType: 'fire',
    severity: 4,
    keyFacts: ['Smoke from bathroom', 'Burning smell', 'Room 202 Floor 2'],
    suggestedStaffRole: 'security',
    calmMessage: "Stay low and move to the main door. Don't open it yet — feel it first. Help is coming.",
    staffBrief: 'Smoke reported in bathroom of Room 202, Floor 2. Possible fire. Evacuation may be required. Check fire panel.',
    status: 'escalated_tier1',
    assignedStaffId: 'staff_security_001',
    assignedStaffName: 'Marcus Thompson',
    createdAt: new Date(mins(12)).toISOString(),
    updatedAt: new Date(mins(11)).toISOString(),
    escalationLevel: 1,
    escalationDeadline: new Date(mins(12) + 120 * 1000).toISOString(),
    auditTrail: [
      { timestamp: new Date(mins(12)).toISOString(), actorId: 'system', actorRole: 'admin', action: 'Incident created via text input' },
      { timestamp: new Date(mins(11)).toISOString(), actorId: 'system', actorRole: 'admin', action: 'AI triage completed' },
      { timestamp: new Date(mins(11)).toISOString(), actorId: 'system', actorRole: 'admin', action: 'Auto-escalated to Tier 1 (Supervisor notified)' },
    ],
    companionTranscript: [
      { role: 'assistant', text: "Stay low and move away from the bathroom. Don't open that door. Is there smoke in the main room?", timestamp: new Date(mins(12)).toISOString() },
      { role: 'user', text: "No smoke in the room yet but I can smell it very strongly", timestamp: new Date(mins(11) - 30000).toISOString() },
      { role: 'assistant', text: "Go to the main door, feel it with the back of your hand. If it's cool, open it slowly and move to the stairs. Do not use the elevator.", timestamp: new Date(mins(11) - 25000).toISOString() },
    ],
  },

  // 4. Maintenance — resolved
  {
    incidentId: 'inc_maint_001',
    venueId: DEMO_VENUE_ID,
    roomNumber: '401',
    floorNumber: '4',
    guestId: 'guest_carlos',
    guestInputRaw: 'Water is flooding from the bathroom ceiling, everything is getting wet.',
    guestInputType: 'text',
    detectedLanguage: 'en',
    crisisType: 'maintenance',
    severity: 3,
    keyFacts: ['Ceiling water leak', 'Bathroom flooding', 'Room 401 Floor 4'],
    suggestedStaffRole: 'maintenance',
    calmMessage: 'Our maintenance team is on the way. Please move away from the wet area and avoid touching any electrical outlets.',
    staffBrief: 'Ceiling water leak flooding bathroom in Room 401, Floor 4. Water damage risk. Shut off valve may be needed.',
    status: 'resolved',
    assignedStaffId: 'staff_maintenance_001',
    assignedStaffName: 'Tony Garcia',
    createdAt: new Date(mins(45)).toISOString(),
    updatedAt: new Date(mins(20)).toISOString(),
    acknowledgedAt: new Date(mins(44)).toISOString(),
    enRouteAt: new Date(mins(42)).toISOString(),
    onSceneAt: new Date(mins(38)).toISOString(),
    resolvedAt: new Date(mins(20)).toISOString(),
    escalationLevel: 0,
    escalationDeadline: new Date(mins(45) + 60 * 1000).toISOString(),
    notes: 'Pipe burst from floor above. Isolation valve closed. Guest moved to Room 403. Professional repair scheduled for morning.',
    resolutionSummary: 'Burst pipe isolated. Guest relocated. Damage report filed.',
    guestRating: 4,
    auditTrail: [
      { timestamp: new Date(mins(45)).toISOString(), actorId: 'system', actorRole: 'admin', action: 'Incident created' },
      { timestamp: new Date(mins(44)).toISOString(), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'Acknowledged' },
      { timestamp: new Date(mins(42)).toISOString(), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'En route' },
      { timestamp: new Date(mins(38)).toISOString(), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'On scene' },
      { timestamp: new Date(mins(20)).toISOString(), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'Resolved — pipe isolated, guest relocated' },
    ],
  },

  // 5. Harassment — pending
  {
    incidentId: 'inc_har_001',
    venueId: DEMO_VENUE_ID,
    roomNumber: '102',
    floorNumber: '1',
    guestId: 'guest_maria',
    guestInputRaw: 'The person in the next room is banging the walls and using threatening language toward me.',
    guestInputType: 'text',
    detectedLanguage: 'en',
    crisisType: 'harassment',
    severity: 3,
    keyFacts: ['Threatening neighbour', 'Wall banging', 'Room 102 Floor 1'],
    suggestedStaffRole: 'manager',
    calmMessage: "You're safe. Our manager is being notified right now. Please keep your door locked.",
    staffBrief: 'Guest in Room 102 reporting threatening behaviour from adjacent room. Manager response and possible security backup needed.',
    status: 'pending',
    createdAt: new Date(mins(2)).toISOString(),
    updatedAt: new Date(mins(2)).toISOString(),
    escalationLevel: 0,
    escalationDeadline: new Date(mins(2) + 60 * 1000).toISOString(),
    auditTrail: [
      { timestamp: new Date(mins(2)).toISOString(), actorId: 'system', actorRole: 'admin', action: 'Incident created via text input' },
      { timestamp: new Date(mins(2) + 8000).toISOString(), actorId: 'system', actorRole: 'admin', action: 'AI triage completed' },
    ],
    companionTranscript: [
      { role: 'assistant', text: "You're safe. Keep your door locked. Our manager is being contacted right now. Is the behaviour still happening?", timestamp: new Date(mins(2)).toISOString() },
    ],
  },
];

// ============================================================
// Demo Analytics
// ============================================================
const DEMO_ANALYTICS: AnalyticsRecord[] = [
  { analyticsId: 'ana_001', venueId: DEMO_VENUE_ID, incidentId: 'inc_maint_001', crisisType: 'maintenance', severity: 3, floorNumber: '4', roomNumber: '401', responseTimeSeconds: 55, acknowledgeTimeSeconds: 55, resolutionTimeSeconds: 25 * 60, escalationLevel: 0, wasEscalated: false, staffRole: 'maintenance', guestRating: 4, hour: 14, dayOfWeek: 1, date: '2026-04-27', createdAt: new Date(mins(20)).toISOString() },
  { analyticsId: 'ana_002', venueId: DEMO_VENUE_ID, incidentId: 'inc_old_med', crisisType: 'medical', severity: 4, floorNumber: '7', roomNumber: '701', responseTimeSeconds: 45, acknowledgeTimeSeconds: 45, resolutionTimeSeconds: 18 * 60, escalationLevel: 0, wasEscalated: false, staffRole: 'nurse', guestRating: 5, hour: 22, dayOfWeek: 0, date: '2026-04-26', createdAt: new Date(mins(24 * 60)).toISOString() },
  { analyticsId: 'ana_003', venueId: DEMO_VENUE_ID, incidentId: 'inc_old_sec', crisisType: 'security', severity: 3, floorNumber: '6', roomNumber: '601', responseTimeSeconds: 72, acknowledgeTimeSeconds: 72, resolutionTimeSeconds: 12 * 60, escalationLevel: 1, wasEscalated: true, staffRole: 'security', guestRating: 3, hour: 1, dayOfWeek: 6, date: '2026-04-25', createdAt: new Date(mins(48 * 60)).toISOString() },
  { analyticsId: 'ana_004', venueId: DEMO_VENUE_ID, incidentId: 'inc_old_fire', crisisType: 'fire', severity: 5, floorNumber: '3', roomNumber: '301', responseTimeSeconds: 28, acknowledgeTimeSeconds: 28, resolutionTimeSeconds: 8 * 60, escalationLevel: 0, wasEscalated: false, staffRole: 'security', guestRating: 5, hour: 3, dayOfWeek: 2, date: '2026-04-24', createdAt: new Date(mins(72 * 60)).toISOString() },
  { analyticsId: 'ana_005', venueId: DEMO_VENUE_ID, incidentId: 'inc_old_maint', crisisType: 'maintenance', severity: 2, floorNumber: '2', roomNumber: '201', responseTimeSeconds: 120, acknowledgeTimeSeconds: 120, resolutionTimeSeconds: 45 * 60, escalationLevel: 1, wasEscalated: true, staffRole: 'maintenance', guestRating: 2, hour: 10, dayOfWeek: 3, date: '2026-04-23', createdAt: new Date(mins(96 * 60)).toISOString() },
];

// ============================================================
// Seeding Function
// ============================================================
async function seed() {
  console.log('🌱 Seeding SafeStay demo data...\n');

  // Venue
  await db.doc(`venues/${DEMO_VENUE_ID}`).set(DEMO_VENUE);
  console.log('✅ Venue seeded');

  // Rooms
  const roomBatch = db.batch();
  for (const room of DEMO_ROOMS) {
    roomBatch.set(db.doc(`rooms/${room.roomId}`), room);
  }
  await roomBatch.commit();
  console.log(`✅ ${DEMO_ROOMS.length} rooms seeded`);

  // Staff
  const staffBatch = db.batch();
  for (const staff of DEMO_STAFF) {
    staffBatch.set(db.doc(`staff/${staff.staffId}`), staff);
  }
  await staffBatch.commit();
  console.log(`✅ ${DEMO_STAFF.length} staff members seeded`);

  // Incidents
  const incidentBatch = db.batch();
  for (const incident of DEMO_INCIDENTS) {
    incidentBatch.set(db.doc(`incidents/${incident.incidentId!}`), incident);
  }
  await incidentBatch.commit();
  console.log(`✅ ${DEMO_INCIDENTS.length} incidents seeded`);

  // Analytics
  const analyticsBatch = db.batch();
  for (const record of DEMO_ANALYTICS) {
    analyticsBatch.set(db.doc(`analytics/${record.analyticsId}`), record);
  }
  await analyticsBatch.commit();
  console.log(`✅ ${DEMO_ANALYTICS.length} analytics records seeded`);

  console.log('\n🎉 Demo data seeded successfully!');
  console.log('\n📋 Demo credentials:');
  console.log('   Admin:    admin@safestay.demo / demo123');
  console.log('   Staff:    sarah.mitchell@grandmeridian.com / staff123');
  console.log('   Hotel ID: ' + DEMO_VENUE_ID);

  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
