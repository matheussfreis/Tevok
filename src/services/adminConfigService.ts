import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { ESSENTIAL_MODULE_IDS, TOGGLEABLE_MODULE_IDS } from '../config/adminModules';
import { recordSessionLog } from './runtimeLogger';

export interface PublicAppConfig {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  globalBannerEnabled: boolean;
  globalBannerMessage: string;
  translationsEnabled: boolean;
  translationBlockReason: string;
  disabledModules: string[];
  experimentalFeaturesEnabled: boolean;
  changelogHighlightVisible: boolean;
  diagnosticsLevel: 'basic' | 'detailed';
  updatedAtIso: string;
  updatedByUid: string;
}

export interface AdminAuditLogEntry {
  id: string;
  actorUid: string;
  category: string;
  module: string;
  severity: 'info' | 'warn' | 'error';
  action: string;
  settingKey?: string;
  previousValue?: string;
  nextValue?: string;
  result: 'success' | 'failure';
  summary: string;
  createdAtIso: string;
}

export interface AdminUserDiagnosticRow {
  uid: string;
  displayName: string;
  activeProfileSlot: string;
  isAdmin: boolean;
  schemaVersion: number;
  consentVersion: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export const DEFAULT_PUBLIC_APP_CONFIG: PublicAppConfig = {
  maintenanceMode: false,
  maintenanceMessage:
    'O Tevok está passando por uma manutenção rápida para melhorias. Tente novamente em alguns instantes.',
  globalBannerEnabled: false,
  globalBannerMessage: '',
  translationsEnabled: true,
  translationBlockReason:
    'O download de novas traduções bíblicas está temporariamente pausado pela administração. Traduções já salvas neste aparelho continuam disponíveis.',
  disabledModules: [],
  experimentalFeaturesEnabled: false,
  changelogHighlightVisible: true,
  diagnosticsLevel: 'basic',
  updatedAtIso: '',
  updatedByUid: '',
};

const APP_CONFIG_DOC = ['public_meta', 'app_config'] as const;

let currentConfigCache: PublicAppConfig = { ...DEFAULT_PUBLIC_APP_CONFIG };
const configListeners = new Set<(cfg: PublicAppConfig) => void>();

export function sanitizePublicAppConfig(raw: unknown): PublicAppConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_PUBLIC_APP_CONFIG };
  }
  const r = raw as Record<string, unknown>;
  const rawDisabled = Array.isArray(r.disabledModules) ? r.disabledModules : [];
  const disabledModules = Array.from(
    new Set(
      rawDisabled
        .filter((x): x is string => typeof x === 'string')
        .filter((id) => TOGGLEABLE_MODULE_IDS.has(id) && !ESSENTIAL_MODULE_IDS.has(id)),
    ),
  ).slice(0, 30);

  return {
    maintenanceMode: r.maintenanceMode === true,
    maintenanceMessage:
      typeof r.maintenanceMessage === 'string' && r.maintenanceMessage.trim().length > 0
        ? r.maintenanceMessage.slice(0, 400)
        : DEFAULT_PUBLIC_APP_CONFIG.maintenanceMessage,
    globalBannerEnabled: r.globalBannerEnabled === true,
    globalBannerMessage: typeof r.globalBannerMessage === 'string' ? r.globalBannerMessage.slice(0, 300) : '',
    translationsEnabled: r.translationsEnabled !== false,
    translationBlockReason:
      typeof r.translationBlockReason === 'string' && r.translationBlockReason.trim().length > 0
        ? r.translationBlockReason.slice(0, 300)
        : DEFAULT_PUBLIC_APP_CONFIG.translationBlockReason,
    disabledModules,
    experimentalFeaturesEnabled: r.experimentalFeaturesEnabled === true,
    changelogHighlightVisible: r.changelogHighlightVisible !== false,
    diagnosticsLevel: r.diagnosticsLevel === 'detailed' ? 'detailed' : 'basic',
    updatedAtIso: typeof r.updatedAtIso === 'string' ? r.updatedAtIso.slice(0, 40) : '',
    updatedByUid: typeof r.updatedByUid === 'string' ? r.updatedByUid.slice(0, 128) : '',
  };
}

