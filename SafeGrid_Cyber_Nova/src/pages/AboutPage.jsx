import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  Lock,
  Map,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { Footer } from '../components/layout/Footer';

export function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#040b18]">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            Hackathon Track 2 – Captain America
          </div>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            About <span className="text-cyan-400">SAFEGRID</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            SAFEGRID is a Smart Emergency Alert & Response System designed to close the critical gap
            between citizens in distress and designated responders coordinating action on the ground.
          </p>
        </section>

        {/* Architecture Flow */}
        <section className="sg-card rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">End-to-End Response Architecture</h2>
          <p className="mt-1 text-sm text-slate-400">
            Every core workflow is engineered for reliability, privacy, and zero unnecessary complexity.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {[
              { label: 'Citizen SOS', icon: ShieldAlert, desc: 'Category + GPS/Manual' },
              { label: 'Supabase Auth', icon: Lock, desc: 'Role-protected sessions' },
              { label: 'PostgreSQL + RLS', icon: Database, desc: 'Private citizen records' },
              { label: 'Realtime Sync', icon: Radio, desc: 'Instant broadcast' },
              { label: 'Responder Map', icon: Map, desc: 'Status triage & notes' },
              { label: 'Citizen Alert', icon: Zap, desc: 'Live status feedback' },
            ].map((node, idx) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.label}
                  className="relative flex flex-col items-center rounded-2xl border border-cyan-500/20 bg-[#040b18]/75 p-4 text-center"
                >
                  <span className="font-mono text-[10px] text-cyan-400">0{idx + 1}</span>
                  <div className="mt-2 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-xs font-bold text-white">{node.label}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{node.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Principles */}
        <section className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Security First',
              desc: 'Row Level Security guarantees citizens only access their own reports and contacts. Public signups can never self-assign responder privileges, and no service-role key is exposed to browsers.',
            },
            {
              icon: Radio,
              title: 'Built for Rapid Demo & Deployment',
              desc: 'Runs on React + Vite + Tailwind CSS + Supabase + Leaflet, deployable to Vercel in minutes. Includes a clearly labelled local demo mode with cross-tab synchronization when offline.',
            },
            {
              icon: ShieldAlert,
              title: 'Responsible Emergency Design',
              desc: 'SAFEGRID clearly separates simulated demonstration incidents from real reports, requests explicit GPS permission with manual fallback, and reminds users to dial official hotlines in danger.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="sg-card rounded-2xl p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                  <Icon className="h-5.5 w-5.5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{card.desc}</p>
              </div>
            );
          })}
        </section>

        {/* Tech Stack Table */}
        <section className="sg-card rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">Technology Stack</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Frontend', 'React 18 + Vite 6 (JS)'],
              ['Styling', 'Tailwind CSS v4'],
              ['Backend & DB', 'Supabase PostgreSQL'],
              ['Realtime', 'Supabase Realtime Channels'],
              ['Maps', 'Leaflet + OpenStreetMap'],
              ['Charts', 'Recharts'],
              ['Routing', 'React Router v6'],
              ['Deployment', 'Vercel + GitHub'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-slate-800 bg-[#040b18]/65 p-4">
                <p className="text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">{k}</p>
                <p className="mt-1 text-sm font-semibold text-white">{v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/sos"
            className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500"
          >
            <ShieldAlert className="h-4 w-4" />
            Try SOS Workflow
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-2xl border border-cyan-500/35 bg-cyan-500/10 px-6 py-3.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
          >
            Sign In to Demo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
