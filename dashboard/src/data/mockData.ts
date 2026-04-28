import type { Incident, StaffMember, AnalyticsRecord } from '../lib/types';

const now = Date.now();
const mins = (m: number) => new Date(now - m * 60 * 1000).toISOString();
const VENUE = 'venue_grandhotel_001';

export const MOCK_INCIDENTS: Incident[] = [
  {
    incidentId: 'inc_med_001', venueId: VENUE, roomNumber: '301', floorNumber: '3',
    guestId: 'guest_francois', guestInputRaw: 'I have severe chest pain and I cannot breathe properly. I am alone.',
    guestInputType: 'text', detectedLanguage: 'en', crisisType: 'medical', severity: 5,
    keyFacts: ['Chest pain', 'Difficulty breathing', 'Guest alone'],
    suggestedStaffRole: 'nurse',
    calmMessage: 'Help is on the way immediately. Please sit down and keep breathing slowly.',
    staffBrief: 'LIFE-THREATENING: Guest in Room 301 reporting severe chest pain and breathing difficulty. Alone. Possible cardiac event.',
    status: 'en_route', assignedStaffId: 'staff_nurse_001', assignedStaffName: 'Dr. Sarah Mitchell',
    createdAt: mins(8), updatedAt: mins(6), acknowledgedAt: mins(7), enRouteAt: mins(6),
    escalationLevel: 0, escalationDeadline: new Date(now - 7 * 60 * 1000 + 30 * 1000).toISOString(),
    auditTrail: [
      { timestamp: mins(8), actorId: 'system', actorRole: 'admin', action: 'Incident created via text input' },
      { timestamp: mins(7.9), actorId: 'system', actorRole: 'admin', action: 'AI triage completed — crisisType:medical severity:5' },
      { timestamp: mins(7), actorId: 'staff_nurse_001', actorRole: 'staff', action: 'Acknowledged incident' },
      { timestamp: mins(6), actorId: 'staff_nurse_001', actorRole: 'staff', action: 'En route to room 301' },
    ],
    companionTranscript: [
      { role: 'assistant', text: "I'm here with you. Help is on the way immediately. Are you alone right now?", timestamp: mins(8) },
      { role: 'user', text: "Yes I'm alone, pain is very bad", timestamp: mins(7.5) },
      { role: 'assistant', text: 'Please sit or lie down right now. Unlock your door if you can. Dr. Sarah is already on the way.', timestamp: mins(7.4) },
    ],
  },
  {
    incidentId: 'inc_sec_001', venueId: VENUE, roomNumber: '501', floorNumber: '5',
    guestId: 'guest_yuki', guestInputRaw: 'Someone is trying to force open my room door.',
    guestInputType: 'voice', detectedLanguage: 'en', crisisType: 'security', severity: 4,
    keyFacts: ['Forced entry attempt', 'Guest locked in room 501'],
    suggestedStaffRole: 'security',
    calmMessage: 'Security is on the way. Lock your door and move away from it.',
    staffBrief: 'Forced entry attempt on Room 501, Floor 5. Guest locked inside. Immediate security response required.',
    status: 'acknowledged', assignedStaffId: 'staff_security_001', assignedStaffName: 'Marcus Thompson',
    createdAt: mins(4), updatedAt: mins(3), acknowledgedAt: mins(3),
    escalationLevel: 0, escalationDeadline: new Date(now - 4 * 60 * 1000 + 60 * 1000).toISOString(),
    auditTrail: [
      { timestamp: mins(4), actorId: 'system', actorRole: 'admin', action: 'Incident created via voice input' },
      { timestamp: mins(3.5), actorId: 'system', actorRole: 'admin', action: 'AI triage completed' },
      { timestamp: mins(3), actorId: 'staff_security_001', actorRole: 'staff', action: 'Acknowledged incident' },
    ],
    companionTranscript: [
      { role: 'assistant', text: 'Lock your door right now and step away from it. Security is already moving to your floor.', timestamp: mins(4) },
      { role: 'user', text: "I locked it but they're still trying", timestamp: mins(3.5) },
      { role: 'assistant', text: 'Stay away from the door. Marcus is on his way now.', timestamp: mins(3.4) },
    ],
  },
  {
    incidentId: 'inc_fire_001', venueId: VENUE, roomNumber: '202', floorNumber: '2',
    guestId: 'guest_priya', guestInputRaw: 'There is smoke coming from under the bathroom door and I smell burning.',
    guestInputType: 'text', detectedLanguage: 'en', crisisType: 'fire', severity: 4,
    keyFacts: ['Smoke from bathroom', 'Burning smell', 'Room 202 Floor 2'],
    suggestedStaffRole: 'security',
    calmMessage: "Stay low and move toward the main door. Don't open it yet — feel it first.",
    staffBrief: 'Smoke from bathroom in Room 202, Floor 2. Possible fire. Check fire panel. Evacuation may be required.',
    status: 'escalated_tier1', assignedStaffId: 'staff_security_001', assignedStaffName: 'Marcus Thompson',
    createdAt: mins(12), updatedAt: mins(11), escalationLevel: 1,
    escalationDeadline: new Date(now - 12 * 60 * 1000 + 120 * 1000).toISOString(),
    auditTrail: [
      { timestamp: mins(12), actorId: 'system', actorRole: 'admin', action: 'Incident created via text input' },
      { timestamp: mins(11.5), actorId: 'system', actorRole: 'admin', action: 'AI triage completed' },
      { timestamp: mins(11), actorId: 'system', actorRole: 'admin', action: 'Auto-escalated to Tier 1 — Supervisor notified' },
    ],
    companionTranscript: [
      { role: 'assistant', text: "Stay low and don't open the bathroom door. Is there smoke in the main room?", timestamp: mins(12) },
      { role: 'user', text: 'Not yet but I can smell it strongly', timestamp: mins(11.5) },
      { role: 'assistant', text: 'Go to the main door — feel it with your hand. If cool, open slowly and head to the stairs. Do NOT use the elevator.', timestamp: mins(11.4) },
    ],
  },
  {
    incidentId: 'inc_har_001', venueId: VENUE, roomNumber: '102', floorNumber: '1',
    guestId: 'guest_maria', guestInputRaw: 'The person next door is banging walls and using threatening language.',
    guestInputType: 'text', detectedLanguage: 'en', crisisType: 'harassment', severity: 3,
    keyFacts: ['Threatening behaviour from neighbour', 'Wall banging'],
    suggestedStaffRole: 'manager',
    calmMessage: "You're safe. Our manager is being notified right now. Please keep your door locked.",
    staffBrief: 'Guest in Room 102 reporting threatening behaviour from Room 101. Manager and possible security backup needed.',
    status: 'pending', createdAt: mins(2), updatedAt: mins(2),
    escalationLevel: 0, escalationDeadline: new Date(now - 2 * 60 * 1000 + 60 * 1000).toISOString(),
    auditTrail: [
      { timestamp: mins(2), actorId: 'system', actorRole: 'admin', action: 'Incident created via text input' },
      { timestamp: mins(1.9), actorId: 'system', actorRole: 'admin', action: 'AI triage completed' },
    ],
    companionTranscript: [
      { role: 'assistant', text: 'Keep your door locked. Are you in your room right now?', timestamp: mins(2) },
    ],
  },
  {
    incidentId: 'inc_maint_001', venueId: VENUE, roomNumber: '401', floorNumber: '4',
    guestId: 'guest_carlos', guestInputRaw: 'Water is flooding from the bathroom ceiling, everything is getting wet.',
    guestInputType: 'text', detectedLanguage: 'en', crisisType: 'maintenance', severity: 3,
    keyFacts: ['Ceiling water leak', 'Bathroom flooding'],
    suggestedStaffRole: 'maintenance',
    calmMessage: 'Our maintenance team is on the way. Please move away from the wet area.',
    staffBrief: 'Ceiling water leak flooding bathroom in Room 401, Floor 4. Shut-off valve may be needed.',
    status: 'resolved', assignedStaffId: 'staff_maintenance_001', assignedStaffName: 'Tony Garcia',
    createdAt: mins(45), updatedAt: mins(20), acknowledgedAt: mins(44),
    enRouteAt: mins(42), onSceneAt: mins(38), resolvedAt: mins(20),
    escalationLevel: 0, escalationDeadline: new Date(now - 45 * 60 * 1000 + 60 * 1000).toISOString(),
    notes: 'Pipe burst from floor above. Guest relocated to 403.',
    resolutionSummary: 'Burst pipe isolated. Guest relocated. Repair scheduled.',
    guestRating: 4,
    auditTrail: [
      { timestamp: mins(45), actorId: 'system', actorRole: 'admin', action: 'Incident created' },
      { timestamp: mins(44), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'Acknowledged' },
      { timestamp: mins(42), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'En route' },
      { timestamp: mins(38), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'On scene' },
      { timestamp: mins(20), actorId: 'staff_maintenance_001', actorRole: 'staff', action: 'Resolved' },
    ],
    companionTranscript: [],
  },
];

