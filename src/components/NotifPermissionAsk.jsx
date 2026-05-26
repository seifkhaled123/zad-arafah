import { useEffect, useState } from 'react';
import { KEYS, read } from '../services/storage.js';
import { permissionState, requestPermission, isSupported } from '../services/notifications.js';

export default function NotifPermissionAsk() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!isSupported()) return;
    if (read(KEYS.notifPermissionAsked, false)) return;
    if (permissionState() !== 'default') return;

    // Defer until user has had at least one meaningful action OR has spent a few seconds in app
    const lastActive = read(KEYS.lastActiveAt, 0);
    const trigger = () => {
      if (read(KEYS.notifPermissionAsked, false)) return;
      setShow(true);
    };

    if (lastActive) {
      const t = setTimeout(trigger, 1500);
      return () => clearTimeout(t);
    }

    // Otherwise watch for first activity
    const onStorage = (e) => {
      if (e.key === KEYS.lastActiveAt) {
        setTimeout(trigger, 800);
      }
    };
    window.addEventListener('storage', onStorage);
    const interval = setInterval(() => {
      if (read(KEYS.lastActiveAt, 0) > 0) {
        trigger();
        clearInterval(interval);
      }
    }, 1000);

    return () => {
      window.removeEventListener('storage', onStorage);
      clearInterval(interval);
    };
  }, []);

  if (!show) return null;

  const accept = async () => {
    await requestPermission();
    setShow(false);
  };
  const decline = () => {
    // mark asked so we don't re-prompt this session
    try {
      localStorage.setItem(KEYS.notifPermissionAsked, 'true');
    } catch {/* ignore */}
    setShow(false);
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center p-4">
      <div
        className="bg-surface rounded-3xl shadow-card w-full max-w-md p-5 animate-fade-up"
        style={{ paddingBottom: `calc(1.25rem + var(--safe-bottom))` }}
      >
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-primary">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10 21a2 2 0 0 0 4 0" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-primary text-lg">تذكيرات يوم عرفة</h2>
            <p className="text-ink/70 text-sm mt-1 leading-relaxed">
              هل تأذن لنا بتذكيرك بأوقات الصلاة والذِكر في يوم عرفة؟
            </p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={decline}
            className="flex-1 py-2.5 rounded-xl border-2 border-primary/15 text-ink/80 font-bold active:scale-95 transition"
          >
            لاحقًا
          </button>
          <button
            onClick={accept}
            className="flex-[2] py-2.5 rounded-xl bg-primary text-cream font-bold shadow-soft active:scale-95 transition"
          >
            نعم، ذكّرني
          </button>
        </div>
      </div>
    </div>
  );
}
