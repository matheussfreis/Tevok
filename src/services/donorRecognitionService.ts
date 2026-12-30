/**
 * Tevok v0.6.8 — Verified Donor Recognition Service (10 Progressive Levels · Future-Ready)
 *
 * Security & Scope Governance:
 * - Zero payment checkout, billing, gateway SDKs, or user-side donation simulation.
 * - Regular users can ONLY read their own verified `/donations` records.
 * - ONLY verified administrators (or a future trusted backend webhook) can create/update
 *   `/donations/{donationId}` records and reconcile donor awards in `/user_recognitions/{uid}`.
 * - All cumulative amounts are tracked in integer BRL **centavos** to prevent rounding drift.
 * - Unique transaction reference deduplication (`providerRef` -> deterministic doc ID)
 *   prevents double counting.
 * - Refund / chargeback / revocation recalculates cumulative verified total deterministically
 *   and revokes ONLY donor awards above the new valid tier while preserving non-donor awards.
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
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  buildDeterministicDonationDocId,
  computeCumulativeVerifiedDonationsCents,
  formatBrlFromCents,
  getDonorTierSpec,
  normalizeDonationProviderRef,
  reconcileDonorAwardIds,
  resolveDonorLevelFromTotalCents,
  resolveNextDonorTier,
  resolveUnlockedDonorAchievementIds,
  type DonorLevelNumber,
  type DonorTierSpec,
} from '../config/donorTiers';
import { db } from './firebase';
import {
  sanitizeRecognitionAwardIds,
  USER_RECOGNITIONS_COLLECTION,
} from './communityRecognitionService';

export const DONATIONS_COLLECTION = 'donations';

export type DonationVerificationStatus = 'pending' | 'verified' | 'refunded' | 'revoked';
export type DonationProviderSource = 'manual_admin' | 'future_gateway';

export interface DonationVerificationRecord {
  donationId: string;
  uid: string;
  /** Integer amount in BRL centavos (e.g. 2000 = R$ 20,00). */
  amountCents: number;
  currency: 'BRL';
  status: DonationVerificationStatus;
  provider: DonationProviderSource;
  providerRef: string;
  donorTier: string;
  verifiedByUid: string;
  verifiedAtIso: string;
  refundedAtIso?: string;
  refundReason?: string;
  notes?: string;
}

export interface DonorRecognitionSummary {
  readonly isVerifiedDonor: boolean;
  readonly verifiedDonationCount: number;
  readonly totalVerifiedCents: number;
  readonly totalVerifiedFormatted: string;
  readonly currentLevel: 0 | DonorLevelNumber;
  readonly currentTier: DonorTierSpec | null;
  readonly nextTier: DonorTierSpec | null;
  readonly remainingCentsToNext: number;
  readonly progressPercent: number;
  readonly donorTier: string | null;
  readonly unlockedAchievementIds: readonly string[];
  readonly lastVerifiedAtIso: string | null;
  readonly providerReady: true;
}

export function createEmptyDonorSummary(): DonorRecognitionSummary {
  const nextInfo = resolveNextDonorTier(0);
  return {
    isVerifiedDonor: false,
    verifiedDonationCount: 0,
    totalVerifiedCents: 0,
    totalVerifiedFormatted: formatBrlFromCents(0),
    currentLevel: 0,
    currentTier: null,
    nextTier: nextInfo.nextTier,
    remainingCentsToNext: nextInfo.remainingCents,
    progressPercent: 0,
    donorTier: null,
    unlockedAchievementIds: [],
    lastVerifiedAtIso: null,
    providerReady: true,
  };
}

/**
 * Pure helper that builds a complete `DonorRecognitionSummary` from raw ledger entries.
 * Counts ONLY `status === 'verified'` records with strict `providerRef` deduplication.
 */
