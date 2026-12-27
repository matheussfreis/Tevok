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

export type ModuleGovernanceState = 'active' | 'disabled' | 'hidden' | 'maintenance';
export type TranslationMode = 'active' | 'paused' | 'blocked';
export type ContentEditorialStatus = 'published' | 'review' | 'incomplete' | 'disabled';

export interface TranslationScopesConfig {
  bibleTexts: boolean;
  terms: boolean;
  specificModules: boolean;
}

export interface ContentStatusOverride {
  status: ContentEditorialStatus;
  note?: string;
  reviewedByUid?: string;
  updatedAtIso?: string;
}

export interface PlatformOperationalSettings {
  xpMultiplierPercent: number; // 100 = 1.0x standard
  leaderboardEnabled: boolean;
  analyticsCaptureEnabled: boolean;
  persistErrorLogsEnabled: boolean;
  requireExtraConfirmForHighImpact: boolean;
  maxExportRows: number;
}

export interface PublicAppConfig {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  globalBannerEnabled: boolean;
  globalBannerMessage: string;
  translationsEnabled: boolean;
  translationMode: TranslationMode;
  translationScopes: TranslationScopesConfig;
  translationBlockReason: string;
  disabledModules: string[];
  moduleStates: Record<string, ModuleGovernanceState>;
  moduleFlags: Record<string, boolean>;
  disabledNotificationCategories: string[];
  contentStatusOverrides: Record<string, ContentStatusOverride>;
  platformSettings: PlatformOperationalSettings;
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
  targetUid?: string;
  resourceType?: string;
  resourceId?: string;
  justification?: string;
  reversible?: boolean;
  revertAction?: string;
  revertPayloadJson?: string;
  revertsLogId?: string;
  simulationMode?: boolean;
  result: 'success' | 'failure';
  summary: string;
  createdAtIso: string;
}

