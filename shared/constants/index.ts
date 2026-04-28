// ============================================================
// SafeStay — Shared Constants
// ============================================================

import type { CrisisType, IncidentStatus, StaffRole } from '../types';

// Escalation timing defaults (seconds)
export const ESCALATION_DEFAULTS = {
  TIER1_SECONDS: 60,
  TIER2_SECONDS: 120,
  CRITICAL_TIER1_SECONDS: 30, // severity 5
  CRITICAL_TIER2_SECONDS: 60, // severity 5
} as const;

// Crisis type display labels
export const CRISIS_TYPE_LABELS: Record<CrisisType, string> = {
  medical: 'Medical Emergency',
  fire: 'Fire / Smoke',
  security: 'Security Threat',
  harassment: 'Harassment / Assault',
  maintenance: 'Maintenance Issue',
  unknown: 'Unknown Emergency',
};

// Crisis type icons (Lucide icon names)
export const CRISIS_TYPE_ICONS: Record<CrisisType, string> = {
  medical: 'heart-pulse',
  fire: 'flame',
  security: 'shield-alert',
  harassment: 'user-x',
  maintenance: 'wrench',
  unknown: 'alert-circle',
};

// Crisis type colors (Tailwind classes)
export const CRISIS_TYPE_COLORS: Record<CrisisType, string> = {
  medical: 'text-red-500 bg-red-500/10 border-red-500/30',
  fire: 'text-orange-500 bg-orange-500/10 border-orange-500/30',
  security: 'text-purple-500 bg-purple-500/10 border-purple-500/30',
  harassment: 'text-pink-500 bg-pink-500/10 border-pink-500/30',
  maintenance: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30',
  unknown: 'text-gray-400 bg-gray-500/10 border-gray-500/30',
};

// Status display labels
export const STATUS_LABELS: Record<IncidentStatus, string> = {
  pending: 'Pending Response',
  assigned: 'Staff Assigned',
  acknowledged: 'Acknowledged',
  en_route: 'Staff En Route',
  on_scene: 'Staff On Scene',
  resolved: 'Resolved',
  escalated_tier1: 'Escalated — Supervisor',
  escalated_tier2: 'Escalated — Emergency Services',
};

// Status colors
export const STATUS_COLORS: Record<IncidentStatus, string> = {
  pending: 'text-yellow-400 bg-yellow-400/10',
  assigned: 'text-blue-400 bg-blue-400/10',
  acknowledged: 'text-cyan-400 bg-cyan-400/10',
  en_route: 'text-indigo-400 bg-indigo-400/10',
  on_scene: 'text-violet-400 bg-violet-400/10',
  resolved: 'text-green-400 bg-green-400/10',
  escalated_tier1: 'text-orange-400 bg-orange-400/10',
  escalated_tier2: 'text-red-400 bg-red-400/10',
};

// Severity display
export const SEVERITY_LABELS: Record<number, string> = {
  1: 'Low',
  2: 'Moderate',
  3: 'Serious',
  4: 'Critical',
  5: 'Life-Threatening',
};

export const SEVERITY_COLORS: Record<number, string> = {
  1: 'text-green-400 bg-green-400/10',
  2: 'text-yellow-400 bg-yellow-400/10',
  3: 'text-orange-400 bg-orange-400/10',
  4: 'text-red-400 bg-red-400/10',
  5: 'text-red-600 bg-red-600/20 animate-pulse',
};

// Staff role labels
export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  nurse: 'Medical / Nurse',
  security: 'Security Officer',
  manager: 'Hotel Manager',
  maintenance: 'Maintenance Tech',
  supervisor: 'Supervisor',
};

// Status flow order (for timeline rendering)
export const STATUS_FLOW: IncidentStatus[] = [
  'pending',
  'assigned',
  'acknowledged',
  'en_route',
  'on_scene',
  'resolved',
];

// Supported languages for multilingual AI
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ja', name: 'Japanese' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
];

// Demo venue ID
export const DEMO_VENUE_ID = 'venue_grandhotel_001';
export const DEMO_HOTEL_NAME = 'The Grand Meridian Hotel';

// API endpoints
export const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:3001';

// Gemini model
export const GEMINI_MODEL = 'gemini-1.5-flash';

// Companion silence detection (ms)
export const COMPANION_SILENCE_THRESHOLD_MS = 30000;