export function computeDonorSummaryFromRecords(
  records: readonly DonationVerificationRecord[],
): DonorRecognitionSummary {
  const verifiedOnly = records.filter((r) => r.status === 'verified');
  if (verifiedOnly.length === 0) return createEmptyDonorSummary();

  const seenRefs = new Set<string>();
  const uniqueVerified: DonationVerificationRecord[] = [];
  let lastVerifiedAtIso: string | null = null;

  for (const r of verifiedOnly) {
    const key = r.providerRef ? normalizeDonationProviderRef(r.providerRef) : r.donationId;
    if (seenRefs.has(key)) continue;
    seenRefs.add(key);
    uniqueVerified.push(r);
    if (r.verifiedAtIso && (!lastVerifiedAtIso || r.verifiedAtIso > lastVerifiedAtIso)) {
      lastVerifiedAtIso = r.verifiedAtIso;
    }
  }

  const totalVerifiedCents = computeCumulativeVerifiedDonationsCents(uniqueVerified);
  const currentLevel = resolveDonorLevelFromTotalCents(totalVerifiedCents);
  const currentTier = getDonorTierSpec(currentLevel);
  const nextInfo = resolveNextDonorTier(totalVerifiedCents);
  const unlockedAchievementIds = resolveUnlockedDonorAchievementIds(currentLevel);

  return {
    isVerifiedDonor: currentLevel >= 1,
    verifiedDonationCount: uniqueVerified.length,
    totalVerifiedCents,
    totalVerifiedFormatted: formatBrlFromCents(totalVerifiedCents),
    currentLevel,
    currentTier,
    nextTier: nextInfo.nextTier,
    remainingCentsToNext: nextInfo.remainingCents,
    progressPercent: nextInfo.progressPercent,
    donorTier: currentTier?.tierKey ?? null,
    unlockedAchievementIds,
    lastVerifiedAtIso,
    providerReady: true,
  };
}

function mapDocToDonationRecord(docId: string, d: Record<string, unknown>): DonationVerificationRecord {
  const rawStatus = d.status;
  const status: DonationVerificationStatus =
    rawStatus === 'verified' || rawStatus === 'refunded' || rawStatus === 'revoked'
      ? rawStatus
      : 'pending';
  const amountCents =
    typeof d.amountCents === 'number' && Number.isFinite(d.amountCents)
      ? Math.max(0, Math.round(d.amountCents))
      : 100; // Legacy v0.6.5 verified docs without amountCents default safely to R$ 1,00 (Doador I)

  return {
    donationId: typeof d.donationId === 'string' && d.donationId ? d.donationId : docId,
    uid: typeof d.uid === 'string' ? d.uid : '',
    amountCents,
    currency: 'BRL',
    status,
    provider: d.provider === 'future_gateway' ? 'future_gateway' : 'manual_admin',
    providerRef: typeof d.providerRef === 'string' ? d.providerRef : docId,
    donorTier: typeof d.donorTier === 'string' ? d.donorTier : 'doador_1',
    verifiedByUid: typeof d.verifiedByUid === 'string' ? d.verifiedByUid : '',
    verifiedAtIso: typeof d.verifiedAtIso === 'string' ? d.verifiedAtIso : '',
    ...(typeof d.refundedAtIso === 'string' && d.refundedAtIso
      ? { refundedAtIso: d.refundedAtIso }
      : {}),
    ...(typeof d.refundReason === 'string' && d.refundReason
      ? { refundReason: d.refundReason }
      : {}),
    ...(typeof d.notes === 'string' && d.notes ? { notes: d.notes } : {}),
  };
}

/**
 * Loads verified donation records for the authenticated user (`status == 'verified'`)
 * and resolves their exact cumulative BRL total, active donor level (0..10), and cascaded achievements.
 * Fails closed (`isVerifiedDonor: false`) on offline or permission errors.
 */
export async function fetchVerifiedDonorSummaryWithStatus(uid: string): Promise<{
  ok: boolean;
  summary: DonorRecognitionSummary;
}> {
  if (!uid || !uid.trim()) {
    return { ok: false, summary: createEmptyDonorSummary() };
  }
  try {
    const q = query(
      collection(db, DONATIONS_COLLECTION),
      where('uid', '==', uid.trim()),
      where('status', '==', 'verified'),
      limit(100),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { ok: true, summary: createEmptyDonorSummary() };
    }

    const records: DonationVerificationRecord[] = [];
    snap.forEach((docSnap) => {
      records.push(mapDocToDonationRecord(docSnap.id, docSnap.data() as Record<string, unknown>));
    });
    return { ok: true, summary: computeDonorSummaryFromRecords(records) };
  } catch {
    return { ok: false, summary: createEmptyDonorSummary() };
  }
}

export async function fetchVerifiedDonorSummary(uid: string): Promise<DonorRecognitionSummary> {
  const res = await fetchVerifiedDonorSummaryWithStatus(uid);
  return res.summary;
}

/**
 * Admin-only: lists recent donation records across all statuses (`verified`, `pending`,
 * `refunded`, `revoked`) for auditing and refund/revocation management.
 */
