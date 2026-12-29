import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  PhoneCall,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { Footer } from '../components/layout/Footer';
import { DynamicIcon } from '../components/common/Badges';
import { EMERGENCY_CATEGORIES, EMERGENCY_HOTLINES, SAFETY_GUIDES } from '../utils/constants';
import { getPublicStats } from '../services/safegridService';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user, isResponder, isDemoMode } = useAuth();
  const [demoStats, setDemoStats] = useState(null);

  useEffect(() => {
    let active = true;
    getPublicStats().then((data) => {
      if (active) setDemoStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const sosTarget = user && isResponder ? '/responder/incidents' : '/sos';

  return (
    <div className="flex min-h-screen flex-col bg-[#040b18]">
      <PublicNavbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-slate-800/70">
          <div className="safegrid-bg-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute top-10 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-cyan-500/12 blur-[120px]" />
          <div className="pointer-events-none absolute right-0 bottom-0 h-[280px] w-[360px] rounded-full bg-red-600/10 blur-[110px]" />

          <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-28">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                Track 2 – Captain America · Smart Emergency Response
              </div>

              <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Every Second Matters.{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-sky-400 bg-clip-text text-transparent">
                  Every Alert Counts.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                SAFEGRID connects people and designated responders through a unified emergency
                reporting and incident management platform — turning urgent SOS alerts into
                coordinated, location-aware response.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={sosTarget}
                  className="group relative inline-flex items-center gap-2.5 rounded-2xl bg-red-600 px-7 py-4 text-base font-bold text-white shadow-xl shadow-red-600/30 transition hover:bg-red-500"
                >
                  <span className="absolute -inset-0.5 rounded-2xl border border-red-400/50 opacity-0 transition group-hover:opacity-100" />
                  <ShieldAlert className="h-5 w-5" />
                  Report Emergency
                  <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  to={user ? (isResponder ? '/responder' : '/dashboard') : '/login'}
                  className="inline-flex items-center gap-2 rounded-2xl border border-cyan-500/35 bg-[#0a1930]/80 px-6 py-4 text-base font-semibold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/10"
                >
                  {user ? 'Open Dashboard' : 'Responder & Citizen Login'}
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" /> Explicit GPS consent & manual fallback
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" /> Role-protected command centre
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" /> Real-time status tracking
                </span>
              </div>
            </div>

            {/* Hero Right Visual: Interactive Command Preview Card */}
            <div className="mt-12 lg:col-span-5 lg:mt-0">
              <div className="sg-card relative overflow-hidden rounded-3xl p-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="font-mono text-xs font-semibold tracking-wider text-slate-200 uppercase">
                      SOS Pipeline Preview
                    </span>
                  </div>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
                    {isDemoMode ? 'DEMO READY' : 'LIVE SYSTEM'}
                  </span>
                </div>

                {/* Central SOS Emblem */}
                <div className="my-7 flex flex-col items-center">
                  <Link
                    to={sosTarget}
                    className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-b from-red-500 to-red-700 text-white shadow-2xl shadow-red-600/45 transition hover:scale-105"
                  >
                    <span className="animate-sos-ring absolute inset-0 rounded-full border-2 border-red-400/70" />
                    <span className="animate-sos-ring-delayed absolute inset-0 rounded-full border-2 border-red-500/50" />
                    <div className="relative flex flex-col items-center">
                      <ShieldAlert className="h-8 w-8" />
                      <span className="mt-0.5 text-lg font-extrabold tracking-widest">SOS</span>
                    </div>
                  </Link>
                  <p className="mt-4 text-center text-xs text-slate-400">
                    One tap opens guided emergency reporting with instant responder dispatch visibility.
                  </p>
                </div>

                {/* Live / Demo Summary Strip */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-slate-800 bg-[#040b18]/75 p-3 text-center">
                    <p className="text-xl font-bold text-white tabular-nums">
                      {demoStats ? demoStats.total : '6'}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">
                      {demoStats ? 'Demo Alerts' : 'Categories'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#040b18]/75 p-3 text-center">
                    <p className="text-xl font-bold text-cyan-400 tabular-nums">
                      {demoStats ? demoStats.active : '4'}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">
                      {demoStats ? 'Active Sim.' : 'Status Stages'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#040b18]/75 p-3 text-center">
                    <p className="text-xl font-bold text-emerald-400 tabular-nums">
                      {demoStats ? demoStats.resolved : '24/7'}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase">
                      {demoStats ? 'Resolved Sim.' : 'Monitoring'}
                    </p>
                  </div>
                </div>
                {demoStats?.isDemo && (
                  <p className="mt-3 text-center text-[10px] text-amber-300/80">
                    Figures above reflect simulated local demo data.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* EMERGENCY CATEGORIES STRIP */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                Rapid Triage Categories
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Built for Real-World Emergencies
              </h2>
            </div>
            <Link
              to="/sos"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Submit an alert <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EMERGENCY_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/sos?category=${encodeURIComponent(cat.id)}`}
                className="sg-card sg-card-hover group rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${cat.iconBg}`}>
                    <DynamicIcon name={cat.icon} className="h-5.5 w-5.5" />
                  </div>
                  <span className="rounded-full border border-slate-700/80 bg-[#040b18]/60 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                    Default: {cat.defaultPriority}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-white transition group-hover:text-cyan-300">
                  {cat.label}
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">{cat.description}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="border-y border-slate-800/70 bg-[#061124]/65">
          <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                How It Works
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                From Citizen SOS to Responder Resolution
              </h2>
              <p className="mt-3 text-sm text-slate-400 sm:text-base">
                A streamlined, transparent four-step workflow designed to eliminate panic and shorten coordination time.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: '01',
                  title: 'Trigger SOS Alert',
                  desc: 'Select the emergency category, add brief context, and confirm priority in seconds.',
                  icon: ShieldAlert,
                },
                {
                  step: '02',
                  title: 'Share Location Safely',
                  desc: 'Use explicit browser GPS permission or enter a manual address and map pin fallback.',
                  icon: MapPin,
                },
                {
                  step: '03',
                  title: 'Responder Dispatch',
                  desc: 'Authorized responders view incoming incidents live on the command map and triage queue.',
                  icon: BellRing,
                },
                {
                  step: '04',
                  title: 'Live Status Updates',
                  desc: 'Citizens track Pending → Acknowledged → Responding → Resolved with responder notes.',
                  icon: CheckCircle2,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="sg-card relative rounded-2xl p-6">
                    <span className="font-mono text-xs font-bold text-cyan-400">STEP {item.step}</span>
                    <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CORE FEATURES */}
        <section className="mx-auto max-w-7xl px-4 py-18 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Engineered for Clarity Under Pressure
            </h2>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Activity,
                title: 'Real-Time Command Centre',
                desc: 'KPI counters, priority alerts, analytics charts, and instant updates powered by Supabase Realtime.',
              },
              {
                icon: MapPin,
                title: 'Interactive Leaflet Mapping',
                desc: 'Status-colored OpenStreetMap markers let responders visualize active clusters and inspect details on click.',
              },
              {
                icon: Lock,
                title: 'Role-Based Row Level Security',
                desc: 'PostgreSQL RLS ensures citizens access only their own data while responder actions remain strictly protected.',
              },
              {
                icon: Users,
                title: 'Emergency Contacts Hub',
                desc: 'Citizens store personal emergency contacts and manage their profile for quicker coordination.',
              },
              {
                icon: Clock,
                title: 'End-to-End Audit Timeline',
                desc: 'Every incident retains unique ID, category, timestamps, priority level, status history, and response notes.',
              },
              {
                icon: ShieldCheck,
                title: 'Offline Safety Library',
                desc: 'Clear, structured Do’s and Don’ts across medical, fire, flood, earthquake, and road emergencies.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="sg-card sg-card-hover rounded-2xl p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* EMERGENCY PREPAREDNESS PREVIEW */}
        <section className="border-y border-slate-800/70 bg-[#061124]/60">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                  Emergency Preparedness
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                  Safety Knowledge Before Crisis Strikes
                </h2>
              </div>
              <Link
                to="/safety"
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                Explore Full Safety Guide <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SAFETY_GUIDES.slice(0, 3).map((guide) => (
                <Link
                  key={guide.id}
                  to={`/safety#${guide.id}`}
                  className="sg-card sg-card-hover rounded-2xl p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                    <DynamicIcon name={guide.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{guide.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-400">{guide.summary}</p>
                </Link>
              ))}
            </div>

            {/* Emergency Hotlines */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {EMERGENCY_HOTLINES.map((h) => (
                <div
                  key={h.label}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#040b18]/75 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/15 text-red-400">
                    <PhoneCall className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-lg font-extrabold text-white">{h.number}</p>
                    <p className="text-xs font-medium text-slate-300">{h.label}</p>
                    <p className="text-[11px] text-slate-500">{h.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-[#0d2244] via-[#091830] to-[#061124] px-6 py-14 text-center sm:px-12">
            <div className="pointer-events-none absolute top-0 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-cyan-500/15 blur-[90px]" />
            <h2 className="relative text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Be Prepared. Stay Connected. Save Lives.
            </h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Register as a citizen to store emergency contacts and report incidents with live status
              tracking, or explore the responder command centre in demo mode.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-7 py-3.5 text-sm font-bold text-[#040b18] transition hover:bg-cyan-400"
              >
                Create Citizen Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/sos"
                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/30 transition hover:bg-red-500"
              >
                <ShieldAlert className="h-4 w-4" />
                Open SOS Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
