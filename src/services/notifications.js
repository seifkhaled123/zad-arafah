import { KEYS, read, write } from './storage.js';

const timers = new Map();

export function isSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function permissionState() {
  if (!isSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestPermission() {
  if (!isSupported()) return 'unsupported';
  write(KEYS.notifPermissionAsked, true);
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return 'denied';
  }
}

async function showVia(title, options) {
  if (!isSupported() || Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg && reg.showNotification) {
      await reg.showNotification(title, options);
      return;
    }
  } catch {
    /* fall through */
  }
  try {
    new Notification(title, options);
  } catch {
    /* ignore */
  }
}

export function scheduleAt(key, timestamp, title, body) {
  cancel(key);
  const delay = timestamp - Date.now();
  if (delay <= 0) return;
  const t = setTimeout(() => {
    showVia(title, { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', dir: 'rtl', lang: 'ar', tag: key });
    timers.delete(key);
  }, delay);
  timers.set(key, t);
}

export function cancel(key) {
  const t = timers.get(key);
  if (t) {
    clearTimeout(t);
    timers.delete(key);
  }
}

export function cancelAll() {
  for (const t of timers.values()) clearTimeout(t);
  timers.clear();
}

const PRAYER_BODIES = {
  fajr: 'حان الآن وقت صلاة الفجر',
  dhuhr: 'حان الآن وقت صلاة الظهر',
  asr: 'حان الآن وقت صلاة العصر',
  maghrib: 'حان الآن وقت صلاة المغرب',
  isha: 'حان الآن وقت صلاة العشاء',
};

export function schedulePrayerNotifications(times) {
  if (!times) return;
  for (const name of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    scheduleAt(`prayer-${name}`, times[name], 'حان وقت الصلاة', PRAYER_BODIES[name]);
  }
}

const INACTIVITY_KEY = 'inactivity';
const INACTIVITY_MS = 2 * 60 * 60 * 1000;

export function armInactivityTimer({ maghribAt }) {
  cancel(INACTIVITY_KEY);
  const now = Date.now();
  const fireAt = now + INACTIVITY_MS;
  const dayStart = new Date();
  dayStart.setHours(5, 0, 0, 0);
  // restrict to 05:00 → maghrib window
  if (fireAt < dayStart.getTime()) return;
  if (maghribAt && fireAt > maghribAt) return;
  scheduleAt(
    INACTIVITY_KEY,
    fireAt,
    'يوم عرفة',
    'يوم عرفة يومٌ تُجاب فيه الدعوات — أكمِل وِردك'
  );
}

export function markActive() {
  write(KEYS.lastActiveAt, Date.now());
}
