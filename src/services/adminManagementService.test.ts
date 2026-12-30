import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_ROLE_DEFINITIONS,
  AdminAccessState,
  AdminRoleId,
  hasAdminPermission,
  resolveAdminRbacFromSources,
} from './adminAccess';
import {
  DEFAULT_PUBLIC_APP_CONFIG,
  getModuleGovernanceState,
  isModuleDisabled,
  isModuleHidden,
  isRemoteTranslationFetchEnabled,
  sanitizePublicAppConfig,
} from './adminConfigService';
import {
  AdminUserFullInspection,
  simulateAdminUserIntervention,
} from './adminManagementService';
import {
  analyzeUserIntegrity,
  simulateIntegrityRepair,
} from '../utils/adminIntegrityRepair';
import {
  aggregateAnalyticsByPeriod,
  AnalyticsUserDailyDoc,
  sanitizeAnalyticsFeatureKey,
} from '../utils/analyticsAggregation';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';

const REAL_ACH_ID = (ALL_ACHIEVEMENTS.find((a) => a.xpReward >= 10) ?? ALL_ACHIEVEMENTS[0]).id;

function makeInspection(overrides?: Partial<AdminUserFullInspection>): AdminUserFullInspection {
  return {
    uid: 'user_test_1',
    publicHandle: 'TVK-USER_T',
    displayName: 'Maria Estudante',
    emailVisibilityNote: 'Protegido',
    isAdmin: false,
    accountStatus: 'active',
    suspendedReason: '',
    activeProfileSlot: 'slot_1',
    schemaVersion: 2,
    consentVersion: '2026.1',
    createdAtIso: '2026-12-01T10:00:00.000Z',
    updatedAtIso: '2026-12-27T10:00:00.000Z',
    profiles: [
      {
        slot: 'slot_1',
        displayName: 'Maria',
        avatarId: 'owl',
        xp: 500,
        streakDays: 5,
        bestStreakDays: 10,
        lastActiveDate: '2026-12-27',
        activeStudyDatesCount: 5,
        joinedAtIso: '2026-12-01T10:00:00.000Z',
        revision: 3,
        xpHistory: [],
      },
    ],
    activeProfile: {
      slot: 'slot_1',
      displayName: 'Maria',
      avatarId: 'owl',
      xp: 500,
      streakDays: 5,
      bestStreakDays: 10,
      lastActiveDate: '2026-12-27',
      activeStudyDatesCount: 5,
      joinedAtIso: '2026-12-01T10:00:00.000Z',
      revision: 3,
      xpHistory: [],
    },
    progress: {
      unlockedAchievementIds: [REAL_ACH_ID],
      achievementUnlockDates: { [REAL_ACH_ID]: '2026-12-01' },
      specialRecognitionIds: [],
      completedUnitIds: ['nt-mat-1'],
      readChapterIds: ['gen-1'],
      completedMissionIds: [],
      masteredTermIds: [],
      studiedCharacterIds: [],
      studiedBookIds: [],
      collectedFlashcardIds: ['col:term:fe'],
      savedFlashcardIds: [],
      dailyTaskHistoryCount: 2,
      dailyTasksCompletedDays: 2,
      christianFormationTopicsCompleted: 1,
      christianFormationJourneysCount: 1,
      collectiblesTotalUnlocked: 1,
      recentReadingRefs: [],
      quizAttemptsCount: 4,
      quizCorrectCount: 3,
      sermonsCount: 0,
      quickStudyReconciliationsCount: 0,
      revisionProgress: 2,
      revisionQuizzes: 2,
    },
    recognitions: [],
    intervention: {
      uid: 'user_test_1',
      accountStatus: 'active',
      suspensionReason: '',
      xpAdjustmentTotal: 0,
      grantedAchievementIds: [],
      revokedAchievementIds: [],
      pendingEntries: [],
      history: [],
      updatedByUid: '',
      updatedAtIso: '',
    },
    privacyNotice: 'Privacidade garantida.',
    ...overrides,
  };
}

