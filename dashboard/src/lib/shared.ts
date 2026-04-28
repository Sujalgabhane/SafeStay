// Re-export all shared types and utils via @shared aliases
export type {
  Incident, StaffMember, AnalyticsRecord, CrisisType, IncidentStatus,
  StaffRole, AuditEntry, ConversationTurn, AITriageResult,
} from '@shared/types';

export {
  getCrisisLabel, getCrisisColor, getStatusLabel, getStatusColor,
  getSeverityLabel, getSeverityColor, getStaffRoleLabel,
  formatTimeAgo, formatTimestamp, formatDurationSeconds,
  getCountdownSeconds, isOverdue, truncate, formatRoomLabel,
  getStatusStepIndex, isStatusComplete, severityToColor,
} from '@shared/utils';

export { CRISIS_TYPE_ICONS, STATUS_FLOW, STAFF_ROLE_LABELS } from '@shared/constants';