export interface AdminUserDiagnosticRow {
  uid: string;
  displayName: string;
  activeProfileSlot: string;
  isAdmin: boolean;
  accountStatus: 'active' | 'suspended';
  suspendedReason?: string;
  schemaVersion: number;
  consentVersion: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformOperationalSettings = {
  xpMultiplierPercent: 100,
  leaderboardEnabled: true,
  analyticsCaptureEnabled: true,
  persistErrorLogsEnabled: true,
  requireExtraConfirmForHighImpact: true,
  maxExportRows: 500,
};

export const DEFAULT_PUBLIC_APP_CONFIG: PublicAppConfig = {
  maintenanceMode: false,
  maintenanceMessage:
    'O Tevok está passando por uma manutenção rápida para melhorias. Tente novamente em alguns instantes.',
  globalBannerEnabled: false,
  globalBannerMessage: '',
  translationsEnabled: true,
  translationMode: 'active',
  translationScopes: {
    bibleTexts: true,
    terms: true,
    specificModules: true,
  },
  translationBlockReason:
    'O download de novas traduções bíblicas está temporariamente pausado pela administração. Traduções já salvas neste aparelho continuam disponíveis.',
  disabledModules: [],
  moduleStates: {},
  moduleFlags: {},
  disabledNotificationCategories: [],
  contentStatusOverrides: {},
  platformSettings: { ...DEFAULT_PLATFORM_SETTINGS },
  experimentalFeaturesEnabled: false,
  changelogHighlightVisible: true,
  diagnosticsLevel: 'basic',
  updatedAtIso: '',
  updatedByUid: '',
};

const APP_CONFIG_DOC = ['public_meta', 'app_config'] as const;
const VALID_MODULE_STATES = new Set<ModuleGovernanceState>([
  'active',
  'disabled',
  'hidden',
  'maintenance',
]);
const VALID_CONTENT_STATUSES = new Set<ContentEditorialStatus>([
  'published',
  'review',
  'incomplete',
  'disabled',
]);

let currentConfigCache: PublicAppConfig = { ...DEFAULT_PUBLIC_APP_CONFIG };
const configListeners = new Set<(cfg: PublicAppConfig) => void>();

export function sanitizePublicAppConfig(raw: unknown): PublicAppConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ...DEFAULT_PUBLIC_APP_CONFIG,
      translationScopes: { ...DEFAULT_PUBLIC_APP_CONFIG.translationScopes },
      platformSettings: { ...DEFAULT_PLATFORM_SETTINGS },
    };
  }
  const r = raw as Record<string, unknown>;

  const rawDisabled = Array.isArray(r.disabledModules) ? r.disabledModules : [];
  const legacyDisabledSet = new Set(
    rawDisabled
      .filter((x): x is string => typeof x === 'string')
      .filter((id) => TOGGLEABLE_MODULE_IDS.has(id) && !ESSENTIAL_MODULE_IDS.has(id)),
  );

  const moduleStates: Record<string, ModuleGovernanceState> = {};
  if (r.moduleStates && typeof r.moduleStates === 'object' && !Array.isArray(r.moduleStates)) {
    for (const [modId, rawState] of Object.entries(r.moduleStates as Record<string, unknown>)) {
      if (
        TOGGLEABLE_MODULE_IDS.has(modId) &&
        !ESSENTIAL_MODULE_IDS.has(modId) &&
        typeof rawState === 'string' &&
        VALID_MODULE_STATES.has(rawState as ModuleGovernanceState) &&
        rawState !== 'active'
      ) {
        moduleStates[modId] = rawState as ModuleGovernanceState;
      }
    }
  }
  for (const legacyId of legacyDisabledSet) {
    if (!moduleStates[legacyId]) {
      moduleStates[legacyId] = 'disabled';
    }
  }

  // Keep disabledModules synchronized with non-active moduleStates for backward compatibility
  const disabledModules = Array.from(
    new Set([
      ...legacyDisabledSet,
      ...Object.entries(moduleStates)
        .filter(([, st]) => st !== 'active')
        .map(([id]) => id),
    ]),
  ).slice(0, 30);

  const moduleFlags: Record<string, boolean> = {};
  if (r.moduleFlags && typeof r.moduleFlags === 'object' && !Array.isArray(r.moduleFlags)) {
    let count = 0;
    for (const [k, v] of Object.entries(r.moduleFlags as Record<string, unknown>)) {
      if (count >= 40) break;
      const cleanKey = k.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48);
      if (cleanKey && typeof v === 'boolean') {
        moduleFlags[cleanKey] = v;
        count += 1;
      }
    }
  }

  const disabledNotificationCategories = Array.isArray(r.disabledNotificationCategories)
    ? Array.from(
        new Set(
          r.disabledNotificationCategories
            .filter((x): x is string => typeof x === 'string')
            .map((x) => x.trim().slice(0, 40))
            .filter(Boolean),
        ),
      ).slice(0, 20)
    : [];

  const contentStatusOverrides: Record<string, ContentStatusOverride> = {};
  if (
    r.contentStatusOverrides &&
    typeof r.contentStatusOverrides === 'object' &&
    !Array.isArray(r.contentStatusOverrides)
  ) {
    let count = 0;
    for (const [contentKey, val] of Object.entries(
      r.contentStatusOverrides as Record<string, unknown>,
    )) {
      if (count >= 60) break;
      const cleanKey = contentKey.trim().slice(0, 64);
      if (!cleanKey || !val || typeof val !== 'object' || Array.isArray(val)) continue;
      const obj = val as Record<string, unknown>;
      const status =
        typeof obj.status === 'string' &&
        VALID_CONTENT_STATUSES.has(obj.status as ContentEditorialStatus)
          ? (obj.status as ContentEditorialStatus)
          : 'published';
      contentStatusOverrides[cleanKey] = {
        status,
        note: typeof obj.note === 'string' ? obj.note.slice(0, 200) : undefined,
        reviewedByUid:
          typeof obj.reviewedByUid === 'string' ? obj.reviewedByUid.slice(0, 128) : undefined,
        updatedAtIso:
          typeof obj.updatedAtIso === 'string' ? obj.updatedAtIso.slice(0, 40) : undefined,
      };
      count += 1;
    }
  }

  const rawScopes =
    r.translationScopes && typeof r.translationScopes === 'object' && !Array.isArray(r.translationScopes)
      ? (r.translationScopes as Record<string, unknown>)
      : {};
  const translationsEnabled = r.translationsEnabled !== false;
  const translationMode: TranslationMode =
    r.translationMode === 'blocked' || r.translationMode === 'paused' || r.translationMode === 'active'
      ? r.translationMode
      : translationsEnabled
        ? 'active'
        : 'paused';

  const rawPlatform =
    r.platformSettings && typeof r.platformSettings === 'object' && !Array.isArray(r.platformSettings)
      ? (r.platformSettings as Record<string, unknown>)
      : {};
  const xpMultRaw = Number(rawPlatform.xpMultiplierPercent);
  const maxExportRaw = Number(rawPlatform.maxExportRows);

  return {
    maintenanceMode: r.maintenanceMode === true,
    maintenanceMessage:
      typeof r.maintenanceMessage === 'string' && r.maintenanceMessage.trim().length > 0
        ? r.maintenanceMessage.slice(0, 400)
        : DEFAULT_PUBLIC_APP_CONFIG.maintenanceMessage,
    globalBannerEnabled: r.globalBannerEnabled === true,
    globalBannerMessage:
      typeof r.globalBannerMessage === 'string' ? r.globalBannerMessage.slice(0, 300) : '',
    translationsEnabled: translationsEnabled && translationMode === 'active',
    translationMode,
    translationScopes: {
      bibleTexts: rawScopes.bibleTexts !== false,
      terms: rawScopes.terms !== false,
      specificModules: rawScopes.specificModules !== false,
    },
    translationBlockReason:
      typeof r.translationBlockReason === 'string' && r.translationBlockReason.trim().length > 0
        ? r.translationBlockReason.slice(0, 300)
        : DEFAULT_PUBLIC_APP_CONFIG.translationBlockReason,
    disabledModules,
    moduleStates,
    moduleFlags,
    disabledNotificationCategories,
    contentStatusOverrides,
    platformSettings: {
      xpMultiplierPercent:
        Number.isFinite(xpMultRaw) && xpMultRaw >= 50 && xpMultRaw <= 200
          ? Math.round(xpMultRaw)
          : DEFAULT_PLATFORM_SETTINGS.xpMultiplierPercent,
      leaderboardEnabled: rawPlatform.leaderboardEnabled !== false,
      analyticsCaptureEnabled: rawPlatform.analyticsCaptureEnabled !== false,
      persistErrorLogsEnabled: rawPlatform.persistErrorLogsEnabled !== false,
      requireExtraConfirmForHighImpact: rawPlatform.requireExtraConfirmForHighImpact !== false,
      maxExportRows:
        Number.isFinite(maxExportRaw) && maxExportRaw >= 50 && maxExportRaw <= 5000
          ? Math.round(maxExportRaw)
          : DEFAULT_PLATFORM_SETTINGS.maxExportRows,
    },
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

export function isRemoteTranslationFetchEnabled(
  scope?: keyof TranslationScopesConfig,
  cfg: PublicAppConfig = currentConfigCache,
): boolean {
  if (cfg.translationsEnabled === false || cfg.translationMode !== 'active') return false;
  if (scope) {
    return cfg.translationScopes?.[scope] !== false;
  }
  return true;
}

export function getTranslationBlockReason(cfg: PublicAppConfig = currentConfigCache): string {
  return cfg.translationBlockReason || DEFAULT_PUBLIC_APP_CONFIG.translationBlockReason;
}

export function getModuleGovernanceState(
  moduleId: string,
  cfg: PublicAppConfig = currentConfigCache,
): ModuleGovernanceState {
  if (ESSENTIAL_MODULE_IDS.has(moduleId)) return 'active';
  const explicit = cfg.moduleStates?.[moduleId];
  if (explicit && VALID_MODULE_STATES.has(explicit)) return explicit;
  if (cfg.disabledModules.includes(moduleId)) return 'disabled';
  return 'active';
}

export function isModuleDisabled(moduleId: string, cfg: PublicAppConfig = currentConfigCache): boolean {
  return getModuleGovernanceState(moduleId, cfg) !== 'active';
}

export function isModuleHidden(moduleId: string, cfg: PublicAppConfig = currentConfigCache): boolean {
  return getModuleGovernanceState(moduleId, cfg) === 'hidden';
}

export function isNotificationCategoryEnabledGlobally(
  categoryId: string,
  cfg: PublicAppConfig = currentConfigCache,
): boolean {
  return !(cfg.disabledNotificationCategories ?? []).includes(categoryId);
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
      const def = sanitizePublicAppConfig(DEFAULT_PUBLIC_APP_CONFIG);
      setCachedConfig(def);
      return { config: def, loadedFromServer: false };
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
  targetUid?: string;
  resourceType?: string;
  resourceId?: string;
  justification?: string;
  reversible?: boolean;
  revertAction?: string;
  revertPayloadJson?: string;
  revertsLogId?: string;
  simulationMode?: boolean;
  result: 'success' | 'failure';
  summary: string;
}): Promise<boolean> {
  try {
    const payload: Record<string, unknown> = {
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
    };
    if (params.targetUid) payload.targetUid = params.targetUid.slice(0, 128);
    if (params.resourceType) payload.resourceType = params.resourceType.slice(0, 40);
    if (params.resourceId) payload.resourceId = params.resourceId.slice(0, 128);
    if (params.justification) payload.justification = params.justification.slice(0, 240);
    if (typeof params.reversible === 'boolean') payload.reversible = params.reversible;
    if (params.revertAction) payload.revertAction = params.revertAction.slice(0, 80);
    if (params.revertPayloadJson) payload.revertPayloadJson = params.revertPayloadJson.slice(0, 1600);
    if (params.revertsLogId) payload.revertsLogId = params.revertsLogId.slice(0, 128);
    if (typeof params.simulationMode === 'boolean') payload.simulationMode = params.simulationMode;

    await addDoc(collection(db, 'admin_logs'), payload);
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

export function buildCompactConfigSnapshot(cfg: PublicAppConfig): Record<string, unknown> {
  return {
    maintenanceMode: cfg.maintenanceMode,
    maintenanceMessage: cfg.maintenanceMessage,
    globalBannerEnabled: cfg.globalBannerEnabled,
    globalBannerMessage: cfg.globalBannerMessage,
    translationsEnabled: cfg.translationsEnabled,
    translationMode: cfg.translationMode,
    translationScopes: cfg.translationScopes,
    translationBlockReason: cfg.translationBlockReason,
    disabledModules: cfg.disabledModules,
    moduleStates: cfg.moduleStates,
    moduleFlags: cfg.moduleFlags,
    disabledNotificationCategories: cfg.disabledNotificationCategories,
    contentStatusOverrides: cfg.contentStatusOverrides,
    platformSettings: cfg.platformSettings,
    experimentalFeaturesEnabled: cfg.experimentalFeaturesEnabled,
    changelogHighlightVisible: cfg.changelogHighlightVisible,
    diagnosticsLevel: cfg.diagnosticsLevel,
  };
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
    resourceType?: string;
    resourceId?: string;
    justification?: string;
    reversible?: boolean;
    revertAction?: string;
    revertPayloadJson?: string;
    revertsLogId?: string;
  };
}): Promise<{ ok: boolean; config: PublicAppConfig; error?: string }> {
  const prevConfig = currentConfigCache;
  // When moduleStates is passed directly without disabledModules, derive disabledModules automatically
  const nextPartialPatched = { ...params.nextPartial };
  if (nextPartialPatched.moduleStates && !nextPartialPatched.disabledModules) {
    nextPartialPatched.disabledModules = Object.entries(nextPartialPatched.moduleStates)
      .filter(([, st]) => st !== 'active')
      .map(([id]) => id);
  }
  if (nextPartialPatched.translationMode && nextPartialPatched.translationsEnabled === undefined) {
    nextPartialPatched.translationsEnabled = nextPartialPatched.translationMode === 'active';
  }

  const merged = sanitizePublicAppConfig({
    ...prevConfig,
    ...nextPartialPatched,
  });
  const nowIso = new Date().toISOString();

  const payload = {
    maintenanceMode: merged.maintenanceMode,
    maintenanceMessage: merged.maintenanceMessage,
    globalBannerEnabled: merged.globalBannerEnabled,
    globalBannerMessage: merged.globalBannerMessage,
    translationsEnabled: merged.translationsEnabled,
    translationMode: merged.translationMode,
    translationScopes: merged.translationScopes,
    translationBlockReason: merged.translationBlockReason,
    disabledModules: merged.disabledModules,
    moduleStates: merged.moduleStates,
    moduleFlags: merged.moduleFlags,
    disabledNotificationCategories: merged.disabledNotificationCategories,
    contentStatusOverrides: merged.contentStatusOverrides,
    platformSettings: merged.platformSettings,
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

    const prevSnapshotJson =
      params.auditMeta.revertPayloadJson ?? JSON.stringify(buildCompactConfigSnapshot(prevConfig));
    const canRevert =
      params.auditMeta.reversible !== false && prevSnapshotJson.length <= 1550;

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: params.auditMeta.category ?? 'config',
      module: params.auditMeta.module ?? 'admin',
      severity: 'info',
      action: params.auditMeta.action,
      settingKey: params.auditMeta.settingKey,
      previousValue: params.auditMeta.previousValue,
      nextValue: params.auditMeta.nextValue,
      resourceType: params.auditMeta.resourceType ?? 'app_config',
      resourceId: params.auditMeta.resourceId ?? 'app_config',
      justification: params.auditMeta.justification,
      reversible: canRevert,
      revertAction: canRevert
        ? (params.auditMeta.revertAction ?? 'restore_app_config')
        : undefined,
      revertPayloadJson: canRevert ? prevSnapshotJson : undefined,
      revertsLogId: params.auditMeta.revertsLogId,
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

export async function fetchAdminAuditLogs(maxItems = 100): Promise<{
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
        targetUid: typeof data.targetUid === 'string' ? data.targetUid : undefined,
        resourceType: typeof data.resourceType === 'string' ? data.resourceType : undefined,
        resourceId: typeof data.resourceId === 'string' ? data.resourceId : undefined,
        justification: typeof data.justification === 'string' ? data.justification : undefined,
        reversible: data.reversible === true,
        revertAction: typeof data.revertAction === 'string' ? data.revertAction : undefined,
        revertPayloadJson:
          typeof data.revertPayloadJson === 'string' ? data.revertPayloadJson : undefined,
        revertsLogId: typeof data.revertsLogId === 'string' ? data.revertsLogId : undefined,
        simulationMode: data.simulationMode === true,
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
        accountStatus: data.accountStatus === 'suspended' ? 'suspended' : 'active',
        suspendedReason:
          typeof data.suspendedReason === 'string' ? data.suspendedReason : undefined,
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
