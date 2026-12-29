import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, AlertCircle, CheckCircle2, Info, Radio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useIncidents } from '../../context/IncidentContext';
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTime } from '../../utils/formatters';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { notifications, unreadCount, markRead, markAllRead } = useIncidents();
  const { isResponder } = useAuth();

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const iconForType = (type) => {
    if (type === 'alert') return <AlertCircle className="h-4 w-4 text-red-400" />;
    if (type === 'success') return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
    if (type === 'status') return <Radio className="h-4 w-4 text-cyan-400" />;
    return <Info className="h-4 w-4 text-blue-400" />;
  };

  const handleItemClick = async (n) => {
    if (!n.is_read) await markRead(n.id);
    setOpen(false);
    if (isResponder) navigate('/responder/incidents');
    else navigate('/my-reports');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/70 bg-[#0a1930] text-slate-300 transition hover:border-cyan-500/40 hover:text-white"
        aria-label="Notifications"
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-lg shadow-red-500/40">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-fade-in-up absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#081529] shadow-2xl sm:w-96 z-50">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Notifications</h3>
              <p className="text-[11px] text-slate-400">{unreadCount} unread updates</p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-cyan-400 transition hover:bg-cyan-500/10"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/80">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-slate-400">
                No notifications yet.
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleItemClick(n)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-white/5 ${
                    !n.is_read ? 'bg-cyan-500/[0.06]' : ''
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{iconForType(n.type)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-xs font-semibold ${n.is_read ? 'text-slate-300' : 'text-white'}`}>
                        {n.title}
                      </p>
                      <span className="shrink-0 text-[10px] text-slate-500">
                        {formatRelativeTime(n.created_at)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{n.message}</p>
                  </div>
                  {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-400" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
