# PRD — "زاد عرفة" : A Day-of-Arafah Companion PWA

> Hand this document to Claude Code together with `duas.json`.
> Build target: an **installable Progressive Web App (PWA)** that runs in the browser on **Android and iOS**, prompts the user to install it to their home screen, and is shared as a single link.

---

## 1. Summary

`زاد عرفة` is a single-purpose **Progressive Web App** for **يوم عرفة (the Day of Arafah)**. It is opened from a link, works on any modern phone (Android or iOS), and **prompts the user to install it to their home screen right after it loads** — so it feels like a native app while being shareable as a plain URL.

It does three things:

1. **A dhikr counter (سبحة)** — pick a word of remembrance, tap to count; counts are saved and *accumulate* (stack) across sessions.
2. **An أدعية page** — a curated, scrollable collection of the supplications of the Prophet ﷺ to recite on the Day of Arafah.
3. **A progress home screen** — an at-a-glance dashboard of everything the user has done.

On top of that: a five-prayer **prayer-times view with notifications**, gentle **inactivity reminders**, and a one-time **celebration at Maghrib** on the Day of Arafah that shows the user their full progress, the message *يَتَقَبَّلُ اللهُ دُعَاءَكُم*, and an Eid greeting.

The app is **offline-first** (works without a connection after first load), Arabic-only, fully right-to-left, with no accounts and no backend. The browser's geolocation is the only device service used.

> **Why a PWA:** one link covers both Android and iOS with zero app-store friction, and recipients can re-share the link instantly. The trade-off is in notifications — see §8, which is honest about what a no-backend PWA can and cannot do.

---

## 2. Background — why the Day of Arafah

The Day of Arafah is the 9th of Dhul Hijjah; **in 2026 it falls on Tuesday 26 May**. It is the day before Eid al-Adha and the spiritual peak of the Hajj. For Muslims not on pilgrimage, it remains one of the most significant days of the year: a day of fasting, repentance, and — above all — **abundant supplication and dhikr**, since it is held to be a day on which du'a is accepted and forgiveness is abundant. Muslims are encouraged to multiply *tahleel* (لا إله إلا الله), *takbeer* (الله أكبر), *tahmeed* (الحمد لله) and *tasbeeh* (سبحان الله), and to make heartfelt du'a.

This app helps a Muslim **make the most of that single day**: it gives them the words to say, an easy way to count them, the prophetic du'as to recite, gentle nudges so the day doesn't slip by, and a closing moment of gratitude at sunset. Every screen and every message should be warm, calm, and encouraging.

---

## 3. Goals & non-goals

**Goals**
- One shareable link that works on **Android and iOS**.
- **Prompt installation to the home screen** immediately after the link opens (platform-aware).
- Make counting dhikr effortless and satisfying (one-tap, with haptic vibration where supported).
- Persist counts permanently and cumulatively per word.
- Present the prophetic du'as in a clean, readable, distraction-free way.
- Give the user a clear sense of progress, plus prayer times for the day.
- End the day with a warm, celebratory Maghrib screen.
- Work fully offline after first load.

**Non-goals**
- No login, accounts, or cloud sync.
- No backend server (a backend is only mentioned as an *optional* enhancement for push — §8.4).
- No native app-store submission, no Flutter / native code.
- No Quran reader, Hajj-rituals guide, or qibla.
- No ads, no analytics, no payments.

---

## 4. Platform & tech stack

