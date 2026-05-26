import { createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react';
import { KEYS, read, write } from '../services/storage.js';
import { markActive } from '../services/notifications.js';

const Ctx = createContext(null);

export function DuaProvider({ children }) {
  const [data, setData] = useState({ title: '', intro: '', duas: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [readIds, setReadIds] = useState(() => read(KEYS.duasRead, []));

  useEffect(() => {
    let cancelled = false;
    fetch('/data/duas.json')
      .then((r) => {
        if (!r.ok) throw new Error('fetch_failed');
        return r.json();
      })
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setLoading(false);
        }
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
