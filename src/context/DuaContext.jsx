import { createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react';
import { KEYS, read, write } from '../services/storage.js';
import { markActive } from '../services/notifications.js';

const Ctx = createContext(null);

const DEFAULT_CATEGORY = 'من جوامع دعاء النبي ﷺ';

export function DuaProvider({ children }) {
  const [data, setData] = useState({ title: '', intro: '', duas: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [readIds, setReadIds] = useState(() => read(KEYS.duasRead, []));

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetch('/data/duas.json').then((r) => {
        if (!r.ok) throw new Error('duas_fetch_failed');
        return r.json();
      }),
      fetch('/data/duas2.json')
        .then((r) => (r.ok ? r.json() : { duas: [] }))
        .catch(() => ({ duas: [] })),
    ])
      .then(([base, extra]) => {
        if (cancelled) return;

        const baseDuas = (base.duas || []).map((d) => ({
          ...d,
          category: d.category || DEFAULT_CATEGORY,
        }));
        const extraDuas = (extra.duas || []).map((d) => ({
          ...d,
          category: d.category || DEFAULT_CATEGORY,
        }));
        const allDuas = [...baseDuas, ...extraDuas];

        const categories = [];
        const seen = new Set();
        for (const d of allDuas) {
          if (!seen.has(d.category)) {
            seen.add(d.category);
            categories.push(d.category);
          }
        }

        setData({
          title: base.title || 'الأدعية',
          intro: base.intro || '',
          duas: allDuas,
          categories,
        });
        setLoading(false);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleRead = useCallback((id) => {
    setReadIds((prev) => {
      const has = prev.includes(id);
      const next = has ? prev.filter((x) => x !== id) : [...prev, id];
      write(KEYS.duasRead, next);
      return next;
    });
    markActive();
  }, []);

  const isRead = useCallback((id) => readIds.includes(id), [readIds]);

  const readCount = readIds.length;
  const totalCount = data.duas.length;

  const value = useMemo(
    () => ({ ...data, loading, error, readIds, toggleRead, isRead, readCount, totalCount }),
    [data, loading, error, readIds, toggleRead, isRead, readCount, totalCount]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDuas() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useDuas must be used inside DuaProvider');
  return v;
}
