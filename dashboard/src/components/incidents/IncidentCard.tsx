import { getCrisisLabel, getStatusLabel, getStatusColor, getSeverityColor, formatTimeAgo, formatRoomLabel } from '../../lib/utils';
import type { Incident } from '../../lib/types';
import { CountdownTimer } from '../shared/CountdownTimer';
import { useDashboardStore } from '../../store/dashboardStore';
import clsx from 'clsx';
import { HeartPulse, Flame, ShieldAlert, UserX, Wrench, AlertCircle, Clock, User, ChevronRight, Mic, Type, Hand } from 'lucide-react';

const CRISIS_ICONS: Record<string, React.ElementType> = {
  medical: HeartPulse, fire: Flame, security: ShieldAlert,
  harassment: UserX, maintenance: Wrench, unknown: AlertCircle,
};
const CRISIS_ACCENT: Record<string, string> = {
  medical: '#ec4899', fire: '#f97316', security: '#a855f7',
  harassment: '#f43f5e', maintenance: '#eab308', unknown: '#6b7280',
};
const INPUT_ICONS: Record<string, React.ElementType> = { voice: Mic, text: Type, button: Hand };

export function IncidentCard({ incident }: { incident: Incident }) {
  const { setSelectedIncidentId, selectedIncidentId } = useDashboardStore();
  const Icon = CRISIS_ICONS[incident.crisisType] ?? AlertCircle;
  const InputIcon = INPUT_ICONS[incident.guestInputType] ?? Type;
  const accent = CRISIS_ACCENT[incident.crisisType] ?? '#6b7280';
  const isSelected = selectedIncidentId === incident.incidentId;
  const isActive = incident.status !== 'resolved';
  const showTimer = isActive && ['pending', 'assigned', 'escalated_tier1'].includes(incident.status);

  return (
    <div
      onClick={() => setSelectedIncidentId(incident.incidentId)}
      className={clsx('p-4 rounded-xl cursor-pointer transition-all duration-200 card-hover', incident.severity === 5 && isActive ? 'pulse-emergency' : '')}
      style={{
        background: isSelected ? `linear-gradient(135deg, ${accent}15, ${accent}08)` : 'linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))',
        border: `1px solid ${isSelected ? `${accent}35` : 'rgba(255,255,255,0.07)'}`,
      }}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
          style={{ background: `${accent}18`, border: `1px solid ${accent}25` }}>
          <Icon size={20} style={{ color: accent }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-white">{getCrisisLabel(incident.crisisType)}</span>
            <span className={clsx('text-xs px-1.5 py-0.5 rounded-md font-bold', getSeverityColor(incident.severity))}>S{incident.severity}</span>
            <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', getStatusColor(incident.status))}>{getStatusLabel(incident.status)}</span>
            <span className="ml-auto text-slate-500"><InputIcon size={12} /></span>
          </div>
          <p className="text-sm text-slate-300 mt-1">{formatRoomLabel(incident.roomNumber, incident.floorNumber)}</p>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{incident.staffBrief}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="flex items-center gap-1 text-xs text-slate-500"><Clock size={11} />{formatTimeAgo(incident.createdAt)}</span>
            {incident.assignedStaffName && (
              <span className="flex items-center gap-1 text-xs text-slate-400"><User size={11} />{incident.assignedStaffName}</span>
            )}
            {showTimer && (
              <div className="ml-auto">
                <CountdownTimer deadline={incident.escalationDeadline} severity={incident.severity} compact />
              </div>
            )}
          </div>
        </div>
        <ChevronRight size={16} className={clsx('shrink-0 mt-1', isSelected ? 'text-white' : 'text-slate-600')} />
      </div>
    </div>
  );
}
