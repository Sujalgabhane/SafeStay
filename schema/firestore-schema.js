// ================================================================
// SafeStay — Firestore Database Schema (as JSON seed data)
// Deploy: firebase firestore:import ./schema/seed-data
// ================================================================

// ── Collection: venues/{venueId} ─────────────────────────────
const venue = {
  venueId: "venue_grandhotel_001",
  name: "The Grand Meridian Hotel",
  address: "100 Market Street, San Francisco, CA 94105",
  contactPhone: "+1-415-555-0100",
  totalFloors: 12,
  totalRooms: 240,
  emergencyServicesPhone: "911",
  supervisorPhone: "+1-415-555-0199",
  createdAt: "ISO8601",
  updatedAt: "ISO8601"
};

// ── Sub-collection: venues/{venueId}/incidents/{incidentId} ──
const incident = {
  incidentId: "inc_xxx",
  venueId: "venue_grandhotel_001",
  roomNumber: "301",
  floorNumber: "3",

  // Guest input
  guestId: "uid_guest",
  guestInputRaw: "free text from guest",
  guestInputType: "text" | "voice" | "button",
  detectedLanguage: "en",

  // AI Triage (set by Cloud Function)
  crisisType: "medical" | "fire" | "security" | "harassment" | "maintenance" | "unknown",
  severity: 1,      // 1-5
  keyFacts: [],     // string[]
  suggestedStaffRole: "nurse" | "security" | "manager" | "maintenance" | "supervisor",
  calmMessage: "",  // shown to guest
  staffBrief: "",   // shown to responder
  triageCompleted: false,

  // Status lifecycle
  status: "pending" | "assigned" | "acknowledged" | "en_route" | "on_scene" | "resolved" | "escalated_tier1" | "escalated_tier2",
  escalationLevel: 0,           // 0 = not escalated
  escalationDeadline: "ISO8601",

  // Assignment
  assignedStaffId: null,
  assignedStaffName: null,

  // Timestamps
  createdAt: "ISO8601",
  updatedAt: "ISO8601",
  acknowledgedAt: null,
  enRouteAt: null,
  onSceneAt: null,
  resolvedAt: null,

  // Post-resolution
  notes: null,
  resolutionSummary: null,
  guestRating: null,   // 1-5

  // Audit & transcript
  auditTrail: [
    {
      timestamp: "ISO8601",
      actorId: "system | staff_uid | admin_uid",
      actorRole: "system | staff | admin",
      action: "Incident created via text input",
      previousValue: null,
      newValue: null
    }
  ],
  companionTranscript: [
    { role: "assistant" | "user", text: "", timestamp: "ISO8601" }
  ]
};

// ── Sub-collection: venues/{venueId}/staff/{staffId} ─────────
const staff = {
  staffId: "uid_matches_firebase_auth",
  venueId: "venue_grandhotel_001",
  name: "Dr. Sarah Mitchell",
  role: "nurse" | "security" | "manager" | "maintenance" | "supervisor",
  email: "sarah@hotel.com",
  phone: "+1-415-555-0101",
  fcmToken: "device_fcm_token",
  isAvailable: true,
  currentIncidentId: null,
  location: {
    lat: 37.7752,
    lng: -122.4193,
    floor: "3",
    lastUpdated: "ISO8601"
  },
  createdAt: "ISO8601",
  updatedAt: "ISO8601"
};

// ── Sub-collection: venues/{venueId}/analytics/{recordId} ────
const analyticsRecord = {
  analyticsId: "ana_xxx",
  venueId: "venue_grandhotel_001",
  incidentId: "inc_xxx",
  crisisType: "medical",
  severity: 3,
  floorNumber: "3",
  roomNumber: "301",
  responseTimeSeconds: 45,
  acknowledgeTimeSeconds: 45,
  resolutionTimeSeconds: 1200,
  escalationLevel: 0,
  wasEscalated: false,
  staffRole: "nurse",
  guestRating: 4,
  hour: 14,           // 0-23
  dayOfWeek: 2,       // 0=Sun, 6=Sat
  date: "2026-04-28",
  createdAt: "ISO8601"
};

// ── Indexes required (firestore.indexes.json) ─────────────────
const indexes = {
  indexes: [
    {
      collectionGroup: "incidents",
      queryScope: "COLLECTION",
      fields: [
        { fieldPath: "venueId", order: "ASCENDING" },
        { fieldPath: "status", order: "ASCENDING" },
        { fieldPath: "createdAt", order: "DESCENDING" }
      ]
    },
    {
      collectionGroup: "incidents",
      queryScope: "COLLECTION",
      fields: [
        { fieldPath: "venueId", order: "ASCENDING" },
        { fieldPath: "severity", order: "DESCENDING" },
        { fieldPath: "createdAt", order: "DESCENDING" }
      ]
    },
    {
      collectionGroup: "staff",
      queryScope: "COLLECTION",
      fields: [
        { fieldPath: "venueId", order: "ASCENDING" },
        { fieldPath: "role", order: "ASCENDING" },
        { fieldPath: "isAvailable", order: "ASCENDING" }
      ]
    }
  ]
};

module.exports = { venue, incident, staff, analyticsRecord, indexes };