export const MOCK_STAFF: StaffMember[] = [
  { staffId: 'staff_nurse_001', venueId: VENUE, name: 'Dr. Sarah Mitchell', role: 'nurse', email: 'sarah.mitchell@grandmeridian.com', isAvailable: false, currentIncidentId: 'inc_med_001', location: { lat: 37.7752, lng: -122.4193, floor: '3', lastUpdated: mins(1) } },
  { staffId: 'staff_security_001', venueId: VENUE, name: 'Marcus Thompson', role: 'security', email: 'marcus.thompson@grandmeridian.com', isAvailable: false, currentIncidentId: 'inc_sec_001', location: { lat: 37.7754, lng: -122.4192, floor: '5', lastUpdated: mins(0.5) } },
  { staffId: 'staff_maintenance_001', venueId: VENUE, name: 'Tony Garcia', role: 'maintenance', email: 'tony.garcia@grandmeridian.com', isAvailable: true, location: { lat: 37.7748, lng: -122.4195, floor: 'B1', lastUpdated: mins(5) } },
  { staffId: 'staff_manager_001', venueId: VENUE, name: 'Jennifer Walsh', role: 'manager', email: 'jennifer.walsh@grandmeridian.com', isAvailable: true, location: { lat: 37.7749, lng: -122.4194, floor: 'L', lastUpdated: mins(10) } },
  { staffId: 'staff_supervisor_001', venueId: VENUE, name: 'Robert Harrington', role: 'supervisor', email: 'robert.harrington@grandmeridian.com', isAvailable: true, location: { lat: 37.7748, lng: -122.4193, floor: 'L', lastUpdated: mins(15) } },
];

