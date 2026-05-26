import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDuas } from '../context/DuaContext.jsx';

function fmtNum(n) {
  return new Intl.NumberFormat('ar-EG').format(n || 0);
}

export default function DuaReader() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { duas, isRead, toggleRead } = useDuas();
  const idx = duas.findIndex((d) => String(d.id) === String(id));
  if (idx < 0) return <div className="p-6 text-center">الدعاء غير موجود</div>;
  const dua = duas[idx];
  const prev = duas[idx - 1];
  const next = duas[idx + 1];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-cream via-surface to-cream">
      <header className="px-4 pt-4 pb-2 flex items-center justify-between gap-2" style={{ paddingTop: `calc(1rem + var(--safe-top))` }}>
        <Link
          to="/duas"
          className="w-10 h-10 rounded-full bg-surface flex items-center justify-center shadow-soft active:scale-95 transition"
          aria-label="رجوع"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-primary">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </Link>
        <span className="text-sm font-bold text-primary arabic-numerals">
          {fmtNum(dua.id)} / {fmtNum(duas.length)}
        </span>
        <button
          onClick={() => toggleRead(dua.id)}
          className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
            isRead(dua.id) ? 'bg-primary text-cream' : 'bg-primary/10 text-primary'
          }`}
        >
          {isRead(dua.id) ? '✓ تم' : 'تم'}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-6">
        <p className="font-amiri text-3xl md:text-4xl leading-[2.2] text-primary text-center max-w-2xl" dir="rtl">
          {dua.text}
        </p>
      </main>

      <footer className="px-4 pb-6 flex items-center justify-between gap-2" style={{ paddingBottom: `calc(1.5rem + var(--safe-bottom))` }}>
        <button
          onClick={() => prev && navigate(`/duas/${prev.id}`)}
          disabled={!prev}
          className="flex-1 py-3 rounded-2xl bg-surface text-primary font-bold shadow-soft disabled:opacity-40 active:scale-95 transition"
        >
          السابق
        </button>
        <button
          onClick={() => next && navigate(`/duas/${next.id}`)}
          disabled={!next}
          className="flex-1 py-3 rounded-2xl bg-primary text-cream font-bold shadow-soft disabled:opacity-40 active:scale-95 transition"
        >
          التالي
        </button>
      </footer>
    </div>
  );
}
