import { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

export type AdminVerificationSource = 'custom_claim' | 'firestore_admins' | 'both' | 'none';

export interface AdminAccessState {
  isAdmin: boolean;
  checked: boolean;
  source: AdminVerificationSource;
  verifiedAtIso: string | null;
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
 * - Client-editable documents (e.g. /users/{uid}.isAdmin or localStorage) are NEVER trusted.
 * - Only Firebase Auth Custom Claim `admin === true` or an authoritative `/admins/{uid}`
 *   document with `isAdmin === true` grants administrative access.
 * - Fails closed on missing fields, non-boolean values, or null inputs.
 */
export function resolveAdminStatusFromClaimsAndDoc(params: {
  emailVerified: boolean;
  customClaimAdmin: unknown;
  adminDocExists: boolean;
  adminDocData: Record<string, unknown> | null | undefined;
}): { isAdmin: boolean; source: AdminVerificationSource } {
  if (!params.emailVerified) {
    return { isAdmin: false, source: 'none' };
  }

  const hasClaim = params.customClaimAdmin === true;
  const hasAdminDoc =
    params.adminDocExists === true &&
    Boolean(params.adminDocData) &&
    params.adminDocData?.isAdmin === true;

  if (hasClaim && hasAdminDoc) {
    return { isAdmin: true, source: 'both' };
  }
  if (hasClaim) {
    return { isAdmin: true, source: 'custom_claim' };
  }
  if (hasAdminDoc) {
    return { isAdmin: true, source: 'firestore_admins' };
  }
  return { isAdmin: false, source: 'none' };
}

/**
 * Verifies real administrative privileges for the currently authenticated Firebase user.
 * Fails closed (`isAdmin: false`) on any network, permission, or malformed-data condition.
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

  try {
    const tokenResult = await user.getIdTokenResult(Boolean(options?.forceTokenRefresh));
    customClaimAdmin = tokenResult?.claims?.admin === true;
  } catch {
    customClaimAdmin = false;
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) {
      adminDocExists = true;
      adminDocData = adminSnap.data() as Record<string, unknown>;
    }
  } catch {
    adminDocExists = false;
    adminDocData = null;
  }

  const resolved = resolveAdminStatusFromClaimsAndDoc({
    emailVerified: Boolean(user.emailVerified),
    customClaimAdmin,
    adminDocExists,
    adminDocData,
  });

  const nextState: AdminAccessState = {
    isAdmin: resolved.isAdmin,
    checked: true,
    source: resolved.source,
    verifiedAtIso: new Date().toISOString(),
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
