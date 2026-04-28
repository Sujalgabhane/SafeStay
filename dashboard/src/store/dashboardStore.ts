import { create } from 'zustand';
import type { Incident, StaffMember } from '../lib/types';
import { MOCK_INCIDENTS, MOCK_STAFF } from '../data/mockData';

interface DashboardState {
  incidents: Incident[];
  selectedIncidentId: string | null;
  setSelectedIncidentId: (id: string | null) => void;
  updateIncident: (id: string, updates: Partial<Incident>) => void;
  resolveIncident: (id: string, notes: string) => void;
  forceEscalate: (id: string) => void;
  reassignIncident: (id: string, staffId: string, staffName: string) => void;
  staff: StaffMember[];
  toggleStaffAvailability: (staffId: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterStatus: string;
  setFilterStatus: (s: string) => void;
  filterCrisisType: string;
  setFilterCrisisType: (t: string) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  incidents: MOCK_INCIDENTS,
  selectedIncidentId: null,
  staff: MOCK_STAFF,
  activeTab: 'incidents',
  sidebarOpen: true,
  searchQuery: '',
  filterStatus: 'all',
  filterCrisisType: 'all',

  setSelectedIncidentId: (id) => set({ selectedIncidentId: id }),

  updateIncident: (id, updates) =>
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.incidentId === id ? { ...inc, ...updates, updatedAt: new Date().toISOString() } : inc
      ),
    })),

  resolveIncident: (id, notes) =>
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.incidentId === id
          ? {
              ...inc, status: 'resolved',
              resolvedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              resolutionSummary: notes,
              auditTrail: [
                ...inc.auditTrail,
                { timestamp: new Date().toISOString(), actorId: 'admin_001', actorRole: 'admin' as const, action: `Resolved by coordinator: ${notes}` },
              ],
            }
          : inc
      ),
    })),

  forceEscalate: (id) =>
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.incidentId === id
          ? {
              ...inc, status: 'escalated_tier2', escalationLevel: 2,
              updatedAt: new Date().toISOString(),
              auditTrail: [
                ...inc.auditTrail,
                { timestamp: new Date().toISOString(), actorId: 'admin_001', actorRole: 'admin' as const, action: 'Force-escalated by coordinator' },
              ],
            }
          : inc
      ),
    })),

  reassignIncident: (id, staffId, staffName) =>
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.incidentId === id
          ? {
              ...inc, assignedStaffId: staffId, assignedStaffName: staffName,
              status: 'assigned', updatedAt: new Date().toISOString(),
              auditTrail: [
                ...inc.auditTrail,
                { timestamp: new Date().toISOString(), actorId: 'admin_001', actorRole: 'admin' as const, action: `Reassigned to ${staffName}`, previousValue: inc.assignedStaffName, newValue: staffName },
              ],
            }
          : inc
      ),
    })),

  toggleStaffAvailability: (staffId) =>
    set((state) => ({
      staff: state.staff.map((s) =>
        s.staffId === staffId ? { ...s, isAvailable: !s.isAvailable } : s
      ),
    })),

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterStatus: (s) => set({ filterStatus: s }),
  setFilterCrisisType: (t) => set({ filterCrisisType: t }),
}));