test('RBAC defines 7 distinct roles, preserves legacy isAdmin as super_admin, and enforces permissions', () => {
  const roleKeys = Object.keys(ADMIN_ROLE_DEFINITIONS) as AdminRoleId[];
  assert.equal(roleKeys.length, 7);

  // Legacy /users.isAdmin === true without /admins role must remain super_admin
  const legacy = resolveAdminRbacFromSources({
    isAdmin: true,
    customClaimAdmin: false,
    adminDocData: null,
    userDocData: { isAdmin: true },
  });
  assert.equal(legacy.role, 'super_admin');
  assert.ok(legacy.permissions.includes('permissions:manage'));

  // Explicit analytics_admin role restricts mutations
  const analyst = resolveAdminRbacFromSources({
    isAdmin: true,
    customClaimAdmin: false,
    adminDocData: { isAdmin: true, role: 'analytics_admin' },
    userDocData: null,
  });
  assert.equal(analyst.role, 'analytics_admin');

  const analystAccess: AdminAccessState = {
    isAdmin: true,
    checked: true,
    source: 'firestore_admins',
    verifiedAtIso: '2026-12-27T10:00:00.000Z',
    role: analyst.role,
    permissions: analyst.permissions,
  };
  assert.equal(hasAdminPermission(analystAccess, 'analytics:view'), true);
  assert.equal(hasAdminPermission(analystAccess, 'exports:generate'), true);
  assert.equal(hasAdminPermission(analystAccess, 'users:manage_xp'), false);
  assert.equal(hasAdminPermission(analystAccess, 'permissions:manage'), false);

  // Unchecked or non-admin always fails closed
  assert.equal(hasAdminPermission(null, 'overview:view'), false);
  assert.equal(
    hasAdminPermission(
      { isAdmin: true, checked: false, source: 'custom_claim', verifiedAtIso: null },
      'overview:view',
    ),
    false,
  );
});

test('PublicAppConfig governance enforces moduleStates (hidden/disabled/maintenance), essential protection, and translation scopes', () => {
  const cfg = sanitizePublicAppConfig({
    ...DEFAULT_PUBLIC_APP_CONFIG,
    translationMode: 'active',
    translationsEnabled: true,
    translationScopes: {
      bibleTexts: false,
      terms: true,
      specificModules: true,
    },
    moduleStates: {
      atlas: 'hidden',
      mundo: 'maintenance',
      inicio: 'disabled', // essential module must remain active
    },
  });

  // Essential module cannot be disabled
  assert.equal(getModuleGovernanceState('inicio', cfg), 'active');
  assert.equal(isModuleDisabled('inicio', cfg), false);

  // Toggleable modules respect hidden / maintenance states
  assert.equal(getModuleGovernanceState('atlas', cfg), 'hidden');
  assert.equal(isModuleHidden('atlas', cfg), true);
  assert.equal(isModuleDisabled('atlas', cfg), true);

  assert.equal(getModuleGovernanceState('mundo', cfg), 'maintenance');
  assert.equal(isModuleHidden('mundo', cfg), false);
  assert.equal(isModuleDisabled('mundo', cfg), true);

  // Translation scopes work independently when active, and global pause overrides all scopes
  assert.equal(isRemoteTranslationFetchEnabled('bibleTexts', cfg), false);
  assert.equal(isRemoteTranslationFetchEnabled('terms', cfg), true);

  const pausedCfg = sanitizePublicAppConfig({
    ...cfg,
    translationMode: 'paused',
    translationsEnabled: false,
  });
  assert.equal(isRemoteTranslationFetchEnabled('terms', pausedCfg), false);
  assert.equal(isRemoteTranslationFetchEnabled('bibleTexts', pausedCfg), false);
});

test('simulateAdminUserIntervention handles idempotent achievements, XP clamping, and suspension warnings', () => {
  const base = makeInspection();

  // Duplicate achievement simulation warns and produces 0 XP delta
  const dupSim = simulateAdminUserIntervention({
    inspection: base,
    action: 'grant_achievement',
    achievementId: REAL_ACH_ID,
  });
  assert.equal(dupSim.alreadyExists, true);
  assert.equal(dupSim.xpDelta, 0);
  assert.ok(dupSim.warnings.length > 0);

  // Negative XP clamp to 0 floor
  const xpClampSim = simulateAdminUserIntervention({
    inspection: base,
    action: 'adjust_xp',
    xpDelta: -900,
  });
  assert.equal(xpClampSim.xpBefore, 500);
  assert.equal(xpClampSim.xpAfter, 0);
  assert.equal(xpClampSim.xpDelta, -500);

  // Suspension warning
  const suspendSim = simulateAdminUserIntervention({
    inspection: base,
    action: 'suspend_account',
  });
  assert.equal(suspendSim.xpDelta, 0);
  assert.ok(suspendSim.warnings.some((w) => w.includes('dados intactos')));
});

