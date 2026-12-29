import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crosshair,
  MapPin,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { EMERGENCY_CATEGORIES, PRIORITY_LEVELS } from '../../utils/constants';
import { formatCoords, formatDateTime } from '../../utils/formatters';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useAuth } from '../../context/AuthContext';
import { useIncidents } from '../../context/IncidentContext';
import { useToast } from '../../context/ToastContext';
import { CategoryBadge, DynamicIcon, PriorityBadge } from '../../components/common/Badges';
import { LocationPickerMap } from '../../components/map/LocationPickerMap';

const STEPS = [
  { id: 1, title: 'Category' },
  { id: 2, title: 'Location' },
  { id: 3, title: 'Details' },
  { id: 4, title: 'Confirm' },
];

export function SosReportPage() {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category');
  const validInitialCat = EMERGENCY_CATEGORIES.find((c) => c.id === initialCat);

  const { user, isDemoMode } = useAuth();
  const { submitIncident } = useIncidents();
  const { addToast } = useToast();
  const geo = useGeolocation();

  const [step, setStep] = useState(validInitialCat ? 2 : 1);
  const [category, setCategory] = useState(validInitialCat?.id || '');
  const [priority, setPriority] = useState(validInitialCat?.defaultPriority || 'High');
  const [locationDescription, setLocationDescription] = useState('');
  const [description, setDescription] = useState('');
  const [reporterPhone, setReporterPhone] = useState(user?.phone || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedIncident, setSubmittedIncident] = useState(null);

  const handleSelectCategory = (cat) => {
    setCategory(cat.id);
    setPriority(cat.defaultPriority);
    setError('');
  };

  const validateAndNext = () => {
    setError('');
    if (step === 1) {
      if (!category) {
        setError('Please select an emergency category to continue.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (locationDescription.trim().length < 3) {
        setError('Please enter a location description, landmark, or address.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (description.trim().length < 8) {
        setError('Please provide a brief description (at least 8 characters) so responders can prepare.');
        return;
      }
      setStep(4);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const created = await submitIncident({
        category,
        priority,
        location_description: locationDescription.trim(),
        latitude: geo.coords?.lat ?? null,
        longitude: geo.coords?.lng ?? null,
        description: description.trim(),
        reporter_name: user?.full_name || 'Citizen Reporter',
        reporter_phone: reporterPhone.trim() || user?.phone || '',
      });
      setSubmittedIncident(created);
      addToast({
        type: 'success',
        title: `SOS Alert Submitted (${created.incident_code})`,
        message: 'Responders have been notified and can view your report immediately.',
      });
    } catch (err) {
      setError(err.message || 'Failed to submit emergency report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedIncident(null);
    setStep(1);
    setCategory('');
    setPriority('High');
    setLocationDescription('');
    setDescription('');
    geo.clearLocation();
    setError('');
  };

  // SUCCESS RECEIPT SCREEN
  if (submittedIncident) {
    return (
      <div className="mx-auto max-w-2xl py-4">
        <div className="animate-fade-in-up sg-card rounded-3xl border-emerald-500/35 p-6 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="mt-4 text-xs font-bold tracking-wider text-emerald-300 uppercase">
            Alert Logged & Broadcast
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            SOS Report Confirmed
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Your emergency alert has been saved and routed to the SAFEGRID Responder Command Centre.
          </p>

          {isDemoMode && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              <AlertTriangle className="h-3.5 w-3.5" />
              Simulated demo report — not sent to real emergency services.
            </div>
          )}

          <div className="mt-6 space-y-3 rounded-2xl border border-slate-800 bg-[#040b18]/75 p-5 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <p className="text-[11px] font-medium text-slate-400 uppercase">Incident ID</p>
                <p className="font-mono text-lg font-bold text-cyan-400">
                  {submittedIncident.incident_code}
                </p>
              </div>
              <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                Status: {submittedIncident.status}
              </span>
            </div>
            <div className="grid gap-3 pt-1 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Category</p>
                <div className="mt-1">
                  <CategoryBadge category={submittedIncident.category} size="xs" />
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400">Priority</p>
                <div className="mt-1">
                  <PriorityBadge priority={submittedIncident.priority} size="xs" />
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400">Location</p>
                <p className="mt-0.5 font-medium text-white">
                  {submittedIncident.location_description}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Submitted At</p>
                <p className="mt-0.5 font-medium text-white">
                  {formatDateTime(submittedIncident.created_at)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/my-reports"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-[#040b18] transition hover:bg-cyan-400"
            >
              Track Live Status
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/15 px-3 py-1 text-[11px] font-bold text-red-200 uppercase">
            <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
            SOS Emergency Reporting
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Report an Emergency
          </h1>
        </div>
        <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
          Immediate danger? Call <strong>112 / 911</strong>
        </div>
      </div>

      {/* Stepper */}
      <div className="sg-card rounded-2xl p-4">
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => s.id < step && setStep(s.id)}
                disabled={s.id > step}
                className="flex flex-col items-center text-center disabled:cursor-default"
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition ${
                    done
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : active
                      ? 'border-red-400 bg-red-600 text-white shadow-lg shadow-red-600/30'
                      : 'border-slate-700 bg-[#0a1930] text-slate-500'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : s.id}
                </div>
                <span
                  className={`mt-1.5 text-[11px] font-semibold ${
                    active ? 'text-white' : done ? 'text-emerald-300' : 'text-slate-500'
                  }`}
                >
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Step Card */}
      <div className="sg-card rounded-3xl p-6 sm:p-8">
        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/12 p-3.5 text-xs text-red-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: CATEGORY */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white">1. Select Emergency Type</h2>
              <p className="mt-1 text-sm text-slate-400">
                Choose the category that best describes the situation.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {EMERGENCY_CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                      selected
                        ? 'border-red-400 bg-red-500/15 ring-1 ring-red-400/50'
                        : 'border-slate-800 bg-[#040b18]/65 hover:border-cyan-500/40 hover:bg-[#0a1930]'
                    }`}
                  >
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cat.iconBg}`}>
                      <DynamicIcon name={cat.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white">{cat.label}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{cat.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {category && (
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Urgency / Priority Level
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRIORITY_LEVELS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPriority(p.id)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        priority === p.id
                          ? p.badgeClass + ' ring-1 ring-white/30'
                          : 'border-slate-800 bg-[#040b18]/70 text-slate-400 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: LOCATION */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">2. Share Emergency Location</h2>
              <p className="mt-1 text-sm text-slate-400">
                Allow GPS access for precise coordinates, click on the map, or enter an address
                manually below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={geo.requestLocation}
                disabled={geo.status === 'locating'}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-60"
              >
                <Crosshair className={`h-4 w-4 ${geo.status === 'locating' ? 'animate-spin' : ''}`} />
                {geo.status === 'locating' ? 'Detecting GPS...' : 'Use My Current Location'}
              </button>

              {geo.coords && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 font-mono text-xs text-emerald-300">
                  <MapPin className="h-3.5 w-3.5" />
                  {formatCoords(geo.coords.lat, geo.coords.lng)}
                  {geo.accuracy ? ` (±${geo.accuracy}m)` : ''}
                </span>
              )}
            </div>

            {geo.error && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{geo.error}</span>
              </div>
            )}

            <LocationPickerMap
              coords={geo.coords}
              onPick={(lat, lng) => {
                geo.setManualCoords(lat, lng);
                if (!locationDescription.trim()) {
                  setLocationDescription(`Map pin near ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
                }
              }}
              height="260px"
            />

            <div>
              <label htmlFor="loc-desc" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Address / Landmark Description <span className="text-red-400">*</span>
              </label>
              <input
                id="loc-desc"
                type="text"
                value={locationDescription}
                onChange={(e) => setLocationDescription(e.target.value)}
                placeholder="e.g. MG Road Metro Station, Gate B, near main crosswalk"
                className="sg-input"
                required
              />
              <p className="mt-1.5 text-[11px] text-slate-500">
                Manual entry works even if browser location access is unavailable or denied.
              </p>
            </div>
          </div>
        )}

        {/* STEP 3: DETAILS */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">3. Describe the Incident</h2>
              <p className="mt-1 text-sm text-slate-400">
                Share concise facts so responders know what equipment and units to dispatch.
              </p>
            </div>

            <div>
              <label htmlFor="inc-desc" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Short Incident Description <span className="text-red-400">*</span>
              </label>
              <textarea
                id="inc-desc"
                rows={4}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, number of people affected, visible hazards, floor/building details..."
                className="sg-input resize-none"
                required
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                <span>Be specific and factual. Avoid unnecessary delays.</span>
                <span>{description.length}/1000</span>
              </div>
            </div>

            <div>
              <label htmlFor="inc-phone" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Callback Phone Number <span className="text-slate-500">(optional)</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="inc-phone"
                  type="tel"
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="sg-input pl-10"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: CONFIRMATION */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">4. Review & Confirm SOS Alert</h2>
              <p className="mt-1 text-sm text-slate-400">
                Verify your details before dispatching this alert to SAFEGRID responders.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#040b18]/75 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={category} />
                <PriorityBadge priority={priority} />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">Location</p>
                <p className="mt-0.5 text-sm font-semibold text-white">{locationDescription}</p>
                {geo.coords && (
                  <p className="mt-0.5 font-mono text-xs text-cyan-300">
                    GPS: {formatCoords(geo.coords.lat, geo.coords.lng)}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">Description</p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-200">{description}</p>
              </div>

              <div className="grid gap-3 border-t border-slate-800 pt-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-slate-400">Reporter:</span>{' '}
                  <span className="font-semibold text-white">{user?.full_name}</span>
                </div>
                <div>
                  <span className="text-slate-400">Callback:</span>{' '}
                  <span className="font-semibold text-white">{reporterPhone || 'Not provided'}</span>
                </div>
              </div>
            </div>

            {isDemoMode && (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                Note: You are in <strong>Local Demo Mode</strong>. This report is saved locally as
                simulated demonstration data and syncs to any open Responder tab.
              </p>
            )}
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-800 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep((s) => s - 1);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <Link
              to="/dashboard"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              Cancel
            </Link>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={validateAndNext}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-bold text-[#040b18] transition hover:bg-cyan-400"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3 text-sm font-extrabold text-white shadow-xl shadow-red-600/35 transition hover:bg-red-500 disabled:opacity-60"
            >
              <ShieldAlert className="h-4.5 w-4.5" />
              {submitting ? 'Submitting SOS...' : 'Confirm & Send SOS Alert'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
