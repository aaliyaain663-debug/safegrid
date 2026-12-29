import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Phone,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useIncidents } from '../../context/IncidentContext';
import { listEmergencyContacts } from '../../services/safegridService';
import { EMERGENCY_CATEGORIES } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';
import {
  CategoryBadge,
  DynamicIcon,
  EmptyState,
  PriorityBadge,
  StatCard,
  StatusBadge,
} from '../../components/common/Badges';
import { StatusStepper } from '../../components/common/StatusStepper';
import { IncidentDetailModal } from '../../components/incidents/IncidentDetailModal';

export function CitizenDashboardPage() {
  const { user } = useAuth();
  const { incidents, stats, loading } = useIncidents();
  const [contacts, setContacts] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    listEmergencyContacts(user.id)
      .then((data) => {
        if (active) setContacts(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const activeAlert = incidents.find((i) => i.status !== 'Resolved');
  const recentReports = incidents.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Greeting + Hero SOS Trigger */}
      <section className="sg-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute top-0 right-0 h-72 w-72 rounded-full bg-red-600/12 blur-[100px]" />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              Citizen Safety Dashboard
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Hello, {user?.full_name?.split(' ')[0] || 'Citizen'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Need immediate assistance? Press the SOS button to report an emergency with your
              location. Responders are notified instantly and every status change updates here live.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/sos"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500"
              >
                <ShieldAlert className="h-4 w-4" />
                Open SOS Form
              </Link>
              <Link
                to="/my-reports"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                View My Reports
              </Link>
            </div>
          </div>

          <Link
            to="/sos"
            className="group relative mx-auto flex h-36 w-36 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-red-500 to-red-700 text-white shadow-2xl shadow-red-600/45 transition hover:scale-105 lg:mx-4"
            aria-label="Trigger SOS Emergency Report"
          >
            <span className="animate-sos-ring absolute inset-0 rounded-full border-2 border-red-400/70" />
            <span className="animate-sos-ring-delayed absolute inset-0 rounded-full border-2 border-red-500/45" />
            <div className="relative flex flex-col items-center">
              <ShieldAlert className="h-9 w-9" />
              <span className="mt-1 text-xl font-extrabold tracking-widest">SOS</span>
              <span className="text-[10px] font-medium tracking-wider text-red-100 uppercase">
                Press for Help
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Personal Stats */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My Total Alerts" value={stats.total} icon={FileText} accent="cyan" />
        <StatCard
          label="Active Alerts"
          value={stats.active}
          icon={Activity}
          accent={stats.active > 0 ? 'red' : 'cyan'}
          highlight={stats.active > 0}
        />
        <StatCard label="Pending Review" value={stats.pending} icon={Clock} accent="amber" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} accent="emerald" />
      </section>

      {/* Latest Active Incident Live Tracker */}
      {activeAlert && (
        <section className="sg-card rounded-2xl border-cyan-500/30 p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/15 px-2.5 py-0.5 text-[10px] font-bold text-red-200 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
                  Live Active Alert
                </span>
                <span className="font-mono text-xs font-semibold text-cyan-400">
                  {activeAlert.incident_code}
                </span>
              </div>
              <h2 className="mt-1.5 text-lg font-bold text-white">{activeAlert.category}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                {activeAlert.location_description} · {formatRelativeTime(activeAlert.created_at)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedIncident(activeAlert)}
              className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              View Details & Notes
            </button>
          </div>
          <div className="mt-5">
            <StatusStepper currentStatus={activeAlert.status} />
          </div>
          {activeAlert.response_notes && (
            <p className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.06] px-4 py-2.5 text-xs text-cyan-100">
              <strong className="text-cyan-300">Latest Responder Note:</strong> {activeAlert.response_notes}
            </p>
          )}
        </section>
      )}

      {/* Quick Category SOS Tiles */}
      <section>
        <h2 className="text-lg font-bold text-white">Quick Report by Category</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EMERGENCY_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/sos?category=${encodeURIComponent(cat.id)}`}
              className="sg-card sg-card-hover flex items-center gap-3.5 rounded-2xl p-4"
            >
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cat.iconBg}`}>
                <DynamicIcon name={cat.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white">{cat.label}</p>
                <p className="truncate text-xs text-slate-400">{cat.description}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Split: Recent Reports + Emergency Contacts / Safety */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Recent Reports</h2>
            <Link to="/my-reports" className="text-xs font-semibold text-cyan-300 hover:underline">
              See all ({incidents.length})
            </Link>
          </div>

          {loading ? (
            <div className="sg-card rounded-2xl p-8 text-center text-sm text-slate-400">
              Loading your reports...
            </div>
          ) : recentReports.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No emergency reports submitted"
              description="If you witness or experience an emergency, use the SOS button to alert responders immediately."
              action={
                <Link
                  to="/sos"
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
                >
                  <ShieldAlert className="h-4 w-4" /> Submit First Report
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {recentReports.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIncident(item)}
                  className="sg-card sg-card-hover w-full rounded-2xl p-4 text-left"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-cyan-400">
                        {item.incident_code}
                      </span>
                      <CategoryBadge category={item.category} size="xs" />
                      <PriorityBadge priority={item.priority} size="xs" />
                    </div>
                    <StatusBadge status={item.status} size="xs" />
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm text-slate-200">{item.description}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      {item.location_description}
                    </span>
                    <span className="shrink-0">{formatRelativeTime(item.created_at)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: Contacts + Safety */}
        <div className="space-y-4">
          <div className="sg-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Users className="h-4 w-4 text-cyan-400" />
                Emergency Contacts
              </h3>
              <Link to="/profile" className="text-xs font-semibold text-cyan-300 hover:underline">
                Manage
              </Link>
            </div>
            {contacts.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No trusted contacts saved yet. Add family or doctor numbers from your profile.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {contacts.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#040b18]/65 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{c.contact_name}</p>
                      <p className="text-[11px] text-slate-400">{c.relationship}</p>
                    </div>
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/25"
                    >
                      <Phone className="h-3 w-3" />
                      Call
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="sg-card rounded-2xl p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              Safety Preparedness
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Review quick Do’s & Don’ts for medical emergencies, fires, floods, earthquakes, and
              road accidents.
            </p>
            <Link
              to="/safety"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:underline"
            >
              Open Safety Guide <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <IncidentDetailModal
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
      />
    </div>
  );
}