test('analyzeUserIntegrity and simulateIntegrityRepair detect and preview safe fixes', () => {
  const broken = makeInspection({
    activeProfileSlot: 'slot_3', // invalid slot (only slot_1 exists)
    activeProfile: {
      slot: 'slot_1',
      displayName: 'Maria',
      avatarId: 'owl',
      xp: 0, // lower than unlocked achievement XP
      streakDays: 1,
      bestStreakDays: 1,
      lastActiveDate: '2026-12-27',
      activeStudyDatesCount: 1,
      joinedAtIso: '2026-12-01T10:00:00.000Z',
      revision: 1,
      xpHistory: [],
    },
    progress: {
      unlockedAchievementIds: [REAL_ACH_ID, REAL_ACH_ID, 'legacy_unknown_badge'],
      achievementUnlockDates: {}, // missing date
      specialRecognitionIds: [],
      completedUnitIds: [],
      readChapterIds: [],
      completedMissionIds: [],
      masteredTermIds: [],
      studiedCharacterIds: [],
      studiedBookIds: [],
      collectedFlashcardIds: ['col:term:fe', 'col:term:fe'],
      savedFlashcardIds: [],
      dailyTaskHistoryCount: 0,
      dailyTasksCompletedDays: 0,
      christianFormationTopicsCompleted: 0,
      christianFormationJourneysCount: 0,
      collectiblesTotalUnlocked: 1,
      recentReadingRefs: [],
      quizAttemptsCount: 0,
      quizCorrectCount: 0,
      sermonsCount: 0,
      quickStudyReconciliationsCount: 0,
      revisionProgress: 1,
      revisionQuizzes: 1,
    },
  });

  const issues = analyzeUserIntegrity(broken, 120);
  const kinds = new Set(issues.map((i) => i.kind));
  assert.ok(kinds.has('duplicate_achievements'));
  assert.ok(kinds.has('orphan_achievement_ids'));
  assert.ok(kinds.has('missing_achievement_dates'));
  assert.ok(kinds.has('duplicate_collectibles'));
  assert.ok(kinds.has('xp_floor_mismatch'));
  assert.ok(kinds.has('leaderboard_xp_mismatch'));
  assert.ok(kinds.has('invalid_active_slot'));

  const autoIds = issues.filter((i) => i.autoRepairable).map((i) => i.id);
  const preview = simulateIntegrityRepair(broken, issues, autoIds);
  assert.equal(preview.selectedIssueCount, autoIds.length);
  assert.ok(preview.xpAfter > preview.xpBefore);
  assert.ok(preview.affectedBuckets.includes('study_data/progress'));
  assert.ok(preview.affectedBuckets.includes('users/user_test_1'));
});

test('aggregateAnalyticsByPeriod computes 24h, 90d, timeline, categoryDistribution, and blocks forbidden PII keys', () => {
  const rows: AnalyticsUserDailyDoc[] = [
    {
      docId: '2026-12-27_u1',
      dateKey: '2026-12-27',
      ownerUid: 'u1',
      updatedAtIso: '2026-12-27T11:00:00.000Z',
      modules: {
        biblia: { opens: 3, starts: 2, completes: 2, abandons: 0, returns: 1, features: { leituradiaria: 1 } },
      },
    },
    {
      docId: '2026-12-20_u2',
      dateKey: '2026-12-20',
      ownerUid: 'u2',
      updatedAtIso: '2026-12-20T11:00:00.000Z',
      modules: {
        atlas: { opens: 5, starts: 4, completes: 3, abandons: 1, returns: 0, features: {} },
      },
    },
  ];

  const last24h = aggregateAnalyticsByPeriod(rows, '24h', '2026-12-27');
  assert.equal(last24h.activeUsers, 1);
  assert.equal(last24h.totalSessions, 3);
  assert.equal(last24h.dailyTimeline.length, 1);

  const last90d = aggregateAnalyticsByPeriod(rows, '90d', '2026-12-27');
  assert.equal(last90d.activeUsers, 2);
  assert.equal(last90d.totalSessions, 8);
  assert.equal(last90d.dailyTimeline.length, 2);
  assert.ok(last90d.categoryDistribution.some((c) => c.category === 'Leitura' && c.opens === 3));
  assert.ok(last90d.categoryDistribution.some((c) => c.category === 'Exploração' && c.opens === 5));

  // Privacy guard on feature keys
  assert.equal(sanitizeAnalyticsFeatureKey('diary_entry'), null);
  assert.equal(sanitizeAnalyticsFeatureKey('user_email'), null);
  assert.equal(sanitizeAnalyticsFeatureKey('carousel_mode'), 'carousel_mode');
});
