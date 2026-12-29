import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, PhoneCall, ShieldAlert, XCircle } from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { Footer } from '../components/layout/Footer';
import { DynamicIcon } from '../components/common/Badges';
import { EMERGENCY_HOTLINES, SAFETY_GUIDES } from '../utils/constants';

const ACCENT_MAP = {
  red: 'bg-red-500/15 text-red-400 border-red-500/30',
  orange: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
};

export function SafetyGuidePage({ embedded = false }) {
  const location = useLocation();
  const [activeId, setActiveId] = useState(SAFETY_GUIDES[0].id);

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && SAFETY_GUIDES.some((g) => g.id === hash)) {
      setActiveId(hash);
    }
  }, [location.hash]);

  const activeGuide = SAFETY_GUIDES.find((g) => g.id === activeId) || SAFETY_GUIDES[0];

  const content = (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
            Safety Information Centre
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
            Emergency Safety Guide
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Clear, practical action steps for critical situations. Prepare ahead so you can stay calm
            and protect yourself and others while help is on the way.
          </p>
        </div>
        <Link
          to="/sos"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500"
        >
          <ShieldAlert className="h-4 w-4" />
          Report Emergency
        </Link>
      </div>

      {/* Educational Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.08] p-4 text-xs leading-relaxed text-amber-100">
        <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-400" />
        <p>
          <strong>Educational Information Notice:</strong> The guidelines below are provided strictly
          for general preparedness and educational awareness. They do not replace professional
          emergency services, certified first-aid training, or qualified medical advice. In any
          life-threatening emergency, immediately contact your local emergency hotline.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {SAFETY_GUIDES.map((guide) => {
          const isActive = guide.id === activeId;
          return (
            <button
              key={guide.id}
              type="button"
              onClick={() => setActiveId(guide.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'border-cyan-400 bg-cyan-500/18 text-white shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 bg-[#0a1930]/70 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              <DynamicIcon name={guide.icon} className="h-4 w-4 text-cyan-400" />
              {guide.title}
            </button>
          );
        })}
      </div>

      {/* Active Guide Detail */}
      <section key={activeGuide.id} className="animate-fade-in-up sg-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${
              ACCENT_MAP[activeGuide.accent] || ACCENT_MAP.cyan
            }`}
          >
            <DynamicIcon name={activeGuide.icon} className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{activeGuide.title}</h2>
            <p className="mt-1 text-sm text-cyan-300">{activeGuide.subtitle}</p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              {activeGuide.summary}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* DOs */}
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-emerald-300 uppercase">
              <CheckCircle2 className="h-4.5 w-4.5" />
              Recommended Actions (Do)
            </h3>
            <ul className="mt-4 space-y-3">
              {activeGuide.dos.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-[11px] font-bold text-emerald-300">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* DONTs */}
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.05] p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-red-300 uppercase">
                <XCircle className="h-4.5 w-4.5" />
                Avoid These Mistakes (Don’t)
              </h3>
              <ul className="mt-4 space-y-3">
                {activeGuide.donts.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-cyan-500/20 bg-[#040b18]/65 p-5">
              <h3 className="text-xs font-bold tracking-wider text-cyan-300 uppercase">
                Quick Readiness Checklist
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {activeGuide.checklist.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0a1930] px-3 py-1.5 text-xs font-medium text-slate-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Hotlines Grid */}
      <section>
        <h2 className="text-lg font-bold text-white">Key Emergency Helplines</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EMERGENCY_HOTLINES.map((h) => (
            <div key={h.label} className="sg-card flex items-center gap-3.5 rounded-2xl p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                <PhoneCall className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-xl font-extrabold text-white">{h.number}</p>
                <p className="text-xs font-semibold text-slate-200">{h.label}</p>
                <p className="text-[11px] text-slate-400">{h.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="flex min-h-screen flex-col bg-[#040b18]">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">{content}</main>
      <Footer />
    </div>
  );
}
