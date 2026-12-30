import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';

export type AdminVerificationSource =
  | 'custom_claim'
  | 'firestore_admins'
  | 'firestore_users'
  | 'multiple'
  | 'both'
  | 'none';

export type AdminRoleId =
  | 'super_admin'
  | 'users_admin'
  | 'content_admin'
  | 'analytics_admin'
  | 'support_admin'
  | 'support_attendant'
  | 'operations_admin';

export type AdminPermissionId =
  | 'overview:view'
  | 'users:view'
  | 'users:manage_xp'
  | 'users:manage_achievements'
  | 'users:suspend'
  | 'analytics:view'
  | 'modules:manage'
  | 'translations:manage'
  | 'tasks_collectibles:view'
  | 'content:manage'
  | 'notifications:manage'
  | 'diagnostics:view'
  | 'diagnostics:repair'
  | 'logs:view'
  | 'logs:revert'
  | 'settings:manage'
  | 'permissions:manage'
  | 'exports:generate'
  | 'health:view'
  | 'finance:view'
  | 'finance:manage'
  | 'simulators:use'
  | 'roadmap:view'
  | 'roadmap:manage'
  | 'bugs:view'
  | 'bugs:manage'
  | 'support:view'
  | 'support:manage'
  | 'reviews:view';

export interface AdminRoleMeta {
  id: AdminRoleId;
  label: string;
  description: string;
  permissions: readonly AdminPermissionId[];
}

export const ALL_ADMIN_PERMISSIONS: readonly AdminPermissionId[] = [
  'overview:view',
  'users:view',
  'users:manage_xp',
  'users:manage_achievements',
  'users:suspend',
  'analytics:view',
  'modules:manage',
  'translations:manage',
  'tasks_collectibles:view',
  'content:manage',
  'notifications:manage',
  'diagnostics:view',
  'diagnostics:repair',
  'logs:view',
  'logs:revert',
  'settings:manage',
  'permissions:manage',
  'exports:generate',
  'health:view',
  'finance:view',
  'finance:manage',
  'simulators:use',
  'roadmap:view',
  'roadmap:manage',
  'bugs:view',
  'bugs:manage',
  'support:view',
  'support:manage',
  'reviews:view',
];

