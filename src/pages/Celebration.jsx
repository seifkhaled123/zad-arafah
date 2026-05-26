import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { useDhikr } from '../context/DhikrContext.jsx';
import { useDuas } from '../context/DuaContext.jsx';
import { KEYS, write } from '../services/storage.js';

function fmtNum(n) {
  return new Intl.NumberFormat('ar-EG').format(Math.round(n) || 0);
}

function useCountUp(target, duration = 1800) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!target) {
      setValue(0);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const elapsed = t - start;
      const p = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export default function Celebration({ onClose }) {
  const { list, counts, total } = useDhikr();
  const { readCount, totalCount } = useDuas();
  const [step, setStep] = useState(0);
  const loopIntervalRef = useRef(null);

  const animatedTotal = useCountUp(step >= 2 ? total : 0, 2000);

  useEffect(() => {
    if ('vibrate' in navigator) navigator.vibrate([40, 40, 40]);

    confetti({
      particleCount: 140,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#C9A24B', '#E5C57A', '#1C5C44', '#0E3D2E', '#F6F1E4'],
    });

    loopIntervalRef.current = setInterval(() => {
      confetti({
        particleCount: 20,
        startVelocity: 18,
        gravity: 0.35,
        scalar: 0.9,
        spread: 360,
        ticks: 200,
        origin: { x: Math.random(), y: -0.05 },
        colors: ['#C9A24B', '#E5C57A', '#1C5C44'],
      });
    }, 1200);

    const timers = [
      setTimeout(() => setStep(1), 300),
      setTimeout(() => setStep(2), 1100),
      setTimeout(() => setStep(3), 3300),
      setTimeout(() => setStep(4), 4400),
    ];

    return () => {
      timers.forEach(clearTimeout);
      if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);
    };
  }, []);

  const close = () => {
    write(KEYS.celebrationShown, true);
    if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);
    onClose?.();
  };

  const share = async () => {
    const text = `الحمد لله، أتممتُ يوم عرفة بـ ${fmtNum(total)} ذِكرًا و ${fmtNum(readCount)} دعاءً.\nتقبّل الله منّا ومنكم.`;
    try {
      if (navigator.share) await navigator.share({ text, title: 'يَتَقَبَّلُ اللهُ دُعَاءَكُم' });
      else await navigator.clipboard?.writeText(text);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] overflow-y-auto text-cream"
      style={{
        background:
          'radial-gradient(ellipse at 50% 30%, rgba(201,162,75,0.18) 0%, rgba(14,61,46,1) 55%, #061f17 100%)',
      }}
    >
      <Stars />
      <Crescent />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-start px-6 py-12" style={{ paddingTop: `calc(3rem + var(--safe-top))`, paddingBottom: `calc(3rem + var(--safe-bottom))` }}>
        <div className="w-full max-w-md mx-auto flex flex-col items-center text-center gap-8">
          {step >= 1 && (
            <p
              className="font-amiri text-4xl md:text-5xl leading-snug text-cream animate-fade-up"
              style={{ textShadow: '0 0 24px rgba(201,162,75,0.4)' }}
            >
              يَتَقَبَّلُ اللهُ دُعَاءَكُم
            </p>
          )}

          {step >= 2 && (
            <div className="animate-fade-up">
              <p
                className="font-amiri text-3xl md:text-4xl text-gold"
                style={{ textShadow: '0 0 30px rgba(201,162,75,0.55)' }}
              >
                عيدُ أضحى مبارك
              </p>
              <p className="font-amiri text-base md:text-lg text-cream/80 mt-2">
                كلُّ عامٍ وأنتم إلى الله أقرب
              </p>
            </div>
          )}

          {step >= 3 && (
            <div className="w-full bg-cream/5 border border-gold/20 backdrop-blur rounded-3xl p-5 animate-fade-up">
              <p className="text-cream/80 text-sm">مجموع ذِكرك اليوم</p>
              <p className="text-6xl md:text-7xl font-bold text-gold arabic-numerals mt-2 tracking-tight">
                {fmtNum(animatedTotal)}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {list
                  .filter((d) => (counts[d.id] || 0) > 0)
                  .map((d) => (
                    <div
                      key={d.id}
                      className="bg-primary/40 rounded-xl py-2 px-3 flex items-center justify-between gap-2"
                    >
                      <span className="font-amiri text-sm text-cream/90 truncate flex-1 text-right">
                        {d.text}
                      </span>
                      <span className="text-sm font-bold text-gold arabic-numerals shrink-0">
                        {fmtNum(counts[d.id] || 0)}
                      </span>
                    </div>
                  ))}
              </div>
              <p className="text-cream/80 text-sm mt-4 arabic-numerals">
                قرأتَ {fmtNum(readCount)} من {fmtNum(totalCount)} دعاء
              </p>
            </div>
          )}

          {step >= 4 && (
            <p className="font-amiri text-2xl text-cream/90 animate-fade-up">
              تقبّل الله منّا ومنكم صالح الأعمال
            </p>
          )}

          {step >= 4 && (
            <div className="w-full flex flex-col gap-2.5 mt-4 animate-fade-up">
              <button
                onClick={close}
                className="w-full py-3.5 rounded-2xl bg-gold text-primary font-bold text-lg shadow-card active:scale-95 transition"
              >
                الحمد لله
              </button>
              <button
                onClick={share}
                className="w-full py-3 rounded-2xl border border-cream/30 text-cream font-bold active:scale-95 transition"
              >
                مشاركة
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stars() {
  const stars = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    top: Math.random() * 100,
    left: Math.random() * 100,
    size: 1 + Math.random() * 2,
    delay: Math.random() * 3,
  }));
  return (
    <div className="absolute inset-0 pointer-events-none">
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full bg-cream animate-twinkle"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

function Crescent() {
  return (
    <div
      className="absolute top-6 right-6 pointer-events-none animate-float"
      style={{ filter: 'drop-shadow(0 0 24px rgba(201,162,75,0.45))' }}
    >
      <svg viewBox="0 0 80 80" className="w-20 h-20" fill="none">
        <defs>
          <linearGradient id="cgold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5DC93" />
            <stop offset="100%" stopColor="#B58A35" />
          </linearGradient>
        </defs>
        <path
          d="M52 8 a32 32 0 1 0 0 64 a26 26 0 1 1 0 -64z"
          fill="url(#cgold)"
        />
      </svg>
    </div>
  );
}
