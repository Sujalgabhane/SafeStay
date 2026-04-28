import { useDashboardStore } from '../store/dashboardStore';
import { getStaffRoleLabel, formatTimeAgo } from '../lib/utils';
import { User, MapPin, CheckCircle2, XCircle, Briefcase } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const ROLE_COLORS: Record<string, string> = {
  nurse: '#ec4899', security: '#a855f7', manager: '#3b82f6',
  maintenance: '#eab308', supervisor: '#ef4444',
};

export function StaffPage() {
  const { staff, toggleStaffAvailability, incidents } = useDashboardStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white font-bold text-lg">Staff Management</h2>
        <p className="text-slate-400 text-sm mt-0.5">
          {staff.filter(s => s.isAvailable).length} available · {staff.filter(s => !s.isAvailable).length} on duty
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {['nurse','security','manager','maintenance','supervisor'].map(role => {
          const count = staff.filter(s => s.role === role).length;
          const avail = staff.filter(s => s.role === role && s.isAvailable).length;
          return (
            <div key={role} className="px-4 py-3 rounded-xl text-center"
              style={{ background: `${ROLE_COLORS[role]}10`, border: `1px solid ${ROLE_COLORS[role]}20` }}>
              <p className="text-xl font-bold leading-none" style={{ color: ROLE_COLORS[role] }}>{avail}/{count}</p>
              <p className="text-xs text-slate-400 mt-1 capitalize">{getStaffRoleLabel(role as 'nurse')}</p>
            </div>
          );
        })}
      </div>

      {/* Staff grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {staff.map(member => {
          const currentIncident = member.currentIncidentId
            ? incidents.find(i => i.incidentId === member.currentIncidentId)
            : null;
          const accent = ROLE_COLORS[member.role] ?? '#6b7280';

          return (
            <div key={member.staffId} className="p-4 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-lg font-bold"
                  style={{ background: `${accent}15`, border: `1px solid ${accent}25`, color: accent }}>
                  {member.name.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white truncate">{member.name}</p>
                    <div className={clsx('w-2 h-2 rounded-full shrink-0', member.isAvailable ? 'bg-green-400' : 'bg-orange-400')} />
                  </div>
                  <p className="text-xs mt-0.5 font-medium" style={{ color: accent }}>{getStaffRoleLabel(member.role)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{member.email}</p>

                  {/* Location */}
                  {member.location && (
                    <p className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                      <MapPin size={10} />Floor {member.location.floor} · Updated {formatTimeAgo(member.location.lastUpdated)}
                    </p>
                  )}

                  {/* Current incident */}
                  {currentIncident && (
                    <div className="mt-2 px-2 py-1.5 rounded-lg text-xs"
                      style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                      <span className="text-red-400 font-medium">On duty: </span>
                      <span className="text-slate-300">Room {currentIncident.roomNumber} · {currentIncident.crisisType}</span>
                    </div>
                  )}
                </div>

                {/* Availability toggle */}
                <button
                  onClick={() => {
                    toggleStaffAvailability(member.staffId);
                    toast.success(`${member.name} marked as ${member.isAvailable ? 'unavailable' : 'available'}`);
                  }}
                  className={clsx('shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                    member.isAvailable
                      ? 'text-green-400 hover:bg-green-500/10'
                      : 'text-orange-400 hover:bg-orange-500/10'
                  )}
                  style={{ border: `1px solid ${member.isAvailable ? 'rgba(34,197,94,0.2)' : 'rgba(249,115,22,0.2)'}` }}>
                  {member.isAvailable ? <><CheckCircle2 size={12} />Available</> : <><Briefcase size={12} />On Duty</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