export const ADMIN_ROLE_DEFINITIONS: Record<AdminRoleId, AdminRoleMeta> = {
  super_admin: {
    id: 'super_admin',
    label: 'Super Administrador',
    description:
      'Acesso integral à Central Administrativa, gestão de operadores, finanças, simuladores, roadmap, configurações críticas e integridade.',
    permissions: ALL_ADMIN_PERMISSIONS,
  },
  users_admin: {
    id: 'users_admin',
    label: 'Gestor de Usuários',
    description:
      'Consulta usuários, aplica conquistas e ajustes de XP auditados, gerencia suspensões e gera relatórios de usuários/ranking.',
    permissions: [
      'overview:view',
      'users:view',
      'users:manage_xp',
      'users:manage_achievements',
      'users:suspend',
      'tasks_collectibles:view',
      'logs:view',
      'exports:generate',
    ],
  },
  content_admin: {
    id: 'content_admin',
    label: 'Gestor de Conteúdo e Currículo',
    description:
      'Gerencia status editorial de conteúdos, auditoria pedagógica dos 66 livros, colecionáveis, tarefas, roadmap e avisos globais.',
    permissions: [
      'overview:view',
      'content:manage',
      'tasks_collectibles:view',
      'notifications:manage',
      'roadmap:view',
      'roadmap:manage',
      'logs:view',
      'exports:generate',
    ],
  },
  analytics_admin: {
    id: 'analytics_admin',
    label: 'Analista de Dados',
    description:
      'Acesso completo aos painéis de Analytics, avaliações, saúde técnica, leitura financeira, simuladores, roadmap e exportação de pacotes.',
    permissions: [
      'overview:view',
      'analytics:view',
      'tasks_collectibles:view',
      'health:view',
      'finance:view',
      'simulators:use',
      'roadmap:view',
      'bugs:view',
      'support:view',
      'reviews:view',
      'exports:generate',
      'logs:view',
    ],
  },
  support_admin: {
    id: 'support_admin',
    label: 'Suporte e Diagnóstico',
    description:
      'Gerencia chamados da Central de Suporte, triagem de bugs, saúde técnica, avaliações e reparos guiados sem acessar diários privados.',
    permissions: [
      'overview:view',
      'users:view',
      'health:view',
      'diagnostics:view',
      'diagnostics:repair',
      'bugs:view',
      'bugs:manage',
      'support:view',
      'support:manage',
      'reviews:view',
      'roadmap:view',
      'logs:view',
      'exports:generate',
    ],
  },
  support_attendant: {
    id: 'support_attendant',
    label: 'Atendente de Suporte',
    description:
      'Perfil dedicado e restrito exclusivamente ao atendimento assíncrono de chamados e triagem de reportes de bugs, sem acesso a finanças, configurações críticas ou gestão de operadores.',
    permissions: [
      'support:view',
      'support:manage',
      'bugs:view',
      'bugs:manage',
    ],
  },
  operations_admin: {
    id: 'operations_admin',
    label: 'Operações e Plataforma',
    description:
      'Controla módulos, traduções, bugs, suporte, saúde técnica, central financeira, simuladores, roadmap estratégico e parâmetros operacionais.',
    permissions: [
      'overview:view',
      'modules:manage',
      'translations:manage',
      'notifications:manage',
      'health:view',
      'finance:view',
      'finance:manage',
      'simulators:use',
      'roadmap:view',
      'roadmap:manage',
      'bugs:view',
      'bugs:manage',
      'support:view',
      'support:manage',
      'reviews:view',
      'diagnostics:view',
      'logs:view',
      'logs:revert',
      'settings:manage',
      'exports:generate',
    ],
  },
};

export interface AdminAccessState {
  isAdmin: boolean;
  checked: boolean;
  source: AdminVerificationSource;
  verifiedAtIso: string | null;
  role?: AdminRoleId;
  permissions?: AdminPermissionId[];
  diagnosticNote?: string;
}

export interface AdminOperatorRecord {
  uid: string;
  displayName: string;
  isAdmin: boolean;
  role: AdminRoleId;
  permissions: AdminPermissionId[];
  grantedByUid: string;
  grantedAtIso: string;
  updatedAtIso: string;
  note: string;
}

const VALID_ROLE_SET = new Set<string>(Object.keys(ADMIN_ROLE_DEFINITIONS));
const VALID_PERMISSION_SET = new Set<string>(ALL_ADMIN_PERMISSIONS);

export function normalizeAdminRole(raw: unknown): AdminRoleId {
  if (typeof raw === 'string' && VALID_ROLE_SET.has(raw)) {
    return raw as AdminRoleId;
  }
  return 'super_admin';
}

export function sanitizeAdminPermissions(
  role: AdminRoleId,
  rawPermissions?: unknown,
): AdminPermissionId[] {
  if (role === 'super_admin') {
    return [...ALL_ADMIN_PERMISSIONS];
  }
  if (Array.isArray(rawPermissions) && rawPermissions.length > 0) {
    const clean = Array.from(
      new Set(
        rawPermissions.filter(
          (p): p is AdminPermissionId => typeof p === 'string' && VALID_PERMISSION_SET.has(p),
        ),
      ),
    );
    if (clean.length > 0) return clean;
  }
  return [...ADMIN_ROLE_DEFINITIONS[role].permissions];
}

export function createNonAdminAccessState(checked = false): AdminAccessState {
  return {
    isAdmin: false,
    checked,
    source: 'none',
    verifiedAtIso: checked ? new Date().toISOString() : null,
  };
}

/**
 * Pure, unit-testable admin role resolver.
 *
 * Security invariants:
 * - Unverified e-mail accounts are NEVER granted administrative access.
 * - `localStorage` or mutable UI state is NEVER trusted.
 * - Accepts strict boolean `true` from any authoritative server-protected source:
 *   1. Firebase Auth Custom Claim `admin === true`
 *   2. `/admins/{uid}` document with `isAdmin === true`
 *   3. `/users/{uid}` document with `isAdmin === true` (immutable via client in firestore.rules)
 * - Fails closed on missing fields, non-boolean values (`'true'`, `1`), or null inputs.
 */