export function getCachedPublicAppConfig(): PublicAppConfig {
  return currentConfigCache;
}

export function isRemoteTranslationFetchEnabled(): boolean {
  return currentConfigCache.translationsEnabled !== false;
}

export function getTranslationBlockReason(): string {
  return currentConfigCache.translationBlockReason || DEFAULT_PUBLIC_APP_CONFIG.translationBlockReason;
}

export function isModuleDisabled(moduleId: string, cfg: PublicAppConfig = currentConfigCache): boolean {
  if (ESSENTIAL_MODULE_IDS.has(moduleId)) return false;
  return cfg.disabledModules.includes(moduleId);
}

export function subscribePublicAppConfig(cb: (cfg: PublicAppConfig) => void): () => void {
  configListeners.add(cb);
  return () => {
    configListeners.delete(cb);
  };
}

function setCachedConfig(next: PublicAppConfig) {
  currentConfigCache = next;
  for (const cb of configListeners) cb(next);
}

/**
 * Loads the single authoritative global configuration document `/public_meta/app_config`.
 * Always falls back safely to defaults on network/permission errors (never exposes admin UI).
 */
export async function loadPublicAppConfig(): Promise<{
  config: PublicAppConfig;
  loadedFromServer: boolean;
  error?: string;
}> {
  try {
    const snap = await getDoc(doc(db, APP_CONFIG_DOC[0], APP_CONFIG_DOC[1]));
    if (!snap.exists()) {
      setCachedConfig({ ...DEFAULT_PUBLIC_APP_CONFIG });
      return { config: currentConfigCache, loadedFromServer: false };
    }
    const sanitized = sanitizePublicAppConfig(snap.data());
    setCachedConfig(sanitized);
    return { config: sanitized, loadedFromServer: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    recordSessionLog({
      category: 'config',
      module: 'adminConfigService',
      severity: 'warn',
      message: 'Não foi possível carregar /public_meta/app_config; usando padrões seguros.',
      technicalDetails: msg,
    });
    return { config: currentConfigCache, loadedFromServer: false, error: msg };
  }
}

export async function recordAdminAuditLog(params: {
  actorUid: string;
  category: string;
  module: string;
  severity: 'info' | 'warn' | 'error';
  action: string;
  settingKey?: string;
  previousValue?: string;
  nextValue?: string;
  result: 'success' | 'failure';
  summary: string;
}): Promise<boolean> {
  try {
    await addDoc(collection(db, 'admin_logs'), {
      actorUid: params.actorUid,
      category: params.category.slice(0, 40),
      module: params.module.slice(0, 60),
      severity: params.severity,
      action: params.action.slice(0, 80),
      settingKey: (params.settingKey ?? '').slice(0, 80),
      previousValue: (params.previousValue ?? '').slice(0, 200),
      nextValue: (params.nextValue ?? '').slice(0, 200),
      result: params.result,
      summary: params.summary.slice(0, 400),
      createdAtIso: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    recordSessionLog({
      category: 'admin',
      module: 'admin_logs',
      severity: 'error',
      message: 'Falha ao gravar registro persistente em /admin_logs.',
      technicalDetails: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

export async function savePublicAppConfig(params: {
  actorUid: string;
  nextPartial: Partial<PublicAppConfig>;
  auditMeta: {
    action: string;
    settingKey: string;
    previousValue: string;
    nextValue: string;
    summary: string;
    category?: string;
    module?: string;
  };
}): Promise<{ ok: boolean; config: PublicAppConfig; error?: string }> {
  const merged = sanitizePublicAppConfig({
    ...currentConfigCache,
    ...params.nextPartial,
  });
  const nowIso = new Date().toISOString();

  const payload = {
    maintenanceMode: merged.maintenanceMode,
    maintenanceMessage: merged.maintenanceMessage,
    globalBannerEnabled: merged.globalBannerEnabled,
    globalBannerMessage: merged.globalBannerMessage,
    translationsEnabled: merged.translationsEnabled,
    translationBlockReason: merged.translationBlockReason,
    disabledModules: merged.disabledModules,
    experimentalFeaturesEnabled: merged.experimentalFeaturesEnabled,
    changelogHighlightVisible: merged.changelogHighlightVisible,
    diagnosticsLevel: merged.diagnosticsLevel,
    updatedAtIso: nowIso,
    updatedByUid: params.actorUid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, APP_CONFIG_DOC[0], APP_CONFIG_DOC[1]), payload);
    const saved: PublicAppConfig = {
      ...merged,
      updatedAtIso: nowIso,
      updatedByUid: params.actorUid,
    };
    setCachedConfig(saved);

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: params.auditMeta.category ?? 'config',
      module: params.auditMeta.module ?? 'admin',
      severity: 'info',
      action: params.auditMeta.action,
      settingKey: params.auditMeta.settingKey,
      previousValue: params.auditMeta.previousValue,
      nextValue: params.auditMeta.nextValue,
      result: 'success',
      summary: params.auditMeta.summary,
    });

    recordSessionLog({
      category: 'admin',
      module: params.auditMeta.module ?? 'admin',
      severity: 'info',
      message: params.auditMeta.summary,
    });

    return { ok: true, config: saved };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    recordSessionLog({
      category: 'firestore',
      module: 'adminConfigService',
      severity: 'error',
      message: `Falha ao atualizar configuração (${params.auditMeta.settingKey}).`,
      technicalDetails: errorMsg,
    });
    return { ok: false, config: currentConfigCache, error: errorMsg };
  }
}

export async function fetchAdminAuditLogs(maxItems = 50): Promise<{
  entries: AdminAuditLogEntry[];
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(maxItems)));
  try {
    const q = query(collection(db, 'admin_logs'), orderBy('updatedAt', 'desc'), limit(safeLimit));
    const snap = await getDocs(q);
    const entries: AdminAuditLogEntry[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        actorUid: typeof data.actorUid === 'string' ? data.actorUid : '',
        category: typeof data.category === 'string' ? data.category : 'admin',
        module: typeof data.module === 'string' ? data.module : 'admin',
        severity:
          data.severity === 'error' || data.severity === 'warn' ? data.severity : 'info',
        action: typeof data.action === 'string' ? data.action : '',
        settingKey: typeof data.settingKey === 'string' ? data.settingKey : undefined,
        previousValue: typeof data.previousValue === 'string' ? data.previousValue : undefined,
        nextValue: typeof data.nextValue === 'string' ? data.nextValue : undefined,
        result: data.result === 'failure' ? 'failure' : 'success',
        summary: typeof data.summary === 'string' ? data.summary : '',
        createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : '',
      };
    });
    return { entries };
  } catch (err) {
    return {
      entries: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function formatFirestoreTimestamp(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    try {
      return (val as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return '';
    }
  }
  return '';
}

/**
 * Fetches privacy-safe user diagnostic metadata from `/users` (no email, tokens, or private notes).
 * Strictly bounded by `limit <= 50` and authorized server-side by `isAdmin()` in firestore.rules.
 */
export async function fetchUsersDiagnostics(maxItems = 50): Promise<{
  users: AdminUserDiagnosticRow[];
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(maxItems)));
  try {
    const q = query(collection(db, 'users'), limit(safeLimit));
    const snap = await getDocs(q);
    const users: AdminUserDiagnosticRow[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: d.id,
        displayName: typeof data.displayName === 'string' ? data.displayName : 'Usuário Tevok',
        activeProfileSlot:
          typeof data.activeProfileSlot === 'string' ? data.activeProfileSlot : '',
        isAdmin: data.isAdmin === true,
        schemaVersion: typeof data.schemaVersion === 'number' ? data.schemaVersion : 1,
        consentVersion: typeof data.consentVersion === 'string' ? data.consentVersion : '',
        createdAtIso: formatFirestoreTimestamp(data.createdAt),
        updatedAtIso: formatFirestoreTimestamp(data.updatedAt),
      };
    });
    return { users };
  } catch (err) {
    return {
      users: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
