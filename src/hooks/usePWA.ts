import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { APP_VERSION, PWA_CACHE_SCHEMA_VERSION } from '../config/appMeta';
import { getCachedTranslationIds } from '../engine/bibleLibrary';
import { verifyRealConnectivity } from '../services/connectivity';
import {
  clearInstallDismissedAt,
  detectStandaloneDisplayMode,
  isInstallDismissedWithinCooldown,
  isIOSUserAgent,
  persistInstallDismissedAt,
  PwaRuntimeSnapshot,
  PwaSwStatus,
  readInstallDismissedAt,
  syncAppVersionMarker,
} from '../utils/pwaManager';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface UsePwaResult {
  snapshot: PwaRuntimeSnapshot;
  isDismissedInCooldown: boolean;
  updateFeedback: string;
  isCheckingConnectivity: boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  dismissInstall: () => void;
  applyUpdate: () => Promise<void>;
  dismissUpdateNotice: () => void;
  checkForUpdates: () => Promise<void>;
  recheckConnectivity: () => Promise<boolean>;
}

export function usePWA(): UsePwaResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? detectStandaloneDisplayMode(window) : false
  );
  const [isIOS, setIsIOS] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? isIOSUserAgent(navigator.userAgent) : false
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isCheckingConnectivity, setIsCheckingConnectivity] = useState(false);
  const [swStatus, setSwStatus] = useState<PwaSwStatus>(() =>
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? 'registering' : 'unsupported'
  );
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [cachedTranslationsCount, setCachedTranslationsCount] = useState<number | undefined>(undefined);
  const [isDismissedInCooldown, setIsDismissedInCooldown] = useState<boolean>(() =>
    isInstallDismissedWithinCooldown(readInstallDismissedAt())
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

    syncAppVersionMarker(APP_VERSION);
    setIsInstalled(detectStandaloneDisplayMode(window));
    setIsIOS(isIOSUserAgent(window.navigator.userAgent));

    const handleOnline = () => {
      void recheckConnectivity();
    };
    const handleOffline = () => setIsOnline(false);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      clearInstallDismissedAt();
      setIsDismissedInCooldown(false);
    };

    const standaloneMq = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayModeChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneMq?.addEventListener?.('change', handleDisplayModeChange);

    void getCachedTranslationIds()
      .then((ids) => setCachedTranslationsCount(ids.length))
      .catch(() => setCachedTranslationsCount(0));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneMq?.removeEventListener?.('change', handleDisplayModeChange);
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
            prev === 'offline_ready' || prev === 'update_available' ? prev : 'registered'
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
    if (!deferredPrompt) return 'unavailable';
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        clearInstallDismissedAt();
        setIsDismissedInCooldown(false);
        return 'accepted';
      }
      persistInstallDismissedAt();
      setIsDismissedInCooldown(true);
      return 'dismissed';
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  const dismissInstall = useCallback(() => {
    persistInstallDismissedAt();
    setIsDismissedInCooldown(true);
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
      setUpdateFeedback(`Versão ${APP_VERSION} ativa (Service Worker indisponível neste ambiente).`);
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
            : current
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
    isInstallable: Boolean(deferredPrompt),
    isIOS,
    swStatus,
    offlineReady,
    needRefresh,
    cachedTranslationsCount,
  };

  return {
    snapshot,
    isDismissedInCooldown,
    updateFeedback,
    isCheckingConnectivity,
    promptInstall,
    dismissInstall,
    applyUpdate,
    dismissUpdateNotice,
    checkForUpdates,
    recheckConnectivity,
  };
}