export function resolveAdminStatusFromClaimsAndDoc(params: {
  emailVerified: boolean;
  customClaimAdmin: unknown;
  adminDocExists: boolean;
  adminDocData: Record<string, unknown> | null | undefined;
  userDocExists?: boolean;
  userDocData?: Record<string, unknown> | null | undefined;
}): { isAdmin: boolean; source: AdminVerificationSource } {
  if (!params.emailVerified) {
    return { isAdmin: false, source: 'none' };
  }

  const hasClaim = params.customClaimAdmin === true;
  const hasAdminDoc =
    params.adminDocExists === true &&
    Boolean(params.adminDocData) &&
    params.adminDocData?.isAdmin === true;
  const hasUserDocAdmin =
    params.userDocExists === true &&
    Boolean(params.userDocData) &&
    params.userDocData?.isAdmin === true;

  const activeCount = [hasClaim, hasAdminDoc, hasUserDocAdmin].filter(Boolean).length;

  if (hasClaim && hasAdminDoc && !hasUserDocAdmin) {
    return { isAdmin: true, source: 'both' };
  }
  if (activeCount >= 2) {
    return { isAdmin: true, source: 'multiple' };
  }
  if (hasClaim) {
    return { isAdmin: true, source: 'custom_claim' };
  }
  if (hasAdminDoc) {
    return { isAdmin: true, source: 'firestore_admins' };
  }
  if (hasUserDocAdmin) {
    return { isAdmin: true, source: 'firestore_users' };
  }
  return { isAdmin: false, source: 'none' };
}

/**
 * Resolves granular RBAC role + effective permissions while preserving 100%
 * backward compatibility with legacy `isAdmin: true` records.
 */
export function resolveAdminRbacFromSources(params: {
  isAdmin: boolean;
  customClaimAdmin: unknown;
  adminDocData: Record<string, unknown> | null | undefined;
  userDocData?: Record<string, unknown> | null | undefined;
}): { role: AdminRoleId; permissions: AdminPermissionId[] } {
  if (!params.isAdmin) {
    return { role: 'support_admin', permissions: [] };
  }

  const hasAdminDoc = Boolean(params.adminDocData && params.adminDocData.isAdmin === true);
  if (hasAdminDoc && params.adminDocData?.role && VALID_ROLE_SET.has(String(params.adminDocData.role))) {
    const role = normalizeAdminRole(params.adminDocData.role);
    return {
      role,
      permissions: sanitizeAdminPermissions(role, params.adminDocData.permissions),
    };
  }

  // Legacy admins (Custom Claim admin===true, /users.isAdmin===true, or /admins doc without role)
  // preserve full super_admin access so existing administrators are never locked out.
  if (params.customClaimAdmin === true || params.userDocData?.isAdmin === true || hasAdminDoc) {
    return {
      role: 'super_admin',
      permissions: [...ALL_ADMIN_PERMISSIONS],
    };
  }

  return { role: 'support_admin', permissions: [] };
}

export function hasAdminPermission(
  access: AdminAccessState | null | undefined,
  permission: AdminPermissionId,
): boolean {
  if (!access || !access.checked || !access.isAdmin) return false;
  if (access.role === 'super_admin') return true;
  if (Array.isArray(access.permissions) && access.permissions.length > 0) {
    return access.permissions.includes(permission);
  }
  // Fallback for legacy AdminAccessState objects constructed without explicit RBAC fields
  return true;
}

/**
 * Verifies real administrative privileges for the currently authenticated Firebase user.
 * Reads `/users/{uid}` (authoritative, immutable for clients in firestore.rules),
 * `/admins/{uid}`, and Custom Claims independently so one missing/denied document
 * never blocks another valid source. Fails closed (`isAdmin: false`) on any error.
 */
