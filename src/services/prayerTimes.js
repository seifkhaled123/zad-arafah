import {
  Coordinates,
  CalculationMethod,
  PrayerTimes,
  Madhab,
} from 'adhan';
import { MANUAL_MAGHRIB_DEFAULT } from '../constants.js';

export function computePrayerTimes({ lat, lng, date }) {
  const coords = new Coordinates(lat, lng);
  const params = CalculationMethod.UmmAlQura();
  params.madhab = Madhab.Shafi;
  const pt = new PrayerTimes(coords, date, params);
  return {
    fajr: pt.fajr.getTime(),
    sunrise: pt.sunrise.getTime(),
    dhuhr: pt.dhuhr.getTime(),
    asr: pt.asr.getTime(),
    maghrib: pt.maghrib.getTime(),
    isha: pt.isha.getTime(),
  };
}

export function getMaghribFallback(manualHHmm = MANUAL_MAGHRIB_DEFAULT, date = new Date()) {
  const [h, m] = (manualHHmm || MANUAL_MAGHRIB_DEFAULT).split(':').map(Number);
  const d = new Date(date);
  d.setHours(h || 19, m || 50, 0, 0);
  return d.getTime();
}

export function getNextPrayer(times, now = Date.now()) {
  if (!times) return null;
  const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const name of order) {
    if (times[name] > now) return { name, at: times[name] };
  }
  return null;
}

export function requestLocation(opts = {}) {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('geolocation_unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 1000 * 60 * 60 * 24, ...opts }
    );
  });
}
