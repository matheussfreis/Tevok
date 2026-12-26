/**
 * Tevok — Cloud Functions v2 (Server-Side Security, Admin RBAC & LGPD Lifecycle)
 *
 * Deployment requires Firebase Blaze plan and `firebase deploy --only functions`.
 * Frontend currently operates directly with hardened Firestore Security Rules
 * and client-side cascade deletion; these functions add server-side defense-in-depth:
 * 1. `auditProfileWrite`: validates XP progression bounds and logs anomalies
 * 2. `purgeAccountCascadeCallable`: guarantees server-side cleanup of `/users/{uid}`
 * 3. `verifyProgressionAction`: callable endpoint template for server-authoritative XP awards
 * 4. `getAdminOverview` & `recordAdminAuditLog`: strictly restricted to verified admins
 *
 * Manual First-Admin Provisioning (NO hardcoded emails or UIDs):
 * - Option A (Firestore Console): Create document `/admins/<FIREBASE_UID>` with
 *   `{ isAdmin: true, role: "admin", grantedAt: "<ISO_DATE>" }`.
 * - Option B (Admin SDK script executed by project owner):
 *   `await getAuth().setCustomUserClaims('<FIREBASE_UID>', { admin: true });`
 *   Followed by the admin signing out and back in so the ID token refreshes.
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

async function assertAdmin(request: { auth?: { uid: string; token: Record<string, unknown> } }): Promise<string> {
  if (!request.auth || request.auth.token.email_verified !== true) {
    throw new HttpsError(
      'unauthenticated',
      'Autenticação Google verificada obrigatória para acessar recursos administrativos.',
    );
  }

  const uid = request.auth.uid;
  if (request.auth.token.admin === true) {
    return uid;
  }

  const adminDoc = await db.doc(`admins/${uid}`).get();
  if (adminDoc.exists && adminDoc.data()?.isAdmin === true) {
    return uid;
  }

  throw new HttpsError(
    'permission-denied',
    'Acesso restrito a administradores autorizados do Tevok.',
  );
}

export const getAdminOverview = onCall(
  {
    enforceAppCheck: true,
    cors: true,
  },
  async (request) => {
    const adminUid = await assertAdmin(request);
    const reportsSnap = await db.collection('admin_reports').limit(10).get();
    const logsSnap = await db.collection('admin_logs').limit(20).get();

    return {
      ok: true,
      adminUid,
      databaseId: DATABASE_ID,
      reportsCount: reportsSnap.size,
      recentLogsCount: logsSnap.size,
      checkedAtIso: new Date().toISOString(),
    };
  },
);

export const recordAdminAuditLog = onCall(
  {
    enforceAppCheck: true,
    cors: true,
  },
  async (request) => {
    const adminUid = await assertAdmin(request);
    const action = String(request.data?.action ?? '').trim().slice(0, 80);
    const summary = String(request.data?.summary ?? '').trim().slice(0, 300);

    if (!action) {
      throw new HttpsError('invalid-argument', 'Ação administrativa inválida.');
    }

    const logRef = db.collection('admin_logs').doc();
    await logRef.set({
      adminUid,
      action,
      summary,
      createdAt: FieldValue.serverTimestamp(),
    });

    return { ok: true, id: logRef.id };
  },
);