export async function checkAdminAccess(
  user: User | null | undefined,
  options?: { forceTokenRefresh?: boolean },
): Promise<AdminAccessState> {
  if (!user || !user.emailVerified) {
    return createNonAdminAccessState(true);
  }

  if (!options?.forceTokenRefresh) {
    const cached = adminAccessCache.get(user.uid);
    if (cached && Date.now() - cached.fetchedAt < ADMIN_CACHE_TTL_MS) {
      return cached.state;
    }
  }

  let customClaimAdmin: unknown = false;
  let adminDocExists = false;
  let adminDocData: Record<string, unknown> | null = null;
  let userDocExists = false;
  let userDocData: Record<string, unknown> | null = null;
  const notes: string[] = [];

  await Promise.all([
    (async () => {
      try {
        const tokenResult = await user.getIdTokenResult(Boolean(options?.forceTokenRefresh));
        customClaimAdmin = tokenResult?.claims?.admin === true;
      } catch {
        customClaimAdmin = false;
        notes.push('claim_read_error');
      }
    })(),
    (async () => {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        if (adminSnap.exists()) {
          adminDocExists = true;
          adminDocData = adminSnap.data() as Record<string, unknown>;
        }
      } catch {
        adminDocExists = false;
        adminDocData = null;
        notes.push('admins_doc_unavailable');
      }
    })(),
    (async () => {
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (userSnap.exists()) {
          userDocExists = true;
          userDocData = userSnap.data() as Record<string, unknown>;
        }
      } catch {
        userDocExists = false;
        userDocData = null;
        notes.push('users_doc_unavailable');
      }
    })(),
  ]);

  const resolved = resolveAdminStatusFromClaimsAndDoc({
    emailVerified: Boolean(user.emailVerified),
    customClaimAdmin,
    adminDocExists,
    adminDocData,
    userDocExists,
    userDocData,
  });

  const rbac = resolveAdminRbacFromSources({
    isAdmin: resolved.isAdmin,
    customClaimAdmin,
    adminDocData,
    userDocData,
  });

  const nextState: AdminAccessState = {
    isAdmin: resolved.isAdmin,
    checked: true,
    source: resolved.source,
    verifiedAtIso: new Date().toISOString(),
    ...(resolved.isAdmin ? { role: rbac.role, permissions: rbac.permissions } : {}),
    diagnosticNote: notes.length > 0 ? notes.join(',') : undefined,
  };
  adminAccessCache.set(user.uid, { state: nextState, fetchedAt: Date.now() });
  return nextState;
}

const ADMIN_CACHE_TTL_MS = 5 * 60_000;
const adminAccessCache = new Map<string, { state: AdminAccessState; fetchedAt: number }>();

export function clearAdminAccessCache(uid?: string): void {
  if (!uid) {
    adminAccessCache.clear();
    return;
  }
  adminAccessCache.delete(uid);
}

