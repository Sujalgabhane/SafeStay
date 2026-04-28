// ============================================================
// SafeStay — Shared TypeScript Types
// Used by: backend functions, REST API, dashboard
// ============================================================

export type CrisisType =
  | 'medical'
  | 'fire'
  | 'security'
  | 'harassment'
  | 'maintenance'
  | 'unknown';

export type StaffRole =
  | 'nurse'
  | 'security'
  | 'manager'
  | 'maintenance'
  | 'supervisor';

export type IncidentStatus =
  | 'pending'
  | 'assigned'
  | 'acknowledged'
  | 'en_route'
  | 'on_scene'
  | 'resolved'
  | 'escalated_tier1'
  | 'escalated_tier2';

export type EscalationLevel = 0 | 1 | 2;

export type InputType = 'button' | 'voice' | 'text';

export type UserRole = 'guest' | 'staff' | 'admin';

// ============================================================
// AI Triage Result
// ============================================================
export interface AITriageResult {
  crisisType: CrisisType;
  severity: 1 | 2 | 3 | 4 | 5;
  keyFacts: string[];
  suggestedStaffRole: StaffRole;
  calmMessage: string;
  staffBrief: string;
  language: string;
}

// ============================================================
// Audit Entry — immutable log record
// ============================================================
export interface AuditEntry {
  timestamp: string; // ISO string
  actorId: string;
  actorRole: UserRole;
  action: string;
  previousValue?: string;
  newValue?: string;
}

// ============================================================
// Incident — core data document
// ============================================================
export interface Incident {
  incidentId: string;
  venueId: string;
  roomNumber: string;
  floorNumber: string;

  guestId: string;
  guestInputRaw: string;
  guestInputType: InputType;
  detectedLanguage: string;

  // AI classification
  crisisType: CrisisType;
  severity: 1 | 2 | 3 | 4 | 5;
  keyFacts: string[];
  suggestedStaffRole: StaffRole;
  calmMessage: string;
  staffBrief: string;

  // Status
  status: IncidentStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  acknowledgedAt?: string;
  enRouteAt?: string;
  onSceneAt?: string;
  resolvedAt?: string;

  // Escalation
  escalationLevel: EscalationLevel;
  escalationDeadline: string; // ISO string

  // Location
  locationCoordinates?: {
    lat: number;
    lng: number;
  };
  routeUrl?: string;

  // Resolution
  notes?: string;
  resolutionSummary?: string;
  guestRating?: 1 | 2 | 3 | 4 | 5;

  // Audit trail
  auditTrail: AuditEntry[];

  // AI Companion transcript
  companionTranscript?: ConversationTurn[];
}

// ============================================================
// Conversation Turn — AI Companion
// ============================================================
export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  extractedFacts?: string[];
}

// ============================================================
// Staff Member
// ============================================================
export interface StaffMember {
  staffId: string;
  venueId: string;
  name: string;
  role: StaffRole;
  email: string;
  phone?: string;
  fcmToken?: string;
  isAvailable: boolean;
  currentIncidentId?: string;
  location?: {
    lat: number;
    lng: number;
    floor?: string;
    lastUpdated: string;
  };
  shiftStart?: string;
  shiftEnd?: string;
  responseHistory?: ResponseRecord[];
}

export interface ResponseRecord {
  incidentId: string;
  respondedAt: string;
  resolvedAt?: string;
  responseTimeSeconds?: number;
}

// ============================================================
// Venue
// ============================================================
export interface Venue {
  venueId: string;
  name: string;
  address: string;
  city: string;
  country: string;
  totalFloors: number;
  totalRooms: number;
  emergencyPhone: string;
  escalationThresholds: {
    tier1Seconds: number; // default 60
    tier2Seconds: number; // default 120
    criticalTier1Seconds: number; // severity 5, default 30
    criticalTier2Seconds: number; // severity 5, default 60
  };
  mapCenter?: {
    lat: number;
    lng: number;
  };
}

// ============================================================
// Room
// ============================================================
export interface Room {
  roomId: string;
  venueId: string;
  roomNumber: string;
  floorNumber: string;
  guestName?: string;
  guestId?: string;
  checkIn?: string;
  checkOut?: string;
  qrCode?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

// ============================================================
// Notification
// ============================================================
export interface NotificationPayload {
  notificationId: string;
  incidentId: string;
  targetStaffId: string;
  title: string;
  body: string;
  severity: number;
  crisisType: CrisisType;
  roomNumber: string;
  floorNumber: string;
  staffBrief: string;
  routeUrl?: string;
  sentAt: string;
  delivered: boolean;
}

// ============================================================
// Analytics Record
// ============================================================
export interface AnalyticsRecord {
  analyticsId: string;
  venueId: string;
  incidentId: string;
  crisisType: CrisisType;
  severity: number;
  floorNumber: string;
  roomNumber: string;
  responseTimeSeconds?: number;
  acknowledgeTimeSeconds?: number;
  resolutionTimeSeconds?: number;
  escalationLevel: EscalationLevel;
  wasEscalated: boolean;
  staffRole: StaffRole;
  guestRating?: number;
  hour: number;
  dayOfWeek: number;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

// ============================================================
// FCM Notification Data Payload
// ============================================================
export interface FCMDataPayload {
  incidentId: string;
  venueId: string;
  crisisType: string;
  severity: string;
  roomNumber: string;
  floorNumber: string;
  staffBrief: string;
  suggestedStaffRole: string;
  routeUrl: string;
  calmMessage: string;
  type: 'incident_assigned' | 'incident_escalated' | 'incident_updated';
}

// ============================================================
// API Request/Response Types
// ============================================================
export interface CreateIncidentRequest {
  venueId: string;
  roomNumber: string;
  floorNumber: string;
  guestId: string;
  guestInputRaw: string;
  guestInputType: InputType;
}

export interface CreateIncidentResponse {
  success: boolean;
  incidentId: string;
  calmMessage: string;
  crisisType: CrisisType;
  severity: number;
}

export interface UpdateIncidentStatusRequest {
  incidentId: string;
  status: IncidentStatus;
  staffId: string;
  notes?: string;
}

export interface CompanionMessageRequest {
  incidentId: string;
  message: string;
  language?: string;
}

export interface CompanionMessageResponse {
  reply: string;
  extractedFacts: string[];
  updatedSeverity?: number;
  updatedCrisisType?: CrisisType;
}
