import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';

import Home from './pages/Home.jsx';
import CounterList from './pages/CounterList.jsx';
import CounterDetail from './pages/CounterDetail.jsx';
import Duas from './pages/Duas.jsx';
import DuaReader from './pages/DuaReader.jsx';
import Celebration from './pages/Celebration.jsx';
import BottomNav from './components/BottomNav.jsx';
import InstallPrompt from './components/InstallPrompt.jsx';
import NotifPermissionAsk from './components/NotifPermissionAsk.jsx';

import { InstallProvider } from './context/InstallContext.jsx';
import { DhikrProvider } from './context/DhikrContext.jsx';
import { DuaProvider } from './context/DuaContext.jsx';
import { PrayerProvider, usePrayer } from './context/PrayerContext.jsx';

import { KEYS, read, write } from './services/storage.js';
import { ARAFAH_DATE } from './constants.js';
import {
  permissionState,
  schedulePrayerNotifications,
  armInactivityTimer,
  markActive,
} from './services/notifications.js';

function todayLocalStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function CelebrationGate() {
  const { maghribAt, now } = usePrayer();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => {
      const isToday = todayLocalStr() === ARAFAH_DATE;
      const past = Date.now() >= (maghribAt || Infinity);
      const shown = read(KEYS.celebrationShown, false);
      if (isToday && past && !shown) setShow(true);
    };
    check();
    const onVis = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [maghribAt, now]);

  if (!show) return null;
  return <Celebration onClose={() => setShow(false)} />;
}

function NotificationScheduler() {
  const { times, maghribAt } = usePrayer();

  useEffect(() => {
    if (permissionState() !== 'granted') return;
    const enabled = read(KEYS.prayerNotificationsEnabled, true);
    if (enabled && times) schedulePrayerNotifications(times);
    armInactivityTimer({ maghribAt });
  }, [times, maghribAt]);

  // Mark active on mount and on visibility change
  useEffect(() => {
    markActive();
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        markActive();
        armInactivityTimer({ maghribAt });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [maghribAt]);

  return null;
}

function ShellRoutes() {
  const location = useLocation();
  const hideNav = location.pathname.startsWith('/counter/') || location.pathname.startsWith('/duas/');
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/counter" element={<CounterList />} />
        <Route path="/counter/:id" element={<CounterDetail />} />
        <Route path="/duas" element={<Duas />} />
        <Route path="/duas/:id" element={<DuaReader />} />
      </Routes>
      {!hideNav && <BottomNav />}
      <InstallPrompt />
      <NotifPermissionAsk />
      <CelebrationGate />
      <NotificationScheduler />
    </>
  );
}

export default function App() {
  useEffect(() => {
    // ensure ARAFAH_DATE day is set up — write initial defaults if missing
    if (read(KEYS.prayerNotificationsEnabled, null) === null) {
      write(KEYS.prayerNotificationsEnabled, true);
    }
  }, []);

  return (
    <BrowserRouter>
      <InstallProvider>
        <DhikrProvider>
          <DuaProvider>
            <PrayerProvider>
              <ShellRoutes />
            </PrayerProvider>
          </DuaProvider>
        </DhikrProvider>
      </InstallProvider>
      <Analytics />
    </BrowserRouter>
  );
}
