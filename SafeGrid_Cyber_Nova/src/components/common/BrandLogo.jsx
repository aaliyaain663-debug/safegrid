import { Link } from 'react-router-dom';

export function BrandLogo({ size = 'md', showTagline = false, to = '/' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  const content = (
    <div className="flex items-center gap-2.5">
      <div
        className={`${iconSize} flex shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-[#0a1930] shadow-lg shadow-cyan-500/10`}
      >
        <svg viewBox="0 0 64 64" className="h-[78%] w-[78%]" fill="none" aria-hidden="true">
          <path
            d="M32 6L52 14V29C52 42.5 43.2 53.5 32 58C20.8 53.5 12 42.5 12 29V14L32 6Z"
            fill="#0c1f3a"
            stroke="#22d3ee"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M19 32H25L28.5 22L34.5 41L38.5 32H45"
            stroke="#ef4444"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`${textSize} font-extrabold tracking-tight text-white`}>
          SAFE<span className="text-cyan-400">GRID</span>
        </div>
        {showTagline && (
          <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
            Emergency Response Network
          </p>
        )}
      </div>
    </div>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
