import { createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react';
import { KEYS, read, write } from '../services/storage.js';
import { DEFAULT_DHIKR } from '../constants.js';
import { markActive } from '../services/notifications.js';

const Ctx = createContext(null);

function loadList() {
  const stored = read(KEYS.dhikrList, null);
  if (Array.isArray(stored) && stored.length > 0) return stored;
  write(KEYS.dhikrList, DEFAULT_DHIKR);
  return DEFAULT_DHIKR;
}

function loadCount(id) {
  const v = read(KEYS.dhikrCount(id), 0);
  return typeof v === 'number' ? v : 0;
}

export function DhikrProvider({ children }) {
  const [list, setList] = useState(loadList);
  const [counts, setCounts] = useState(() => {
    const obj = {};
    for (const d of loadList()) obj[d.id] = loadCount(d.id);
    return obj;
  });

  // Re-hydrate counts when the list changes (e.g., new custom dhikr added)
  useEffect(() => {
    setCounts((prev) => {
      const next = { ...prev };
      for (const d of list) {
        if (next[d.id] === undefined) next[d.id] = loadCount(d.id);
      }
      return next;
    });
  }, [list]);

  const increment = useCallback((id) => {
    setCounts((prev) => {
      const next = (prev[id] || 0) + 1;
      write(KEYS.dhikrCount(id), next);
      return { ...prev, [id]: next };
    });
    markActive();
  }, []);

  const reset = useCallback((id) => {
    setCounts((prev) => {
      write(KEYS.dhikrCount(id), 0);
      return { ...prev, [id]: 0 };
    });
  }, []);

  const addCustom = useCallback((text) => {
    const t = (text || '').trim();
    if (!t) return;
    const id = `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const entry = { id, text: t, isCustom: true };
    setList((prev) => {
      const next = [...prev, entry];
      write(KEYS.dhikrList, next);
      return next;
    });
  }, []);

  const remove = useCallback((id) => {
    setList((prev) => {
      const item = prev.find((d) => d.id === id);
      if (!item || !item.isCustom) return prev;
      const next = prev.filter((d) => d.id !== id);
      write(KEYS.dhikrList, next);
      return next;
    });
    write(KEYS.dhikrCount(id), null);
  }, []);

  const total = useMemo(
    () => list.reduce((sum, d) => sum + (counts[d.id] || 0), 0),
    [list, counts]
  );

  const value = useMemo(
    () => ({ list, counts, total, increment, reset, addCustom, remove }),
    [list, counts, total, increment, reset, addCustom, remove]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDhikr() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useDhikr must be used inside DhikrProvider');
  return v;
}
