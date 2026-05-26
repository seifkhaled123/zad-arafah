import { useParams, Link, Navigate } from 'react-router-dom';
import { useDhikr } from '../context/DhikrContext.jsx';
import { useEffect, useRef, useState } from 'react';
import { KEYS, read } from '../services/storage.js';

function fmtNum(n) {
  return new Intl.NumberFormat('ar-EG').format(n || 0);
}

export default function CounterDetail() {
  const { id } = useParams();
  const { list, counts, increment } = useDhikr();
  const dhikr = list.find((d) => d.id === id);
  const count = counts[id] || 0;
  const [pulse, setPulse] = useState(0);
  const pulseRef = useRef(null);

  useEffect(() => () => clearTimeout(pulseRef.current), []);

  if (!dhikr) return <Navigate to="/counter" replace />;

  const handleTap = () => {
    increment(id);
    if (read(KEYS.soundEnabled, false)) {
      try {
        const a = new Audio('data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YRAAAAB/f39/f39/f39/f39/f39/');
        a.volume = 0.2;
        a.play().catch(() => {});
      } catch {/* ignore */}
    }
    if ('vibrate' in navigator) navigator.vibrate(15);
    setPulse((p) => p + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-cream to-surface">
      <header className="px-4 pt-4 pb-2 flex items-center gap-2" style={{ paddingTop: `calc(1rem + var(--safe-top))` }}>
        <Link
          to="/counter"
          className="w-10 h-10 rounded-full bg-surface flex items-center justify-center shadow-soft active:scale-95 transition"
          aria-label="رجوع"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-primary">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </Link>
      </header>

      <div className="px-6 mt-6 text-center">
        <p className="font-amiri text-3xl text-primary leading-snug" dir="rtl">
          {dhikr.text}
        </p>
      </div>

      <button
        onClick={handleTap}
        className="flex-1 mt-8 mb-6 mx-4 rounded-3xl bg-gradient-to-b from-surface to-cream shadow-card flex flex-col items-center justify-center active:scale-[0.99] transition no-select"
        style={{ paddingBottom: `calc(2rem + var(--safe-bottom))` }}
      >
        <p className="text-ink/50 text-sm mb-2">العدد التراكمي</p>
        <p
          key={pulse}
          className="text-8xl font-bold text-primary arabic-numerals tabular-nums tracking-tight animate-pulse-once"
          dir="ltr"
        >
          {fmtNum(count)}
        </p>
        <div className="mt-12 px-8 py-3 rounded-full bg-primary text-cream font-bold text-lg shadow-soft">
          اضغط للتسبيح
        </div>
        <p className="text-ink/40 text-xs mt-3">يمكنك الضغط على أي مكان</p>
      </button>
    </div>
  );
}
