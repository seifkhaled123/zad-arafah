import { usePrayer } from '../context/PrayerContext.jsx';
import { KEYS, read, write } from '../services/storage.js';
import { useState } from 'react';
import { useInstallPromptCtx } from '../context/InstallContext.jsx';

export default function SettingsSheet({ open, onClose }) {
  const { manualMaghrib, setManualMaghrib, requestPermission, locationStatus } = usePrayer();
  const { open: openInstall, installed, isStandalone } = useInstallPromptCtx();
  const [prayerNotifs, setPrayerNotifs] = useState(() => read(KEYS.prayerNotificationsEnabled, true));
  const [sound, setSound] = useState(() => read(KEYS.soundEnabled, false));
  const [hhmm, setHhmm] = useState(manualMaghrib || '19:50');

  if (!open) return null;

  const savePrayerNotifs = (v) => {
    setPrayerNotifs(v);
    write(KEYS.prayerNotificationsEnabled, v);
  };
  const saveSound = (v) => {
    setSound(v);
    write(KEYS.soundEnabled, v);
  };
  const saveMaghrib = () => {
    setManualMaghrib(hhmm);
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-surface rounded-t-3xl w-full max-w-md p-5 shadow-card animate-fade-up"
        style={{ paddingBottom: `calc(1.25rem + var(--safe-bottom))` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-ink/15 rounded-full mx-auto mb-4" />
        <h2 className="text-xl font-bold text-primary mb-4">الإعدادات</h2>

        <Row>
          <Toggle label="تنبيهات الصلاة" value={prayerNotifs} onChange={savePrayerNotifs} />
        </Row>
        <Row>
          <Toggle label="صوت النقر في السبحة" value={sound} onChange={saveSound} />
        </Row>

        <Row>
          <div className="w-full">
            <p className="font-bold text-ink mb-2">وقت المغرب اليدوي</p>
            <p className="text-xs text-ink/60 mb-2">يُستخدَم عند تعذُّر الموقع</p>
            <div className="flex gap-2" dir="ltr">
              <input
                type="time"
                value={hhmm}
                onChange={(e) => setHhmm(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-primary/20 bg-cream arabic-numerals"
              />
              <button
                onClick={saveMaghrib}
                className="px-4 py-2 rounded-xl bg-primary text-cream font-bold active:scale-95 transition"
              >
                حفظ
              </button>
            </div>
          </div>
        </Row>

        <Row>
          <button
            onClick={requestPermission}
            disabled={locationStatus === 'requesting'}
            className="w-full py-2.5 rounded-xl border-2 border-primary/15 text-primary font-bold active:scale-95 transition disabled:opacity-60"
          >
            {locationStatus === 'granted' ? 'تحديث الموقع' : 'تفعيل الموقع'}
          </button>
        </Row>

        {!isStandalone && !installed && (
          <Row>
            <button
              onClick={() => {
                openInstall();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-gold/20 text-primary font-bold active:scale-95 transition"
            >
              تثبيت التطبيق على الشاشة الرئيسية
            </button>
          </Row>
        )}

        <button
          onClick={onClose}
          className="w-full mt-3 py-3 rounded-2xl bg-primary text-cream font-bold shadow-soft active:scale-95 transition"
        >
          إغلاق
        </button>
      </div>
    </div>
  );
}

function Row({ children }) {
  return <div className="py-3 border-b border-primary/10 last:border-b-0 flex items-center">{children}</div>;
}

function Toggle({ label, value, onChange }) {
  return (
    <label className="w-full flex items-center justify-between cursor-pointer">
      <span className="font-bold text-ink">{label}</span>
      <span
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-7 w-12 rounded-full transition ${value ? 'bg-primary' : 'bg-ink/20'}`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
            value ? 'right-0.5' : 'right-[1.375rem]'
          }`}
        />
      </span>
    </label>
  );
}
