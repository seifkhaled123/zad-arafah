import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { KEYS, read, write } from '../services/storage.js';
import {
  computePrayerTimes,
  getMaghribFallback,
  getNextPrayer,
  requestLocation,
} from '../services/prayerTimes.js';
import { ARAFAH_DATE, MANUAL_MAGHRIB_DEFAULT } from '../constants.js';

const Ctx = createContext(null);

function arafahDate() {
  const [y, m, d] = ARAFAH_DATE.split('-').map(Number);
  const dt = new Date();
  dt.setFullYear(y, m - 1, d);
  dt.setHours(12, 0, 0, 0);
  return dt;
}

export function PrayerProvider({ children }) {
  const [coords, setCoords] = useState(() => {
    const lat = read(KEYS.cachedLat, null);
    const lng = read(KEYS.cachedLng, null);
    return lat != null && lng != null ? { lat, lng } : null;
  });
  const [times, setTimes] = useState(() => read(KEYS.cachedPrayerTimes, null));
  const [locationStatus, setLocationStatus] = useState(coords ? 'granted' : 'idle'); // idle | requesting | granted | denied | unavailable
  const [manualMaghrib, setManualMaghrib] = useState(() => read(KEYS.manualMaghrib, MANUAL_MAGHRIB_DEFAULT));
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const compute = useCallback((c) => {
    try {
      const t = computePrayerTimes({ lat: c.lat, lng: c.lng, date: arafahDate() });
      setTimes(t);
      write(KEYS.cachedPrayerTimes, t);
    } catch (e) {
      console.error('prayer time calc failed', e);
    }
  }, []);

  useEffect(() => {
    if (coords && !times) compute(coords);
  }, [coords, times, compute]);

  const requestPermission = useCallback(async () => {
    setLocationStatus('requesting');
    try {
      const c = await requestLocation();
      setCoords(c);
      setLocationStatus('granted');
      write(KEYS.cachedLat, c.lat);
      write(KEYS.cachedLng, c.lng);
      compute(c);
      return c;
    } catch (e) {
      const status = e && e.code === 1 ? 'denied' : 'unavailable';
      setLocationStatus(status);
      return null;
    }
  }, [compute]);

  const setManual = useCallback((hhmm) => {
    setManualMaghrib(hhmm);
    write(KEYS.manualMaghrib, hhmm);
  }, []);

  const maghribAt = useMemo(() => {
    if (times?.maghrib) return times.maghrib;
    return getMaghribFallback(manualMaghrib, arafahDate());
  }, [times, manualMaghrib]);

  const nextPrayer = useMemo(() => (times ? getNextPrayer(times, now) : null), [times, now]);

  const value = useMemo(
    () => ({
      coords,
      times,
      maghribAt,
      nextPrayer,
      now,
      locationStatus,
      manualMaghrib,
      setManualMaghrib: setManual,
      requestPermission,
    }),
    [coords, times, maghribAt, nextPrayer, now, locationStatus, manualMaghrib, setManual, requestPermission]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrayer() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePrayer must be used inside PrayerProvider');
  return v;
}
