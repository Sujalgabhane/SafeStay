import { Search, Bell, RefreshCw, User } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import { useState, useEffect } from 'react';

export function TopBar() {
  const { searchQuery, setSearchQuery, incidents, activeTab } = useDashboardStore();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const criticalActive = incidents.filter(i => i.severity === 5 && i.status !== 'resolved');
  const pageTitles: Record<string, string> = {
    incidents: 'Live Incidents', analytics: 'Analytics & Reports',
    staff: 'Staff Management', audit: 'Audit Log', settings: 'Settings',
  };

  return (
    <header className="h-16 flex items-center gap-4 px-6 shrink-0"
      style={{ background: '#111318', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="min-w-0">
        <h2 className="text-white font-semibold text-sm">{pageTitles[activeTab] ?? 'Dashboard'}</h2>
        <p className="text-slate-500 text-xs">
          {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          {' · '}
          <span className="font-mono">{time.toLocaleTimeString('en-US', { hour12: false })}</span>
        </p>
      </div>

      <div className="flex-1 max-w-sm relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search incidents, rooms..."
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg text-white outline-none transition-all"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', fontFamily: 'var(--font-sans)' }}
          onFocus={e => (e.target.style.borderColor = 'rgba(239,68,68,0.4)')}
          onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')} />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {criticalActive.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg animate-pulse"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-xs font-semibold text-red-400">{criticalActive.length} CRITICAL</span>
          </div>
        )}
        <button className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
          <Bell size={18} />
          {criticalActive.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />}
        </button>
        <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
          <RefreshCw size={18} />
        </button>
        <div className="flex items-center gap-2 pl-3 ml-1" style={{ borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
            <User size={14} className="text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-white leading-none">Admin</p>
            <p className="text-xs text-slate-500">Coordinator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
