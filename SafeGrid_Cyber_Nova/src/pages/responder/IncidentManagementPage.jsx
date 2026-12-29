import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ClipboardList,
  Download,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  Clock,
  User,
} from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { useToast } from '../../context/ToastContext';
import { EMERGENCY_CATEGORIES, INCIDENT_STATUSES, PRIORITY_LEVELS } from '../../utils/constants';
import { exportIncidentsCsv, formatDateTime, formatRelativeTime } from '../../utils/formatters';
import {
  CategoryBadge,
  EmptyState,
  LoadingSpinner,
  PriorityBadge,
  StatusBadge,
} from '../../components/common/Badges';
import { IncidentMap } from '../../components/map/IncidentMap';
import { IncidentDetailModal } from '../../components/incidents/IncidentDetailModal';

export function IncidentManagementPage() {
  const [searchParams] = useSearchParams();
  const { incidents, loading, updateIncident } = useIncidents();
  const { addToast } = useToast();

  const [view, setView] = useState('list'); // list | map
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState(searchParams.get('priority') || 'All');
  const [selectedIncident, setSelectedIncident] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((i) => {
      if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && i.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && i.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${i.incident_code} ${i.category} ${i.description} ${i.location_description} ${i.reporter_name || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [incidents, search, categoryFilter, statusFilter, priorityFilter]);

  const handleSave = async (id, updates) => {
    const updated = await updateIncident(id, updates);
    addToast({
      type: 'success',
      title: `Updated ${updated.incident_code}`,
      message: `Status is now ${updated.status}.`,
    });
  };

  const handleQuickStatus = async (incidentId, nextStatus) => {
    try {
      const updated = await updateIncident(incidentId, { status: nextStatus });
      addToast({
        type: 'info',
        title: `${updated.incident_code} → ${nextStatus}`,
        message: 'Citizen notification triggered.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Update failed', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Incident Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Filter, triage, update statuses, and document response notes across all incoming alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportIncidentsCsv(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0a1930] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/40 hover:text-white disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>

          <div className="inline-flex rounded-xl border border-slate-700 bg-[#0a1930] p-1">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                view === 'list' ? 'bg-cyan-500 text-[#040b18]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                view === 'map' ? 'bg-cyan-500 text-[#040b18]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="sg-card grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, reporter, location, description..."
            className="sg-input pl-10"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="sg-input"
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
          className="sg-input"
        >
          <option value="All">All Statuses</option>
          {INCIDENT_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="sg-input"
        >
          <option value="All">All Priorities</option>
          {PRIORITY_LEVELS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {/* Result Count Bar */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          Showing <strong className="text-white">{filtered.length}</strong> of {incidents.length} incidents
        </span>
        {(search || categoryFilter !== 'All' || statusFilter !== 'All' || priorityFilter !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('All');
              setStatusFilter('All');
              setPriorityFilter('All');
            }}
            className="font-semibold text-cyan-300 hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {loading && incidents.length === 0 ? (
        <LoadingSpinner label="Loading incidents..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No incidents match your filters"
          description="Try clearing your search or selecting broader status and category filters."
        />
      ) : view === 'map' ? (
        <IncidentMap
          incidents={filtered}
          onSelectIncident={(inc) => setSelectedIncident(inc)}
          height="560px"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((inc) => (
            <article key={inc.id} className="sg-card sg-card-hover flex flex-col rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-cyan-400">
                    {inc.incident_code}
                  </span>
                  <PriorityBadge priority={inc.priority} size="xs" />
                  {inc.is_demo && (
                    <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      DEMO
                    </span>
                  )}
                </div>
                <StatusBadge status={inc.status} size="xs" />
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <CategoryBadge category={inc.category} size="xs" />
              </div>

              <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-200">
                {inc.description}
              </p>

              <div className="mt-3 space-y-1 text-xs text-slate-400">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span className="truncate">{inc.location_description}</span>
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    {inc.reporter_name || 'Citizen'}
                  </span>
                  <span className="inline-flex items-center gap-1" title={formatDateTime(inc.created_at)}>
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    {formatRelativeTime(inc.created_at)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5">
                <select
                  value={inc.status}
                  onChange={(e) => handleQuickStatus(inc.id, e.target.value)}
                  className="rounded-lg border border-slate-700 bg-[#040b18] px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:border-cyan-400 focus:outline-none"
                  aria-label={`Change status for ${inc.incident_code}`}
                >
                  {INCIDENT_STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setSelectedIncident(inc)}
                  className="rounded-xl border border-cyan-500/35 bg-cyan-500/12 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/22"
                >
                  Details & Notes
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <IncidentDetailModal
        incident={selectedIncident}
        isResponder
        onClose={() => setSelectedIncident(null)}
        onSave={handleSave}
      />
    </div>
  );
}
