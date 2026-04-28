import { useState } from 'react';
import { Settings, Bell, Shield, Timer, Building2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const [tier1, setTier1] = useState(60);
  const [tier2, setTier2] = useState(120);
  const [criticalTier1, setCriticalTier1] = useState(30);
  const [notifications, setNotifications] = useState(true);
  const [autoEscalate, setAutoEscalate] = useState(true);
  const [venue, setVenue] = useState('The Grand Meridian Hotel');

  const handleSave = () => toast.success('Settings saved successfully');

  const ToggleSwitch = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button onClick={() => onChange(!value)}
      className={`w-11 h-6 rounded-full transition-all relative ${value ? 'bg-red-500' : 'bg-slate-700'}`}>
      <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${value ? 'left-6' : 'left-1'}`} />
    </button>
  );

  const Row = ({ label, description, children }: { label: string; description: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
      {children}
    </div>
  );

  const Section = ({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) => (
    <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Icon size={15} className="text-red-400" />
        <p className="text-sm font-semibold text-white">{title}</p>
      </div>
      <div className="px-5">{children}</div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-white font-bold text-lg">Settings</h2>
        <p className="text-slate-400 text-sm mt-0.5">Configure escalation, notifications, and venue details</p>
      </div>

      <Section title="Venue" icon={Building2}>
        <Row label="Hotel Name" description="Display name shown across all interfaces">
          <input value={venue} onChange={e => setVenue(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-white text-sm outline-none w-52"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-sans)' }} />
        </Row>
      </Section>

      <Section title="Escalation Engine" icon={Timer}>
        <Row label="Tier 1 Escalation (seconds)" description="Time before supervisor is notified on no response">
          <div className="flex items-center gap-2">
            <input type="number" value={tier1} onChange={e => setTier1(Number(e.target.value))} min={30} max={300}
              className="w-20 px-3 py-1.5 rounded-lg text-white text-sm text-center outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-mono)' }} />
            <span className="text-xs text-slate-500">secs</span>
          </div>
        </Row>
        <Row label="Tier 2 Escalation (seconds)" description="Time before emergency services contact is prepared">
          <div className="flex items-center gap-2">
            <input type="number" value={tier2} onChange={e => setTier2(Number(e.target.value))} min={60} max={600}
              className="w-20 px-3 py-1.5 rounded-lg text-white text-sm text-center outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-mono)' }} />
            <span className="text-xs text-slate-500">secs</span>
          </div>
        </Row>
        <Row label="Critical (Sev 5) Tier 1" description="Faster escalation for life-threatening incidents">
          <div className="flex items-center gap-2">
            <input type="number" value={criticalTier1} onChange={e => setCriticalTier1(Number(e.target.value))} min={15} max={120}
              className="w-20 px-3 py-1.5 rounded-lg text-white text-sm text-center outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-mono)' }} />
            <span className="text-xs text-slate-500">secs</span>
          </div>
        </Row>
        <Row label="Auto-Escalation" description="Automatically escalate when thresholds are exceeded">
          <ToggleSwitch value={autoEscalate} onChange={setAutoEscalate} />
        </Row>
      </Section>

      <Section title="Notifications" icon={Bell}>
        <Row label="FCM Push Notifications" description="Send push notifications to staff devices">
          <ToggleSwitch value={notifications} onChange={setNotifications} />
        </Row>
      </Section>

      <Section title="Security" icon={Shield}>
        <Row label="Role-Based Access" description="Firebase Auth role enforcement" >
          <span className="text-xs px-2 py-1 rounded-lg font-medium text-green-400" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>Active</span>
        </Row>
        <Row label="Audit Logging" description="Immutable audit trail for all sensitive actions">
          <span className="text-xs px-2 py-1 rounded-lg font-medium text-green-400" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>Active</span>
        </Row>
      </Section>

      <button onClick={handleSave}
        className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all"
        style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', boxShadow: '0 0 20px #ef444430' }}>
        <Save size={16} />Save Settings
      </button>
    </div>
  );
}
