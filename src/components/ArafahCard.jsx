import { useState } from 'react';
import { KEYS, read, write } from '../services/storage.js';

export default function ArafahCard() {
  const [collapsed, setCollapsed] = useState(() => read(KEYS.arafahCardCollapsed, false));

  const toggle = () => {
    setCollapsed((c) => {
      const next = !c;
      write(KEYS.arafahCardCollapsed, next);
      return next;
    });
  };

  return (
    <button
      onClick={toggle}
      className="w-full text-right bg-gradient-to-bl from-primary to-secondary text-cream rounded-3xl p-5 shadow-card no-select active:scale-[0.99] transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-gold text-xl">۞</span>
            <h3 className="font-bold text-lg">يوم عرفة</h3>
          </div>
          {collapsed ? (
            <p className="text-cream/80 text-sm">اضغط للاطلاع على فضل اليوم</p>
          ) : (
            <p className="leading-relaxed text-cream/90 font-amiri text-[15px]">
              يومٌ تُجابُ فيه الدعوات، ويُعتِقُ اللهُ فيه من النار أكثر من أيِّ يوم.
              فأَكثِر من التَّكبير والتَّسبيح والاستغفار وأَلِحَّ على ربِّك بالدعاء.
            </p>
          )}
        </div>
        <span className={`text-cream/70 transition ${collapsed ? '' : 'rotate-180'}`}>▾</span>
      </div>
    </button>
  );
}
