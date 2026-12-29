import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  ClipboardList,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Radio,
  RotateCcw,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { DemoModeBanner } from '../common/Badges';
import { NotificationBell } from '../common/NotificationBell';
import { useAuth } from '../../context/AuthContext';
import { useIncidents } from '../../context/IncidentContext';

export function DashboardLayout({ variant = 'citizen' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isDemoMode, signOut } = useAuth();
  const { realtimeStatus, stats, resetDemo } = useIncidents();
  const navigate = useNavigate();

  const isResponderView = variant === 'responder';

  const navItems = isResponderView
    ? [
        { to: '/responder', label: 'Command Centre', icon: LayoutDashboard, end: true },
        {
          to: '/responder/incidents',
          label: 'Incident Management',
          icon: ClipboardList,
          badge: stats.pending > 0 ? stats.pending : null,
        },
        { to: '/responder/map', label: 'Interactive Map', icon: Map },
        { to: '/safety', label: 'Safety Guide', icon: BookOpen },
        { to: '/about', label: 'About SAFEGRID', icon: Activity },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/sos', label: 'SOS Emergency', icon: ShieldAlert, accent: true },
        {
          to: '/my-reports',
          label: 'My Reports',
          icon: FileText,
          badge: stats.active > 0 ? stats.active : null,
        },
        { to: '/profile', label: 'Profile & Contacts', icon: User },
        { to: '/safety', label: 'Safety Guide', icon: BookOpen },
      ];

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const realtimePill = () => {
    if (realtimeStatus === 'connected') {
      return { color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10', dot: 'bg-emerald-400', label: 'Live' };
    }
    if (realtimeStatus === 'demo-live') {
      return { color: 'text-amber-200 border-amber-500/30 bg-amber-500/10', dot: 'bg-amber-400', label: 'Demo Sync' };
    }
    if (realtimeStatus === 'error') {
      return { color: 'text-red-300 border-red-500/30 bg-red-500/10', dot: 'bg-red-400', label: 'Offline' };
    }
    return { color: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10', dot: 'bg-cyan-400', label: 'Syncing' };
  };

  const rt = realtimePill();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#061124] border-r border-slate-800/80">
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <BrandLogo size="sm" to="/" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-4">
        <div
          className={`rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-wider ${
            isResponderView
              ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
              : 'border-slate-700/70 bg-slate-800/40 text-slate-300'
          }`}
        >
          {isResponderView ? 'Responder Command' : 'Citizen Portal'}
        </div>
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  item.accent
                    ? isActive
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                      : 'border border-red-500/35 bg-red-500/12 text-red-200 hover:bg-red-600 hover:text-white'
                    : isActive
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/30'
                    : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {item.label}
              </span>
              {item.badge != null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isResponderView ? 'bg-red-500/20 text-red-300' : 'bg-cyan-500/20 text-cyan-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}

        <div className="my-4 border-t border-slate-800/80" />

        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <Home className="h-4.5 w-4.5" />
          Public Home
        </Link>

        {isDemoMode && (
          <button
            type="button"
            onClick={resetDemo}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-amber-300/90 transition hover:bg-amber-500/10 hover:text-amber-200"
          >
            <RotateCcw className="h-4.5 w-4.5" />
            Reset Demo Data
          </button>
        )}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#0a1930] p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-sm font-bold text-cyan-300">
            {(user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{user?.full_name || 'User'}</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-200"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#040b18] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:fixed lg:inset-y-0 lg:flex lg:flex-col z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative h-full w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {isDemoMode && <DemoModeBanner compact />}

        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#040b18]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 text-slate-300 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${rt.color}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${rt.dot} animate-pulse`} />
                <Radio className="h-3 w-3" />
                {rt.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {!isResponderView && (
              <Link
                to="/sos"
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-500 sm:text-sm"
              >
                <ShieldAlert className="h-4 w-4" />
                <span className="hidden sm:inline">Report SOS</span>
                <span className="sm:hidden">SOS</span>
              </Link>
            )}
            <NotificationBell />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
