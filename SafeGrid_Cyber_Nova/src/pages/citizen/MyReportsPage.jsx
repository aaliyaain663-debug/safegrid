import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, MapPin, Search, ShieldAlert, Clock } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { EMERGENCY_CATEGORIES, INCIDENT_STATUSES } from '../../utils/constants';
import { formatDateTime, formatRelativeTime } from '../../utils/formatters';
import {
  CategoryBadge,
  EmptyState,
  LoadingSpinner,
  PriorityBadge,
  StatusBadge,
} from '../../components/common/Badges';
import { StatusStepper } from '../../components/common/StatusStepper';
import { IncidentDetailModal } from '../../components/incidents/IncidentDetailModal';

export function MyReportsPage() {
  const { incidents, loading, error } = useIncidents();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.incident_code} ${item.category} ${item.description} ${item.location_description}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [incidents, search, statusFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">My Reports & History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track live responder updates and view all your submitted emergency reports.
          </p>
        </div>
        <Link
          to="/sos"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500"
        >
          <ShieldAlert className="h-4 w-4" />
          New SOS Report
        </Link>
      </div>

      {/* Filters */}
      <div className="sg-card grid gap-3 rounded-2xl p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by incident ID, location, or description..."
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
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading your submitted alerts..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={incidents.length === 0 ? 'No reports yet' : 'No matching reports'}
          description={
            incidents.length === 0
              ? 'Any SOS alert you submit will appear here with real-time status tracking.'
              : 'Try adjusting your search or filter selections.'
          }
          action={
            incidents.length === 0 ? (
              <Link
                to="/sos"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
              >
                <ShieldAlert className="h-4 w-4" /> Submit Emergency Report
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                  setCategoryFilter('All');
                }}
                className="rounded-xl border border-cyan-500/35 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/10"
              >
                Clear Filters
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="sg-card sg-card-hover rounded-2xl p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-cyan-400">
                      {item.incident_code}
                    </span>
                    <CategoryBadge category={item.category} size="xs" />
                    <PriorityBadge priority={item.priority} size="xs" />
                    {item.is_demo && (
                      <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                        DEMO
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                    {item.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                      {item.location_description}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      {formatDateTime(item.created_at)} ({formatRelativeTime(item.created_at)})
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-row items-center gap-2.5 sm:flex-col sm:items-end">
                  <StatusBadge status={item.status} />
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                  >
                    View Details
                  </button>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-800/80 pt-4">
                <StatusStepper currentStatus={item.status} />
              </div>

              {item.response_notes?.trim() && (
                <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.06] px-3.5 py-2.5 text-xs text-slate-200">
                  <strong className="text-cyan-300">Responder Note:</strong> {item.response_notes}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <IncidentDetailModal incident={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
