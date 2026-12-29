import {
  Activity,
  AlertTriangle,
  Car,
  CloudLightning,
  Flame,
  HeartPulse,
  ShieldAlert,
  ShieldCheck,
  Waves,
} from 'lucide-react';
import { getCategoryMeta, getPriorityMeta, getStatusMeta } from '../../utils/constants';

const ICON_MAP = {
  HeartPulse,
  Flame,
  Car,
  CloudLightning,
  ShieldAlert,
  AlertTriangle,
  Waves,
  Activity,
  ShieldCheck,
};

export function DynamicIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICON_MAP[name] || AlertTriangle;
  return <Icon className={className} />;
}

export function StatusBadge({ status, size = 'sm' }) {
  const meta = getStatusMeta(status);
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${pad} ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass} ${status === 'Pending' ? 'animate-pulse' : ''}`} />
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority, size = 'sm' }) {
  const meta = getPriorityMeta(priority);
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold whitespace-nowrap ${pad} ${meta.badgeClass}`}
    >
      {priority === 'Critical' && <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />}
      {meta.label}
    </span>
  );
}

export function CategoryBadge({ category, size = 'sm', showIcon = true }) {
  const meta = getCategoryMeta(category);
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${pad} ${meta.bgClass}`}
    >
      {showIcon && <DynamicIcon name={meta.icon} className="h-3.5 w-3.5 shrink-0" />}
      {size === 'xs' ? meta.shortLabel : meta.label}
    </span>
  );
}

export function DemoModeBanner({ compact = false }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-b border-amber-500/30 bg-amber-500/12 px-4 text-center text-amber-200 ${
        compact ? 'py-1.5 text-[11px]' : 'py-2 text-xs'
      }`}
    >
      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      <span>
        <strong className="font-semibold text-amber-100">LOCAL DEMO MODE:</strong> Running with simulated demonstration
        data (no live Supabase backend configured). Not connected to real emergency services.
      </span>
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-3 text-slate-300">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-cyan-400" />
      </div>
      {label && <p className="text-sm font-medium text-slate-400">{label}</p>}
    </div>
  );
  if (fullScreen) {
    return <div className="flex min-h-screen items-center justify-center bg-[#040b18]">{inner}</div>;
  }
  return <div className="flex items-center justify-center py-14">{inner}</div>;
}

export function EmptyState({ icon: Icon = AlertTriangle, title, description, action }) {
  return (
    <div className="sg-card flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, accent = 'cyan', sublabel, highlight = false }) {
  const accents = {
    cyan: 'from-cyan-500/15 to-transparent border-cyan-500/25 text-cyan-400',
    red: 'from-red-500/20 to-transparent border-red-500/35 text-red-400',
    amber: 'from-amber-500/15 to-transparent border-amber-500/25 text-amber-400',
    blue: 'from-blue-500/15 to-transparent border-blue-500/25 text-blue-400',
    emerald: 'from-emerald-500/15 to-transparent border-emerald-500/25 text-emerald-400',
  };
  const cls = accents[accent] || accents.cyan;
  return (
    <div
      className={`sg-card sg-card-hover relative overflow-hidden rounded-2xl p-5 ${
        highlight ? 'ring-1 ring-red-500/40' : ''
      }`}
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${cls} opacity-50`} />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white tabular-nums">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-slate-400">{sublabel}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-[#040b18]/60 ${cls}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
