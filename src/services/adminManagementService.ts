import {
  addDoc,
  collection,
  doc,
  DocumentSnapshot,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  AdminAuditLogEntry,
  AdminUserDiagnosticRow,
  buildCompactConfigSnapshot,
  recordAdminAuditLog,
  sanitizePublicAppConfig,
  savePublicAppConfig,
} from './adminConfigService';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { getLocalDateKey } from '../utils/localDate';
import { recordSessionLog, trackSessionFirestoreOp } from './runtimeLogger';

export interface AdminUserProfileSummary {
  slot: 'slot_1' | 'slot_2' | 'slot_3';
  displayName: string;
  avatarId: string;
  xp: number;
  streakDays: number;
  bestStreakDays: number;
  lastActiveDate: string;
  activeStudyDatesCount: number;
  joinedAtIso: string;
  revision: number;
  xpHistory: Array<{ date: string; xp: number; source?: string }>;
}

export interface AdminUserProgressSnapshot {
  unlockedAchievementIds: string[];
  achievementUnlockDates: Record<string, string>;
  specialRecognitionIds: string[];
  completedUnitIds: string[];
  readChapterIds: string[];
  completedMissionIds: string[];
  masteredTermIds: string[];
  studiedCharacterIds: string[];
  studiedBookIds: string[];
  collectedFlashcardIds: string[];
  savedFlashcardIds: string[];
  dailyTaskHistoryCount: number;
  dailyTasksCompletedDays: number;
  christianFormationTopicsCompleted: number;
  christianFormationJourneysCount: number;
  collectiblesTotalUnlocked: number;
  recentReadingRefs: Array<{ chapterId: string; date: string }>;
  quizAttemptsCount: number;
  quizCorrectCount: number;
  sermonsCount: number;
  quickStudyReconciliationsCount: number;
  revisionProgress: number;
  revisionQuizzes: number;
}

export interface AdminInterventionHistoryItem {
  id: string;
  type:
    | 'grant_achievement'
    | 'revoke_achievement'
    | 'adjust_xp'
    | 'suspend_account'
    | 'reactivate_account'
    | 'repair_integrity';
  detail: string;
  deltaXp?: number;
  achievementId?: string;
  actorUid: string;
  reason: string;
  createdAtIso: string;
}

export interface AdminInterventionDoc {
  uid: string;
  accountStatus: 'active' | 'suspended';
  suspensionReason: string;
  xpAdjustmentTotal: number;
  grantedAchievementIds: string[];
  revokedAchievementIds: string[];
  pendingEntries: Array<{
    id: string;
    type: 'grant_achievement' | 'revoke_achievement' | 'adjust_xp';
    achievementId?: string;
    deltaXp?: number;
    reason: string;
    createdAtIso: string;
  }>;
  history: AdminInterventionHistoryItem[];
  updatedByUid: string;
  updatedAtIso: string;
}

export interface AdminUserFullInspection {
  uid: string;
  publicHandle: string;
  displayName: string;
  photoURL?: string;
  emailVisibilityNote: string;
  isAdmin: boolean;
  accountStatus: 'active' | 'suspended';
  suspendedReason: string;
  activeProfileSlot: 'slot_1' | 'slot_2' | 'slot_3';
  schemaVersion: number;
  consentVersion: string;
  createdAtIso: string;
  updatedAtIso: string;
  profiles: AdminUserProfileSummary[];
  activeProfile: AdminUserProfileSummary | null;
  progress: AdminUserProgressSnapshot;
  recognitions: string[];
  intervention: AdminInterventionDoc;
  privacyNotice: string;
}

export interface PersistentErrorLogEntry {
  id: string;
  timestampIso: string;
  category: string;
  module: string;
  severity: 'info' | 'warn' | 'error';
  message: string;
  errorCode?: string;
  technicalDetails?: string;
  status: 'open' | 'analyzing' | 'resolved';
  adminNote?: string;
  resolvedByUid?: string;
  appVersion: string;
}

export interface AdminExportHistoryEntry {
  id: string;
  actorUid: string;
  reportType: string;
  format: 'pdf' | 'xlsx' | 'csv' | 'json' | 'zip';
  period: string;
  recordCount: number;
  detailLevel: string;
  summary: string;
  createdAtIso: string;
}

