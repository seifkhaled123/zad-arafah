import { usePrayer } from '../context/PrayerContext.jsx';
import { ARAFAH_DATE } from '../constants.js';

function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export default function CountdownCard() {
  const { maghribAt, now } = usePrayer();
  const todayStr = todayLocalStr();
  const isArafahToday = todayStr === ARAFAH_DATE;
  const isPast = now >= maghribAt;
  const diff = Math.max(0, maghribAt - now);
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  if (!isArafahToday) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-soft text-center">
        <p className="text-ink/70 text-sm">يوم عرفة هذا العام</p>
        <p className="text-primary font-bold text-lg mt-1">الثلاثاء 26 مايو 2026</p>
      </div>
    );
  }

  if (isPast) {
    return (
      <div className="bg-gradient-to-bl from-gold/20 to-primary/10 rounded-3xl p-5 shadow-soft text-center">
        <p className="text-ink/70 text-sm">يوم عرفة المبارك</p>
        <p className="text-primary font-bold text-xl mt-1">تقبّل الله منّا ومنكم</p>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-3xl p-5 shadow-soft">
      <p className="text-ink/60 text-sm text-center">يتبقّى على المغرب</p>
      <div
        className="mt-2 flex items-center justify-center gap-1 text-primary font-bold arabic-numerals"
        dir="ltr"
      >
        <Unit value={pad(hours)} />
        <Colon />
        <Unit value={pad(minutes)} />
        <Colon />
        <Unit value={pad(seconds)} />
      </div>
    </div>
  );
}

function Unit({ value }) {
  return (
    <span className="inline-block min-w-[3ch] text-center text-3xl tracking-tight">
      {value}
    </span>
  );
}

function Colon() {
  return <span className="text-2xl text-primary/40 mx-0.5">:</span>;
}

function todayLocalStr() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
