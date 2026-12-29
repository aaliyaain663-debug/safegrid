import { Check } from 'lucide-react';
import { INCIDENT_STATUSES } from '../../utils/constants';

export function StatusStepper({ currentStatus }) {
  const currentIdx = Math.max(
    0,
    INCIDENT_STATUSES.findIndex((s) => s.id === currentStatus)
  );

  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-2">
        {INCIDENT_STATUSES.map((step, idx) => {
          const isCompleted = idx < currentIdx || (idx === currentIdx && currentStatus === 'Resolved');
          const isActive = idx === currentIdx && currentStatus !== 'Resolved';
          return (
            <div key={step.id} className="relative flex flex-col items-center text-center">
              {idx > 0 && (
                <div
                  className={`absolute top-4 right-1/2 left-[-50%] -z-0 h-0.5 transition-colors ${
                    idx <= currentIdx ? 'bg-cyan-400' : 'bg-slate-700/80'
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                  isCompleted
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : isActive
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 ring-4 ring-cyan-500/15'
                    : 'border-slate-700 bg-[#0a1930] text-slate-500'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : idx + 1}
              </div>
              <span
                className={`mt-2 text-[11px] font-semibold sm:text-xs ${
                  isCompleted
                    ? 'text-emerald-300'
                    : isActive
                    ? 'text-cyan-300'
                    : 'text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