export async function listDonationsAdmin(maxItems = 80): Promise<DonationVerificationRecord[]> {
  const q = query(
    collection(db, DONATIONS_COLLECTION),
    orderBy('verifiedAtIso', 'desc'),
    limit(Math.max(1, Math.min(100, maxItems))),
  );
  const snap = await getDocs(q);
  const rows: DonationVerificationRecord[] = [];
  snap.forEach((d) => {
    rows.push(mapDocToDonationRecord(d.id, d.data() as Record<string, unknown>));
  });
  return rows;
}

/**
 * Internal helper: recalculates the user's cumulative verified total from Firestore
 * and reconciles `/user_recognitions/{uid}` `awardIds` cleanly (cascading all lower donor
 * achievements and preserving non-donor community awards).
 */
async function syncUserDonorRecognitionsAdmin(params: {
  targetUid: string;
  adminUid: string;
  reason: string;
  nowIso: string;
}): Promise<DonorRecognitionSummary> {
  const q = query(
    collection(db, DONATIONS_COLLECTION),
    where('uid', '==', params.targetUid),
    where('status', '==', 'verified'),
    limit(100),
  );
  const snap = await getDocs(q);
  const records: DonationVerificationRecord[] = [];
  snap.forEach((docSnap) => {
    records.push(mapDocToDonationRecord(docSnap.id, docSnap.data() as Record<string, unknown>));
  });

  const summary = computeDonorSummaryFromRecords(records);

  const recRef = doc(db, USER_RECOGNITIONS_COLLECTION, params.targetUid);
  const existingSnap = await getDoc(recRef).catch(() => null);
  const existingAwards =
    existingSnap && existingSnap.exists() && Array.isArray(existingSnap.data()?.awardIds)
      ? (existingSnap.data()?.awardIds as string[])
      : [];

  const reconciled = sanitizeRecognitionAwardIds(
    reconcileDonorAwardIds(existingAwards, summary.currentLevel),
  );

  await setDoc(
    recRef,
    {
      uid: params.targetUid,
      awardIds: reconciled,
      grantedByUid: params.adminUid,
      reason: params.reason.slice(0, 240),
      grantedAtIso: params.nowIso,
      updatedAt: serverTimestamp(),
    },
    { merge: false },
  );

  return summary;
}

/**
 * Admin-only: registers a verified donation confirmation in `/donations/{deterministicId}`
 * with integer `amountCents`, strict `providerRef` deduplication, cumulative level evaluation,
 * automatic cascading of all unlocked donor achievements (1..N), and immutable audit logging.
 */
