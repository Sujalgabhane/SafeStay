import { useDashboardStore } from '../store/dashboardStore';
import { IncidentCard } from '../components/incidents/IncidentCard';
import { Filter } from 'lucide-react';
import clsx from 'clsx';
import type { IncidentStatus, CrisisType } from '../lib/types';

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'acknowledged', label: 'Ack\'d' },
  { value: 'en_route', label: 'En Route' },
  { value: 'on_scene', label: 'On Scene' },
  { value: 'escalated_tier1', label: 'Escalated' },
  { value: 'resolved', label: 'Resolved' },
];

const TYPE_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'All Types' },
  { value: 'medical', label: '🩺 Medical' },
  { value: 'fire', label: '🔥 Fire' },
  { value: 'security', label: '🛡️ Security' },
  { value: 'harassment', label: '⚠️ Harassment' },
  { value: 'maintenance', label: '🔧 Maint.' },
  { value: 'unknown', label: '❓ Unknown' },
];

export function LiveIncidentsPage() {
  const { incidents, searchQuery, filterStatus, setFilterStatus, filterCrisisType, setFilterCrisisType } = useDashboardStore();

  const filtered = incidents
    .filter(i => filterStatus === 'all' || i.status === filterStatus)
    .filter(i => filterCrisisType === 'all' || i.crisisType === filterCrisisType)
    .filter(i => !searchQuery || [i.roomNumber, i.floorNumber, i.incidentId, i.staffBrief, i.crisisType]
      .some(v => v?.toLowerCase().includes(searchQuery.toLowerCase())))
    .sort((a, b) => b.severity !== a.severity ? b.severity - a.severity : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const activeCount = incidents.filter(i => i.status !== 'resolved').length;
  const criticalCount = incidents.filter(i => i.severity >= 4 && i.status !== 'resolved').length;
  const resolvedCount = incidents.filter(i => i.status === 'resolved').length;

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Incidents', value: incidents.length, color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', border: '#94a3b818' },
          { label: 'Active Now', value: activeCount, color: '#f97316', bg: 'rgba(249,115,22,0.08)', border: '#f9731618' },
          { label: 'Critical', value: criticalCount, color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: '#ef444418', pulse: criticalCount > 0 },
          { label: 'Resolved Today', value: resolvedCount, color: '#22c55e', bg: 'rgba(34,197,94,0.08)', border: '#22c55e18' },
        ].map(({ label, value, color, bg, border, pulse }) => (
          <div key={label} className={clsx('px-4 py-3 rounded-xl', pulse ? 'pulse-emergency' : '')}
            style={{ background: bg, border: `1px solid ${border}` }}>
            <p className="text-2xl font-bold leading-none" style={{ color }}>{value}</p>
            <p className="text-xs text-slate-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <Filter size={13} className="text-slate-500 shrink-0" />
        <div className="flex gap-1 flex-wrap">
          {STATUS_FILTERS.map(({ value, label }) => (
            <button key={value} onClick={() => setFilterStatus(value)}
              className={clsx('px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                filterStatus === value
                  ? 'text-white bg-red-500/20 border border-red-500/30'
                  : 'text-slate-400 bg-white/5 border border-white/5 hover:text-white')}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 flex-wrap ml-auto">
          {TYPE_FILTERS.slice(1).map(({ value, label }) => (
            <button key={value} onClick={() => setFilterCrisisType(filterCrisisType === value ? 'all' : value)}
              className={clsx('px-2 py-1 rounded-lg text-xs transition-colors',
                filterCrisisType === value
                  ? 'text-white bg-white/15 border border-white/20'
                  : 'text-slate-500 border border-white/5 hover:text-slate-300')}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto space-y-2 min-h-0 pb-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <p className="text-4xl mb-3">✅</p>
            <p className="text-slate-400 font-medium">No incidents found</p>
            <p className="text-slate-600 text-sm mt-1">
              {searchQuery ? 'Try adjusting your search' : 'All clear for this filter'}
            </p>
          </div>
        ) : (
          filtered.map(incident => <IncidentCard key={incident.incidentId} incident={incident} />)
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-600 shrink-0">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        Live · {filtered.length} of {incidents.length} incidents shown
      </div>
    </div>
  );
}
