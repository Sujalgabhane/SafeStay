import { useDashboardStore } from '../../store/dashboardStore';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { LiveIncidentsPage } from '../../pages/LiveIncidentsPage';
import { AnalyticsPage } from '../../pages/AnalyticsPage';
import { StaffPage } from '../../pages/StaffPage';
import { AuditLogPage } from '../../pages/AuditLogPage';
import { SettingsPage } from '../../pages/SettingsPage';
import { IncidentDetailDrawer } from '../incidents/IncidentDetailDrawer';

export function DashboardLayout() {
  const { activeTab, selectedIncidentId, sidebarOpen } = useDashboardStore();

  const renderPage = () => {
    switch (activeTab) {
      case 'incidents': return <LiveIncidentsPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'staff': return <StaffPage />;
      case 'audit': return <AuditLogPage />;
      case 'settings': return <SettingsPage />;
      default: return <LiveIncidentsPage />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0a0b0e' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <TopBar />
        <main className="flex-1 overflow-auto p-6">
          {renderPage()}
        </main>
      </div>
      {selectedIncidentId && <IncidentDetailDrawer />}
    </div>
  );
}
