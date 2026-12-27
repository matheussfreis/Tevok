import { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

export type AdminVerificationSource =
  | 'custom_claim'
  | 'firestore_admins'
  | 'firestore_users'
  | 'multiple'
  | 'both'
  | 'none';

export interface AdminAccessState {
  isAdmin: boolean;
  checked: boolean;
  source: AdminVerificationSource;
  verifiedAtIso: string | null;
  diagnosticNote?: string;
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

  const nextState: AdminAccessState = {
    isAdmin: resolved.isAdmin,
    checked: true,
    source: resolved.source,
    verifiedAtIso: new Date().toISOString(),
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
