import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { APP_VERSION, PWA_CACHE_SCHEMA_VERSION } from '../config/appMeta';
import { getCachedTranslationIds } from '../engine/bibleLibrary';
import { verifyRealConnectivity } from '../services/connectivity';
import {
  clearInstallDismissedAt,
  detectPwaPlatform,
  detectStandaloneDisplayMode,
  isInstallDismissedWithinCooldown,
  markInstallPromptShownInSession,
  persistInstallDismissedAt,
  persistInstallNeverShow,
  PwaPlatformKind,
  PwaRuntimeSnapshot,
  PwaSwStatus,
  readInstallDismissedAt,
  readInstallNeverShow,
  syncAppVersionMarker,
  wasInstallPromptShownInSession,
} from '../utils/pwaManager';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

// Module-level early capture so a `beforeinstallprompt` fired before React mounts is never lost.
let earlyDeferredPrompt: BeforeInstallPromptEvent | null = null;
let earlyAppInstalled = false;
let earlyCaptureAttached = false;
const earlyPromptSubscribers = new Set<() => void>();

function notifyEarlyPromptSubscribers(): void {
  earlyPromptSubscribers.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function ensureEarlyInstallPromptCapture(): void {
  if (earlyCaptureAttached || typeof window === 'undefined') return;
  earlyCaptureAttached = true;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    earlyDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyEarlyPromptSubscribers();
  });

  window.addEventListener('appinstalled', () => {
    earlyAppInstalled = true;
    earlyDeferredPrompt = null;
    clearInstallDismissedAt();
    notifyEarlyPromptSubscribers();
  });
}

ensureEarlyInstallPromptCapture();

export interface UsePwaResult {
  snapshot: PwaRuntimeSnapshot;
  isDismissedInCooldown: boolean;
  neverShowAgain: boolean;
  shownThisSession: boolean;
  updateFeedback: string;
  isCheckingConnectivity: boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  dismissInstall: () => void;
  dismissInstallPermanently: () => void;
  markInstallModalShownInSession: () => void;
  applyUpdate: () => Promise<void>;
  dismissUpdateNotice: () => void;
  checkForUpdates: () => Promise<void>;
  recheckConnectivity: () => Promise<boolean>;
}