export async function listAdminOperators(maxItems = 50): Promise<{
  operators: AdminOperatorRecord[];
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(maxItems)));
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(safeLimit)));
    const operators: AdminOperatorRecord[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const role = normalizeAdminRole(data.role);
      return {
        uid: d.id,
        displayName:
          typeof data.displayName === 'string' && data.displayName.trim()
            ? data.displayName
            : `Admin ${d.id.slice(0, 6)}`,
        isAdmin: data.isAdmin === true,
        role,
        permissions: sanitizeAdminPermissions(role, data.permissions),
        grantedByUid: typeof data.grantedByUid === 'string' ? data.grantedByUid : '',
        grantedAtIso: typeof data.grantedAtIso === 'string' ? data.grantedAtIso : '',
        updatedAtIso: typeof data.updatedAtIso === 'string' ? data.updatedAtIso : '',
        note: typeof data.note === 'string' ? data.note : '',
      };
    });
    return { operators };
  } catch (err) {
    return {
      operators: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function saveAdminOperatorRole(params: {
  actorUid: string;
  targetUid: string;
  displayName: string;
  role: AdminRoleId;
  permissions?: AdminPermissionId[];
  note: string;
  previousRole?: string;
}): Promise<{ ok: boolean; operator?: AdminOperatorRecord; error?: string }> {
  const targetUid = params.targetUid.trim().slice(0, 128);
  if (!targetUid) {
    return { ok: false, error: 'Selecione um usuário válido para atribuir o papel administrativo.' };
  }
  const cleanNote = params.note.trim().slice(0, 240);
  if (cleanNote.length < 4) {
    return { ok: false, error: 'Informe uma justificativa clara (mínimo 4 caracteres).' };
  }
  if (params.actorUid === targetUid && params.role !== 'super_admin') {
    return {
      ok: false,
      error: 'Por segurança, você não pode rebaixar o próprio acesso de Super Administrador aqui.',
    };
  }

  const nowIso = new Date().toISOString();
  const effectivePermissions = sanitizeAdminPermissions(params.role, params.permissions);
  const cleanName = params.displayName.trim().slice(0, 80) || `Operador ${targetUid.slice(0, 6)}`;

  try {
    await setDoc(doc(db, 'admins', targetUid), {
      isAdmin: true,
      role: params.role,
      permissions: effectivePermissions,
      displayName: cleanName,
      grantedByUid: params.actorUid,
      grantedAtIso: nowIso,
      updatedAtIso: nowIso,
      note: cleanNote,
      updatedAt: serverTimestamp(),
    });

    clearAdminAccessCache(targetUid);

    await addDoc(collection(db, 'admin_logs'), {
      actorUid: params.actorUid,
      category: 'security',
      module: 'rbac_permissions',
      severity: 'warn',
      action: 'assign_admin_role',
      settingKey: `admins/${targetUid}`,
      previousValue: params.previousRole ?? 'none',
      nextValue: params.role,
      targetUid,
      resourceType: 'admin_role',
      resourceId: targetUid,
      justification: cleanNote,
      reversible: false,
      result: 'success',
      summary: `Atribuiu papel "${ADMIN_ROLE_DEFINITIONS[params.role].label}" a ${cleanName} (${cleanNote}).`.slice(
        0,
        400,
      ),
      createdAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });

    return {
      ok: true,
      operator: {
        uid: targetUid,
        displayName: cleanName,
        isAdmin: true,
        role: params.role,
        permissions: effectivePermissions,
        grantedByUid: params.actorUid,
        grantedAtIso: nowIso,
        updatedAtIso: nowIso,
        note: cleanNote,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function revokeAdminOperator(params: {
  actorUid: string;
  targetUid: string;
  displayName: string;
  note: string;
  currentOperatorsCount: number;
  targetRole: AdminRoleId;
}): Promise<{ ok: boolean; error?: string }> {
  const targetUid = params.targetUid.trim();
  if (!targetUid) return { ok: false, error: 'Operador inválido.' };
  if (params.actorUid === targetUid) {
    return { ok: false, error: 'Você não pode revogar o próprio acesso administrativo.' };
  }
  const cleanNote = params.note.trim().slice(0, 240);
  if (cleanNote.length < 4) {
    return { ok: false, error: 'Informe uma justificativa clara para revogar o acesso.' };
  }
  if (params.targetRole === 'super_admin' && params.currentOperatorsCount <= 1) {
    return { ok: false, error: 'Não é permitido remover o único Super Administrador listado.' };
  }

  const nowIso = new Date().toISOString();
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
    clearAdminAccessCache(targetUid);

    await addDoc(collection(db, 'admin_logs'), {
      actorUid: params.actorUid,
      category: 'security',
      module: 'rbac_permissions',
      severity: 'warn',
      action: 'revoke_admin_role',
      settingKey: `admins/${targetUid}`,
      previousValue: params.targetRole,
      nextValue: 'revoked',
      targetUid,
      resourceType: 'admin_role',
      resourceId: targetUid,
      justification: cleanNote,
      reversible: false,
      result: 'success',
      summary: `Revogou papel administrativo de ${params.displayName} (${cleanNote}).`.slice(0, 400),
      createdAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
