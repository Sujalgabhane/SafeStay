// ============================================================
// SafeStay — Shared Utility Functions
// ============================================================

import type { CrisisType, IncidentStatus, StaffRole } from '../types';
import {
  CRISIS_TYPE_LABELS,
  CRISIS_TYPE_COLORS,
  STATUS_LABELS,
  STATUS_COLORS,
  SEVERITY_LABELS,
  SEVERITY_COLORS,
  STAFF_ROLE_LABELS,
  STATUS_FLOW,
} from '../constants';

// --- Time Formatting ---

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTimeAgo(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);

  if (diffSecs < 60) return `${diffSecs}s ago`;
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return formatTimestamp(isoString);
}

export function formatDurationSeconds(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hours}h ${remainMins}m`;
}

export function getCountdownSeconds(deadlineIso: string): number {
  const deadline = new Date(deadlineIso).getTime();
  const now = Date.now();
  const diff = Math.max(0, Math.floor((deadline - now) / 1000));
  return diff;
}

export function isOverdue(deadlineIso: string): boolean {
  return new Date(deadlineIso).getTime() < Date.now();
}

// --- Crisis / Status / Severity Helpers ---

export function getCrisisLabel(type: CrisisType): string {
  return CRISIS_TYPE_LABELS[type] ?? 'Unknown';
}

export function getCrisisColor(type: CrisisType): string {
  return CRISIS_TYPE_COLORS[type] ?? 'text-gray-400 bg-gray-500/10 border-gray-500/30';
}

export function getStatusLabel(status: IncidentStatus): string {
  return STATUS_LABELS[status] ?? status;
}

export function getStatusColor(status: IncidentStatus): string {
  return STATUS_COLORS[status] ?? 'text-gray-400 bg-gray-500/10';
}

export function getSeverityLabel(severity: number): string {
  return SEVERITY_LABELS[severity] ?? 'Unknown';
}

export function getSeverityColor(severity: number): string {
  return SEVERITY_COLORS[severity] ?? 'text-gray-400 bg-gray-500/10';
}

export function getStaffRoleLabel(role: StaffRole): string {
  return STAFF_ROLE_LABELS[role] ?? role;
}

// --- Status Flow Helpers ---

export function getStatusStepIndex(status: IncidentStatus): number {
  return STATUS_FLOW.indexOf(status);
}

export function isStatusComplete(
  current: IncidentStatus,
  target: IncidentStatus
): boolean {
  return getStatusStepIndex(current) >= getStatusStepIndex(target);
}

export function getNextStatus(current: IncidentStatus): IncidentStatus | null {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

// --- Severity Helpers ---

export function isCritical(severity: number): boolean {
  return severity >= 4;
}

export function isLifeThreatening(severity: number): boolean {
  return severity === 5;
}

export function severityToColor(severity: number): string {
  const map: Record<number, string> = {
    1: '#22c55e',
    2: '#eab308',
    3: '#f97316',
    4: '#ef4444',
    5: '#dc2626',
  };
  return map[severity] ?? '#6b7280';
}

// --- ID Generation ---

export function generateIncidentId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `INC-${ts}-${rand}`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;
}

// --- Validation ---

export function isValidCrisisType(value: string): value is CrisisType {
  return ['medical', 'fire', 'security', 'harassment', 'maintenance', 'unknown'].includes(value);
}

export function isValidStaffRole(value: string): value is StaffRole {
  return ['nurse', 'security', 'manager', 'maintenance', 'supervisor'].includes(value);
}

export function isValidSeverity(value: number): boolean {
  return [1, 2, 3, 4, 5].includes(value);
}

// --- Incident Analytics ---

export function calculateResponseTime(
  createdAt: string,
  acknowledgedAt?: string
): number | null {
  if (!acknowledgedAt) return null;
  return Math.floor(
    (new Date(acknowledgedAt).getTime() - new Date(createdAt).getTime()) / 1000
  );
}

export function calculateResolutionTime(
  createdAt: string,
  resolvedAt?: string
): number | null {
  if (!resolvedAt) return null;
  return Math.floor(
    (new Date(resolvedAt).getTime() - new Date(createdAt).getTime()) / 1000
  );
}

// --- Truncation ---

export function truncate(text: string, maxLength = 120): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '…';
}

// --- Floor / Room Parsing ---

export function formatRoomLabel(roomNumber: string, floorNumber: string): string {
  return `Room ${roomNumber} · Floor ${floorNumber}`;
}
