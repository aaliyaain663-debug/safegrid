import { useEffect, useState } from 'react';
import {
  Clock,
  MapPin,
  Phone,
  Save,
  User,
  X,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { INCIDENT_STATUSES, PRIORITY_LEVELS } from '../../utils/constants';
import { formatCoords, formatDateTime, formatRelativeTime } from '../../utils/formatters';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../common/Badges';
import { StatusStepper } from '../common/StatusStepper';
import { LocationPickerMap } from '../map/LocationPickerMap';

export function IncidentDetailModal({ incident, isResponder = false, onClose, onSave }) {
  const [status, setStatus] = useState(incident?.status || 'Pending');
  const [priority, setPriority] = useState(incident?.priority || 'High');
  const [notes, setNotes] = useState(incident?.response_notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (incident) {
      setStatus(incident.status);
      setPriority(incident.priority);
      setNotes(incident.response_notes || '');
      setError('');
    }
  }, [incident]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!incident) return null;

  const coordStr = formatCoords(incident.latitude, incident.longitude);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!onSave) return;
    setSaving(true);
    setError('');
    try {
      await onSave(incident.id, { status, priority, response_notes: notes.trim() });
      onClose?.();
    } catch (err) {
      setError(err.message || 'Failed to save incident update.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="animate-fade-in-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#081529] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-cyan-400">
                {incident.incident_code}
              </span>
              {incident.is_demo && (
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                  SIMULATED DEMO
                </span>
              )}
            </div>
            <h2 className="mt-1 text-lg font-bold text-white">{incident.category}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <CategoryBadge category={incident.category} size="xs" />
              <PriorityBadge priority={incident.priority} size="xs" />
              <StatusBadge status={incident.status} size="xs" />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Stepper */}
          <div className="rounded-2xl border border-slate-800 bg-[#040b18]/60 p-4">
            <StatusStepper currentStatus={incident.status} />
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Incident Description
            </h3>
            <p className="mt-1.5 rounded-xl border border-slate-800 bg-[#040b18]/50 p-3.5 text-sm leading-relaxed text-slate-200">
              {incident.description}
            </p>
          </div>

          {/* Metadata grid */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-[#040b18]/50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                Reported Location
              </p>
              <p className="mt-1 text-sm font-medium text-white">{incident.location_description}</p>
              {coordStr && (
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-cyan-300">{coordStr}</span>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${incident.latitude}&mlon=${incident.longitude}#map=16/${incident.latitude}/${incident.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400 hover:underline"
                  >
                    Open Map <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#040b18]/50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                Timeline
              </p>
              <p className="mt-1 text-sm font-medium text-white">{formatDateTime(incident.created_at)}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Reported {formatRelativeTime(incident.created_at)} · Updated {formatRelativeTime(incident.updated_at)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#040b18]/50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <User className="h-3.5 w-3.5 text-cyan-400" />
                Reporter
              </p>
              <p className="mt-1 text-sm font-medium text-white">{incident.reporter_name || 'Citizen Reporter'}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#040b18]/50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Phone className="h-3.5 w-3.5 text-cyan-400" />
                Contact Number
              </p>
              <p className="mt-1 text-sm font-medium text-white">{incident.reporter_phone || 'Not provided'}</p>
            </div>
          </div>

          {/* Embedded Map Preview */}
          {coordStr && (
            <LocationPickerMap
              coords={{ lat: incident.latitude, lng: incident.longitude }}
              height="200px"
            />
          )}

          {/* Citizen View: Response Notes */}
          {!isResponder && (
            <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.06] p-4">
              <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                <CheckCircle2 className="h-4 w-4" />
                Responder Notes & Updates
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {incident.response_notes?.trim()
                  ? incident.response_notes
                  : 'No responder notes posted yet. You will be notified as soon as a responder updates this incident.'}
              </p>
            </div>
          )}

          {/* Responder View: Controls */}
          {isResponder && (
            <form id="responder-update-form" onSubmit={handleSave} className="space-y-4 rounded-2xl border border-cyan-500/25 bg-[#040b18]/70 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                Update Response Status & Notes
              </h3>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Incident Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="sg-input"
                  >
                    {INCIDENT_STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Priority Level
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="sg-input"
                  >
                    {PRIORITY_LEVELS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Response Notes (visible to citizen)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Ambulance dispatched, ETA 5 minutes. Stay on the line."
                  className="sg-input resize-none"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            Close
          </button>
          {isResponder && (
            <button
              type="submit"
              form="responder-update-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-sm font-bold text-[#040b18] transition hover:bg-cyan-400 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Update'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