export async function recordVerifiedDonationAdmin(params: {
  targetUid: string;
  adminUid: string;
  amountCents: number;
  providerRef: string;
  notes?: string;
}): Promise<{ record: DonationVerificationRecord; summary: DonorRecognitionSummary }> {
  const cleanUid = params.targetUid.trim().slice(0, 128);
  if (!cleanUid) {
    throw new Error('Informe o UID do usuário para confirmar a doação verificada.');
  }
  const cleanRef = params.providerRef.trim().slice(0, 96);
  if (!cleanRef) {
    throw new Error('Informe uma referência válida (comprovante/ID) da doação.');
  }
  const cleanAmountCents = Math.round(params.amountCents);
  if (!Number.isFinite(cleanAmountCents) || cleanAmountCents < 1 || cleanAmountCents > 1_000_000_000) {
    throw new Error('Informe um valor válido em reais (mínimo R$ 0,01).');
  }

  const donationId = buildDeterministicDonationDocId(cleanRef);
  const donationDocRef = doc(db, DONATIONS_COLLECTION, donationId);

  // Strict idempotency guard: prevent duplicate counting of the exact same transaction reference
  const existingDoc = await getDoc(donationDocRef).catch(() => null);
  if (existingDoc && existingDoc.exists()) {
    throw new Error(
      `Já existe um registro com esta referência (${cleanRef}). Transações duplicadas são bloqueadas automaticamente.`,
    );
  }

  const cleanNotes = (params.notes?.trim() || 'Doação confirmada pela equipe administrativa').slice(
    0,
    240,
  );
  const nowIso = new Date().toISOString();

  // Compute projected tier for snapshot field `donorTier`
  const priorSummary = await fetchVerifiedDonorSummary(cleanUid);
  const projectedTotalCents = priorSummary.totalVerifiedCents + cleanAmountCents;
  const projectedLevel = resolveDonorLevelFromTotalCents(projectedTotalCents);
  const projectedTierKey = getDonorTierSpec(projectedLevel)?.tierKey ?? 'doador_1';

  const record: DonationVerificationRecord = {
    donationId,
    uid: cleanUid,
    amountCents: cleanAmountCents,
    currency: 'BRL',
    status: 'verified',
    provider: 'manual_admin',
    providerRef: cleanRef,
    donorTier: projectedTierKey,
    verifiedByUid: params.adminUid,
    verifiedAtIso: nowIso,
    notes: cleanNotes,
  };

  await setDoc(donationDocRef, {
    ...record,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const summary = await syncUserDonorRecognitionsAdmin({
    targetUid: cleanUid,
    adminUid: params.adminUid,
    reason: `Doação verificada ${formatBrlFromCents(cleanAmountCents)} (ref ${cleanRef}) · Acumulado: ${formatBrlFromCents(projectedTotalCents)}`,
    nowIso,
  });

  // Immutable administrative audit trail
  try {
    await addDoc(collection(db, 'admin_logs'), {
      actorUid: params.adminUid,
      category: 'admin',
      module: 'donor_recognition',
      severity: 'info',
      action: 'verify_donation_record',
      settingKey: `donations/${donationId}`,
      previousValue: formatBrlFromCents(priorSummary.totalVerifiedCents),
      nextValue: `${summary.currentTier?.label ?? 'Sem nível'} · ${summary.totalVerifiedFormatted}`.slice(
        0,
        200,
      ),
      targetUid: cleanUid,
      resourceType: 'donation',
      resourceId: donationId,
      justification: cleanNotes.slice(0, 240),
      result: 'success',
      summary: `Doação verificada de ${formatBrlFromCents(cleanAmountCents)} (ref ${cleanRef}) para ${cleanUid}. Total acumulado: ${summary.totalVerifiedFormatted} (${summary.currentTier?.label ?? 'abaixo de R$ 1'}).`.slice(
        0,
        400,
      ),
      createdAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit log
  }

  return { record, summary };
}

/**
 * Admin-only: marks a donation record as `refunded` or `revoked`, recalculates the user's
 * cumulative verified balance, updates `/user_recognitions/{uid}` deterministically (revoking
 * only donor tier awards above the new valid total), and logs immutably in `/admin_logs`.
 */
export async function refundOrRevokeDonationAdmin(params: {
  donationId: string;
  targetUid: string;
  adminUid: string;
  newStatus: 'refunded' | 'revoked';
  reason: string;
}): Promise<DonorRecognitionSummary> {
  const cleanId = params.donationId.trim();
  const cleanUid = params.targetUid.trim();
  const cleanReason =
    params.reason.trim().slice(0, 240) ||
    (params.newStatus === 'refunded'
      ? 'Estorno / reembolso confirmado pela administração'
      : 'Registro revogado pela administração');
  if (!cleanId || !cleanUid) {
    throw new Error('Identificadores inválidos para estorno ou revogação.');
  }

  const nowIso = new Date().toISOString();
  const priorSummary = await fetchVerifiedDonorSummary(cleanUid);
  const donationRef = doc(db, DONATIONS_COLLECTION, cleanId);

  await updateDoc(donationRef, {
    status: params.newStatus,
    refundedAtIso: nowIso,
    refundReason: cleanReason,
    verifiedByUid: params.adminUid,
    verifiedAtIso: nowIso,
    updatedAt: serverTimestamp(),
  });

  const summary = await syncUserDonorRecognitionsAdmin({
    targetUid: cleanUid,
    adminUid: params.adminUid,
    reason: `${params.newStatus === 'refunded' ? 'Estorno' : 'Revogação'} (${cleanId}): ${cleanReason}`,
    nowIso,
  });

  try {
    await addDoc(collection(db, 'admin_logs'), {
      actorUid: params.adminUid,
      category: 'admin',
      module: 'donor_recognition',
      severity: 'warn',
      action: params.newStatus === 'refunded' ? 'refund_donation_record' : 'revoke_donation_record',
      settingKey: `donations/${cleanId}`,
      previousValue: `${priorSummary.currentTier?.label ?? 'Sem nível'} · ${priorSummary.totalVerifiedFormatted}`.slice(
        0,
        200,
      ),
      nextValue: `${summary.currentTier?.label ?? 'Sem nível'} · ${summary.totalVerifiedFormatted}`.slice(
        0,
        200,
      ),
      targetUid: cleanUid,
      resourceType: 'donation',
      resourceId: cleanId,
      justification: cleanReason.slice(0, 240),
      result: 'success',
      summary: `Doação ${cleanId} marcada como ${params.newStatus}. Novo saldo verificado de ${cleanUid}: ${summary.totalVerifiedFormatted} (${summary.currentTier?.label ?? 'sem nível'}).`.slice(
        0,
        400,
      ),
      createdAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit log
  }

  return summary;
}
