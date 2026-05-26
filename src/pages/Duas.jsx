import { useMemo, useState, useRef, useEffect } from 'react';
import { useDuas } from '../context/DuaContext.jsx';
import { Link } from 'react-router-dom';

function fmtNum(n) {
  return new Intl.NumberFormat('ar-EG').format(n || 0);
}

function slug(s) {
  return encodeURIComponent(s);
}

export default function Duas() {
  const {
    title,
    intro,
    duas,
    categories,
    loading,
    error,
    isRead,
    toggleRead,
    readCount,
    totalCount,
  } = useDuas();
  const [openCat, setOpenCat] = useState(null);
  const sectionRefs = useRef({});

  // Default-open the first category once data loads
  useEffect(() => {
    if (openCat == null && categories.length > 0) {
      setOpenCat(categories[0]);
    }
  }, [categories, openCat]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const cat of categories) map.set(cat, []);
    for (const d of duas) {
      const arr = map.get(d.category);
      if (arr) arr.push(d);
      else map.set(d.category, [d]);
    }
    return map;
  }, [duas, categories]);

  const counts = useMemo(() => {
    const out = {};
    for (const cat of categories) {
      const list = grouped.get(cat) || [];
      const read = list.filter((d) => isRead(d.id)).length;
      out[cat] = { total: list.length, read };
    }
    return out;
  }, [grouped, categories, isRead]);

  const shareDua = async (text) => {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard?.writeText(text);
        alert('تم نسخ الدعاء');
      }
    } catch {/* ignore */}
  };

  const jumpToCategory = (cat) => {
    setOpenCat(cat);
    requestAnimationFrame(() => {
      const el = sectionRefs.current[cat];
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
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
        <p className="text-center text-ink/60">تعذّر تحميل الأدعية. حاول إعادة فتح التطبيق.</p>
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

        {categories.length > 1 && (
          <div className="mb-4 -mx-1 overflow-x-auto" dir="rtl">
            <div className="flex gap-2 px-1 pb-1">
              {categories.map((cat) => {
                const c = counts[cat] || { total: 0, read: 0 };
                const active = openCat === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => jumpToCategory(cat)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition border ${
                      active
                        ? 'bg-primary text-cream border-primary shadow-soft'
                        : 'bg-surface text-ink/70 border-primary/15'
                    }`}
                  >
                    {cat}
                    <span className="mr-2 arabic-numerals opacity-70">
                      {fmtNum(c.read)}/{fmtNum(c.total)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {categories.map((cat) => {
          const list = grouped.get(cat) || [];
          if (list.length === 0) return null;
          const isOpen = openCat === cat;
          const c = counts[cat] || { total: 0, read: 0 };
          return (
            <section
              key={cat}
              ref={(el) => (sectionRefs.current[cat] = el)}
              className="mb-3"
            >
              <button
                onClick={() => setOpenCat(isOpen ? null : cat)}
                className="w-full bg-gradient-to-bl from-primary/10 to-gold/15 text-primary rounded-2xl px-4 py-3 flex items-center justify-between shadow-soft active:scale-[0.99] transition"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-gold text-lg">۞</span>
                  <h2 className="font-bold text-base truncate">{cat}</h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs arabic-numerals text-primary/70 font-bold">
                    {fmtNum(c.read)}/{fmtNum(c.total)}
                  </span>
                  <span className={`text-primary/60 transition-transform ${isOpen ? 'rotate-180' : ''}`}>▾</span>
                </div>
              </button>

              {isOpen && (
                <ul className="space-y-3 mt-3">
                  {list.map((dua) => (
                    <li
                      key={dua.id}
                      className={`bg-surface rounded-2xl p-4 shadow-soft transition ${
                        isRead(dua.id) ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className="w-7 h-7 rounded-full bg-primary text-cream text-xs font-bold flex items-center justify-center arabic-numerals shrink-0">
                          {fmtNum(dua.id)}
                        </span>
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
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}
