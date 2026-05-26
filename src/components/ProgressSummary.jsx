import { useDhikr } from '../context/DhikrContext.jsx';
import { useDuas } from '../context/DuaContext.jsx';

function fmtNum(n) {
  return new Intl.NumberFormat('ar-EG').format(n || 0);
}

export default function ProgressSummary() {
  const { list, counts, total } = useDhikr();
  const { readCount, totalCount } = useDuas();
  const pct = totalCount > 0 ? Math.round((readCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-bl from-primary to-secondary text-cream rounded-3xl p-6 shadow-card text-center">
        <p className="text-cream/80 text-sm">مجموع الذِّكر</p>
        <p className="text-5xl font-bold mt-2 arabic-numerals tracking-tight">{fmtNum(total)}</p>
        <p className="text-cream/70 text-xs mt-2">يتقبّل الله منّا ومنكم</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {list.map((d) => (
          <div
            key={d.id}
            className="bg-surface rounded-2xl p-3 shadow-soft flex flex-col items-end text-right"
          >
            <p className="font-amiri text-[15px] leading-tight text-primary line-clamp-2 min-h-[2.4em]">
              {d.text}
            </p>
            <p className="text-2xl font-bold text-ink mt-2 arabic-numerals">{fmtNum(counts[d.id] || 0)}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-2xl p-4 shadow-soft">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-ink/70">الأدعية المقروءة</span>
          <span className="text-sm font-bold text-primary arabic-numerals">
            {fmtNum(readCount)} / {fmtNum(totalCount)}
          </span>
        </div>
        <div className="h-2 bg-primary/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-gold to-primary rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