| Concern | Choice |
|---|---|
| Type | Installable PWA (web app) |
| Targets | Mobile browsers — Chrome on Android, Safari on iOS (16.4+). Should also run on desktop browsers. |
| Framework | **React 18 + Vite** |
| PWA tooling | **`vite-plugin-pwa`** (generates the web app manifest + service worker via Workbox) |
| Routing | `react-router-dom` (hash or browser routing; client-side only) |
| State | React Context + hooks (one context each for dhikr, du'as, prayer times) |
| Persistence | `localStorage` (via a small wrapper / `useLocalStorage` hook) |
| Prayer times | **`adhan`** (the `adhan-js` npm package) |
| Location | Browser **Geolocation API** |
| Celebration FX | **`canvas-confetti`** |
| Fonts | Self-hosted **Amiri** (du'a/dhikr text) + **Tajawal** (UI) via `@fontsource/amiri` and `@fontsource/tajawal` |
| Styling | Tailwind CSS (with RTL enabled) — or plain CSS modules; either is fine |
| Notifications | Web **Notification API** + service worker (best-effort; see §8) |

Plain HTML/CSS/JS is acceptable too, but React + Vite + `vite-plugin-pwa` is the recommended path — it scaffolds a compliant, installable PWA quickly.

---

## 5. Install experience — *the headline feature*

The app must **detect the platform on load and guide the user to install it to their home screen**, because the install path differs between Android and iOS. This logic lives in an `InstallPrompt` component + a `useInstallPrompt` hook.

### 5.1 State detection (run on first load)

- `isStandalone` — already installed / running as an app:
  `window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true`
- `isIOS` — `/iphone|ipad|ipod/i.test(userAgent)` (and not MSStream)
- `isAndroid` — `/android/i.test(userAgent)`
- `isInAppBrowser` — opened inside WhatsApp/Telegram/Instagram/Facebook's embedded browser (detect common in-app-browser UA tokens such as `FBAN`, `FB_IAB`, `Instagram`, `Line`, `WhatsApp`, etc.).

**If `isStandalone` is true → never show install UI.** The app is already installed.

### 5.2 Android (Chrome) flow

- Add a listener for the **`beforeinstallprompt`** event; call `e.preventDefault()` and stash the event as `deferredPrompt`.
- **~1.5 seconds after first load** (let the page paint first), show a custom **install bottom-sheet**:
  - App icon, title `ثبِّت "زاد عرفة" على هاتفك`, line `ليكون رفيقك في يوم عرفة — بنقرة واحدة، وبدون متجر تطبيقات`.
  - Primary button `تثبيت الآن` → calls `deferredPrompt.prompt()`, then awaits `deferredPrompt.userChoice`.
  - Secondary `لاحقًا` dismisses.
- Listen for the **`appinstalled`** event → hide the sheet, store `installed = true`.

### 5.3 iOS (Safari) flow

iOS Safari does **not** support `beforeinstallprompt` — there is no programmatic install. So:

- On first load, if `isIOS && !isStandalone && Safari`, show a custom **instruction overlay**:
  - Text: `لتثبيت التطبيق على شاشتك: اضغط زر المشاركة ⬆️ ثم اختر "إضافة إلى الشاشة الرئيسية"`.
  - A visual pointer/arrow toward the Safari Share button (bottom toolbar) and a small Share-icon illustration.
  - A `فهمت` dismiss button.
- If `isIOS && isInAppBrowser` (link opened inside WhatsApp/Instagram/etc.), show instead: `لتثبيت التطبيق، افتح هذا الرابط في متصفح Safari` — because Add-to-Home-Screen only works from Safari.

### 5.4 Android in-app browser

- If `isAndroid && isInAppBrowser`, install via `beforeinstallprompt` is unavailable/unreliable. Show: `للحصول على أفضل تجربة وتثبيت التطبيق، افتح الرابط في متصفح Chrome` (offer a "copy link" / "open in browser" affordance where possible).

### 5.5 Timing, persistence & re-prompting

- Show the install prompt **on the first visit, ~1–2s after load**.
- If dismissed, store the dismissal in `localStorage` and **do not nag** — but keep a small, always-available **`تثبيت` chip in the Home header** so the user can install later.
- Re-show the full prompt at most once per later session (not every navigation).
- After successful install, never show it again.

### 5.6 Notification permission timing

Do **not** request notification permission on cold load (bad UX; browsers may auto-block). Request it **after the user installs the app, or after their first meaningful action** (first counter tap or opening the prayer-times view), with a one-line rationale first: `هل تأذن لنا بتذكيرك بأوقات الصلاة والذِكر في يوم عرفة؟`.

---

## 6. Information architecture

A single-page app with a **bottom navigation bar** of 3 tabs (RTL order):

1. **الرئيسية** — Home / progress dashboard
2. **السبحة** — Dhikr counter (list → detail)
3. **الأدعية** — Du'as

Plus views reached by navigation, not tabs:
- **Counter detail** — opened from the السبحة list.
- **Du'a reader** (focus mode) — opened from a du'a card.
- **Celebration** — a full-screen view shown automatically at/after Maghrib on the Day of Arafah.
- **Install prompt** and **settings sheet** — overlays, not routes.

---

## 7. Screens & features

### 7.1 Home — `الرئيسية`

A calm, scrollable dashboard, top to bottom:

1. **Header** — app name `زاد عرفة`, today's Gregorian + Hijri date, a `يوم عرفة` badge, a settings icon, and (if not installed) the small `تثبيت` chip.
2. **Arafah card (collapsible)** — 2–3 lines on the virtue of the day; collapsed after first open.
3. **Countdown card** — a live countdown to **Maghrib today** (`يتبقّى على المغرب: 03:12:40`), updating every second while visible.
4. **Prayer-times strip** — the five daily prayers with their times, the **next** prayer highlighted (§9).
5. **Progress summary**
   - One large hero number: **total dhikr count** (sum across all words).
   - Small cards, one per dhikr word, each showing the word and its cumulative count.
   - A du'as-read indicator: `قرأت 12 من 54 دعاء` with a progress bar.
6. **Quick actions** — `ابدأ التسبيح` → السبحة, `اقرأ الأدعية` → الأدعية.
7. **Share button** — `شارك التطبيق` uses the Web Share API (`navigator.share`) to share the app link; falls back to copy-to-clipboard.
8. Pull-to-refresh re-reads stored values.

The Home view must reflect the latest data whenever it becomes visible.

### 7.2 Counter list — `السبحة` tab

- A list of dhikr words; each row shows the **dhikr text** (Amiri) and its **cumulative count**.
- Tapping a row opens the **Counter detail** view.
- `+ إضافة ذكر` opens a dialog to add a **custom dhikr** (free-text Arabic input).
- Long-press / overflow menu on a row: `تصفير العداد` (reset to 0, with confirmation) and `حذف الذكر` (custom words only).

**Default dhikr list** (seeded on first launch, in order):

1. سُبْحَانَ اللَّه
2. الْحَمْدُ لِلَّه
3. اللَّهُ أَكْبَر
4. لَا إِلَهَ إِلَّا اللَّه
5. أَسْتَغْفِرُ اللَّه
6. لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّه
7. اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّد

### 7.3 Counter detail

- The selected **dhikr text** prominently at the top.
- A **large digital counter** in the center (Tajawal numerals; thousands separators above 999).
- The whole lower area is a **large tap target** — tapping anywhere increments — plus one clearly styled primary button.
- On each tap: `count++`, **vibration** via `navigator.vibrate(15)` where supported (Android; iOS Safari ignores it — that's fine), and a subtle scale/pulse on the number.
- The count is **persisted immediately on every increment** (`localStorage`), survives reload and offline.
- Counts are **cumulative forever** — never auto-reset. Only a manual, confirmed per-word reset.
- Tap **sound is off** by default; an optional soft-click toggle is a nice-to-have.

### 7.4 Du'as — `الأدعية` tab

- A short **intro paragraph** at the top (from `duas.json` → `intro`).
- A **scrollable, numbered list** of all 54 du'as from `duas.json`.
- Each du'a is a **card**: its number, the Arabic text (large, Amiri, tashkeel preserved exactly as in the data file), a `تم` read toggle, and a **share** icon (Web Share API → shares that du'a's text).
- Toggling read updates Home progress and is persisted.
- **Reading focus mode:** tapping a card opens a full-screen reader — the du'a centered and large, with `السابق` / `التالي` controls and a read toggle.

### 7.5 Maghrib celebration & Eid greeting — *today only*

- Config constants: `ARAFAH_DATE = 2026-05-26`, `EID_DATE = 2026-05-27`.
- On `ARAFAH_DATE`, the resolved **Maghrib time** comes from the prayer-time calculation (§9).
- **In-app trigger:** whenever the app opens, if `today == ARAFAH_DATE` AND `now >= maghribTime` AND `celebration_shown == false`, automatically show the **Celebration** view. (This works fully in a PWA — it does not depend on notifications.)

**Celebration view — revealed in a staggered, animated sequence:**

1. **Effects layer** (throughout): a `canvas-confetti` burst on entry plus a slow looping gold/green confetti fall; a deep-green night-sky background with a soft radial **gold glow**; a floating **crescent moon**; a subtle shimmer/twinkle layer.
2. **Sequence** (each item fades + scales in, ~250–400 ms apart):
   - Line 1, large & central: **`يَتَقَبَّلُ اللهُ دُعَاءَكُم`**.
   - Line 2, the Eid greeting in gold: **`عيدُ أضحى مبارك`**, with a smaller `كلُّ عامٍ وأنتم إلى الله أقرب`.
   - Line 3, the **progress summary**: total dhikr (animate **counting up** from 0), per-word breakdown, `قرأت X من 54 دعاء`.
   - Line 4, closing line: `تقبّل الله منّا ومنكم صالح الأعمال`.
3. Buttons: `الحمد لله` to close, and an optional `مشاركة` to share a short text summary of the day.
4. Vibrate `navigator.vibrate([40,40,40])` on entry where supported.

- On close, set `celebration_shown = true` so it shows **once**. After `ARAFAH_DATE`, it never triggers.
- **Eid-day touch:** if `today == EID_DATE`, show a small `عيد أضحى مبارك` banner on the Home header.

> To reuse the app next year, update only `ARAFAH_DATE` and `EID_DATE`.

---

## 8. Notifications — honest scope for a PWA

A no-backend PWA **cannot** fully replicate a native app's scheduled background notifications. The spec below ships a genuinely useful experience today with **zero backend**, and marks a clean optional upgrade for true background push.

### 8.1 What works without a backend (the default build)

- **Permission:** requested at the right moment (§5.6), via the Notification API.
- **While the app is open or recently active:** schedule prayer-time, Maghrib, and 2-hour inactivity notifications with in-app timers and fire them through the service worker (`registration.showNotification(...)`). These are reliable while the PWA is in use.
- **On-open catch-up:** every time the app opens, compute what has happened since `last_active_at` — prayer times that passed, whether 2h+ of inactivity elapsed — and show a gentle **in-app banner** (e.g. `فاتك وقت العصر — أكمِل وِردك` / `يوم عرفة يومٌ تُجاب فيه الدعوات`). This guarantees the user is reminded *every time they return*, regardless of notification support.

### 8.2 Prayer-time notifications

- From the five computed prayer times (§9), schedule a notification at each prayer that is still in the future today. Title `حان وقت الصلاة`; body per prayer (`حان الآن وقت صلاة الفجر`, …`الظهر`, …`العصر`, …`المغرب`, …`العشاء`).
- A settings-sheet toggle `تنبيهات الصلاة` turns these on/off (default on).

### 8.3 Inactivity reminders

- An "active" event = app foregrounded, a counter increment, or a du'a toggled read. On each, store `last_active_at`.
- While the app is open, (re)arm a 2-hour inactivity notification; on the app becoming active, cancel/re-arm.
- Combined with the on-open catch-up banner, the user is consistently nudged. Keep reminders within a **05:00 → Maghrib** window on the Day of Arafah; stop after the celebration has fired.

### 8.4 Optional upgrade — true background push (recommended if you want native-grade reminders)

If reminders must fire when the app is fully **closed**, add **web push** — note that on iOS this requires the app to be **installed to the home screen** (another reason §5 matters), and works on iOS 16.4+.

- Use **Firebase Cloud Messaging (FCM)** — free — for the web-push delivery, plus a tiny scheduler to trigger the sends at prayer/Maghrib times (a free scheduled cloud function, or even a scheduled GitHub Action calling FCM).
- This is the only way to get reliable closed-app notifications on a PWA. It is **out of scope for the default build** but should be implemented behind a clean `notifications service` interface so it can be added without touching the UI.

> Build the default (§8.1–8.3) now. Treat §8.4 as a clearly-scoped optional follow-up.

---

## 9. Location & prayer-time handling

- When needed (Home prayer strip, countdown, celebration, notifications), request location via the browser **Geolocation API** (`navigator.geolocation.getCurrentPosition`). HTTPS is required for this to work — see §12.
- With `adhan`, compute all five prayer times for `ARAFAH_DATE` at that coordinate: Fajr, Dhuhr, Asr, Maghrib, Isha.
- **Calculation method:** default `CalculationMethod.UmmAlQura()` (Asr = Shafi madhab); both exposed as constants so they are trivial to change.
- Cache the five times and the location in `localStorage` so the app works offline and without re-fetching.
- **Fallback:** if location is denied/unavailable, fall back to a manual Maghrib time, default **19:50** local. The prayer strip then shows `غير متاح — فعّل الموقع`, and the countdown + celebration use the manual time. The settings sheet lets the user set the manual Maghrib time.

---

## 10. Data model & persistence

All state lives in `localStorage` behind a small `storage` service. Suggested keys:

| Key | Type | Meaning |
|---|---|---|
| `dhikr_list` | JSON | array of `{ id, text, isCustom }` |
| `dhikr_count_<id>` | number | cumulative count for that dhikr id |
| `duas_read` | JSON | array of read du'a ids |
| `last_active_at` | number | epoch ms of last active event |
| `celebration_shown` | bool | whether the Maghrib celebration has shown |
| `cached_prayer_times` | JSON | `{ fajr, dhuhr, asr, maghrib, isha }` epoch ms |
| `cached_lat` / `cached_lng` | number | last location used |
| `manual_maghrib` | string? | `HH:mm` fallback |
| `prayer_notifications_enabled` | bool | toggle, default true |
| `install_prompt_dismissed` | bool | user dismissed the install prompt |
| `notif_permission_asked` | bool | whether we've already requested permission |
| `arafah_card_collapsed` | bool | Home info-card UI state |

**Contexts (React):** `DhikrContext` (list + counts + increment/reset/add/delete), `DuaContext` (loads `duas.json`, read state), `PrayerContext` (location, prayer times, next prayer). A derived progress value powers the Home dashboard.

Counter increments must write to `localStorage` immediately (the hot path).

---

## 11. UI / design direction

- **Language & direction:** Arabic only, full RTL. Set `<html lang="ar" dir="rtl">`. If using Tailwind, enable RTL-aware utilities (logical properties).
- **Mood:** calm, spiritual, reverent, uncluttered on everyday screens — generous whitespace. The celebration view is the one deliberately rich, festive moment.
- **Color palette** (suggested): primary deep green `#0E3D2E`, secondary `#1C5C44`, gold accent `#C9A24B`, cream background `#F6F1E4`, surfaces `#FFFFFF`/`#FCF9F0`, text `#1B1B1B`.
- **Typography:** `Amiri` for du'a/dhikr Arabic text (renders tashkeel beautifully); `Tajawal` for UI labels, buttons, and counter digits.
- **Counter:** the digits are the visual focus — large, with a generous tap area below.
- **Motion:** gentle on everyday screens (a soft pulse on count). The celebration layers confetti, radial glow, a floating crescent, shimmer, and a staggered count-up reveal.
- **Mobile-first:** designed for phone screens; must look correct in both browser tabs and installed standalone mode (respect safe-area insets — `env(safe-area-inset-*)` — so content clears the iOS notch and home indicator).
- Light mode is primary; dark mode optional.

---

## 12. PWA technicalities

For the app to be installable and offline-capable:

- **HTTPS is mandatory** — service workers, geolocation, notifications, and install all require a secure origin. (Free hosts in §13 provide HTTPS automatically.)
- **Web app manifest** (via `vite-plugin-pwa`):
  - `name` / `short_name`: `زاد عرفة`
  - `description`, `lang: "ar"`, `dir: "rtl"`
  - `start_url: "/"`, `display: "standalone"`, `orientation: "portrait"`
  - `background_color` and `theme_color`: `#0E3D2E`
  - `icons`: 192×192, 512×512, and a 512×512 **maskable** icon
- **`apple-touch-icon`** link in `index.html` `<head>` (iOS uses this for the home-screen icon), plus `<meta name="apple-mobile-web-app-capable" content="yes">` and `apple-mobile-web-app-status-bar-style`.
- **Service worker** (`vite-plugin-pwa`, `registerType: 'autoUpdate'`): precache the app shell, `duas.json`, fonts, and icons so the app **works fully offline** after first load.
- The build must pass a Lighthouse **PWA / installability** check.
- Provide app icons: deep-green background with a gold crescent / prayer-bead motif.

---

## 13. Hosting & sharing

- Deploy the built static site to a **free HTTPS host**: Netlify, Vercel, Cloudflare Pages, or GitHub Pages. Any of them gives an instant public URL (e.g. `zad-arafah.netlify.app`); a custom domain is optional.
- **Sharing:** the app is just that URL — it opens instantly on Android and iOS with no install required to *use* it, and install is offered on top. Recipients can re-share the link with one tap.
- Provide a **QR code** to the URL for in-person sharing.
- In-app the `شارك التطبيق` button uses the Web Share API so users spread the link from within the app.
- **In-app-browser caveat:** when the link is opened inside WhatsApp/Telegram/Instagram's embedded browser, installation is limited — the app detects this and tells the user to open the link in Chrome/Safari (§5.3–5.4).

---

## 14. Suggested project structure

```
zad-arafah/
  index.html                 # apple-touch-icon, theme-color, lang/dir
  vite.config.js             # vite-plugin-pwa config (manifest + SW)
  package.json
  public/
    data/duas.json
    icons/                   # 192, 512, 512-maskable, apple-touch-icon
  src/
    main.jsx
    App.jsx                  # routes + bottom nav
    context/
      DhikrContext.jsx
      DuaContext.jsx
      PrayerContext.jsx
    hooks/
      useLocalStorage.js
      useInstallPrompt.js
      useNotifications.js
    services/
      storage.js
      prayerTimes.js
      notifications.js
    pages/
      Home.jsx
      CounterList.jsx
      CounterDetail.jsx
      Duas.jsx
      DuaReader.jsx
      Celebration.jsx
    components/
      InstallPrompt.jsx
      BottomNav.jsx
      ArafahCard.jsx
      CountdownCard.jsx
      PrayerStrip.jsx
      ProgressSummary.jsx
      DhikrTile.jsx
      DuaCard.jsx
      SettingsSheet.jsx
    styles/
```

---

## 15. Dependencies (npm)

```
react, react-dom
react-router-dom
vite, @vitejs/plugin-react
vite-plugin-pwa
adhan
canvas-confetti
@fontsource/amiri
@fontsource/tajawal
tailwindcss  (optional — or use plain CSS)
```

Use the latest stable versions at build time. Amiri and Tajawal are Open Font License.

---

## 16. Edge cases & rules

- **HTTPS required** — the app must be served over HTTPS or PWA features silently fail.
- **iOS install** — no automatic prompt; show the manual Share → Add-to-Home-Screen overlay (§5.3).
- **In-app browsers** — detect and guide the user to a real browser for install (§5.3–5.4).
- **Already installed** — never show the install prompt when running in standalone mode.
- **Geolocation denied** — fall back to manual Maghrib (default 19:50); never block the app.
- **Notification permission denied** — degrade gracefully; the on-open catch-up banner (§8.1) still reminds the user.
- **Closed-app notifications** — not reliable without the §8.4 push upgrade; do not promise them in copy.
- **Offline** — after first load the app (shell + duas.json + fonts) must work with no connection.
- **`localStorage` cleared** — counts are lost; acceptable, but write on every increment to minimise loss.
- **Late open** — if the user first opens the app after Maghrib on `ARAFAH_DATE` and hasn't seen the celebration, still show it once.
- **After the Day of Arafah** — the app still works as a counter + du'a reader; no celebration, no Arafah-only nudges.
- **RTL correctness** — numbers, punctuation, icons, and bottom-nav order must all read correctly right-to-left.
- **`duas.json`** — load and parse at startup; on failure show a graceful empty state.

---

## 17. Acceptance criteria

The build is complete when:

- [ ] Opening the link loads a 3-tab RTL Arabic PWA (الرئيسية / السبحة / الأدعية) on Android and iOS.
- [ ] The app is **installable** and passes a Lighthouse PWA/installability check.
- [ ] On Android Chrome, an install prompt appears ~1–2s after first load and installs via `beforeinstallprompt`.
- [ ] On iOS Safari, a manual "Add to Home Screen" instruction overlay appears on first load.
- [ ] In-app-browser visits are detected and the user is guided to open in a real browser.
- [ ] When already installed (standalone), no install UI is shown.
- [ ] The 7 default dhikr words are seeded; the user can add/delete custom words.
- [ ] Tapping in the counter increments, vibrates where supported, and persists immediately.
- [ ] Counts are cumulative and survive reload/offline; manual reset works with confirmation.
- [ ] All 54 du'as from `duas.json` render with tashkeel; read-toggle and per-du'a share work.
- [ ] Home shows total dhikr, per-word counts, du'as-read progress, a live Maghrib countdown, and a five-prayer strip with the next prayer highlighted.
- [ ] Prayer times are computed from geolocation, with a 19:50 manual fallback when denied.
- [ ] Prayer-time, inactivity, and on-open catch-up reminders work per §8.1–8.3; a settings toggle controls prayer notifications.
- [ ] On the Day of Arafah at/after Maghrib, the celebration view shows once with layered effects, *يَتَقَبَّلُ اللهُ دُعَاءَكُم*, the Eid greeting *عيدُ أضحى مبارك*, and the animated progress summary.
- [ ] The app works fully offline after first load.
- [ ] A `شارك التطبيق` button shares the app link via the Web Share API.

---

## 18. Assumptions & open items

Decided to keep the build unblocked — adjust if needed:

- **App name `زاد عرفة`** is a working title; change freely (manifest `name` + a constant).
- **Stack:** React + Vite + `vite-plugin-pwa`; plain HTML/JS is an acceptable alternative.
- **Default dhikr list** = the 7 words in §7.2; custom words allowed.
- **Counts are cumulative forever**; only a manual, per-word, confirmed reset.
- **Notifications:** the default build is best-effort (works while the app is active) plus an on-open catch-up banner; true closed-app push (§8.4) is an optional follow-up needing FCM + a scheduler.
- **Prayer-time method** defaults to `UmmAlQura` (Asr = Shafi); both are constants.
- **`ARAFAH_DATE` (2026-05-26) / `EID_DATE` (2026-05-27)** are hardcoded; update to reuse next year.
- **Tap sound** off by default; optional toggle.
- **Dark mode** is optional.
- **Hosting:** any free HTTPS static host (Netlify / Vercel / Cloudflare Pages / GitHub Pages).

---

## 19. Handoff notes for Claude Code

1. Scaffold a React + Vite project; add `vite-plugin-pwa` and configure the manifest + service worker per §12.
2. Place the provided **`duas.json`** at `public/data/duas.json`.
3. Add Amiri + Tajawal via `@fontsource`, and create the app icons (192 / 512 / 512-maskable / apple-touch-icon).
4. Build the install logic first (`useInstallPrompt` + `InstallPrompt`) — it is the headline feature (§5).
5. Then services (storage, prayerTimes, notifications), then contexts, then pages.
6. Set `<html lang="ar" dir="rtl">` and verify RTL across every screen.
7. Verify against §17 on a real Android phone (Chrome) and a real iPhone (Safari), and confirm offline mode and installability.

Build it with care — this is a worship aid meant to help someone make the most of a sacred day. The tone of every screen, every notification, and every prompt should be warm, calm, and encouraging.
