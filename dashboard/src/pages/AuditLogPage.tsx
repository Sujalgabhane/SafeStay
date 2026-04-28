import { useDashboardStore } from '../store/dashboardStore';
import { formatTimestamp } from '../lib/utils';
import { Shield, User, Bot } from 'lucide-react';
import clsx from 'clsx';

export function AuditLogPage() {
  const { incidents } = useDashboardStore();

  const allEntries = incidents
    .flatMap(inc => inc.auditTrail.map(e => ({ ...e, incidentId: inc.incidentId, crisisType: inc.crisisType, room: inc.roomNumber })))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getRoleIcon = (role: string) => {
    if (role === 'system') return <Bot size={12} className="text-slate-400" />;
    if (role === 'staff') return <User size={12} className="text-blue-400" />;
    return <Shield size={12} className="text-red-400" />;
  };

  const getRoleColor = (role: string) => {
    if (role === 'system') return '#6b7280';
    if (role === 'staff') return '#3b82f6';
    return '#ef4444';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white font-bold text-lg">Audit Log</h2>
        <p className="text-slate-400 text-sm mt-0.5">Immutable record of all system and user actions · {allEntries.length} total entries</p>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['Timestamp', 'Incident', 'Room', 'Actor', 'Role', 'Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-slate-500 font-medium uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allEntries.map((entry, i) => (
                <tr key={i} className="hover:bg-white/[0.015] transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td className="px-4 py-3 text-xs text-slate-500 font-mono whitespace-nowrap">{formatTimestamp(entry.timestamp)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono text-slate-400">{entry.incidentId}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{entry.room}</td>
                  <td className="px-4 py-3 text-xs text-slate-300 font-mono">{entry.actorId}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {getRoleIcon(entry.actorRole)}
                      <span className="text-xs capitalize" style={{ color: getRoleColor(entry.actorRole) }}>{entry.actorRole}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-200">{entry.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
