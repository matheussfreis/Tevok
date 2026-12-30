/**
 * Tevok v0.4.6 — Verified Community & Development Recognition Service
 *
 * Manages `/user_recognitions/{uid}` records for the 10 special development/community
 * achievements (Alpha Tester, Beta Tester, Pioneiro do Tevok, etc.).
 *
 * Security & Governance:
 * - Regular users can ONLY read their own `/user_recognitions/{uid}` document.
 * - ONLY verified administrators (matching Firestore `isAdmin()`) can create/update/list
 *   recognitions, and every grant/revocation records `grantedByUid`, `reason`, and
 *   `grantedAtIso`, plus writes an audit log to `/admin_logs`.
 * - Recognitions are NEVER auto-granted to new or regular users.
 */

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
import { DEV_COMMUNITY_ACHIEVEMENT_IDS } from '../data/achievementsData';
import { db } from './firebase';

export const USER_RECOGNITIONS_COLLECTION = 'user_recognitions';

export interface UserRecognitionRecord {
  uid: string;
  awardIds: string[];
  grantedByUid: string;
  reason: string;
  grantedAtIso: string;
}

const VALID_AWARD_SET = new Set<string>(DEV_COMMUNITY_ACHIEVEMENT_IDS);

export function sanitizeRecognitionAwardIds(ids: readonly string[] | undefined): string[] {
  if (!Array.isArray(ids)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (typeof id !== 'string') continue;
    const clean = id.trim();
    if (!VALID_AWARD_SET.has(clean) || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= 30) break;
  }
  return out;
}

/**
 * Loads verified special recognition IDs for the authenticated user.
 * Fails gracefully (returns empty list) when offline or when no document exists.
 */
export async function fetchUserRecognitionsForUid(uid: string): Promise<string[]> {
  if (!uid || !uid.trim()) return [];
  try {
    const snap = await getDoc(doc(db, USER_RECOGNITIONS_COLLECTION, uid.trim()));
    if (!snap.exists()) return [];
    const data = snap.data();
    return sanitizeRecognitionAwardIds(
      Array.isArray(data?.awardIds) ? (data.awardIds as string[]) : [],
    );
  } catch {
    return [];
  }
}

/**
 * Admin-only: lists up to 50 recognition records for the Admin Panel audit view.
 */
export async function listUserRecognitionsAdmin(maxItems = 50): Promise<UserRecognitionRecord[]> {
  const q = query(
    collection(db, USER_RECOGNITIONS_COLLECTION),
    orderBy('grantedAtIso', 'desc'),
    limit(Math.max(1, Math.min(100, maxItems))),
  );
  const snap = await getDocs(q);
  const rows: UserRecognitionRecord[] = [];
  snap.forEach((d) => {
    const data = d.data();
    rows.push({
      uid: d.id,
      awardIds: sanitizeRecognitionAwardIds(data.awardIds as string[]),
      grantedByUid: typeof data.grantedByUid === 'string' ? data.grantedByUid : '',
      reason: typeof data.reason === 'string' ? data.reason : '',
      grantedAtIso: typeof data.grantedAtIso === 'string' ? data.grantedAtIso : '',
    });
  });
  return rows;
}

/**
 * Admin-only: saves the verified list of development/community recognition IDs
 * for a target user UID with full audit trail.
 */
export async function saveUserRecognitionsAdmin(params: {
  targetUid: string;
  awardIds: string[];
  adminUid: string;
  reason: string;
}): Promise<UserRecognitionRecord> {
  const cleanTargetUid = params.targetUid.trim().slice(0, 128);
  if (!cleanTargetUid) {
    throw new Error('Informe o UID do usuário para registrar o reconhecimento.');
  }
  const cleanAwards = sanitizeRecognitionAwardIds(params.awardIds);
  const cleanReason = params.reason.trim().slice(0, 240) || 'Elegibilidade verificada pela administração';
  const nowIso = new Date().toISOString();

  const record: UserRecognitionRecord = {
    uid: cleanTargetUid,
    awardIds: cleanAwards,
    grantedByUid: params.adminUid,
    reason: cleanReason,
    grantedAtIso: nowIso,
  };

  await setDoc(
    doc(db, USER_RECOGNITIONS_COLLECTION, cleanTargetUid),
    {
      ...record,
      updatedAt: serverTimestamp(),
    },
    { merge: false },
  );

  // Best-effort audit log in /admin_logs matching firestore.rules schema
  try {
    await addDoc(collection(db, 'admin_logs'), {
      actorUid: params.adminUid,
      category: 'admin',
      module: 'achievements_recognition',
      severity: 'info',
      action: 'update_user_recognitions',
      settingKey: `user_recognitions/${cleanTargetUid}`,
      previousValue: '',
      nextValue: cleanAwards.join(','),
      result: 'success',
      summary: `Reconhecimentos atualizados para ${cleanTargetUid}: ${cleanAwards.length} conquista(s) (${cleanReason})`.slice(0, 400),
      createdAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit write
  }

  return record;
}
