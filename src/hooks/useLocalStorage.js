import { useState, useCallback, useEffect } from 'react';
import { read, write } from '../services/storage.js';

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = read(key, null);
    return stored !== null ? stored : initialValue;
  });

  const setAndPersist = useCallback(
    (next) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        write(key, resolved);
        return resolved;
      });
    },
    [key]
  );

  // Sync across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key) {
        const stored = read(key, null);
        setValue(stored !== null ? stored : initialValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, initialValue]);

  return [value, setAndPersist];
}
