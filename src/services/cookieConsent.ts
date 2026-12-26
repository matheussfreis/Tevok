/**
 * Tevok — Cookie, Privacy & Terms Consent Manager (LGPD)
 *
 * Stores ONLY minimal non-PII consent records locally so the pre-auth flow
 * verifies explicit cookie preferences and Terms of Use confirmation before
 * displaying the landing page. Non-essential scripts/categories remain blocked
 * until explicitly consented.
 */

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  consentVersion: string;
  updatedAt: string;
}

/** Minimal payload shape matching live `firestore.rules` `isValidCookiePrefs` */
export interface FirestoreCookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export interface TermsAcceptanceRecord {
  accepted: true;
  version: string;
  acceptedAt: string;
}

export type OptionalConsentCategory = 'preferences' | 'analytics' | 'marketing';

export interface ServiceConsentEntry {
  service: string;
  provider: string;
  category: 'essential' | 'analytics' | 'marketing';
  activeNow: boolean;
  requiresConsent: boolean;
  purpose: string;
}

export const CONSENT_VERSION = '2026.1-lgpd';
export const TERMS_VERSION = '2026.1-lgpd';
export const CONSENT_STORAGE_KEY = 'tevok_cookie_consent_v1';
export const TERMS_STORAGE_KEY = 'tevok_terms_acceptance_v1';

/**
 * Accurate classification of Google/Firebase and browser services used by Tevok.
 * Not every Firebase or Google service shares the same legal basis or consent category.
 */
export const SERVICE_CONSENT_CLASSIFICATION: readonly ServiceConsentEntry[] = [
  {
    service: 'Firebase Authentication (Login Google)',
    provider: 'Google / Firebase',
    category: 'essential',
    activeNow: true,
    requiresConsent: false,
    purpose: 'Autenticação segura da conta Google e manutenção da sessão solicitada pelo usuário.',
  },
  {
    service: 'Cloud Firestore',
    provider: 'Google / Firebase',
    category: 'essential',
    activeNow: true,
    requiresConsent: false,
    purpose: 'Armazenamento centralizado dos perfis (até 3), progresso, notas e sincronização na nuvem.',
  },
  {
    service: 'Firebase App Check (reCAPTCHA v3)',
    provider: 'Google / Firebase',
    category: 'essential',
    activeNow: false,
    requiresConsent: false,
    purpose: 'Segurança contra abuso automatizado quando ativado com chave pública no ambiente.',
  },
  {
    service: 'IndexedDB (Fila criptografada e cache bíblico)',
    provider: 'Armazenamento local do navegador',
    category: 'essential',
    activeNow: true,
    requiresConsent: false,
    purpose: 'Proteção temporária criptografada (AES-GCM) contra perda de dados e cache público das Bíblias.',
  },
  {
    service: 'Google Analytics / Diagnósticos de Uso',
    provider: 'Google (não carregado)',
    category: 'analytics',
    activeNow: false,
    requiresConsent: true,
    purpose: 'Não utilizado atualmente. Só poderá ser carregado mediante consentimento explícito.',
  },
  {
    service: 'Ferramentas de Marketing / Publicidade',
    provider: 'Nenhuma (não utilizado)',
    category: 'marketing',
    activeNow: false,
    requiresConsent: true,
    purpose: 'Não utilizado. O Tevok não exibe anúncios nem compartilha dados para perfilamento.',
  },
];

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  return window.localStorage;
}

export function createDefaultCookiePreferences(): CookiePreferences {
  return {
    essential: true,
    preferences: false,
    analytics: false,
    marketing: false,
    consentVersion: CONSENT_VERSION,
    updatedAt: '',
  };
}

export function isValidStoredCookiePreferences(
  prefs: unknown,
  expectedVersion: string = CONSENT_VERSION,
): prefs is CookiePreferences {
  if (!prefs || typeof prefs !== 'object') return false;
  const p = prefs as Partial<CookiePreferences>;
  if (p.essential !== true) return false;
  if (typeof p.analytics !== 'boolean') return false;
  if (typeof p.updatedAt !== 'string' || p.updatedAt.trim().length < 10) return false;
  // Require matching consentVersion so future policy changes re-prompt cleanly
  if (p.consentVersion !== expectedVersion) return false;
  return true;
}

