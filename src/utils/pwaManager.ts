import { APP_VERSION, PWA_CACHE_SCHEMA_VERSION } from '../config/versioning';

export const PWA_INSTALL_DISMISS_KEY = 'tevok_pwa_install_dismissed_at';
export const PWA_LAST_SEEN_VERSION_KEY = 'tevok_last_seen_app_version';
export const PWA_DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias sem avisos repetitivos

export type PwaSwStatus =
  | 'unsupported'
  | 'registering'
  | 'registered'
  | 'offline_ready'
  | 'update_available'
  | 'updating'
  | 'error';

export interface PwaRuntimeSnapshot {
  appVersion: string;
  cacheSchemaVersion: string;
  isOnline: boolean;
  isInstalled: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  swStatus: PwaSwStatus;
  offlineReady: boolean;
  needRefresh: boolean;
  cachedTranslationsCount?: number;
}

export function createDefaultPwaSnapshot(): PwaRuntimeSnapshot {
  return {
    appVersion: APP_VERSION,
    cacheSchemaVersion: PWA_CACHE_SCHEMA_VERSION,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isInstalled: false,
    isInstallable: false,
    isIOS: false,
    swStatus: typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? 'registering' : 'unsupported',
    offlineReady: false,
    needRefresh: false,
  };
}

export function isIOSUserAgent(userAgent: string): boolean {
  return /iphone|ipad|ipod/i.test(userAgent);
}

export function isAndroidUserAgent(userAgent: string): boolean {
  return /android/i.test(userAgent);
}

export function detectStandaloneDisplayMode(win?: Pick<Window, 'matchMedia' | 'navigator'>): boolean {
  if (!win) return false;
  try {
    const mqStandalone = win.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
    const navStandalone = (win.navigator as unknown as { standalone?: boolean })?.standalone === true;
    return mqStandalone || navStandalone;
  } catch {
    return false;
  }
}

export function isInstallDismissedWithinCooldown(
  dismissedAtIso: string | null | undefined,
  nowMs: number = Date.now(),
  cooldownMs: number = PWA_DISMISS_COOLDOWN_MS
): boolean {
  if (!dismissedAtIso) return false;
  const parsed = Date.parse(dismissedAtIso);
  if (!Number.isFinite(parsed)) return false;
  return nowMs - parsed < cooldownMs;
}

export function readInstallDismissedAt(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(PWA_INSTALL_DISMISS_KEY);
  } catch {
    return null;
  }
}

export function persistInstallDismissedAt(nowIso: string = new Date().toISOString()): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PWA_INSTALL_DISMISS_KEY, nowIso);
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export function clearInstallDismissedAt(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PWA_INSTALL_DISMISS_KEY);
  } catch {
    // Ignore
  }
}

export function syncAppVersionMarker(currentVersion: string = APP_VERSION): {
  previousRecorded: string | null;
  upgraded: boolean;
} {
  if (typeof window === 'undefined') {
    return { previousRecorded: null, upgraded: false };
  }
  try {
    const previousRecorded = window.localStorage.getItem(PWA_LAST_SEEN_VERSION_KEY);
    const upgraded = Boolean(previousRecorded && previousRecorded !== currentVersion);
    window.localStorage.setItem(PWA_LAST_SEEN_VERSION_KEY, currentVersion);
    return { previousRecorded, upgraded };
  } catch {
    return { previousRecorded: null, upgraded: false };
  }
}

export function getSwStatusLabel(status: PwaSwStatus): string {
  switch (status) {
    case 'offline_ready':
      return 'Ativo · Recursos do app otimizados (PWA)';
    case 'update_available':
      return 'Nova versão detectada (aguardando confirmação)';
    case 'updating':
      return 'Aplicando atualização segura...';
    case 'registered':
      return 'Registrado e operacional';
    case 'registering':
      return 'Inicializando registro...';
    case 'error':
      return 'Registro indisponível neste ambiente';
    case 'unsupported':
    default:
      return 'Navegador sem suporte a Service Worker';
  }
}
