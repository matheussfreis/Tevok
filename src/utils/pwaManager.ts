import { APP_VERSION, PWA_CACHE_SCHEMA_VERSION } from '../config/versioning';

export const PWA_INSTALL_DISMISS_KEY = 'tevok_pwa_install_dismissed_at';
export const PWA_INSTALL_NEVER_SHOW_KEY = 'tevok_pwa_install_never_show';
export const PWA_INSTALL_SESSION_KEY = 'tevok_pwa_install_prompted_session';
export const PWA_LAST_SEEN_VERSION_KEY = 'tevok_last_seen_app_version';
export const PWA_DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias sem avisos repetitivos

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export type PwaPlatformKind = 'android' | 'ios' | 'desktop';

export type InstallModalPrimaryMode =
  | 'native_prompt'
  | 'ios_instructions'
  | 'android_manual_instructions'
  | 'desktop_manual_instructions';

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
  platform: PwaPlatformKind;
  swStatus: PwaSwStatus;
  offlineReady: boolean;
  needRefresh: boolean;
  cachedTranslationsCount?: number;
}

let sessionInstallPromptShownMemory = false;

function getDefaultLocalStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getDefaultSessionStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function isIOSUserAgent(
  userAgent: string,
  platform?: string,
  maxTouchPoints?: number,
): boolean {
  if (/iphone|ipad|ipod/i.test(userAgent)) {
    return true;
  }
  // iPadOS 13+ reports Macintosh / MacIntel with multi-touch support
  const isIPadDesktopMode =
    (platform === 'MacIntel' || /macintosh/i.test(userAgent)) &&
    typeof maxTouchPoints === 'number' &&
    maxTouchPoints > 1;
  return isIPadDesktopMode;
}

export function isAndroidUserAgent(userAgent: string): boolean {
  return /android/i.test(userAgent);
}

export function isIOSSafariBrowser(userAgent: string): boolean {
  if (!/iphone|ipad|ipod|macintosh/i.test(userAgent)) return false;
  const isThirdPartyIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(userAgent);
  return !isThirdPartyIosBrowser && /safari/i.test(userAgent);
}

export function detectPwaPlatform(nav?: {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
}): PwaPlatformKind {
  const ua = nav?.userAgent ?? '';
  if (isIOSUserAgent(ua, nav?.platform, nav?.maxTouchPoints)) {
    return 'ios';
  }
  if (isAndroidUserAgent(ua)) {
    return 'android';
  }
  return 'desktop';
}

export function createDefaultPwaSnapshot(): PwaRuntimeSnapshot {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const platform = detectPwaPlatform(nav);
  return {
    appVersion: APP_VERSION,
    cacheSchemaVersion: PWA_CACHE_SCHEMA_VERSION,
    isOnline: nav ? nav.onLine : true,
    isInstalled: false,
    isInstallable: false,
    isIOS: platform === 'ios',
    platform,
    swStatus: nav && 'serviceWorker' in nav ? 'registering' : 'unsupported',
    offlineReady: false,
    needRefresh: false,
  };
}

export function detectStandaloneDisplayMode(
  win?: Pick<Window, 'matchMedia' | 'navigator'> & { document?: { referrer?: string } },
): boolean {
  if (!win) return false;
  try {
    const mqStandalone = win.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
    const mqMinimalUi = win.matchMedia?.('(display-mode: minimal-ui)')?.matches ?? false;
    const mqWco = win.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ?? false;
    const navStandalone = (win.navigator as unknown as { standalone?: boolean })?.standalone === true;
    const androidTwaReferrer = win.document?.referrer?.startsWith('android-app://') ?? false;
    return mqStandalone || mqMinimalUi || mqWco || navStandalone || androidTwaReferrer;
  } catch {
    return false;
  }
}

export function isInstallDismissedWithinCooldown(
  dismissedAtIso: string | null | undefined,
  nowMs: number = Date.now(),
  cooldownMs: number = PWA_DISMISS_COOLDOWN_MS,
): boolean {
  if (!dismissedAtIso) return false;
  const parsed = Date.parse(dismissedAtIso);
  if (!Number.isFinite(parsed)) return false;
  const elapsed = nowMs - parsed;
  if (elapsed < 0) return false;
  return elapsed < cooldownMs;
}

export function readInstallDismissedAt(storage?: StorageLike | null): string | null {
  const store = storage ?? getDefaultLocalStorage();
  if (!store) return null;
  try {
    return store.getItem(PWA_INSTALL_DISMISS_KEY);
  } catch {
    return null;
  }
}

