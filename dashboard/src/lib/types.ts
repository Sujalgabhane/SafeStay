// ============================================================
// SafeStay — Types (dashboard-local copy of shared/types)
// ============================================================

export type CrisisType = 'medical' | 'fire' | 'security' | 'harassment' | 'maintenance' | 'unknown';
export type StaffRole = 'nurse' | 'security' | 'manager' | 'maintenance' | 'supervisor';
export type IncidentStatus = 'pending' | 'assigned' | 'acknowledged' | 'en_route' | 'on_scene' | 'resolved' | 'escalated_tier1' | 'escalated_tier2';
export type EscalationLevel = 0 | 1 | 2;
export type InputType = 'button' | 'voice' | 'text';
export type UserRole = 'guest' | 'staff' | 'admin';

export interface AITriageResult {
  crisisType: CrisisType; severity: 1|2|3|4|5; keyFacts: string[];
  suggestedStaffRole: StaffRole; calmMessage: string; staffBrief: string; language: string;
}

export interface AuditEntry {
  timestamp: string; actorId: string; actorRole: UserRole;
  action: string; previousValue?: string; newValue?: string;
}

export interface ConversationTurn {
  role: 'user' | 'assistant'; text: string; timestamp: string; extractedFacts?: string[];
}

export interface Incident {
  incidentId: string; venueId: string; roomNumber: string; floorNumber: string;
  guestId: string; guestInputRaw: string; guestInputType: InputType; detectedLanguage: string;
  crisisType: CrisisType; severity: 1|2|3|4|5; keyFacts: string[];
  suggestedStaffRole: StaffRole; calmMessage: string; staffBrief: string;
  status: IncidentStatus; assignedStaffId?: string; assignedStaffName?: string;
  createdAt: string; updatedAt: string; acknowledgedAt?: string;
  enRouteAt?: string; onSceneAt?: string; resolvedAt?: string;
  escalationLevel: EscalationLevel; escalationDeadline: string;
  locationCoordinates?: { lat: number; lng: number };
  routeUrl?: string; notes?: string; resolutionSummary?: string;
  guestRating?: 1|2|3|4|5; auditTrail: AuditEntry[];
  companionTranscript?: ConversationTurn[];
}

export interface StaffMember {
  staffId: string; venueId: string; name: string; role: StaffRole;
  email: string; phone?: string; fcmToken?: string; isAvailable: boolean;
  currentIncidentId?: string;
  location?: { lat: number; lng: number; floor?: string; lastUpdated: string };
  responseHistory?: ResponseRecord[];
}

export interface ResponseRecord {
  incidentId: string; respondedAt: string; resolvedAt?: string; responseTimeSeconds?: number;
}

export interface AnalyticsRecord {
  analyticsId: string; venueId: string; incidentId: string; crisisType: CrisisType;
  severity: number; floorNumber: string; roomNumber: string;
  responseTimeSeconds?: number; acknowledgeTimeSeconds?: number; resolutionTimeSeconds?: number;
  escalationLevel: EscalationLevel; wasEscalated: boolean; staffRole: StaffRole;
  guestRating?: number; hour: number; dayOfWeek: number; date: string; createdAt: string;
}
