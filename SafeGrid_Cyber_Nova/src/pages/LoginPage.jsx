import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff, Lock, Mail, Shield, User } from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { Footer } from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_USERS } from '../services/demoData';
import { isValidEmail } from '../utils/formatters';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { signIn, isDemoMode } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Please enter your password (minimum 6 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await signIn({ email: email.trim(), password });
      addToast({
        type: 'success',
        title: `Welcome back, ${profile.full_name || 'User'}`,
        message:
          profile.role === 'responder'
            ? 'Responder Command Centre unlocked.'
            : 'Signed in to your Citizen Dashboard.',
      });
      const from = location.state?.from;
      if (profile.role === 'responder') {
        navigate(from?.startsWith('/responder') ? from : '/responder', { replace: true });
      } else {
        navigate(from && !from.startsWith('/responder') ? from : '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    const target = DEMO_USERS.find((u) => u.role === role);
    if (target) {
      setEmail(target.email);
      setPassword(target.password);
      setError('');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#040b18]">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Sign in to SAFEGRID</h1>
            <p className="mt-2 text-sm text-slate-400">
              Access your Citizen Dashboard or Authorized Responder Command Centre.
            </p>
          </div>

          <div className="sg-card rounded-3xl p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/12 p-3 text-xs text-red-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="sg-input pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="sg-input pr-10 pl-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full rounded-xl bg-cyan-500 px-4 py-3 text-sm font-bold text-[#040b18] shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400 disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-400">
              Don’t have a citizen account?{' '}
              <Link to="/register" className="font-semibold text-cyan-300 hover:text-cyan-200">
                Register now
              </Link>
            </p>
          </div>

          {/* Demo Helper Box */}
          {isDemoMode && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] p-5">
              <p className="text-xs font-bold tracking-wider text-amber-200 uppercase">
                Hackathon Local Demo Credentials
              </p>
              <p className="mt-1 text-[11px] text-amber-100/80">
                Click a role below to auto-fill simulated demo accounts. Open Citizen & Responder in
                two separate tabs to see real-time cross-tab syncing!
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => fillDemo('citizen')}
                  className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-[#0a1930] px-3 py-2.5 text-left transition hover:border-cyan-400"
                >
                  <User className="h-4 w-4 shrink-0 text-cyan-400" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">Demo Citizen</p>
                    <p className="truncate font-mono text-[10px] text-slate-400">citizen@safegrid.demo</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('responder')}
                  className="flex items-center gap-2 rounded-xl border border-red-500/35 bg-[#0a1930] px-3 py-2.5 text-left transition hover:border-red-400"
                >
                  <Shield className="h-4 w-4 shrink-0 text-red-400" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">Demo Responder</p>
                    <p className="truncate font-mono text-[10px] text-slate-400">responder@safegrid.demo</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-[11px] text-slate-500">
            Responder privileges are strictly controlled by backend administrators and cannot be
            self-assigned during public registration.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
