import { useEffect, useState } from 'react';
import { KEYS, read } from '../services/storage.js';
import { usePrayer } from '../context/PrayerContext.jsx';
import { PRAYER_LABELS } from '../constants.js';

export default function CatchUpBanner() {
  const { times } = usePrayer();
  const [message, setMessage] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const lastActive = read(KEYS.lastActiveAt, 0);
    const now = Date.now();
    const TWO_HOURS = 2 * 60 * 60 * 1000;

    let msg = null;

    if (times) {
      const missed = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']
        .filter((p) => times[p] < now && times[p] > lastActive)
        .pop();
      if (missed) {
        msg = `فاتك وقت ${PRAYER_LABELS[missed]} — أكمِل وِردك`;
      }
    }

    if (!msg && lastActive && now - lastActive > TWO_HOURS) {
      msg = 'يوم عرفة يومٌ تُجاب فيه الدعوات — لا تُفوِّت لحظاته';
    }

    if (msg) setMessage(msg);
  }, [times]);

  if (!message || dismissed) return null;

  return (
    <div className="bg-gold/15 border border-gold/30 rounded-2xl p-3 flex items-start gap-3">
      <span className="text-gold text-lg shrink-0">۞</span>
      <p className="flex-1 text-sm text-primary font-bold leading-relaxed">{message}</p>
      <button
        onClick={() => setDismissed(true)}
        className="text-primary/60 text-xs px-2 py-1 rounded-lg active:scale-95 transition"
        aria-label="إخفاء"
      >
        ✕
      </button>
    </div>
  );
}