export const MOCK_ANALYTICS: AnalyticsRecord[] = [
  { analyticsId: 'ana_001', venueId: VENUE, incidentId: 'inc_maint_001', crisisType: 'maintenance', severity: 3, floorNumber: '4', roomNumber: '401', responseTimeSeconds: 55, acknowledgeTimeSeconds: 55, resolutionTimeSeconds: 1500, escalationLevel: 0, wasEscalated: false, staffRole: 'maintenance', guestRating: 4, hour: 14, dayOfWeek: 1, date: '2026-04-27', createdAt: mins(20) },
  { analyticsId: 'ana_002', venueId: VENUE, incidentId: 'inc_old_med', crisisType: 'medical', severity: 4, floorNumber: '7', roomNumber: '701', responseTimeSeconds: 45, acknowledgeTimeSeconds: 45, resolutionTimeSeconds: 1080, escalationLevel: 0, wasEscalated: false, staffRole: 'nurse', guestRating: 5, hour: 22, dayOfWeek: 0, date: '2026-04-26', createdAt: mins(24 * 60) },
  { analyticsId: 'ana_003', venueId: VENUE, incidentId: 'inc_old_sec', crisisType: 'security', severity: 3, floorNumber: '6', roomNumber: '601', responseTimeSeconds: 72, acknowledgeTimeSeconds: 72, resolutionTimeSeconds: 720, escalationLevel: 1, wasEscalated: true, staffRole: 'security', guestRating: 3, hour: 1, dayOfWeek: 6, date: '2026-04-25', createdAt: mins(48 * 60) },
  { analyticsId: 'ana_004', venueId: VENUE, incidentId: 'inc_old_fire', crisisType: 'fire', severity: 5, floorNumber: '3', roomNumber: '301', responseTimeSeconds: 28, acknowledgeTimeSeconds: 28, resolutionTimeSeconds: 480, escalationLevel: 0, wasEscalated: false, staffRole: 'security', guestRating: 5, hour: 3, dayOfWeek: 2, date: '2026-04-24', createdAt: mins(72 * 60) },
  { analyticsId: 'ana_005', venueId: VENUE, incidentId: 'inc_old_maint', crisisType: 'maintenance', severity: 2, floorNumber: '2', roomNumber: '201', responseTimeSeconds: 120, acknowledgeTimeSeconds: 120, resolutionTimeSeconds: 2700, escalationLevel: 1, wasEscalated: true, staffRole: 'maintenance', guestRating: 2, hour: 10, dayOfWeek: 3, date: '2026-04-23', createdAt: mins(96 * 60) },
  { analyticsId: 'ana_006', venueId: VENUE, incidentId: 'inc_old_har', crisisType: 'harassment', severity: 2, floorNumber: '1', roomNumber: '101', responseTimeSeconds: 88, acknowledgeTimeSeconds: 88, resolutionTimeSeconds: 900, escalationLevel: 0, wasEscalated: false, staffRole: 'manager', guestRating: 4, hour: 23, dayOfWeek: 5, date: '2026-04-22', createdAt: mins(120 * 60) },
  { analyticsId: 'ana_007', venueId: VENUE, incidentId: 'inc_old_med2', crisisType: 'medical', severity: 3, floorNumber: '5', roomNumber: '502', responseTimeSeconds: 38, acknowledgeTimeSeconds: 38, resolutionTimeSeconds: 1200, escalationLevel: 0, wasEscalated: false, staffRole: 'nurse', guestRating: 5, hour: 7, dayOfWeek: 1, date: '2026-04-21', createdAt: mins(144 * 60) },
];
