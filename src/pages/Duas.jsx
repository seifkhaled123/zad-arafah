import { useDuas } from '../context/DuaContext.jsx';
import { Link } from 'react-router-dom';

function fmtNum(n) {
  return new Intl.NumberFormat('ar-EG').format(n || 0);
}

export default function Duas() {
  const { title, intro, duas, loading, error, isRead, toggleRead, readCount, totalCount } = useDuas();

  const shareDua = async (text) => {
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard?.writeText(text);
        alert('تم نسخ الدعاء');
      }
    } catch {
      /* ignore */
    }
  };

  if (loading) {
    return (
      <div className="min-h-full flex items-center justify-center pb-24">
        <p className="text-ink/60">جارٍ التحميل…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-full flex items-center justify-center pb-24 px-6">
        <p className="text-center text-ink/60">
          تعذّر تحميل الأدعية. حاول إعادة فتح التطبيق.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-full pb-24" style={{ paddingTop: 'var(--safe-top)' }}>
      <header className="sticky top-0 z-20 bg-cream/95 backdrop-blur px-4 pt-4 pb-3 border-b border-primary/5">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-bold text-primary text-xl">{title || 'الأدعية'}</h1>
            <p className="text-xs text-ink/60 mt-0.5 arabic-numerals">
              {fmtNum(readCount)} من {fmtNum(totalCount)} مقروء
            </p>
          </div>
        </div>
      </header>

      <main className="px-4 pt-4 max-w-md mx-auto">
        {intro && (
          <div className="bg-gradient-to-bl from-primary/95 to-secondary text-cream rounded-3xl p-5 shadow-card mb-4">
            <p className="font-amiri text-base leading-relaxed">{intro}</p>
          </div>
        )}

        <ul className="space-y-3">
          {duas.map((dua) => (
            <li
              key={dua.id}
              className={`bg-surface rounded-2xl p-4 shadow-soft transition ${
                isRead(dua.id) ? 'opacity-70' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-primary text-cream text-xs font-bold flex items-center justify-center arabic-numerals shrink-0">
                    {fmtNum(dua.id)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => shareDua(dua.text)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-primary/60 active:scale-95 transition hover:bg-primary/5"
                    aria-label="مشاركة"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <path d="M8.6 13.5l6.9 4M15.5 6.5l-6.9 4" />
                    </svg>
                  </button>
                  <Link
                    to={`/duas/${dua.id}`}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-primary/60 active:scale-95 transition hover:bg-primary/5"
                    aria-label="فتح"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <path d="M15 3h6v6" />
                      <path d="M10 14L21 3" />
                      <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
                    </svg>
                  </Link>
                </div>
              </div>

              <Link to={`/duas/${dua.id}`} className="block">
                <p className="font-amiri text-[19px] leading-[1.9] text-ink text-right" dir="rtl">
                  {dua.text}
                </p>
              </Link>

              <div className="mt-3 flex items-center justify-end">
                <button
                  onClick={() => toggleRead(dua.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                    isRead(dua.id)
                      ? 'bg-primary text-cream'
                      : 'bg-primary/10 text-primary hover:bg-primary/15'
                  }`}
                >
                  {isRead(dua.id) ? '✓ تم' : 'تم'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