export function usePWA(): UsePwaResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => earlyDeferredPrompt,
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? earlyAppInstalled || detectStandaloneDisplayMode(window)
      : false,
  );
  const [platform, setPlatform] = useState<PwaPlatformKind>(() =>
    typeof navigator !== 'undefined' ? detectPwaPlatform(navigator) : 'desktop',
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [isCheckingConnectivity, setIsCheckingConnectivity] = useState(false);
  const [swStatus, setSwStatus] = useState<PwaSwStatus>(() =>
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? 'registering' : 'unsupported',
  );
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [cachedTranslationsCount, setCachedTranslationsCount] = useState<number | undefined>(
    undefined,
  );
  const [isDismissedInCooldown, setIsDismissedInCooldown] = useState<boolean>(() =>
    isInstallDismissedWithinCooldown(readInstallDismissedAt()),
  );
  const [neverShowAgain, setNeverShowAgain] = useState<boolean>(() => readInstallNeverShow());
  const [shownThisSession, setShownThisSession] = useState<boolean>(() =>
    wasInstallPromptShownInSession(),
  );
  const [updateFeedback, setUpdateFeedback] = useState('');

  const updateSwRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  const recheckConnectivity = useCallback(async (): Promise<boolean> => {
    setIsCheckingConnectivity(true);
    try {
      const result = await verifyRealConnectivity();
      setIsOnline(result.ok);
      return result.ok;
    } finally {
      setIsCheckingConnectivity(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    ensureEarlyInstallPromptCapture();

    syncAppVersionMarker(APP_VERSION);
    setPlatform(detectPwaPlatform(window.navigator));

    const refreshInstalledAndEarlyState = () => {
      const installedNow = earlyAppInstalled || detectStandaloneDisplayMode(window);
      setIsInstalled(installedNow);
      if (installedNow) {
        earlyDeferredPrompt = null;
        setDeferredPrompt(null);
        clearInstallDismissedAt();
        setIsDismissedInCooldown(false);
      } else {
        setDeferredPrompt(earlyDeferredPrompt);
      }
      setIsDismissedInCooldown(
        installedNow ? false : isInstallDismissedWithinCooldown(readInstallDismissedAt()),
      );
      setNeverShowAgain(readInstallNeverShow());
      setShownThisSession(wasInstallPromptShownInSession());
    };

    refreshInstalledAndEarlyState();
    earlyPromptSubscribers.add(refreshInstalledAndEarlyState);

    const handleOnline = () => {
      void recheckConnectivity();
    };
    const handleOffline = () => setIsOnline(false);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshInstalledAndEarlyState();
      }
    };

    const standaloneMq = window.matchMedia?.('(display-mode: standalone)');
    const minimalUiMq = window.matchMedia?.('(display-mode: minimal-ui)');
    const wcoMq = window.matchMedia?.('(display-mode: window-controls-overlay)');
    const handleDisplayModeChange = () => {
      refreshInstalledAndEarlyState();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    standaloneMq?.addEventListener?.('change', handleDisplayModeChange);
    minimalUiMq?.addEventListener?.('change', handleDisplayModeChange);
    wcoMq?.addEventListener?.('change', handleDisplayModeChange);

    void getCachedTranslationIds()
      .then((ids) => setCachedTranslationsCount(ids.length))
      .catch(() => setCachedTranslationsCount(0));

    return () => {
      earlyPromptSubscribers.delete(refreshInstalledAndEarlyState);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      standaloneMq?.removeEventListener?.('change', handleDisplayModeChange);
      minimalUiMq?.removeEventListener?.('change', handleDisplayModeChange);
      wcoMq?.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, [recheckConnectivity]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      setSwStatus('unsupported');
      return;
    }

    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          setNeedRefresh(true);
          setSwStatus('update_available');
        },
        onOfflineReady() {
          setOfflineReady(true);
          setSwStatus('offline_ready');
        },
        onRegisteredSW(_swUrl, registration) {
          registrationRef.current = registration ?? null;
          setSwStatus((prev) =>
            prev === 'offline_ready' || prev === 'update_available' ? prev : 'registered',
          );
        },
        onRegisterError() {
          setSwStatus('error');
        },
      });
      updateSwRef.current = updateSW;
    } catch {
      setSwStatus('error');
    }

    const handleVisibilityCheck = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void registrationRef.current?.update().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityCheck);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityCheck);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const activePrompt = deferredPrompt ?? earlyDeferredPrompt;
    if (!activePrompt) return 'unavailable';
    try {
      await activePrompt.prompt();
      const { outcome } = await activePrompt.userChoice;
      // A BeforeInstallPromptEvent can only be consumed once in Chromium browsers.
      earlyDeferredPrompt = null;
      setDeferredPrompt(null);

      if (outcome === 'accepted') {
        earlyAppInstalled = true;
        setIsInstalled(true);
        clearInstallDismissedAt();
        setIsDismissedInCooldown(false);
        return 'accepted';
      }
      persistInstallDismissedAt();
      setIsDismissedInCooldown(true);
      return 'dismissed';
    } catch {
      earlyDeferredPrompt = null;
      setDeferredPrompt(null);
      return 'unavailable';
    }
  }, [deferredPrompt]);

  const dismissInstall = useCallback(() => {
    persistInstallDismissedAt();
    setIsDismissedInCooldown(true);
  }, []);

  const dismissInstallPermanently = useCallback(() => {
    persistInstallNeverShow();
    setNeverShowAgain(true);
  }, []);

  const markSessionShown = useCallback(() => {
    markInstallPromptShownInSession();
    setShownThisSession(true);
  }, []);

  const applyUpdate = useCallback(async () => {
    if (!updateSwRef.current) return;
    setSwStatus('updating');
    try {
      await updateSwRef.current(true);
    } catch {
      setSwStatus('update_available');
    }
  }, []);

  const dismissUpdateNotice = useCallback(() => {
    setNeedRefresh(false);
    setSwStatus(offlineReady ? 'offline_ready' : 'registered');
  }, [offlineReady]);

  const checkForUpdates = useCallback(async () => {
    const onlineNow = await recheckConnectivity();
    if (!onlineNow) {
      setUpdateFeedback('Sem conexão ativa com a internet no momento.');
      window.setTimeout(() => setUpdateFeedback(''), 3500);
      return;
    }
    if (!registrationRef.current) {
      setUpdateFeedback(
        `Versão ${APP_VERSION} ativa (Service Worker indisponível neste ambiente).`,
      );
      window.setTimeout(() => setUpdateFeedback(''), 4000);
      return;
    }
    try {
      setUpdateFeedback('Verificando atualizações...');
      await registrationRef.current.update();
      window.setTimeout(() => {
        setUpdateFeedback((current) =>
          current === 'Verificando atualizações...'
            ? `Tevok ${APP_VERSION} está atualizado.`
            : current,
        );
        window.setTimeout(() => setUpdateFeedback(''), 3500);
      }, 600);
    } catch {
      setUpdateFeedback('Não foi possível verificar atualizações agora.');
      window.setTimeout(() => setUpdateFeedback(''), 3500);
    }
  }, [recheckConnectivity]);

  const snapshot: PwaRuntimeSnapshot = {
    appVersion: APP_VERSION,
    cacheSchemaVersion: PWA_CACHE_SCHEMA_VERSION,
    isOnline,
    isInstalled,
    isInstallable: Boolean(deferredPrompt ?? earlyDeferredPrompt),
    isIOS: platform === 'ios',
    platform,
    swStatus,
    offlineReady,
    needRefresh,
    cachedTranslationsCount,
  };

  return {
    snapshot,
    isDismissedInCooldown,
    neverShowAgain,
    shownThisSession,
    updateFeedback,
    isCheckingConnectivity,
    promptInstall,
    dismissInstall,
    dismissInstallPermanently,
    markInstallModalShownInSession: markSessionShown,
    applyUpdate,
    dismissUpdateNotice,
    checkForUpdates,
    recheckConnectivity,
  };
}
