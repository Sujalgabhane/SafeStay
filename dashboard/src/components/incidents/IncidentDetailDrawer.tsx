import { useState } from 'react';
import { useDashboardStore } from '../../store/dashboardStore';
import { X, User, MapPin, CheckCircle2, Zap, RotateCcw } from 'lucide-react';
import { getCrisisLabel, getStatusLabel, getStatusColor, getSeverityLabel, formatTimestamp, formatTimeAgo, getStaffRoleLabel, STATUS_FLOW } from '../../lib/utils';
import { CountdownTimer } from '../shared/CountdownTimer';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import type { IncidentStatus } from '../../lib/types';

export function IncidentDetailDrawer() {
  const { incidents, selectedIncidentId, setSelectedIncidentId, resolveIncident, forceEscalate, reassignIncident, staff } = useDashboardStore();
  const incident = incidents.find(i => i.incidentId === selectedIncidentId);
  const [resolveNotes, setResolveNotes] = useState('');
  const [showResolveForm, setShowResolveForm] = useState(false);
  const [showReassignForm, setShowReassignForm] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState('');

  if (!incident) return null;
  const isResolved = incident.status === 'resolved';
  const statusIdx = STATUS_FLOW.indexOf(incident.status as IncidentStatus);

  const handleResolve = () => {
    if (!resolveNotes.trim()) { toast.error('Add resolution notes first'); return; }
    resolveIncident(incident.incidentId, resolveNotes);
    toast.success('Incident resolved');
    setShowResolveForm(false); setResolveNotes('');
  };
  const handleReassign = () => {
    const s = staff.find(s => s.staffId === selectedStaffId);
    if (!s) { toast.error('Select a staff member'); return; }
    reassignIncident(incident.incidentId, s.staffId, s.name);
    toast.success(`Reassigned to ${s.name}`);
    setShowReassignForm(false);
  };

  return (
    <div className="w-96 flex flex-col shrink-0" style={{ background: '#111318', borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 mb-0.5 font-mono">{incident.incidentId}</p>
          <h3 className="text-white font-semibold text-sm truncate">{getCrisisLabel(incident.crisisType)}</h3>
        </div>
        <button onClick={() => setSelectedIncidentId(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"><X size={16} /></button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Status */}
        <div className="p-4 space-y-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex flex-wrap gap-2">
            <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', getStatusColor(incident.status))}>{getStatusLabel(incident.status)}</span>
            <span className="text-xs px-2 py-1 rounded-lg font-bold" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
              Sev {incident.severity} — {getSeverityLabel(incident.severity)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <MapPin size={14} className="text-slate-500 shrink-0" />Room {incident.roomNumber} · Floor {incident.floorNumber}
          </div>
          {!isResolved && <CountdownTimer deadline={incident.escalationDeadline} severity={incident.severity} />}
        </div>

        {/* AI Brief */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">AI Staff Brief</p>
          <div className="p-3 rounded-lg text-sm text-slate-200 leading-relaxed" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>{incident.staffBrief}</div>
        </div>

        {/* Key Facts */}
        {incident.keyFacts.length > 0 && (
          <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Facts</p>
            <ul className="space-y-1.5">
              {incident.keyFacts.map((fact, i) => <li key={i} className="flex items-start gap-2 text-sm text-slate-300"><span className="text-red-400 shrink-0">•</span>{fact}</li>)}
            </ul>
          </div>
        )}

        {/* Assigned Staff */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Assigned Staff</p>
          {incident.assignedStaffName ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.2)' }}><User size={16} className="text-blue-400" /></div>
              <div><p className="text-sm font-medium text-white">{incident.assignedStaffName}</p><p className="text-xs text-slate-400">{getStaffRoleLabel(incident.suggestedStaffRole)}</p></div>
            </div>
          ) : <p className="text-sm text-slate-500 italic">Unassigned</p>}
        </div>

        {/* Timeline */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Status Timeline</p>
          <div className="space-y-2">
            {STATUS_FLOW.map((status, i) => {
              const isDone = statusIdx >= i, isCurrent = statusIdx === i;
              const ts: Record<string, string | undefined> = { pending: incident.createdAt, assigned: incident.createdAt, acknowledged: incident.acknowledgedAt, en_route: incident.enRouteAt, on_scene: incident.onSceneAt, resolved: incident.resolvedAt };
              return (
                <div key={status} className="flex items-center gap-3">
                  <div className={clsx('w-5 h-5 rounded-full flex items-center justify-center shrink-0', isDone ? 'bg-green-500/20 border border-green-500/40' : 'bg-white/5 border border-white/10')}>
                    {isDone && <CheckCircle2 size={12} className="text-green-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={clsx('text-xs font-medium', isDone ? 'text-white' : 'text-slate-600')}>{getStatusLabel(status as IncidentStatus)}</p>
                    {ts[status] && isDone && <p className="text-xs text-slate-600">{formatTimeAgo(ts[status]!)}</p>}
                  </div>
                  {isCurrent && <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Companion Transcript */}
        {incident.companionTranscript && incident.companionTranscript.length > 0 && (
          <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">AI Companion Transcript</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {incident.companionTranscript.map((turn, i) => (
                <div key={i} className={clsx('text-xs p-2 rounded-lg', turn.role === 'assistant' ? 'bg-blue-500/10 border border-blue-500/15 text-blue-200' : 'bg-white/5 text-slate-300')}>
                  <p className="font-semibold mb-0.5 text-slate-500">{turn.role === 'assistant' ? '🤖 AI' : '👤 Guest'}</p>{turn.text}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Audit Trail */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Audit Trail</p>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {incident.auditTrail.map((entry, i) => (
              <div key={i} className="flex gap-2 text-xs">
                <div className="w-1 rounded-full shrink-0 mt-1" style={{ background: entry.actorRole === 'staff' ? '#3b82f6' : entry.actorRole === 'admin' ? '#ef4444' : '#6b7280' }} />
                <div><p className="text-slate-300">{entry.action}</p><p className="text-slate-600">{formatTimestamp(entry.timestamp)} · {entry.actorRole}</p></div>
              </div>
            ))}
          </div>
        </div>

        {/* Resolution */}
        {incident.resolutionSummary && (
          <div className="p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Resolution</p>
            <div className="p-3 rounded-lg text-sm text-slate-300" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)' }}>{incident.resolutionSummary}</div>
            {incident.guestRating && <p className="text-xs text-slate-500 mt-2">Guest rating: {'⭐'.repeat(incident.guestRating)}</p>}
          </div>
        )}
      </div>

      {/* Actions */}
      {!isResolved && (
        <div className="p-4 space-y-2 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {showReassignForm ? (
            <div className="space-y-2">
              <select value={selectedStaffId} onChange={e => setSelectedStaffId(e.target.value)} className="w-full px-3 py-2 rounded-lg text-white text-sm outline-none" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-sans)' }}>
                <option value="">Select staff member...</option>
                {staff.map(s => <option key={s.staffId} value={s.staffId}>{s.name} ({s.role})</option>)}
              </select>
              <div className="flex gap-2">
                <button onClick={handleReassign} className="flex-1 py-2 rounded-lg text-xs font-semibold text-white" style={{ background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.3)' }}>Confirm Reassign</button>
                <button onClick={() => setShowReassignForm(false)} className="px-3 py-2 rounded-lg text-xs text-slate-400" style={{ background: 'rgba(255,255,255,0.05)' }}>Cancel</button>
              </div>
            </div>
          ) : showResolveForm ? (
            <div className="space-y-2">
              <textarea value={resolveNotes} onChange={e => setResolveNotes(e.target.value)} placeholder="Add resolution notes..." rows={3} className="w-full px-3 py-2 rounded-lg text-white text-sm resize-none outline-none" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'var(--font-sans)' }} />
              <div className="flex gap-2">
                <button onClick={handleResolve} className="flex-1 py-2 rounded-lg text-xs font-semibold text-white" style={{ background: 'rgba(34,197,94,0.2)', border: '1px solid rgba(34,197,94,0.3)' }}>✓ Mark Resolved</button>
                <button onClick={() => setShowResolveForm(false)} className="px-3 py-2 rounded-lg text-xs text-slate-400" style={{ background: 'rgba(255,255,255,0.05)' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Reassign', icon: <RotateCcw size={14} className="text-blue-400" />, onClick: () => setShowReassignForm(true), bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.15)' },
                { label: 'Escalate', icon: <Zap size={14} className="text-orange-400" />, onClick: () => { forceEscalate(incident.incidentId); toast.success('Force-escalated'); }, bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.15)' },
                { label: 'Resolve', icon: <CheckCircle2 size={14} className="text-green-400" />, onClick: () => setShowResolveForm(true), bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.15)' },
              ].map(({ label, icon, onClick, bg, border }) => (
                <button key={label} onClick={onClick} className="flex flex-col items-center gap-1 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white transition-colors" style={{ background: bg, border: `1px solid ${border}` }}>{icon}{label}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
