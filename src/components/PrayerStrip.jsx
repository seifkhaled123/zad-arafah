import { usePrayer } from '../context/PrayerContext.jsx';
import { PRAYER_LABELS } from '../constants.js';

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

function fmt(ms) {
  if (!ms) return '—';
  const d = new Date(ms);
  return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function PrayerStrip() {
  const { times, nextPrayer, requestPermission, locationStatus } = usePrayer();

  if (!times) {
    return (
      <div className="bg-surface rounded-3xl p-5 shadow-soft">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-primary">مواقيت الصلاة</h3>
        </div>
        <p className="text-ink/60 text-sm mb-3">
          {locationStatus === 'denied' || locationStatus === 'unavailable'
            ? 'غير متاح — فعّل الموقع للحصول على المواقيت الدقيقة'
            : 'احصل على مواقيت الصلاة الدقيقة بناءً على موقعك'}
        </p>
        <button
          onClick={requestPermission}
          disabled={locationStatus === 'requesting'}
          className="w-full py-2.5 rounded-2xl bg-primary text-cream font-bold text-sm shadow-soft disabled:opacity-60 active:scale-95 transition"
        >
          {locationStatus === 'requesting' ? 'جاري التحديد…' : 'تفعيل الموقع'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-3xl p-4 shadow-soft">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="font-bold text-primary text-sm">مواقيت الصلاة</h3>
        {nextPrayer && (
          <span className="text-xs text-ink/60">
            القادمة: <strong className="text-primary">{PRAYER_LABELS[nextPrayer.name]}</strong>
          </span>
        )}
      </div>
      <ul className="flex justify-between gap-1" dir="rtl">
        {PRAYERS.map((name) => {
          const isNext = nextPrayer?.name === name;
          return (
            <li
              key={name}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-2xl transition ${
                isNext ? 'bg-primary text-cream shadow-soft' : 'text-ink/70'
              }`}
            >
              <span className={`text-[11px] font-bold ${isNext ? 'text-gold' : 'text-ink/60'}`}>
                {PRAYER_LABELS[name]}
              </span>
              <span className="text-xs mt-1 arabic-numerals font-bold" dir="ltr">
                {fmt(times[name])}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
