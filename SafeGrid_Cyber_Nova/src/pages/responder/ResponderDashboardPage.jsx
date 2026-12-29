import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useIncidents } from '../../context/IncidentContext';
import { useToast } from '../../context/ToastContext';
import { EMERGENCY_CATEGORIES, INCIDENT_STATUSES } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';
import {
  CategoryBadge,
  LoadingSpinner,
  PriorityBadge,
  StatCard,
  StatusBadge,
} from '../../components/common/Badges';
import { IncidentMap } from '../../components/map/IncidentMap';
import { IncidentDetailModal } from '../../components/incidents/IncidentDetailModal';

export function ResponderDashboardPage() {
  const { incidents, stats, loading, updateIncident, realtimeStatus } = useIncidents();
  const { addToast } = useToast();
  const [selectedIncident, setSelectedIncident] = useState(null);

  const highPriorityActive = useMemo(
    () =>
      incidents.filter(
        (i) => i.status !== 'Resolved' && (i.priority === 'Critical' || i.priority === 'High')
      ),
    [incidents]
  );

  const categoryChartData = useMemo(
    () =>
      EMERGENCY_CATEGORIES.map((cat) => ({
        name: cat.shortLabel,
        count: incidents.filter((i) => i.category === cat.id).length,
        color: cat.color,
      })),
    [incidents]
  );

  const statusChartData = useMemo(
    () =>
      INCIDENT_STATUSES.map((s) => ({
        name: s.label,
        value: incidents.filter((i) => i.status === s.id).length,
        color: s.color,
      })).filter((s) => s.value > 0),
    [incidents]
  );

  const handleSaveIncident = async (id, updates) => {
    const updated = await updateIncident(id, updates);
    addToast({
      type: 'success',
      title: `Incident ${updated.incident_code} updated`,
      message: `Status changed to ${updated.status}. Citizen has been notified.`,
    });
  };

  const quickAcknowledge = async (incident) => {
    try {
      await updateIncident(incident.id, {
        status: 'Acknowledged',
        response_notes: incident.response_notes || 'Alert acknowledged by Command Centre. Preparing dispatch.',
      });
      addToast({
        type: 'info',
        title: `${incident.incident_code} acknowledged`,
        message: 'Citizen notified of acknowledgement.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Update failed', message: err.message });
    }
  };

  if (loading && incidents.length === 0) {
    return <LoadingSpinner label="Loading Command Centre telemetry..." />;
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300 uppercase">
              <Radio className="h-3 w-3 animate-pulse" />
              Command Centre · {realtimeStatus === 'demo-live' ? 'Demo Sync' : 'Live'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Responder Operations Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/responder/map"
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
          >
            <MapPin className="h-4 w-4" />
            Full Map
          </Link>
          <Link
            to="/responder/incidents"
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-bold text-[#040b18] transition hover:bg-cyan-400"
          >
            <ClipboardList className="h-4 w-4" />
            Manage All
          </Link>
        </div>
      </div>

      {/* Critical Alert Banner */}
      {stats.critical > 0 && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-500/45 bg-gradient-to-r from-red-600/20 via-red-500/12 to-transparent p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-600/40">
              <ShieldAlert className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                {stats.critical} Active Critical {stats.critical === 1 ? 'Alert' : 'Alerts'} Requiring Immediate Attention
              </p>
              <p className="text-xs text-red-200/90">
                Prioritize triage, acknowledge pending reports, and update response notes promptly.
              </p>
            </div>
          </div>
          <Link
            to="/responder/incidents?priority=Critical"
            className="shrink-0 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-500"
          >
            Review Critical
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Incidents" value={stats.total} icon={ClipboardList} accent="cyan" />
        <StatCard
          label="Active Incidents"
          value={stats.active}
          icon={Activity}
          accent="blue"
          sublabel={`${stats.responding} currently responding`}
        />
        <StatCard
          label="Pending Triage"
          value={stats.pending}
          icon={Clock}
          accent="amber"
          highlight={stats.pending > 0}
          sublabel="Awaiting acknowledgement"
        />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} accent="emerald" />
      </section>

      {/* Analytics Charts */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="sg-card rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Incidents by Category</h2>
              <p className="text-xs text-slate-400">Live distribution across all emergency types</p>
            </div>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: '#1e293b' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(34, 211, 238, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#081529',
                    borderColor: 'rgba(34, 211, 238, 0.35)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {categoryChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sg-card rounded-2xl p-5">
          <h2 className="text-sm font-bold text-white">Status Breakdown</h2>
          <p className="text-xs text-slate-400">Current workflow pipeline</p>
          {statusChartData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-xs text-slate-500">
              No incidents recorded
            </div>
          ) : (
            <>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {statusChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#081529',
                        borderColor: 'rgba(34, 211, 238, 0.35)',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#f8fafc',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {INCIDENT_STATUSES.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-lg bg-[#040b18]/65 px-2.5 py-1.5 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className={`h-2 w-2 rounded-full ${s.dotClass}`} />
                      {s.label}
                    </span>
                    <span className="font-bold text-white tabular-nums">
                      {incidents.filter((i) => i.status === s.id).length}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Live Map + High-Priority Queue */}
      <section className="grid gap-6 lg:grid-cols-5">
        <div className="sg-card rounded-2xl p-4 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-white">Live Incident Map</h2>
            <Link to="/responder/map" className="text-xs font-semibold text-cyan-300 hover:underline">
              Expand Map <ArrowRight className="inline h-3.5 w-3.5" />
            </Link>
          </div>
          <IncidentMap
            incidents={incidents}
            onSelectIncident={(inc) => setSelectedIncident(inc)}
            height="350px"
          />
        </div>

        <div className="sg-card flex flex-col rounded-2xl p-4 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-white">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              High-Priority Queue ({highPriorityActive.length})
            </h2>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1" style={{ maxHeight: '350px' }}>
            {highPriorityActive.length === 0 ? (
              <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-400">
                No active high-priority alerts.
              </div>
            ) : (
              highPriorityActive.slice(0, 6).map((inc) => (
                <div
                  key={inc.id}
                  className="rounded-xl border border-slate-800 bg-[#040b18]/75 p-3.5 transition hover:border-cyan-500/35"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-cyan-400">
                      {inc.incident_code}
                    </span>
                    <PriorityBadge priority={inc.priority} size="xs" />
                  </div>
                  <p className="mt-1 text-sm font-bold text-white">{inc.category}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{inc.location_description}</span>
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <StatusBadge status={inc.status} size="xs" />
                    <div className="flex gap-1.5">
                      {inc.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => quickAcknowledge(inc)}
                          className="rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedIncident(inc)}
                        className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/5"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recent Incoming Reports Table */}
      <section className="sg-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 className="text-sm font-bold text-white">Recent Incoming Reports</h2>
          <Link
            to="/responder/incidents"
            className="text-xs font-semibold text-cyan-300 hover:underline"
          >
            View All Incidents
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#040b18]/60 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reported</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {incidents.slice(0, 8).map((inc) => (
                <tr key={inc.id} className="transition hover:bg-white/[0.03]">
                  <td className="px-5 py-3 font-mono font-semibold text-cyan-400">
                    {inc.incident_code}
                  </td>
                  <td className="px-4 py-3">
                    <CategoryBadge category={inc.category} size="xs" />
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-slate-200">
                    {inc.location_description}
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={inc.priority} size="xs" />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={inc.status} size="xs" />
                  </td>
                  <td className="px-4 py-3 text-slate-400">{formatRelativeTime(inc.created_at)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedIncident(inc)}
                      className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <IncidentDetailModal
        incident={selectedIncident}
        isResponder
        onClose={() => setSelectedIncident(null)}
        onSave={handleSaveIncident}
      />
    </div>
  );
}
