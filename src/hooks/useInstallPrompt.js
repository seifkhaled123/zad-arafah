import { useEffect, useState, useCallback } from 'react';
import { KEYS, read, write } from '../services/storage.js';

const IN_APP_BROWSER_RE = /FBAN|FB_IAB|FBAV|Instagram|Line|MicroMessenger|WhatsApp|Snapchat|TikTok|Twitter|TwitterAndroid/i;
const IOS_RE = /iPhone|iPad|iPod/i;
const ANDROID_RE = /Android/i;

function detectPlatform() {
  if (typeof navigator === 'undefined') {
    return { isStandalone: false, isIOS: false, isAndroid: false, isInAppBrowser: false, isSafari: false };
  }
  const ua = navigator.userAgent || '';
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  const isIOS = IOS_RE.test(ua) && !window.MSStream;
  const isAndroid = ANDROID_RE.test(ua);
  const isInAppBrowser = IN_APP_BROWSER_RE.test(ua);
  const isSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  return { isStandalone, isIOS, isAndroid, isInAppBrowser, isSafari };
}

export function useInstallPrompt() {
  const [platform] = useState(detectPlatform);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [installed, setInstalled] = useState(platform.isStandalone);

  useEffect(() => {
    if (platform.isStandalone) return;

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setVisible(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    const dismissed = read(KEYS.installPromptDismissed, false);
    const lastShown = read(KEYS.installPromptLastShown, 0);
    const SESSION_MS = 1000 * 60 * 30;
    const shouldShow = !dismissed || Date.now() - lastShown > SESSION_MS;

    const t = setTimeout(() => {
      if (shouldShow) {
        setVisible(true);
        write(KEYS.installPromptLastShown, Date.now());
      }
    }, 1500);

    return () => {
      clearTimeout(t);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [platform.isStandalone]);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return null;
    deferredPrompt.prompt();
    try {
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === 'accepted') {
        setInstalled(true);
      }
      setVisible(false);
      return choice.outcome;
    } catch {
      return null;
    }
  }, [deferredPrompt]);

  const dismiss = useCallback(() => {
    setVisible(false);
    write(KEYS.installPromptDismissed, true);
  }, []);

  const open = useCallback(() => {
    setVisible(true);
  }, []);

  return {
    ...platform,
    installed,
    visible,
    promptInstall,
    dismiss,
    open,
    canPromptAndroid: !!deferredPrompt,
  };
}
