import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDhikr } from '../context/DhikrContext.jsx';

function fmtNum(n) {
  return new Intl.NumberFormat('ar-EG').format(n || 0);
}

export default function CounterList() {
  const { list, counts, addCustom, reset, remove } = useDhikr();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const [menuFor, setMenuFor] = useState(null);

  const submit = () => {
    if (text.trim()) {
      addCustom(text);
      setText('');
      setAdding(false);
    }
  };

  return (
    <div className="min-h-full pb-24" style={{ paddingTop: 'var(--safe-top)' }}>
      <header className="sticky top-0 z-20 bg-cream/95 backdrop-blur px-4 pt-4 pb-3">
        <div className="max-w-md mx-auto">
          <h1 className="font-bold text-primary text-xl">السبحة</h1>
          <p className="text-xs text-ink/60 mt-0.5">اختر الذِّكر لتبدأ التسبيح</p>
        </div>
      </header>

      <main className="px-4 pt-4 max-w-md mx-auto space-y-2.5">
        {list.map((d) => (
          <div key={d.id} className="relative">
            <Link
              to={`/counter/${d.id}`}
              className="block bg-surface rounded-2xl p-4 shadow-soft active:scale-[0.99] transition"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-amiri text-xl text-primary leading-tight flex-1 min-w-0">{d.text}</p>
                <div className="text-right shrink-0">
                  <p className="text-2xl font-bold text-ink arabic-numerals">{fmtNum(counts[d.id] || 0)}</p>
                  <p className="text-[10px] text-ink/50">مرة</p>
                </div>
              </div>
            </Link>
            <button
              onClick={(e) => {
                e.preventDefault();
                setMenuFor(menuFor === d.id ? null : d.id);
              }}
              className="absolute top-2 left-2 w-8 h-8 flex items-center justify-center text-ink/40 active:scale-95 transition"
              aria-label="خيارات"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
            {menuFor === d.id && (
              <div className="absolute top-10 left-2 z-10 bg-surface rounded-xl shadow-card border border-primary/10 overflow-hidden min-w-[10rem]">
                <button
                  onClick={() => {
                    if (confirm(`تصفير عداد "${d.text}"؟`)) reset(d.id);
                    setMenuFor(null);
                  }}
                  className="w-full text-right px-4 py-2.5 text-sm font-bold text-ink hover:bg-primary/5"
                >
                  تصفير العداد
                </button>
                {d.isCustom && (
                  <button
                    onClick={() => {
                      if (confirm(`حذف "${d.text}"؟`)) remove(d.id);
                      setMenuFor(null);
                    }}
                    className="w-full text-right px-4 py-2.5 text-sm font-bold text-red-600 border-t border-primary/10 hover:bg-red-50"
                  >
                    حذف الذكر
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {!adding ? (
          <button
            onClick={() => setAdding(true)}
            className="w-full py-4 rounded-2xl border-2 border-dashed border-primary/30 text-primary font-bold active:scale-95 transition"
          >
            + إضافة ذكر
          </button>
        ) : (
          <div className="bg-surface rounded-2xl p-4 shadow-soft space-y-2">
            <input
              autoFocus
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="اكتب الذكر…"
              className="w-full px-3 py-2.5 rounded-xl border border-primary/20 bg-cream font-amiri text-lg text-right"
              dir="rtl"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setAdding(false);
                  setText('');
                }}
                className="flex-1 py-2.5 rounded-xl border-2 border-primary/15 text-ink/80 font-bold active:scale-95 transition"
              >
                إلغاء
              </button>
              <button
                onClick={submit}
                className="flex-1 py-2.5 rounded-xl bg-primary text-cream font-bold active:scale-95 transition"
              >
                إضافة
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
