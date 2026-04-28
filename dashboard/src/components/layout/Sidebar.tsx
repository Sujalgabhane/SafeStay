import { Shield, LayoutDashboard, BarChart3, Users, ClipboardList, Settings, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import clsx from 'clsx';

const NAV_ITEMS = [
  { id: 'incidents', label: 'Live Incidents', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'audit', label: 'Audit Log', icon: ClipboardList },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { activeTab, setActiveTab, sidebarOpen, setSidebarOpen, incidents } = useDashboardStore();
  const activeCount = incidents.filter(i => i.status !== 'resolved').length;
  const criticalCount = incidents.filter(i => i.severity >= 4 && i.status !== 'resolved').length;

  return (
    <aside className="flex flex-col transition-all duration-300 shrink-0"
      style={{ width: sidebarOpen ? '240px' : '68px', background: '#111318', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

      {/* Logo */}
      <div className="flex items-center gap-3 p-4 h-16 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 0 16px #ef444440' }}>
          <Shield size={18} className="text-white" />
        </div>
        {sidebarOpen && (
          <div className="min-w-0">
            <p className="text-white font-bold text-sm leading-none">SafeStay</p>
            <p className="text-slate-500 text-xs mt-0.5">Command Center</p>
          </div>
        )}
      </div>

      {/* Live status pill */}
      {sidebarOpen && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg flex items-center gap-2"
          style={{
            background: criticalCount > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.08)',
            border: `1px solid ${criticalCount > 0 ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.15)'}`,
          }}>
          <div className={clsx('w-2 h-2 rounded-full animate-pulse', criticalCount > 0 ? 'bg-red-500' : 'bg-green-400')} />
          <span className="text-xs font-medium" style={{ color: criticalCount > 0 ? '#ef4444' : '#22c55e' }}>
            {criticalCount > 0 ? `${criticalCount} critical` : 'All clear'}
          </span>
          <span className="ml-auto text-xs text-slate-500">{activeCount} active</span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 mt-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          const badge = id === 'incidents' && activeCount > 0 ? activeCount : null;
          return (
            <button key={id} onClick={() => setActiveTab(id)} title={!sidebarOpen ? label : undefined}
              className={clsx('w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                isActive ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5')}
              style={isActive ? { background: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.08))', border: '1px solid rgba(239,68,68,0.2)' } : { border: '1px solid transparent' }}>
              <Icon size={18} className={clsx('shrink-0', isActive ? 'text-red-400' : 'text-slate-500 group-hover:text-slate-300')} />
              {sidebarOpen && <span className="truncate">{label}</span>}
              {sidebarOpen && badge && (
                <span className="ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center"
                  style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>{badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Stats mini */}
      {sidebarOpen && (
        <div className="m-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-2 mb-2">
            <Zap size={12} className="text-amber-400" />
            <span className="text-xs text-slate-500 font-medium">Today's Overview</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Total', value: incidents.length, color: '#94a3b8' },
              { label: 'Active', value: activeCount, color: '#f97316' },
              { label: 'Critical', value: criticalCount, color: '#ef4444' },
              { label: 'Resolved', value: incidents.filter(i => i.status === 'resolved').length, color: '#22c55e' },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center py-1">
                <p className="text-lg font-bold leading-none" style={{ color }}>{value}</p>
                <p className="text-xs text-slate-600 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)}
        className="flex items-center justify-center h-10 text-slate-500 hover:text-white transition-colors"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>
    </aside>
  );
}
