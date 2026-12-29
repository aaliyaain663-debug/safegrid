import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#040b18] px-4 text-center">
      <BrandLogo size="lg" />
      <p className="mt-8 font-mono text-sm font-semibold text-cyan-400">ERROR 404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-white">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        The SAFEGRID route you requested doesn’t exist or may have moved.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-5 py-2.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20"
        >
          <ArrowLeft className="h-4 w-4" />
          Back Home
        </Link>
        <Link
          to="/sos"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-500"
        >
          <ShieldAlert className="h-4 w-4" />
          Report SOS
        </Link>
      </div>
    </div>
  );
}