export function persistInstallDismissedAt(
  nowIso: string = new Date().toISOString(),
  storage?: StorageLike | null,
): void {
  const store = storage ?? getDefaultLocalStorage();
  if (!store) return;
  try {
    store.setItem(PWA_INSTALL_DISMISS_KEY, nowIso);
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export function clearInstallDismissedAt(storage?: StorageLike | null): void {
  const store = storage ?? getDefaultLocalStorage();
  if (!store) return;
  try {
    store.removeItem(PWA_INSTALL_DISMISS_KEY);
  } catch {
    // Ignore
  }
}

export function readInstallNeverShow(storage?: StorageLike | null): boolean {
  const store = storage ?? getDefaultLocalStorage();
  if (!store) return false;
  try {
    return store.getItem(PWA_INSTALL_NEVER_SHOW_KEY) === '1';
  } catch {
    return false;
  }
}

export function persistInstallNeverShow(storage?: StorageLike | null): void {
  const store = storage ?? getDefaultLocalStorage();
  if (!store) return;
  try {
    store.setItem(PWA_INSTALL_NEVER_SHOW_KEY, '1');
  } catch {
    // Ignore
  }
}

export function clearInstallNeverShow(storage?: StorageLike | null): void {
  const store = storage ?? getDefaultLocalStorage();
  if (!store) return;
  try {
    store.removeItem(PWA_INSTALL_NEVER_SHOW_KEY);
  } catch {
    // Ignore
  }
}

export function wasInstallPromptShownInSession(sessionStore?: StorageLike | null): boolean {
  if (sessionInstallPromptShownMemory) return true;
  const store = sessionStore ?? getDefaultSessionStorage();
  if (!store) return false;
  try {
    return store.getItem(PWA_INSTALL_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markInstallPromptShownInSession(sessionStore?: StorageLike | null): void {
  sessionInstallPromptShownMemory = true;
  const store = sessionStore ?? getDefaultSessionStorage();
  if (!store) return;
  try {
    store.setItem(PWA_INSTALL_SESSION_KEY, '1');
  } catch {
    // Ignore
  }
}

export function resetSessionInstallPromptFlagForTests(sessionStore?: StorageLike | null): void {
  sessionInstallPromptShownMemory = false;
  const store = sessionStore ?? getDefaultSessionStorage();
  if (!store) return;
  try {
    store.removeItem(PWA_INSTALL_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function resolveInstallModalAction(params: {
  platform: PwaPlatformKind;
  isInstallable: boolean;
  isInstalled: boolean;
}): InstallModalPrimaryMode | null {
  if (params.isInstalled) return null;
  if (params.isInstallable) return 'native_prompt';
  if (params.platform === 'ios') return 'ios_instructions';
  if (params.platform === 'android') return 'android_manual_instructions';
  return 'desktop_manual_instructions';
}

export interface AutoInstallModalCriteria {
  isAppReady: boolean;
  isAuthenticated: boolean;
  hasActiveProfile: boolean;
  isCriticalFlowBusy: boolean;
  hasBlockingOverlayOpen: boolean;
  isInstalled: boolean;
  neverShowAgain: boolean;
  isDismissedInCooldown: boolean;
  shownThisSession: boolean;
  platform: PwaPlatformKind;
  isInstallable: boolean;
}

export interface AutoInstallModalEvaluation {
  shouldShow: boolean;
  mode: InstallModalPrimaryMode | null;
  suppressedReason:
    | 'app_not_ready'
    | 'unauthenticated'
    | 'no_active_profile'
    | 'critical_flow_busy'
    | 'blocking_overlay'
    | 'already_installed'
    | 'never_show_again'
    | 'dismissed_cooldown'
    | 'already_shown_in_session'
    | 'unsupported'
    | null;
}

export function shouldAutoShowInstallModal(
  criteria: AutoInstallModalCriteria,
): AutoInstallModalEvaluation {
  if (!criteria.isAppReady) {
    return { shouldShow: false, mode: null, suppressedReason: 'app_not_ready' };
  }
  if (!criteria.isAuthenticated) {
    return { shouldShow: false, mode: null, suppressedReason: 'unauthenticated' };
  }
  if (!criteria.hasActiveProfile) {
    return { shouldShow: false, mode: null, suppressedReason: 'no_active_profile' };
  }
  if (criteria.isCriticalFlowBusy) {
    return { shouldShow: false, mode: null, suppressedReason: 'critical_flow_busy' };
  }
  if (criteria.hasBlockingOverlayOpen) {
    return { shouldShow: false, mode: null, suppressedReason: 'blocking_overlay' };
  }
  if (criteria.isInstalled) {
    return { shouldShow: false, mode: null, suppressedReason: 'already_installed' };
  }
  if (criteria.neverShowAgain) {
    return { shouldShow: false, mode: null, suppressedReason: 'never_show_again' };
  }
  if (criteria.isDismissedInCooldown) {
    return { shouldShow: false, mode: null, suppressedReason: 'dismissed_cooldown' };
  }
  if (criteria.shownThisSession) {
    return { shouldShow: false, mode: null, suppressedReason: 'already_shown_in_session' };
  }

  const mode = resolveInstallModalAction({
    platform: criteria.platform,
    isInstallable: criteria.isInstallable,
    isInstalled: criteria.isInstalled,
  });

  if (!mode) {
    return { shouldShow: false, mode: null, suppressedReason: 'unsupported' };
  }

  return { shouldShow: true, mode, suppressedReason: null };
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
