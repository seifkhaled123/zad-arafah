import { useState } from 'react';
import ArafahCard from '../components/ArafahCard.jsx';
import CountdownCard from '../components/CountdownCard.jsx';
import PrayerStrip from '../components/PrayerStrip.jsx';
import ProgressSummary from '../components/ProgressSummary.jsx';
import CatchUpBanner from '../components/CatchUpBanner.jsx';
import SettingsSheet from '../components/SettingsSheet.jsx';
import { Link } from 'react-router-dom';
import { useInstallPromptCtx } from '../context/InstallContext.jsx';
import { ARAFAH_DATE, EID_DATE } from '../constants.js';

function formatDates() {
  const d = new Date();
  const gregorian = d.toLocaleDateString('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    hijri = '';
  }
  return { gregorian, hijri };
}

function todayLocalStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { isStandalone, installed, open: openInstall } = useInstallPromptCtx();
  const { gregorian, hijri } = formatDates();
  const todayStr = todayLocalStr();
  const isArafah = todayStr === ARAFAH_DATE;
  const isEid = todayStr === EID_DATE;

  const share = async () => {
    const data = {
      title: 'زاد عرفة',
      text: 'رفيقك في يوم عرفة — سبحة وأدعية ومواقيت',
      url: window.location.origin + '/',
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard?.writeText(data.url);
        alert('تم نسخ الرابط');
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-full pb-24">
      <header className="sticky top-0 z-20 bg-cream/95 backdrop-blur px-4 pt-3 pb-2" style={{ paddingTop: `calc(0.75rem + var(--safe-top))` }}>
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-soft shrink-0">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-gold">
                <path d="M14 2a10 10 0 1 0 8 16 8 8 0 0 1-8-16z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-primary text-lg leading-none">زاد عرفة</h1>
              <p className="text-xs text-ink/60 truncate">{gregorian}{hijri && ` • ${hijri}`}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isStandalone && !installed && (
              <button
                onClick={openInstall}
                className="px-3 py-1.5 text-xs font-bold rounded-full bg-gold/20 text-primary border border-gold/40 active:scale-95 transition"
              >
                تثبيت
              </button>
            )}
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-full bg-surface flex items-center justify-center shadow-soft active:scale-95 transition"
              aria-label="الإعدادات"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-primary">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 17l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1A2 2 0 1 1 19.7 7l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
              </svg>
            </button>
          </div>
        </div>
        {isArafah && (
          <div className="max-w-md mx-auto mt-2">
            <span className="inline-block px-3 py-1 rounded-full bg-gold/20 text-primary text-xs font-bold border border-gold/30">
              ۞ يوم عرفة المبارك
            </span>
          </div>
        )}
        {isEid && (
          <div className="max-w-md mx-auto mt-2 text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-l from-gold to-primary text-cream text-sm font-bold shadow-soft">
              عيد أضحى مبارك
            </span>
          </div>
        )}
      </header>

      <main className="px-4 pt-4 pb-6 space-y-4 max-w-md mx-auto">
        <CatchUpBanner />
        <ArafahCard />
        <CountdownCard />
        <PrayerStrip />
        <ProgressSummary />

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to="/counter"
            className="bg-primary text-cream rounded-2xl p-4 text-center font-bold shadow-soft active:scale-95 transition"
          >
            ابدأ التسبيح
          </Link>
          <Link
            to="/duas"
            className="bg-gold text-primary rounded-2xl p-4 text-center font-bold shadow-soft active:scale-95 transition"
          >
            اقرأ الأدعية
          </Link>
        </div>

        <button
          onClick={share}
          className="w-full py-3 rounded-2xl border-2 border-primary/15 text-primary font-bold active:scale-95 transition flex items-center justify-center gap-2"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.6 13.5l6.9 4M15.5 6.5l-6.9 4" />
          </svg>
          شارك التطبيق
        </button>
      </main>

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