export function readStoredCookiePreferences(
  storage: StorageLike | null = getDefaultStorage(),
): CookiePreferences | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (!isValidStoredCookiePreferences(parsed)) return null;
    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      consentVersion: parsed.consentVersion,
      updatedAt: parsed.updatedAt.slice(0, 40),
    };
  } catch {
    return null;
  }
}

export function persistCookiePreferencesLocally(
  prefs: CookiePreferences,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        essential: true,
        preferences: Boolean(prefs.preferences),
        analytics: Boolean(prefs.analytics),
        marketing: Boolean(prefs.marketing),
        consentVersion: prefs.consentVersion || CONSENT_VERSION,
        updatedAt: prefs.updatedAt.slice(0, 40),
      }),
    );
  } catch {
    // Ignore storage quota or restricted privacy mode
  }
}

export function buildCookiePreferencesChoice(options: {
  preferences?: boolean;
  analytics: boolean;
  marketing?: boolean;
  nowIso?: string;
}): CookiePreferences {
  return {
    essential: true,
    preferences: options.preferences ?? options.analytics,
    analytics: Boolean(options.analytics),
    marketing: Boolean(options.marketing),
    consentVersion: CONSENT_VERSION,
    updatedAt: options.nowIso ?? new Date().toISOString(),
  };
}

/**
 * Strips client-only keys (`marketing`, `consentVersion`) before sending to Firestore
 * so writes strictly match the deployed `firestore.rules` `isValidCookiePrefs` whitelist.
 */
export function toFirestoreCookiePreferences(
  prefs: CookiePreferences,
): FirestoreCookiePreferences {
  return {
    essential: true,
    preferences: Boolean(prefs.preferences),
    analytics: Boolean(prefs.analytics),
    updatedAt: (prefs.updatedAt || new Date().toISOString()).slice(0, 40),
  };
}

/**
 * Explicit runtime gate preventing any non-essential script or tracking tool from
 * loading without a valid persisted consent choice.
 */
export function isConsentCategoryAllowed(
  category: 'essential' | OptionalConsentCategory,
  prefs: CookiePreferences | null,
): boolean {
  if (category === 'essential') return true;
  if (!isValidStoredCookiePreferences(prefs)) return false;
  return Boolean(prefs[category]);
}

export function canLoadScriptWithConsent(
  category: 'essential' | OptionalConsentCategory,
  prefs: CookiePreferences | null,
): boolean {
  return isConsentCategoryAllowed(category, prefs);
}

/**
 * Removes consent choice so user can fully revoke and re-open the initial panel.
 */
export function clearStoredCookiePreferences(
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function readTermsAcceptance(
  storage: StorageLike | null = getDefaultStorage(),
): TermsAcceptanceRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(TERMS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TermsAcceptanceRecord>;
    if (
      parsed.accepted !== true ||
      parsed.version !== TERMS_VERSION ||
      typeof parsed.acceptedAt !== 'string' ||
      parsed.acceptedAt.trim().length < 10
    ) {
      return null;
    }
    return {
      accepted: true,
      version: parsed.version,
      acceptedAt: parsed.acceptedAt.slice(0, 40),
    };
  } catch {
    return null;
  }
}

export function persistTermsAcceptance(
  storage: StorageLike | null = getDefaultStorage(),
  nowIso: string = new Date().toISOString(),
): TermsAcceptanceRecord {
  const record: TermsAcceptanceRecord = {
    accepted: true,
    version: TERMS_VERSION,
    acceptedAt: nowIso,
  };
  if (storage) {
    try {
      storage.setItem(TERMS_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage errors
    }
  }
  return record;
}

export type PreAuthGateStep = 'cookies' | 'terms' | 'landing';

/**
 * Pure deterministic gate resolver enforcing exact sequence:
 *   1. Cookie consent (valid stored preference required)
 *   2. Terms of Use confirmation (explicit acceptance required)
 *   3. Compact landing page (Google login)
 */
export function resolvePreAuthGateStep(
  cookiePrefs: CookiePreferences | null,
  termsAcceptance: TermsAcceptanceRecord | null,
): PreAuthGateStep {
  if (!isValidStoredCookiePreferences(cookiePrefs)) {
    return 'cookies';
  }
  if (
    !termsAcceptance ||
    termsAcceptance.accepted !== true ||
    termsAcceptance.version !== TERMS_VERSION
  ) {
    return 'terms';
  }
  return 'landing';
}
