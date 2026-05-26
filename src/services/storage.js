const KEYS = {
  dhikrList: 'dhikr_list',
  dhikrCount: (id) => `dhikr_count_${id}`,
  duasRead: 'duas_read',
  lastActiveAt: 'last_active_at',
  celebrationShown: 'celebration_shown',
  cachedPrayerTimes: 'cached_prayer_times',
  cachedLat: 'cached_lat',
  cachedLng: 'cached_lng',
  manualMaghrib: 'manual_maghrib',
  prayerNotificationsEnabled: 'prayer_notifications_enabled',
  installPromptDismissed: 'install_prompt_dismissed',
  notifPermissionAsked: 'notif_permission_asked',
  arafahCardCollapsed: 'arafah_card_collapsed',
  installPromptLastShown: 'install_prompt_last_shown',
  soundEnabled: 'sound_enabled',
};

export { KEYS };

export function read(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return fallback;
    if (v === 'true') return true;
    if (v === 'false') return false;
    if (v[0] === '{' || v[0] === '[') return JSON.parse(v);
    const n = Number(v);
    if (!Number.isNaN(n) && v.trim() !== '' && /^-?\d+(\.\d+)?$/.test(v)) return n;
    return v;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
      return;
    }
    if (typeof value === 'object') {
      localStorage.setItem(key, JSON.stringify(value));
    } else {
      localStorage.setItem(key, String(value));
    }
  } catch {
    /* quota / privacy mode — ignore */
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
