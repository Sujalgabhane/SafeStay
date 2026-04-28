// ============================================================
// SafeStay — Utils (dashboard-local copy of shared/utils)
// ============================================================

import type { CrisisType, IncidentStatus, StaffRole } from './types';

const CRISIS_TYPE_LABELS: Record<CrisisType, string> = {
  medical: 'Medical Emergency', fire: 'Fire / Smoke', security: 'Security Threat',
  harassment: 'Harassment / Assault', maintenance: 'Maintenance Issue', unknown: 'Unknown Emergency',
};
const CRISIS_TYPE_COLORS: Record<CrisisType, string> = {
  medical: 'text-pink-400 bg-pink-500/10 border-pink-500/30',
  fire: 'text-orange-400 bg-orange-500/10 border-orange-500/30',
  security: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  harassment: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
  maintenance: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  unknown: 'text-gray-400 bg-gray-500/10 border-gray-500/30',
};
const STATUS_LABELS: Record<IncidentStatus, string> = {
  pending: 'Pending', assigned: 'Assigned', acknowledged: 'Acknowledged',
  en_route: 'En Route', on_scene: 'On Scene', resolved: 'Resolved',
  escalated_tier1: 'Escalated — Supervisor', escalated_tier2: 'Escalated — Emergency Svcs',
};
const STATUS_COLORS: Record<IncidentStatus, string> = {
  pending: 'text-yellow-400 bg-yellow-400/10',
  assigned: 'text-blue-400 bg-blue-400/10',
  acknowledged: 'text-cyan-400 bg-cyan-400/10',
  en_route: 'text-indigo-400 bg-indigo-400/10',
  on_scene: 'text-violet-400 bg-violet-400/10',
  resolved: 'text-green-400 bg-green-400/10',
  escalated_tier1: 'text-orange-400 bg-orange-400/10',
  escalated_tier2: 'text-red-400 bg-red-400/10',
};
const SEVERITY_LABELS: Record<number, string> = { 1:'Low',2:'Moderate',3:'Serious',4:'Critical',5:'Life-Threatening' };
const SEVERITY_COLORS: Record<number, string> = {
  1:'text-green-400 bg-green-400/10', 2:'text-yellow-400 bg-yellow-400/10',
  3:'text-orange-400 bg-orange-400/10', 4:'text-red-400 bg-red-400/10',
  5:'text-red-600 bg-red-600/20 animate-pulse',
};
const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  nurse:'Medical / Nurse', security:'Security Officer', manager:'Hotel Manager',
  maintenance:'Maintenance Tech', supervisor:'Supervisor',
};

export const STATUS_FLOW: IncidentStatus[] = ['pending','assigned','acknowledged','en_route','on_scene','resolved'];

export const getCrisisLabel = (t: CrisisType) => CRISIS_TYPE_LABELS[t] ?? 'Unknown';
export const getCrisisColor = (t: CrisisType) => CRISIS_TYPE_COLORS[t] ?? 'text-gray-400 bg-gray-500/10';
export const getStatusLabel = (s: IncidentStatus) => STATUS_LABELS[s] ?? s;
export const getStatusColor = (s: IncidentStatus) => STATUS_COLORS[s] ?? 'text-gray-400 bg-gray-500/10';
export const getSeverityLabel = (n: number) => SEVERITY_LABELS[n] ?? 'Unknown';
export const getSeverityColor = (n: number) => SEVERITY_COLORS[n] ?? 'text-gray-400 bg-gray-500/10';
export const getStaffRoleLabel = (r: StaffRole) => STAFF_ROLE_LABELS[r] ?? r;

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:true });
}
export function formatTimeAgo(iso: string): string {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (d < 60) return `${d}s ago`;
  if (d < 3600) return `${Math.floor(d/60)}m ago`;
  if (d < 86400) return `${Math.floor(d/3600)}h ago`;
  return formatTimestamp(iso);
}
export function formatDurationSeconds(s: number): string {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s/60), rem = s%60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}
export function getCountdownSeconds(iso: string): number {
  return Math.max(0, Math.floor((new Date(iso).getTime() - Date.now()) / 1000));
}
export function isOverdue(iso: string): boolean { return new Date(iso).getTime() < Date.now(); }
export function truncate(t: string, max=120): string { return t.length <= max ? t : t.substring(0,max).trimEnd()+'…'; }
export function formatRoomLabel(room: string, floor: string): string { return `Room ${room} · Floor ${floor}`; }
export function getStatusStepIndex(s: IncidentStatus): number { return STATUS_FLOW.indexOf(s); }
export function isStatusComplete(cur: IncidentStatus, target: IncidentStatus): boolean {
  return getStatusStepIndex(cur) >= getStatusStepIndex(target);
}
export function severityToColor(n: number): string {
  return ({1:'#22c55e',2:'#eab308',3:'#f97316',4:'#ef4444',5:'#dc2626'} as Record<number,string>)[n] ?? '#6b7280';
}
