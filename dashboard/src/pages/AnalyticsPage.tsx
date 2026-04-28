import { MOCK_ANALYTICS } from '../data/mockData';
import { useDashboardStore } from '../store/dashboardStore';
import { getCrisisLabel, formatDurationSeconds } from '../lib/utils';
import type { CrisisType } from '../lib/types';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import clsx from 'clsx';

const COLORS = { medical: '#ec4899', fire: '#f97316', security: '#a855f7', harassment: '#f43f5e', maintenance: '#eab308', unknown: '#6b7280' };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const tooltipStyle = {
  backgroundColor: '#161921',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '8px',
  color: '#f1f5f9',
  fontSize: '12px',
};

export function AnalyticsPage() {
  const { incidents } = useDashboardStore();
  const analytics = MOCK_ANALYTICS;

  // Crisis type distribution
  const crisisData = Object.entries(
    analytics.reduce((acc, r) => ({ ...acc, [r.crisisType]: (acc[r.crisisType] ?? 0) + 1 }), {} as Record<string, number>)
  ).map(([name, value]) => ({ name: getCrisisLabel(name as CrisisType), value, color: COLORS[name as CrisisType] ?? '#6b7280' }));

  // Response time by role
  const responseByRole = Object.entries(
    analytics.reduce((acc, r) => {
      if (!acc[r.staffRole]) acc[r.staffRole] = { total: 0, count: 0 };
      if (r.responseTimeSeconds) { acc[r.staffRole].total += r.responseTimeSeconds; acc[r.staffRole].count++; }
      return acc;
    }, {} as Record<string, { total: number; count: number }>)
  ).map(([role, { total, count }]) => ({ role, avgSeconds: count > 0 ? Math.round(total / count) : 0 }));

  // Floor risk heatmap data
  const floorData = Object.entries(
    analytics.reduce((acc, r) => ({ ...acc, [r.floorNumber]: (acc[r.floorNumber] ?? 0) + 1 }), {} as Record<string, number>)
  ).map(([floor, count]) => ({ floor: `Floor ${floor}`, count })).sort((a, b) => b.count - a.count);

  // Incidents by day of week
  const dayData = DAYS.map((day, i) => ({
    day, incidents: analytics.filter(r => r.dayOfWeek === i).length,
  }));

  // Stats
  const totalResolved = analytics.length;
  const avgResponse = Math.round(analytics.reduce((s, r) => s + (r.responseTimeSeconds ?? 0), 0) / totalResolved);
  const escalationRate = Math.round((analytics.filter(r => r.wasEscalated).length / totalResolved) * 100);
  const avgRating = (analytics.reduce((s, r) => s + (r.guestRating ?? 0), 0) / analytics.filter(r => r.guestRating).length).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white font-bold text-lg">Analytics & Reports</h2>
        <p className="text-slate-400 text-sm mt-0.5">Last 7 days · The Grand Meridian Hotel</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Resolved', value: totalResolved, sub: 'incidents', color: '#22c55e' },
          { label: 'Avg Response Time', value: formatDurationSeconds(avgResponse), sub: 'acknowledge time', color: '#3b82f6' },
          { label: 'Escalation Rate', value: `${escalationRate}%`, sub: 'of all incidents', color: '#f97316' },
          { label: 'Avg Guest Rating', value: `${avgRating} ⭐`, sub: 'satisfaction score', color: '#eab308' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="px-5 py-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <p className="text-xs text-slate-400 mb-1">{label}</p>
            <p className="text-2xl font-bold leading-none" style={{ color }}>{value}</p>
            <p className="text-xs text-slate-600 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Incident types pie */}
        <div className="p-5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p className="text-sm font-semibold text-white mb-4">Incident Types</p>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={160}>
              <PieChart>
                <Pie data={crisisData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                  {crisisData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {crisisData.map(({ name, value, color }) => (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                    <span className="text-xs text-slate-300">{name}</span>
                  </div>
                  <span className="text-xs font-semibold text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Incidents by day of week */}
        <div className="p-5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p className="text-sm font-semibold text-white mb-4">Incidents by Day of Week</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={dayData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="incidents" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Response time by role */}
        <div className="p-5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p className="text-sm font-semibold text-white mb-4">Avg Response Time by Role (seconds)</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={responseByRole} layout="vertical" margin={{ top: 0, right: 16, left: 60, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="role" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}s`, 'Avg Response']} />
              <Bar dataKey="avgSeconds" fill="#3b82f6" radius={[0, 4, 4, 0]} opacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Floor risk */}
        <div className="p-5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p className="text-sm font-semibold text-white mb-4">Floor Risk Heatmap</p>
          <div className="space-y-2">
            {floorData.map(({ floor, count }) => {
              const pct = (count / Math.max(...floorData.map(f => f.count))) * 100;
              return (
                <div key={floor} className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 w-16 shrink-0">{floor}</span>
                  <div className="flex-1 h-5 rounded-lg overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div className="h-full rounded-lg transition-all duration-500" style={{ width: `${pct}%`, background: pct > 60 ? '#ef4444' : pct > 30 ? '#f97316' : '#3b82f6' }} />
                  </div>
                  <span className="text-xs font-semibold text-white w-4">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent resolved incidents table */}
      <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-sm font-semibold text-white">Resolved Incidents Log</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {['Date', 'Type', 'Floor', 'Room', 'Severity', 'Response', 'Resolution', 'Rating'].map(h => (
                  <th key={h} className="px-4 py-2 text-left text-xs text-slate-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {analytics.map((r) => (
                <tr key={r.analyticsId} className="hover:bg-white/[0.02] transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td className="px-4 py-2.5 text-xs text-slate-400 font-mono">{r.date}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-200">{getCrisisLabel(r.crisisType)}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-400">{r.floorNumber}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-400">{r.roomNumber}</td>
                  <td className="px-4 py-2.5"><span className="text-xs font-bold px-1.5 py-0.5 rounded-md" style={{ background: ['','rgba(34,197,94,0.1)','rgba(234,179,8,0.1)','rgba(249,115,22,0.1)','rgba(239,68,68,0.1)','rgba(220,38,38,0.15)'][r.severity], color: ['','#22c55e','#eab308','#f97316','#ef4444','#dc2626'][r.severity] }}>S{r.severity}</span></td>
                  <td className="px-4 py-2.5 text-xs text-slate-400">{r.responseTimeSeconds ? `${r.responseTimeSeconds}s` : '—'}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-400">{r.resolutionTimeSeconds ? formatDurationSeconds(r.resolutionTimeSeconds) : '—'}</td>
                  <td className="px-4 py-2.5 text-xs">{r.guestRating ? '⭐'.repeat(r.guestRating) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