function formatTs(val: unknown): string {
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

function sanitizeText(raw: unknown, maxLen: number): string {
  const str = typeof raw === 'string' ? raw : raw instanceof Error ? raw.message : String(raw ?? '');
  return str
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[redacted-email]')
    .slice(0, maxLen);
}

export function buildPublicUserHandle(uid: string): string {
  if (!uid) return 'USR-0000';
  return `TVK-${uid.slice(0, 6).toUpperCase()}`;
}

export async function fetchPaginatedAdminUsers(params?: {
  pageSize?: number;
  cursor?: DocumentSnapshot | null;
}): Promise<{
  users: AdminUserDiagnosticRow[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(params?.pageSize ?? 25)));
  try {
    const constraints = params?.cursor
      ? [orderBy('__name__'), startAfter(params.cursor), limit(safeLimit)]
      : [orderBy('__name__'), limit(safeLimit)];
    const snap = await getDocs(query(collection(db, 'users'), ...constraints));
    trackSessionFirestoreOp('read', 'admin_users', Math.max(1, snap.docs.length));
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
        createdAtIso: formatTs(data.createdAt),
        updatedAtIso: formatTs(data.updatedAt),
      };
    });
    const lastDoc = snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null;
    return {
      users,
      lastDoc,
      hasMore: snap.docs.length === safeLimit,
    };
  } catch (err) {
    return {
      users: [],
      lastDoc: null,
      hasMore: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function fetchLeaderboardPublicOverview(maxItems = 100): Promise<{
  entries: Array<{
    id: string;
    ownerUid: string;
    profileSlot: string;
    displayName: string;
    isAnonymous: boolean;
    xp: number;
    rankBadgeLabel: string;
    rankTitle: string;
    achievementsCount: number;
    completedLessons: number;
    readChapters: number;
    streakDays: number;
    createdAtIso: string;
  }>;
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(maxItems)));
  try {
    const q = query(
      collection(db, 'leaderboard_entries'),
      where('isPublic', '==', true),
      orderBy('xp', 'desc'),
      limit(safeLimit),
    );
    const snap = await getDocs(q);
    const entries = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const stats = (data.publicStats as Record<string, unknown> | undefined) ?? {};
      return {
        id: d.id,
        ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : '',
        profileSlot: typeof data.profileSlot === 'string' ? data.profileSlot : 'slot_1',
        displayName: typeof data.displayName === 'string' ? data.displayName : 'Estudante',
        isAnonymous: data.isAnonymous === true,
        xp: typeof data.xp === 'number' ? data.xp : 0,
        rankBadgeLabel: typeof data.rankBadgeLabel === 'string' ? data.rankBadgeLabel : '',
        rankTitle: typeof data.rankTitle === 'string' ? data.rankTitle : '',
        achievementsCount: typeof stats.achievements === 'number' ? stats.achievements : 0,
        completedLessons: typeof stats.completedLessons === 'number' ? stats.completedLessons : 0,
        readChapters: typeof stats.readChapters === 'number' ? stats.readChapters : 0,
        streakDays: typeof stats.streakDays === 'number' ? stats.streakDays : 0,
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

export async function fetchUserInterventionDoc(uid: string): Promise<AdminInterventionDoc> {
  const empty: AdminInterventionDoc = {
    uid,
    accountStatus: 'active',
    suspensionReason: '',
    xpAdjustmentTotal: 0,
    grantedAchievementIds: [],
    revokedAchievementIds: [],
    pendingEntries: [],
    history: [],
    updatedByUid: '',
    updatedAtIso: '',
  };
  if (!uid) return empty;
  try {
    const snap = await getDoc(doc(db, 'admin_interventions', uid));
    if (!snap.exists()) return empty;
    const d = snap.data() as Record<string, unknown>;
    return {
      uid,
      accountStatus: d.accountStatus === 'suspended' ? 'suspended' : 'active',
      suspensionReason: typeof d.suspensionReason === 'string' ? d.suspensionReason : '',
      xpAdjustmentTotal: typeof d.xpAdjustmentTotal === 'number' ? d.xpAdjustmentTotal : 0,
      grantedAchievementIds: Array.isArray(d.grantedAchievementIds)
        ? d.grantedAchievementIds.filter((x): x is string => typeof x === 'string')
        : [],
      revokedAchievementIds: Array.isArray(d.revokedAchievementIds)
        ? d.revokedAchievementIds.filter((x): x is string => typeof x === 'string')
        : [],
      pendingEntries: Array.isArray(d.pendingEntries)
        ? (d.pendingEntries as AdminInterventionDoc['pendingEntries'])
        : [],
      history: Array.isArray(d.history)
        ? (d.history as AdminInterventionHistoryItem[])
        : [],
      updatedByUid: typeof d.updatedByUid === 'string' ? d.updatedByUid : '',
      updatedAtIso: typeof d.updatedAtIso === 'string' ? d.updatedAtIso : '',
    };
  } catch {
    return empty;
  }
}

/**
 * Inspects a single user safely for Admin Panel visualization.
 * PRIVACY CONTRACT:
 * - NEVER reads `/users/{uid}/private/*` (PII email, security logs).
 * - NEVER reads `/users/{uid}/profiles/{slot}/study_data/library` (private journals, notes, Christian Formation diary).
 */
export async function inspectAdminUserDetail(
  uid: string,
  preferredSlot?: string,
): Promise<{ data: AdminUserFullInspection | null; error?: string }> {
  if (!uid.trim()) {
    return { data: null, error: 'Identificador de usuário inválido.' };
  }
  try {
    const [userSnap, recSnap, intervention] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDoc(doc(db, 'user_recognitions', uid)).catch(() => null),
      fetchUserInterventionDoc(uid),
    ]);

    if (!userSnap.exists()) {
      return { data: null, error: 'Usuário não encontrado no Firestore.' };
    }

    const userData = userSnap.data() as Record<string, unknown>;
    const slotIds: Array<'slot_1' | 'slot_2' | 'slot_3'> = ['slot_1', 'slot_2', 'slot_3'];
    const profileSnaps = await Promise.all(
      slotIds.map((slot) => getDoc(doc(db, 'users', uid, 'profiles', slot)).catch(() => null)),
    );

    const profiles: AdminUserProfileSummary[] = [];
    for (let i = 0; i < slotIds.length; i++) {
      const snap = profileSnaps[i];
      if (!snap || !snap.exists()) continue;
      const p = snap.data() as Record<string, unknown>;
      const profileMeta = (p.profile as Record<string, unknown> | undefined) ?? {};
      const activeDates = Array.isArray(p.activeStudyDates) ? p.activeStudyDates : [];
      const rawHistory = Array.isArray(p.xpHistory) ? p.xpHistory : [];
      profiles.push({
        slot: slotIds[i],
        displayName:
          typeof p.displayName === 'string' && p.displayName.trim()
            ? p.displayName
            : `Perfil ${i + 1}`,
        avatarId: typeof p.avatarId === 'string' ? p.avatarId : 'scroll',
        xp: typeof p.xp === 'number' ? p.xp : 0,
        streakDays: typeof p.streakDays === 'number' ? p.streakDays : 0,
        bestStreakDays: typeof p.bestStreakDays === 'number' ? p.bestStreakDays : 0,
        lastActiveDate: typeof p.lastActiveDate === 'string' ? p.lastActiveDate : '',
        activeStudyDatesCount: activeDates.length,
        joinedAtIso: typeof profileMeta.joinedAt === 'string' ? profileMeta.joinedAt : '',
        revision: typeof p.revision === 'number' ? p.revision : 1,
        xpHistory: rawHistory.slice(-20).map((item) => {
          const obj = (item as Record<string, unknown>) ?? {};
          return {
            date: typeof obj.date === 'string' ? obj.date : '',
            xp: typeof obj.xp === 'number' ? obj.xp : 0,
            source: typeof obj.source === 'string' ? obj.source : undefined,
          };
        }),
      });
    }

    const activeSlotCandidate =
      preferredSlot === 'slot_1' || preferredSlot === 'slot_2' || preferredSlot === 'slot_3'
        ? preferredSlot
        : userData.activeProfileSlot === 'slot_1' ||
            userData.activeProfileSlot === 'slot_2' ||
            userData.activeProfileSlot === 'slot_3'
          ? userData.activeProfileSlot
          : profiles[0]?.slot ?? 'slot_1';

    const activeProfile =
      profiles.find((p) => p.slot === activeSlotCandidate) ?? profiles[0] ?? null;

    // Fetch ONLY non-private study buckets (NEVER 'library'!)
    const [progressSnap, quizzesSnap, ministrySnap] = activeProfile
      ? await Promise.all([
          getDoc(
            doc(db, 'users', uid, 'profiles', activeProfile.slot, 'study_data', 'progress'),
          ).catch(() => null),
          getDoc(
            doc(db, 'users', uid, 'profiles', activeProfile.slot, 'study_data', 'quizzes'),
          ).catch(() => null),
          getDoc(
            doc(db, 'users', uid, 'profiles', activeProfile.slot, 'study_data', 'ministry'),
          ).catch(() => null),
        ])
      : [null, null, null];

    const progData =
      progressSnap && progressSnap.exists()
        ? (progressSnap.data() as Record<string, unknown>)
        : {};
    const quizData =
      quizzesSnap && quizzesSnap.exists() ? (quizzesSnap.data() as Record<string, unknown>) : {};
    const minData =
      ministrySnap && ministrySnap.exists()
        ? (ministrySnap.data() as Record<string, unknown>)
        : {};

    const toStringArr = (val: unknown): string[] =>
      Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];

    const formationObj =
      (progData.christianFormationProgress as Record<string, unknown> | undefined) ?? {};
    const completedFormationTopics = Array.isArray(formationObj.completedTopicIds)
      ? formationObj.completedTopicIds.length
      : 0;
    const journeyStepsObj =
      (formationObj.topicSteps as Record<string, unknown> | undefined) ?? {};
    const dailyTaskHistory = Array.isArray(progData.dailyTaskHistory)
      ? progData.dailyTaskHistory
      : [];
    const dailyTasksCompletedDays = dailyTaskHistory.filter((item) => {
      const r = item as Record<string, unknown> | null;
      return Boolean(r && Number(r.completedCount ?? 0) > 0);
    }).length;

    const collectiblesData =
      (progData.collectiblesData as Record<string, unknown> | undefined) ?? {};
    const unlockedMap =
      (collectiblesData.unlockedMap as Record<string, unknown> | undefined) ?? {};
    const collectedIds = toStringArr(progData.collectedFlashcardIds);
    const collectiblesTotalUnlocked = Math.max(
      collectedIds.length,
      Object.keys(unlockedMap).length,
    );

    const rawReadingHist = Array.isArray(progData.readingHistory) ? progData.readingHistory : [];
    const recentReadingRefs = rawReadingHist.slice(-10).map((entry) => {
      const o = (entry as Record<string, unknown>) ?? {};
      return {
        chapterId: typeof o.chapterId === 'string' ? o.chapterId : '',
        date: typeof o.date === 'string' ? o.date : '',
      };
    });

    const attempts = Array.isArray(quizData.attempts) ? quizData.attempts : [];
    const quizCorrectCount = attempts.filter((a) => (a as Record<string, unknown>)?.correct === true).length;

    const unlockDatesRaw =
      (progData.achievementUnlockDates as Record<string, unknown> | undefined) ?? {};
    const achievementUnlockDates: Record<string, string> = {};
    for (const [k, v] of Object.entries(unlockDatesRaw)) {
      if (typeof v === 'string') achievementUnlockDates[k] = v;
    }

    const recognitions =
      recSnap && recSnap.exists() && Array.isArray(recSnap.data()?.awardIds)
        ? (recSnap.data().awardIds as string[])
        : [];

    const effectiveStatus =
      intervention.accountStatus === 'suspended' || userData.accountStatus === 'suspended'
        ? 'suspended'
        : 'active';

    return {
      data: {
        uid,
        publicHandle: buildPublicUserHandle(uid),
        displayName:
          typeof userData.displayName === 'string' ? userData.displayName : 'Usuário Tevok',
        photoURL: typeof userData.photoURL === 'string' ? userData.photoURL : undefined,
        emailVisibilityNote:
          'E-mail protegido em subcoleção privada (/private/account_pii — acesso exclusivo do titular por LGPD).',
        isAdmin: userData.isAdmin === true,
        accountStatus: effectiveStatus,
        suspendedReason:
          intervention.suspensionReason ||
          (typeof userData.suspendedReason === 'string' ? userData.suspendedReason : ''),
        activeProfileSlot: activeSlotCandidate,
        schemaVersion: typeof userData.schemaVersion === 'number' ? userData.schemaVersion : 1,
        consentVersion:
          typeof userData.consentVersion === 'string' ? userData.consentVersion : '',
        createdAtIso: formatTs(userData.createdAt),
        updatedAtIso: formatTs(userData.updatedAt),
        profiles,
        activeProfile,
        progress: {
          unlockedAchievementIds: toStringArr(progData.unlockedAchievementIds),
          achievementUnlockDates,
          specialRecognitionIds: toStringArr(progData.specialRecognitionIds),
          completedUnitIds: toStringArr(progData.completedUnitIds),
          readChapterIds: toStringArr(progData.readChapterIds),
          completedMissionIds: toStringArr(progData.completedMissionIds),
          masteredTermIds: toStringArr(progData.masteredTermIds),
          studiedCharacterIds: toStringArr(progData.studiedCharacterIds),
          studiedBookIds: toStringArr(progData.studiedBookIds),
          collectedFlashcardIds: collectedIds,
          savedFlashcardIds: toStringArr(progData.savedFlashcardIds),
          dailyTaskHistoryCount: dailyTaskHistory.length,
          dailyTasksCompletedDays,
          christianFormationTopicsCompleted: completedFormationTopics,
          christianFormationJourneysCount: Object.keys(journeyStepsObj).length,
          collectiblesTotalUnlocked,
          recentReadingRefs,
          quizAttemptsCount: attempts.length,
          quizCorrectCount,
          sermonsCount: Array.isArray(minData.sermons) ? minData.sermons.length : 0,
          quickStudyReconciliationsCount: Array.isArray(progData.quickStudyReconciliations)
            ? progData.quickStudyReconciliations.length
            : 0,
          revisionProgress: typeof progData.revision === 'number' ? progData.revision : 1,
          revisionQuizzes: typeof quizData.revision === 'number' ? quizData.revision : 1,
        },
        recognitions,
        intervention,
        privacyNotice:
          'Diário privado, anotações pessoais e reflexões do estudante são estritamente isolados e nunca exibidos na Central Administrativa.',
      },
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export interface AdminUserMutationSimulation {
  actionLabel: string;
  targetName: string;
  targetUid: string;
  affectedFields: string[];
  xpBefore: number;
  xpAfter: number;
  xpDelta: number;
  achievementTitle?: string;
  alreadyExists?: boolean;
  warnings: string[];
}

export function simulateAdminUserIntervention(params: {
  inspection: AdminUserFullInspection;
  action:
    | 'grant_achievement'
    | 'revoke_achievement'
    | 'adjust_xp'
    | 'suspend_account'
    | 'reactivate_account';
  achievementId?: string;
  xpDelta?: number;
  includeAchievementXp?: boolean;
}): AdminUserMutationSimulation {
  const xpBefore = params.inspection.activeProfile?.xp ?? 0;
  const warnings: string[] = [];

  if (params.action === 'grant_achievement') {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === params.achievementId);
    const alreadyUnlocked =
      Boolean(params.achievementId) &&
      (params.inspection.progress.unlockedAchievementIds.includes(params.achievementId!) ||
        params.inspection.intervention.grantedAchievementIds.includes(params.achievementId!));
    const delta = !alreadyUnlocked && params.includeAchievementXp !== false ? (ach?.xpReward ?? 0) : 0;
    if (alreadyUnlocked) {
      warnings.push('Esta conquista já consta como desbloqueada neste perfil (ação idempotente).');
    }
    return {
      actionLabel: 'Conceder conquista manualmente',
      targetName: params.inspection.displayName,
      targetUid: params.inspection.uid,
      affectedFields: ['unlockedAchievementIds', 'achievementUnlockDates', 'xp', 'admin_interventions'],
      xpBefore,
      xpAfter: Math.max(0, xpBefore + delta),
      xpDelta: delta,
      achievementTitle: ach?.title ?? params.achievementId,
      alreadyExists: alreadyUnlocked,
      warnings,
    };
  }

  if (params.action === 'revoke_achievement') {
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === params.achievementId);
    const hasAch =
      Boolean(params.achievementId) &&
      (params.inspection.progress.unlockedAchievementIds.includes(params.achievementId!) ||
        params.inspection.intervention.grantedAchievementIds.includes(params.achievementId!));
    const delta = hasAch && params.includeAchievementXp !== false ? -(ach?.xpReward ?? 0) : 0;
    if (!hasAch) {
      warnings.push('A conquista selecionada não está desbloqueada neste perfil.');
    }
    return {
      actionLabel: 'Corrigir / revogar conquista indevida',
      targetName: params.inspection.displayName,
      targetUid: params.inspection.uid,
      affectedFields: ['unlockedAchievementIds', 'xp', 'admin_interventions'],
      xpBefore,
      xpAfter: Math.max(0, xpBefore + delta),
      xpDelta: delta,
      achievementTitle: ach?.title ?? params.achievementId,
      alreadyExists: !hasAch,
      warnings,
    };
  }

  if (params.action === 'adjust_xp') {
    const delta = Math.trunc(params.xpDelta ?? 0);
    const xpAfter = Math.max(0, Math.min(1_000_000, xpBefore + delta));
    if (delta < 0 && xpBefore + delta < 0) {
      warnings.push('O ajuste negativo será limitado ao piso de 0 XP.');
    }
    if (Math.abs(delta) >= 500) {
      warnings.push('Alteração de XP de alto impacto: confirme o motivo antes de gravar.');
    }
    return {
      actionLabel: delta >= 0 ? 'Conceder XP administrativo' : 'Corrigir / reduzir XP',
      targetName: params.inspection.displayName,
      targetUid: params.inspection.uid,
      affectedFields: ['xp', 'xpHistory', 'admin_interventions'],
      xpBefore,
      xpAfter,
      xpDelta: xpAfter - xpBefore,
      warnings,
    };
  }

  if (params.action === 'suspend_account') {
    warnings.push('O usuário perderá acesso às telas de estudo até reativação, mantendo dados intactos.');
    return {
      actionLabel: 'Suspender acesso da conta',
      targetName: params.inspection.displayName,
      targetUid: params.inspection.uid,
      affectedFields: ['accountStatus', 'suspendedReason', 'admin_interventions'],
      xpBefore,
      xpAfter: xpBefore,
      xpDelta: 0,
      warnings,
    };
  }

  return {
    actionLabel: 'Reativar acesso da conta',
    targetName: params.inspection.displayName,
    targetUid: params.inspection.uid,
    affectedFields: ['accountStatus', 'suspendedReason', 'admin_interventions'],
    xpBefore,
    xpAfter: xpBefore,
    xpDelta: 0,
    warnings,
  };
}

/**
 * Applies an audited, idempotent administrative intervention to a target user.
 * Updates `/admin_interventions/{uid}` AND synchronizes active profile/progress bucket
 * safely without ever modifying or reading private diaries/notes.
 */
export async function executeAdminUserIntervention(params: {
  actorUid: string;
  inspection: AdminUserFullInspection;
  action:
    | 'grant_achievement'
    | 'revoke_achievement'
    | 'adjust_xp'
    | 'suspend_account'
    | 'reactivate_account';
  reason: string;
  achievementId?: string;
  xpDelta?: number;
  includeAchievementXp?: boolean;
}): Promise<{ ok: boolean; message: string; error?: string }> {
  const cleanReason = params.reason.trim().slice(0, 240);
  if (cleanReason.length < 4) {
    return {
      ok: false,
      message: 'Justificativa obrigatória.',
      error: 'Informe uma justificativa com pelo menos 4 caracteres.',
    };
  }

  const nowIso = new Date().toISOString();
  const todayStr = getLocalDateKey();
  const { inspection } = params;
  const targetSlot = inspection.activeProfile?.slot ?? inspection.activeProfileSlot ?? 'slot_1';
  const prevIntervention = inspection.intervention;
  const interventionId = `intv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  let nextAccountStatus = prevIntervention.accountStatus;
  let nextSuspensionReason = prevIntervention.suspensionReason;
  const grantedSet = new Set(prevIntervention.grantedAchievementIds);
  const revokedSet = new Set(prevIntervention.revokedAchievementIds);
  let nextXpAdjTotal = prevIntervention.xpAdjustmentTotal;
  let effectiveXpDelta = 0;
  let actionSummary = '';
  let historyDetail = '';
  let previousVal = '';
  let nextVal = '';
  let revertAction = '';
  let revertPayload: Record<string, unknown> | null = null;

  if (params.action === 'grant_achievement') {
    const achId = (params.achievementId ?? '').trim();
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach) {
      return { ok: false, message: 'Conquista inválida.', error: 'Selecione uma conquista válida do catálogo.' };
    }
    const alreadyPresent =
      inspection.progress.unlockedAchievementIds.includes(achId) || grantedSet.has(achId);
    if (alreadyPresent) {
      return {
        ok: false,
        message: 'Conquista já desbloqueada para este usuário — nenhuma duplicidade aplicada.',
        error: 'Conquista já desbloqueada para este usuário — nenhuma duplicidade aplicada.',
      };
    }

    grantedSet.add(achId);
    revokedSet.delete(achId);
    effectiveXpDelta = params.includeAchievementXp !== false ? ach.xpReward : 0;
    nextXpAdjTotal += effectiveXpDelta;
    previousVal = 'not_unlocked';
    nextVal = `${achId} (+${effectiveXpDelta} XP)`;
    historyDetail = `Conquista "${ach.title}" concedida (+${effectiveXpDelta} XP)`;
    actionSummary = `Concedeu conquista "${ach.title}" para ${inspection.displayName} (${cleanReason}).`;
    revertAction = 'revoke_achievement';
    revertPayload = {
      targetUid: inspection.uid,
      achievementId: achId,
      xpDelta: -effectiveXpDelta,
    };

    await syncDirectProfileAndProgress({
      uid: inspection.uid,
      slot: targetSlot,
      xpDelta: effectiveXpDelta,
      addAchievementId: achId,
      todayStr,
    });
  } else if (params.action === 'revoke_achievement') {
    const achId = (params.achievementId ?? '').trim();
    const ach = ALL_ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach) {
      return { ok: false, message: 'Conquista inválida.', error: 'Selecione uma conquista válida.' };
    }
    const hasAch =
      inspection.progress.unlockedAchievementIds.includes(achId) || grantedSet.has(achId);
    if (!hasAch) {
      return {
        ok: false,
        message: 'Usuário não possui essa conquista desbloqueada.',
        error: 'Usuário não possui essa conquista desbloqueada.',
      };
    }

    grantedSet.delete(achId);
    revokedSet.add(achId);
    effectiveXpDelta = params.includeAchievementXp !== false ? -ach.xpReward : 0;
    nextXpAdjTotal += effectiveXpDelta;
    previousVal = `${achId}`;
    nextVal = `revoked (${effectiveXpDelta} XP)`;
    historyDetail = `Conquista "${ach.title}" revogada (${effectiveXpDelta} XP)`;
    actionSummary = `Revogou conquista "${ach.title}" de ${inspection.displayName} (${cleanReason}).`;
    revertAction = 'grant_achievement';
    revertPayload = {
      targetUid: inspection.uid,
      achievementId: achId,
      xpDelta: Math.abs(effectiveXpDelta),
    };

    await syncDirectProfileAndProgress({
      uid: inspection.uid,
      slot: targetSlot,
      xpDelta: effectiveXpDelta,
      removeAchievementId: achId,
      todayStr,
    });
  } else if (params.action === 'adjust_xp') {
    const rawDelta = Math.trunc(params.xpDelta ?? 0);
    if (rawDelta === 0) {
      return { ok: false, message: 'Informe um valor de XP diferente de zero.', error: 'Delta XP não pode ser zero.' };
    }
    if (Math.abs(rawDelta) > 50_000) {
      return { ok: false, message: 'Limite de ajuste único: ±50.000 XP.', error: 'Ajuste excede o limite de segurança de ±50.000 XP por operação.' };
    }
    const currentXp = inspection.activeProfile?.xp ?? 0;
    const clampedTargetXp = Math.max(0, Math.min(1_000_000, currentXp + rawDelta));
    effectiveXpDelta = clampedTargetXp - currentXp;
    nextXpAdjTotal += effectiveXpDelta;
    previousVal = `${currentXp} XP`;
    nextVal = `${clampedTargetXp} XP (${effectiveXpDelta >= 0 ? '+' : ''}${effectiveXpDelta})`;
    historyDetail = `Ajuste manual de XP: ${effectiveXpDelta >= 0 ? '+' : ''}${effectiveXpDelta} XP`;
    actionSummary = `Ajustou XP de ${inspection.displayName} em ${effectiveXpDelta >= 0 ? '+' : ''}${effectiveXpDelta} XP (${cleanReason}).`;
    revertAction = 'adjust_xp';
    revertPayload = {
      targetUid: inspection.uid,
      xpDelta: -effectiveXpDelta,
    };

    await syncDirectProfileAndProgress({
      uid: inspection.uid,
      slot: targetSlot,
      xpDelta: effectiveXpDelta,
      todayStr,
    });
  } else if (params.action === 'suspend_account') {
    if (inspection.isAdmin) {
      return {
        ok: false,
        message: 'Não é permitido suspender um administrador ativo.',
        error: 'Remova o privilégio administrativo antes de suspender uma conta admin.',
      };
    }
    nextAccountStatus = 'suspended';
    nextSuspensionReason = cleanReason;
    previousVal = 'active';
    nextVal = 'suspended';
    historyDetail = `Acesso suspenso: ${cleanReason}`;
    actionSummary = `Suspendeu temporariamente acesso de ${inspection.displayName} (${cleanReason}).`;
    revertAction = 'reactivate_account';
    revertPayload = { targetUid: inspection.uid };
  } else if (params.action === 'reactivate_account') {
    nextAccountStatus = 'active';
    nextSuspensionReason = '';
    previousVal = 'suspended';
    nextVal = 'active';
    historyDetail = `Acesso reativado: ${cleanReason}`;
    actionSummary = `Reativou o acesso de ${inspection.displayName} (${cleanReason}).`;
    revertAction = 'suspend_account';
    revertPayload = { targetUid: inspection.uid, reason: prevIntervention.suspensionReason || 'Reversão administrativa' };
  }

  const newHistoryItem: AdminInterventionHistoryItem = {
    id: interventionId,
    type: params.action,
    detail: historyDetail.slice(0, 200),
    ...(effectiveXpDelta !== 0 ? { deltaXp: effectiveXpDelta } : {}),
    ...(params.achievementId ? { achievementId: params.achievementId } : {}),
    actorUid: params.actorUid,
    reason: cleanReason,
    createdAtIso: nowIso,
  };

  const nextHistory = [newHistoryItem, ...prevIntervention.history].slice(0, 30);

  try {
    await setDoc(doc(db, 'admin_interventions', inspection.uid), {
      uid: inspection.uid,
      accountStatus: nextAccountStatus,
      suspensionReason: nextSuspensionReason.slice(0, 240),
      xpAdjustmentTotal: nextXpAdjTotal,
      grantedAchievementIds: Array.from(grantedSet).slice(0, 50),
      revokedAchievementIds: Array.from(revokedSet).slice(0, 50),
      pendingEntries: [],
      history: nextHistory,
      updatedByUid: params.actorUid,
      updatedAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'users',
      module: 'user_intervention',
      severity: params.action === 'suspend_account' ? 'warn' : 'info',
      action: params.action,
      settingKey: `admin_interventions/${inspection.uid}`,
      previousValue: previousVal,
      nextValue: nextVal,
      targetUid: inspection.uid,
      resourceType: 'user_profile',
      resourceId: `${inspection.uid}/${targetSlot}`,
      justification: cleanReason,
      reversible: Boolean(revertAction),
      revertAction,
      revertPayloadJson: revertPayload ? JSON.stringify(revertPayload) : undefined,
      result: 'success',
      summary: actionSummary,
    });

    return { ok: true, message: actionSummary };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    recordSessionLog({
      category: 'admin',
      module: 'adminManagementService',
      severity: 'error',
      message: `Falha ao registrar intervenção em ${inspection.uid}.`,
      technicalDetails: errorMsg,
    });
    return {
      ok: false,
      message: 'Erro ao aplicar intervenção no Firestore.',
      error: errorMsg,
    };
  }
}

async function syncDirectProfileAndProgress(params: {
  uid: string;
  slot: 'slot_1' | 'slot_2' | 'slot_3';
  xpDelta: number;
  addAchievementId?: string;
  removeAchievementId?: string;
  todayStr: string;
}): Promise<void> {
  if (params.xpDelta !== 0) {
    const profRef = doc(db, 'users', params.uid, 'profiles', params.slot);
    const profSnap = await getDoc(profRef);
    if (profSnap.exists()) {
      const p = profSnap.data() as Record<string, unknown>;
      const curXp = typeof p.xp === 'number' ? p.xp : 0;
      const nextXp = Math.max(0, Math.min(1_000_000, curXp + params.xpDelta));
      const curHistory = Array.isArray(p.xpHistory) ? [...p.xpHistory] : [];
      const nextHistory = [
        ...curHistory,
        { date: params.todayStr, xp: nextXp, source: 'admin' },
      ].slice(-60);
      await updateDoc(profRef, {
        xp: nextXp,
        xpHistory: nextHistory,
        revision: (typeof p.revision === 'number' ? p.revision : 1) + 1,
        updatedAt: serverTimestamp(),
      });
    }
  }

  if (params.addAchievementId || params.removeAchievementId) {
    const progRef = doc(db, 'users', params.uid, 'profiles', params.slot, 'study_data', 'progress');
    const progSnap = await getDoc(progRef);
    if (progSnap.exists()) {
      const prog = progSnap.data() as Record<string, unknown>;
      const list = Array.isArray(prog.unlockedAchievementIds)
        ? prog.unlockedAchievementIds.filter((x): x is string => typeof x === 'string')
        : [];
      const nextSet = new Set(list);
      const dates =
        prog.achievementUnlockDates && typeof prog.achievementUnlockDates === 'object'
          ? { ...(prog.achievementUnlockDates as Record<string, string>) }
          : {};

      if (params.addAchievementId) {
        nextSet.add(params.addAchievementId);
        if (!dates[params.addAchievementId]) {
          dates[params.addAchievementId] = params.todayStr;
        }
      }
      if (params.removeAchievementId) {
        nextSet.delete(params.removeAchievementId);
        delete dates[params.removeAchievementId];
      }

      await updateDoc(progRef, {
        unlockedAchievementIds: Array.from(nextSet).slice(0, 400),
        achievementUnlockDates: dates,
        revision: (typeof prog.revision === 'number' ? prog.revision : 1) + 1,
        updatedAt: serverTimestamp(),
      });
    }
  }
}

export async function revertAuditLogAction(params: {
  actorUid: string;
  entry: AdminAuditLogEntry;
  reason: string;
}): Promise<{ ok: boolean; message: string; error?: string }> {
  const cleanReason = params.reason.trim().slice(0, 240);
  if (cleanReason.length < 4) {
    return {
      ok: false,
      message: 'Informe uma justificativa para reverter esta ação.',
      error: 'Justificativa obrigatória (mínimo 4 caracteres).',
    };
  }
  if (!params.entry.reversible || !params.entry.revertPayloadJson) {
    return {
      ok: false,
      message: 'Esta ação não possui snapshot reversível.',
      error: 'Esta operação é irreversível ou não possui snapshot de estado anterior.',
    };
  }

  try {
    const parsed = JSON.parse(params.entry.revertPayloadJson) as Record<string, unknown>;

    if (params.entry.revertAction === 'restore_app_config') {
      const restored = sanitizePublicAppConfig(parsed);
      const res = await savePublicAppConfig({
        actorUid: params.actorUid,
        nextPartial: buildCompactConfigSnapshot(restored),
        auditMeta: {
          action: 'revert_app_config',
          settingKey: params.entry.settingKey ?? 'app_config',
          previousValue: params.entry.nextValue ?? '',
          nextValue: params.entry.previousValue ?? '',
          summary: `Reverteu alteração "${params.entry.action}" (log ${params.entry.id.slice(0, 8)}): ${cleanReason}`,
          category: 'revert',
          module: params.entry.module,
          justification: cleanReason,
          reversible: false,
          revertsLogId: params.entry.id,
        },
      });
      return res.ok
        ? { ok: true, message: 'Configuração anterior restaurada com sucesso!' }
        : { ok: false, message: 'Falha ao restaurar configuração.', error: res.error };
    }

    const targetUid = typeof parsed.targetUid === 'string' ? parsed.targetUid : '';
    if (!targetUid) {
      return { ok: false, message: 'UID alvo ausente no snapshot de reversão.', error: 'Dados incompletos para reversão.' };
    }
    const { data: inspection, error } = await inspectAdminUserDetail(targetUid);
    if (!inspection) {
      return { ok: false, message: 'Não foi possível carregar o usuário para reversão.', error };
    }

    if (
      params.entry.revertAction === 'revoke_achievement' ||
      params.entry.revertAction === 'grant_achievement' ||
      params.entry.revertAction === 'adjust_xp' ||
      params.entry.revertAction === 'suspend_account' ||
      params.entry.revertAction === 'reactivate_account'
    ) {
      const res = await executeAdminUserIntervention({
        actorUid: params.actorUid,
        inspection,
        action: params.entry.revertAction,
        achievementId:
          typeof parsed.achievementId === 'string' ? parsed.achievementId : undefined,
        xpDelta: typeof parsed.xpDelta === 'number' ? parsed.xpDelta : undefined,
        reason: `[Reversão log ${params.entry.id.slice(0, 8)}] ${cleanReason}`,
      });
      if (res.ok) {
        await recordAdminAuditLog({
          actorUid: params.actorUid,
          category: 'revert',
          module: 'audit_logs',
          severity: 'warn',
          action: `revert_${params.entry.action}`,
          targetUid,
          resourceType: params.entry.resourceType,
          resourceId: params.entry.resourceId,
          justification: cleanReason,
          revertsLogId: params.entry.id,
          reversible: false,
          result: 'success',
          summary: `Reverteu ação "${params.entry.action}" em ${inspection.displayName}: ${cleanReason}`,
        });
      }
      return res;
    }

    return { ok: false, message: 'Tipo de reversão não suportado.', error: 'Ação de reversão desconhecida.' };
  } catch (err) {
    return {
      ok: false,
      message: 'Erro ao processar reversão.',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function persistDiagnosticErrorLog(params: {
  ownerUid: string;
  category: string;
  module: string;
  severity: 'info' | 'warn' | 'error';
  message: string;
  errorCode?: string;
  technicalDetails?: string;
  appVersion: string;
}): Promise<boolean> {
  if (!params.ownerUid) return false;
  try {
    await addDoc(collection(db, 'admin_error_logs'), {
      ownerUid: params.ownerUid,
      timestampIso: new Date().toISOString(),
      category: sanitizeText(params.category, 40) || 'runtime',
      module: sanitizeText(params.module, 60) || 'sistema',
      severity: params.severity,
      message: sanitizeText(params.message, 320),
      errorCode: sanitizeText(params.errorCode ?? '', 60),
      technicalDetails: sanitizeText(params.technicalDetails ?? '', 500),
      status: 'open',
      adminNote: '',
      resolvedByUid: '',
      appVersion: sanitizeText(params.appVersion, 24),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function fetchPersistentDiagnosticErrors(maxItems = 50): Promise<{
  errors: PersistentErrorLogEntry[];
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(maxItems)));
  try {
    const snap = await getDocs(
      query(collection(db, 'admin_error_logs'), orderBy('updatedAt', 'desc'), limit(safeLimit)),
    );
    const errors: PersistentErrorLogEntry[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        timestampIso: typeof data.timestampIso === 'string' ? data.timestampIso : '',
        category: typeof data.category === 'string' ? data.category : 'runtime',
        module: typeof data.module === 'string' ? data.module : 'sistema',
        severity:
          data.severity === 'error' || data.severity === 'warn' ? data.severity : 'info',
        message: typeof data.message === 'string' ? data.message : '',
        errorCode: typeof data.errorCode === 'string' && data.errorCode ? data.errorCode : undefined,
        technicalDetails:
          typeof data.technicalDetails === 'string' && data.technicalDetails
            ? data.technicalDetails
            : undefined,
        status:
          data.status === 'resolved' || data.status === 'analyzing' ? data.status : 'open',
        adminNote: typeof data.adminNote === 'string' ? data.adminNote : undefined,
        resolvedByUid: typeof data.resolvedByUid === 'string' ? data.resolvedByUid : undefined,
        appVersion: typeof data.appVersion === 'string' ? data.appVersion : '',
      };
    });
    return { errors };
  } catch (err) {
    return {
      errors: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function updateDiagnosticErrorStatus(params: {
  errorId: string;
  status: 'open' | 'analyzing' | 'resolved';
  adminNote: string;
  actorUid: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    await updateDoc(doc(db, 'admin_error_logs', params.errorId), {
      status: params.status,
      adminNote: params.adminNote.trim().slice(0, 300),
      resolvedByUid: params.status === 'resolved' ? params.actorUid : '',
      updatedAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function recordAdminExportHistory(params: {
  actorUid: string;
  reportType: string;
  format: 'pdf' | 'xlsx' | 'csv' | 'json' | 'zip';
  period: string;
  recordCount: number;
  detailLevel: string;
  summary: string;
}): Promise<boolean> {
  const nowIso = new Date().toISOString();
  try {
    await addDoc(collection(db, 'admin_reports'), {
      kind: 'export_history',
      actorUid: params.actorUid,
      reportType: params.reportType.slice(0, 60),
      format: params.format,
      period: params.period.slice(0, 24),
      recordCount: Math.max(0, Math.min(100000, Math.floor(params.recordCount))),
      detailLevel: params.detailLevel.slice(0, 24),
      summary: params.summary.slice(0, 300),
      createdAtIso: nowIso,
      updatedAt: serverTimestamp(),
    });
    trackSessionFirestoreOp('write', 'admin_reports', 1);

    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'exports',
      module: 'relatorios_exportacoes',
      severity: 'info',
      action: 'export_admin_report',
      settingKey: `${params.reportType}:${params.format}`,
      nextValue: `${params.recordCount} registros`,
      resourceType: 'admin_report',
      resourceId: params.reportType,
      reversible: false,
      result: 'success',
      summary: params.summary,
    });
    return true;
  } catch {
    return false;
  }
}

export async function fetchAdminExportHistory(maxItems = 30): Promise<{
  entries: AdminExportHistoryEntry[];
  error?: string;
}> {
  const safeLimit = Math.max(1, Math.min(50, Math.floor(maxItems)));
  try {
    const snap = await getDocs(
      query(collection(db, 'admin_reports'), orderBy('updatedAt', 'desc'), limit(safeLimit)),
    );
    trackSessionFirestoreOp('read', 'admin_reports', Math.max(1, snap.docs.length));
    const entries: AdminExportHistoryEntry[] = snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        if (data.kind !== 'export_history') return null;
        return {
          id: d.id,
          actorUid: typeof data.actorUid === 'string' ? data.actorUid : '',
          reportType: typeof data.reportType === 'string' ? data.reportType : '',
          format:
            data.format === 'xlsx' ||
            data.format === 'csv' ||
            data.format === 'json' ||
            data.format === 'zip'
              ? data.format
              : 'pdf',
          period: typeof data.period === 'string' ? data.period : '30d',
          recordCount: typeof data.recordCount === 'number' ? data.recordCount : 0,
          detailLevel: typeof data.detailLevel === 'string' ? data.detailLevel : 'padrao',
          summary: typeof data.summary === 'string' ? data.summary : '',
          createdAtIso: typeof data.createdAtIso === 'string' ? data.createdAtIso : '',
        } satisfies AdminExportHistoryEntry;
      })
      .filter((x): x is AdminExportHistoryEntry => x !== null);
    return { entries };
  } catch (err) {
    return {
      entries: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
