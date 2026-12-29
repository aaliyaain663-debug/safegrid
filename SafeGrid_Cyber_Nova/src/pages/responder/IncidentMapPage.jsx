import { useMemo, useState } from 'react';
import { Clock, MapPin, Save, X } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { useToast } from '../../context/ToastContext';
import { EMERGENCY_CATEGORIES, INCIDENT_STATUSES } from '../../utils/constants';
import { formatCoords, formatDateTime, formatRelativeTime } from '../../utils/formatters';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { IncidentMap } from '../../components/map/IncidentMap';

export function IncidentMapPage() {
  const { incidents, updateIncident } = useIncidents();
  const { addToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [draftStatus, setDraftStatus] = useState('Pending');
  const [draftNotes, setDraftNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () =>
      incidents.filter((i) => {
        if (statusFilter !== 'All' && i.status !== statusFilter) return false;
        if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
        return true;
      }),
    [incidents, statusFilter, categoryFilter]
  );

  const mappableCount = filtered.filter(
    (i) => typeof i.latitude === 'number' && typeof i.longitude === 'number'
  ).length;

  const selected = incidents.find((i) => i.id === selectedId) || null;

  const selectIncident = (inc) => {
    setSelectedId(inc.id);
    setDraftStatus(inc.status);
    setDraftNotes(inc.response_notes || '');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await updateIncident(selected.id, {
        status: draftStatus,
        response_notes: draftNotes.trim(),
      });
      addToast({
        type: 'success',
        title: `${updated.incident_code} updated`,
        message: `Status changed to ${updated.status}.`,
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Update failed', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Interactive Incident Map
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Displaying {mappableCount} geolocated incident{mappableCount === 1 ? '' : 's'} out of{' '}
            {filtered.length} filtered reports. Click any marker or list card to manage.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sg-input w-auto py-2 text-xs"
          >
            <option value="All">All Categories</option>
            {EMERGENCY_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="sg-input w-auto py-2 text-xs"
          >
            <option value="All">All Statuses</option>
            {INCIDENT_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Map Column */}
        <div className="lg:col-span-8">
          <IncidentMap
            incidents={filtered}
            selectedId={selectedId}
            onSelectIncident={selectIncident}
            height="600px"
          />
        </div>

        {/* Right Panel: Selected Inspector OR Incident Queue */}
        <div className="sg-card flex h-[600px] flex-col overflow-hidden rounded-2xl lg:col-span-4">
          {selected ? (
            <div className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-2 border-b border-slate-800 px-4 py-3.5">
                <div>
                  <span className="font-mono text-xs font-semibold text-cyan-400">
                    {selected.incident_code}
                  </span>
                  <h2 className="text-base font-bold text-white">{selected.category}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Back to list"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  <CategoryBadge category={selected.category} size="xs" />
                  <PriorityBadge priority={selected.priority} size="xs" />
                  <StatusBadge status={selected.status} size="xs" />
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Description</p>
                  <p className="mt-1 leading-relaxed text-slate-200">{selected.description}</p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#040b18]/65 p-3">
                  <p className="flex items-center gap-1.5 font-semibold text-white">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                    {selected.location_description}
                  </p>
                  {formatCoords(selected.latitude, selected.longitude) && (
                    <p className="mt-1 font-mono text-[11px] text-cyan-300">
                      {formatCoords(selected.latitude, selected.longitude)}
                    </p>
                  )}
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(selected.created_at)}
                  </p>
                </div>

                <form id="map-panel-form" onSubmit={handleSave} className="space-y-3 border-t border-slate-800 pt-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Update Status
                    </label>
                    <select
                      value={draftStatus}
                      onChange={(e) => setDraftStatus(e.target.value)}
                      className="sg-input py-2 text-xs"
                    >
                      {INCIDENT_STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Response Notes
                    </label>
                    <textarea
                      rows={3}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Add dispatch update visible to reporter..."
                      className="sg-input resize-none py-2 text-xs"
                    />
                  </div>
                </form>
              </div>

              <div className="border-t border-slate-800 p-4">
                <button
                  type="submit"
                  form="map-panel-form"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-[#040b18] transition hover:bg-cyan-400 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Status Update'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col">
              <div className="border-b border-slate-800 px-4 py-3.5">
                <h2 className="text-sm font-bold text-white">Incidents ({filtered.length})</h2>
                <p className="text-[11px] text-slate-400">Select an alert to focus on the map</p>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {filtered.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-500">No matching incidents.</p>
                ) : (
                  filtered.map((inc) => (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => selectIncident(inc)}
                      className="w-full rounded-xl border border-slate-800 bg-[#040b18]/65 p-3 text-left transition hover:border-cyan-500/40 hover:bg-[#0a1930]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-cyan-400">
                          {inc.incident_code}
                        </span>
                        <StatusBadge status={inc.status} size="xs" />
                      </div>
                      <p className="mt-1 text-xs font-bold text-white">{inc.category}</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {inc.location_description}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                        <span>{inc.priority} priority</span>
                        <span>{formatRelativeTime(inc.created_at)}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
