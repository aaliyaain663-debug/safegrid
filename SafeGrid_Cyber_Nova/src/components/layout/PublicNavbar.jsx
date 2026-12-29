import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldAlert,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { DemoModeBanner } from '../common/Badges';
import { useAuth } from '../../context/AuthContext';

export function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isResponder, isDemoMode, signOut } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/safety', label: 'Safety Guide', icon: BookOpen },
    { to: '/about', label: 'About', icon: Info },
  ];

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#040b18]/85 backdrop-blur-xl">
      {isDemoMode && <DemoModeBanner compact />}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo size="md" showTagline />

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-cyan-500/12 text-cyan-300'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Link
                to={isResponder ? '/responder' : '/dashboard'}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
              >
                <LayoutDashboard className="h-4 w-4" />
                {isResponder ? 'Command Centre' : 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                Register
              </Link>
            </>
          )}
          <Link
            to={user && isResponder ? '/responder/incidents' : '/sos'}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500"
          >
            <ShieldAlert className="h-4 w-4" />
            SOS Alert
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/70 text-slate-200 md:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-800 bg-[#071326] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-300 hover:bg-white/5'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="my-2 border-t border-slate-800" />
            {user ? (
              <>
                <Link
                  to={isResponder ? '/responder' : '/dashboard'}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-cyan-500/15 px-3.5 py-2.5 text-sm font-semibold text-cyan-200"
                >
                  {isResponder ? 'Command Centre' : 'Citizen Dashboard'}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-white/5"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-cyan-500/15 px-3.5 py-2.5 text-sm font-semibold text-cyan-200"
                >
                  Create Citizen Account
                </Link>
              </>
            )}
            <Link
              to={user && isResponder ? '/responder/incidents' : '/sos'}
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white"
            >
              <AlertTriangle className="h-4 w-4" />
              Report Emergency (SOS)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
