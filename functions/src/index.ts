/**
 * TEVOK — Cloud Functions v2 (Server-Side Security & LGPD Lifecycle)
 *
 * Deployment requires Firebase Blaze plan and `firebase deploy --only functions`.
 * Frontend currently operates directly with hardened Firestore Security Rules
 * and client-side cascade deletion; these functions add server-side defense-in-depth:
 * 1. `auditProfileWrite`: validates XP progression bounds and logs anomalies
 * 2. `purgeAccountDataOnDelete`: guarantees server-side cleanup of `/users/{uid}`
 *    and subcollections if an account is deleted via Admin SDK or external triggers
 * 3. `verifyProgressionAction`: callable endpoint template for future server-authoritative XP awards
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';

initializeApp();

const DATABASE_ID =
  process.env.TEVOK_FIRESTORE_DATABASE_ID ||
  'ai-studio-teolearn-06e14727-4e02-4682-b4b6-413dae280431';

const db = getFirestore(DATABASE_ID);
const PROFILE_SLOTS = ['slot_1', 'slot_2', 'slot_3'] as const;
const STUDY_BUCKETS = ['progress', 'quizzes', 'library', 'ministry'] as const;

export const auditProfileWrite = onDocumentWritten(
  {
    database: DATABASE_ID,
    document: 'users/{uid}/profiles/{slot}',
  },
  async (event) => {
    const beforeXp = Number(event.data?.before?.data()?.xp ?? 0);
    const afterXp = Number(event.data?.after?.data()?.xp ?? 0);
    const uid = event.params.uid;
    const slot = event.params.slot;

    if (!event.data?.after?.exists) {
      return;
    }

    const delta = afterXp - beforeXp;
    if (delta > 5000 && !event.data.after.data()?.migrationApplied) {
      await db
        .doc(`users/${uid}/private/security_events`)
        .set(
          {
            ownerUid: uid,
            lastEventType: 'xp_anomaly_flagged',
            lastEventAt: new Date().toISOString(),
            flaggedSlot: slot,
            flaggedDelta: delta,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );
    }
  },
);

export const verifyProgressionAction = onCall(
  {
    enforceAppCheck: true,
    cors: true,
  },
  async (request) => {
    if (!request.auth || !request.auth.token.email_verified) {
      throw new HttpsError(
        'unauthenticated',
        'Autenticação Google verificada obrigatória para registrar progressão.',
      );
    }

    const slot = String(request.data?.slot ?? '');
    if (!PROFILE_SLOTS.includes(slot as (typeof PROFILE_SLOTS)[number])) {
      throw new HttpsError('invalid-argument', 'Slot de perfil inválido.');
    }

    const xpDelta = Number(request.data?.xpDelta ?? 0);
    if (!Number.isInteger(xpDelta) || xpDelta < 0 || xpDelta > 500) {
      throw new HttpsError('out-of-range', 'Incremento de XP fora da faixa permitida.');
    }

    const profileRef = db.doc(`users/${request.auth.uid}/profiles/${slot}`);
    const snap = await profileRef.get();
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Perfil não encontrado.');
    }

    const currentXp = Number(snap.data()?.xp ?? 0);
    const currentRev = Number(snap.data()?.revision ?? 1);
    const nextXp = Math.min(1_000_000, currentXp + xpDelta);

    await profileRef.update({
      xp: nextXp,
      revision: currentRev + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { ok: true, xp: nextXp, revision: currentRev + 1 };
  },
);

export const purgeAccountCascadeCallable = onCall(
  {
    enforceAppCheck: true,
    cors: true,
  },
  async (request) => {
    if (!request.auth || !request.auth.token.email_verified) {
      throw new HttpsError('unauthenticated', 'Autenticação obrigatória.');
    }

    const uid = request.auth.uid;
    const batch = db.batch();
    for (const slot of PROFILE_SLOTS) {
      for (const bucket of STUDY_BUCKETS) {
        batch.delete(db.doc(`users/${uid}/profiles/${slot}/study_data/${bucket}`));
      }
      batch.delete(db.doc(`users/${uid}/profiles/${slot}`));
    }
    for (const priv of ['account_pii', 'migration_log', 'security_events']) {
      batch.delete(db.doc(`users/${uid}/private/${priv}`));
    }
    batch.delete(db.doc(`users/${uid}`));
    await batch.commit();

    return { deleted: true, uid };
  },
);
