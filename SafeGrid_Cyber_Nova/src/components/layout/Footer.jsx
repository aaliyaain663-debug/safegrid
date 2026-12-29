import { Link } from 'react-router-dom';
import { PhoneCall, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#040a16]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo size="md" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              SAFEGRID connects citizens and designated emergency responders through a unified,
              real-time alert reporting and incident coordination platform. Built for Hackathon Track 2
              – Captain America.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              <PhoneCall className="h-3.5 w-3.5 shrink-0 text-red-400" />
              In life-threatening emergencies, always call local emergency services (112 / 911 / 108).
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">Platform</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/sos" className="transition hover:text-cyan-300">
                  Report Emergency (SOS)
                </Link>
              </li>
              <li>
                <Link to="/safety" className="transition hover:text-cyan-300">
                  Safety Guide
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-cyan-300">
                  About SAFEGRID
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-cyan-300">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-cyan-300">
                  Register as Citizen
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">Workspaces</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/dashboard" className="transition hover:text-cyan-300">
                  Citizen Dashboard
                </Link>
              </li>
              <li>
                <Link to="/my-reports" className="transition hover:text-cyan-300">
                  My Reports
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition hover:text-cyan-300">
                  Emergency Contacts
                </Link>
              </li>
              <li>
                <Link to="/responder" className="transition hover:text-cyan-300">
                  Responder Command Centre
                </Link>
              </li>
              <li>
                <Link to="/responder/map" className="transition hover:text-cyan-300">
                  Live Incident Map
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SAFEGRID Emergency Response Platform. Hackathon Demonstration Edition.</p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            <ShieldAlert className="h-3.5 w-3.5 text-cyan-400" />
            Track 2 – Captain America
          </p>
        </div>
      </div>
    </footer>
  );
}
