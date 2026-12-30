import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENT_PROFILE_FRAMES,
  COMMUNITY_PROFILE_FRAMES,
  COMMUNITY_RECOGNITION_CATEGORIES,
  DYNAMIC_RANKING_PROFILE_FRAMES,
  FUTURE_SUBSCRIBER_PROFILE_FRAMES,
  RANK_PROFILE_FRAMES,
  formatRankingPositionBadge,
  isSafeEquippedFrameId,
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
  resolvePublicLeaderboardFrame,
} from './profileFrames';
import {
  APP_REVIEW_REASONS,
  MAX_APP_REVIEW_REASONS,
  buildDismissedAppReviewPromptState,
  buildRatedAppReviewPromptState,
  buildSnoozedAppReviewPromptState,
  canRateSupportTicket,
  computeAppReviewsAnalytics,
  computeBugReportsAnalytics,
  computeSupportAnalytics,
  formatDurationHoursLabel,
  sanitizeAppReviewReasons,
  shouldShowAppReviewPrompt,
  type AppReviewRecord,
  type BugReportRecord,
  type SupportTicketRecord,
} from './qualityFeedback';
import {
  ADMIN_ROLE_DEFINITIONS,
  ALL_ADMIN_PERMISSIONS,
  hasAdminPermission,
  type AdminAccessState,
} from '../services/adminAccess';

// ============================================================================
// 1. ORNAMENTAL PROFILE FRAMES (38 RANKS, ACHIEVEMENTS, COMMUNITY, DYNAMIC, SUBSCRIBER)
// ============================================================================

test('Rank ornamental frames cover all 38 divisions (Ferro V to Mestre I) with zero Mestre IV/V', () => {
  assert.equal(RANK_PROFILE_FRAMES.length, 38);
  assert.equal(
    RANK_PROFILE_FRAMES.some((f) => f.name.includes('Mestre IV') || f.name.includes('Mestre V')),
    false,
  );
  assert.equal(RANK_PROFILE_FRAMES[0].name.includes('Ferro V'), true);
  assert.equal(RANK_PROFILE_FRAMES[RANK_PROFILE_FRAMES.length - 1].name.includes('Mestre I'), true);

  // New user (0 XP) unlocks only Ferro V
  const starter = resolveProfileFrameInventory({
    xp: 0,
    unlockedAchievementIds: [],
    specialRecognitionIds: [],
    currentRankingPosition: null,
  });
  const starterRankFrames = starter.items.filter(
    (item) => item.unlocked && item.frame.category === 'rank',
  );
  assert.equal(starterRankFrames.length, 1);
  assert.equal(starterRankFrames[0].frame.id, 'frame:rank:ferro_5');

  // Mestre I user (200,000 XP) unlocks all 38 permanent rank frames
  const master = resolveProfileFrameInventory({
    xp: 200_000,
    unlockedAchievementIds: [],
    specialRecognitionIds: [],
    currentRankingPosition: null,
  });
  assert.equal(master.countsByCategory.rank.unlocked, 38);
});

test('Rare achievement frames unlock strictly when the achievement is unlocked', () => {
  const sampleAchFrame = ACHIEVEMENT_PROFILE_FRAMES[0];
  assert.ok(sampleAchFrame && sampleAchFrame.requiredAchievementId);

  const withoutAch = resolveProfileFrameInventory({
    xp: 5000,
    unlockedAchievementIds: [],
    specialRecognitionIds: [],
    currentRankingPosition: null,
  });
  assert.equal(withoutAch.unlockedFrameIds.includes(sampleAchFrame.id), false);

  const withAch = resolveProfileFrameInventory({
    xp: 5000,
    unlockedAchievementIds: [sampleAchFrame.requiredAchievementId],
    specialRecognitionIds: [],
    currentRankingPosition: null,
  });
  assert.equal(withAch.unlockedFrameIds.includes(sampleAchFrame.id), true);
});

test('Community recognition frames (Alpha, Beta, Colaborador, Apoiador, Pioneiro) require verified recognition and never auto-grant', () => {
  assert.equal(COMMUNITY_RECOGNITION_CATEGORIES.length >= 5, true);
  assert.equal(COMMUNITY_PROFILE_FRAMES.length, 5);

  const freshUser = resolveProfileFrameInventory({
    xp: 0,
    unlockedAchievementIds: [],
    specialRecognitionIds: undefined,
    currentRankingPosition: null,
  });
  assert.equal(freshUser.countsByCategory.comunidade.unlocked, 0);

  const alphaUser = resolveProfileFrameInventory({
    xp: 0,
    unlockedAchievementIds: [],
    specialRecognitionIds: ['ach-dev-alpha-tester', 'ach-dev-early-supporter'],
    currentRankingPosition: null,
  });
  assert.equal(alphaUser.unlockedFrameIds.includes('frame:community:alpha'), true);
  assert.equal(alphaUser.unlockedFrameIds.includes('frame:community:supporter'), true);
  assert.equal(alphaUser.unlockedFrameIds.includes('frame:community:beta'), false);
});

test('Future subscriber frames are structured cleanly in catalog but strictly locked and rejected client-side', () => {
  assert.equal(FUTURE_SUBSCRIBER_PROFILE_FRAMES.length >= 2, true);
  for (const subFrame of FUTURE_SUBSCRIBER_PROFILE_FRAMES) {
    assert.equal(subFrame.isFutureSubscriber, true);
    assert.equal(isSafeEquippedFrameId(subFrame.id), false);
  }

  const inv = resolveProfileFrameInventory({
    xp: 300_000,
    unlockedAchievementIds: ACHIEVEMENT_PROFILE_FRAMES.map((f) => f.requiredAchievementId ?? ''),
    specialRecognitionIds: COMMUNITY_PROFILE_FRAMES.flatMap((f) => f.requiredRecognitionIds ?? []),
    currentRankingPosition: 1,
  });
  for (const subFrame of FUTURE_SUBSCRIBER_PROFILE_FRAMES) {
    assert.equal(inv.unlockedFrameIds.includes(subFrame.id), false);
  }
});

test('Dynamic ranking frames activate strictly on real position, auto-deactivate on drop with permanent fallback, and never revoke permanent frames', () => {
  assert.equal(DYNAMIC_RANKING_PROFILE_FRAMES.length, 5);

  // Position #1 unlocks all 5 dynamic frames
  const pos1Inv = resolveProfileFrameInventory({
    xp: 25_000,
    unlockedAchievementIds: [],
    specialRecognitionIds: [],
    currentRankingPosition: 1,
  });
  assert.equal(pos1Inv.unlockedFrameIds.includes('frame:ranking:rank1'), true);
  assert.equal(pos1Inv.unlockedFrameIds.includes('frame:ranking:top3'), true);
  assert.equal(pos1Inv.unlockedFrameIds.includes('frame:ranking:top100'), true);

  const equippedAtPos1 = resolveEffectiveProfileFrame({
    equippedFrameId: 'frame:ranking:rank1',
    fallbackPermanentFrameId: 'frame:rank:ouro_4',
    inventory: pos1Inv,
    currentRankingPosition: 1,
  });
  assert.equal(equippedAtPos1.activeFrame?.id, 'frame:ranking:rank1');
  assert.equal(equippedAtPos1.dynamicFrameExpired, false);

  // Drops to #12 -> loses #1, Top 3, Top 10; auto-deactivates cleanly back to permanent fallback
  const pos12Inv = resolveProfileFrameInventory({
    xp: 25_000,
    unlockedAchievementIds: [],
    specialRecognitionIds: [],
    currentRankingPosition: 12,
  });
  assert.equal(pos12Inv.unlockedFrameIds.includes('frame:ranking:rank1'), false);
  assert.equal(pos12Inv.unlockedFrameIds.includes('frame:ranking:top50'), true);
  // Permanent rank frame remains unlocked!
  assert.equal(pos12Inv.unlockedFrameIds.includes('frame:rank:ouro_4'), true);

  const afterDrop = resolveEffectiveProfileFrame({
    equippedFrameId: 'frame:ranking:rank1',
    fallbackPermanentFrameId: 'frame:rank:ouro_4',
    inventory: pos12Inv,
    currentRankingPosition: 12,
  });
  assert.equal(afterDrop.dynamicFrameExpired, true);
  assert.equal(afterDrop.fallbackApplied, true);
  assert.equal(afterDrop.activeFrame?.id, 'frame:rank:ouro_4');

  // Discreet position badges (upgraded to TOP N in v0.6.7)
  assert.equal(formatRankingPositionBadge(1)?.label, 'TOP 1');
  assert.equal(formatRankingPositionBadge(100)?.label, 'TOP 100');
  assert.equal(formatRankingPositionBadge(101), null);
  assert.equal(formatRankingPositionBadge(null), null);
});

test('Public leaderboard frame validation blocks forged frames (subscriber, unearned rank, unearned top position)', () => {
  assert.equal(
    resolvePublicLeaderboardFrame({
      equippedFrameId: 'frame:subscriber:ouro_editorial',
      xp: 300_000,
      position: 1,
    }),
    null,
  );
  assert.equal(
    resolvePublicLeaderboardFrame({
      equippedFrameId: 'frame:rank:mestre_1',
      xp: 100,
      position: 50,
    }),
    null,
  );
  assert.equal(
    resolvePublicLeaderboardFrame({
      equippedFrameId: 'frame:ranking:rank1',
      xp: 200_000,
      position: 2,
    }),
    null,
  );
  assert.equal(
    resolvePublicLeaderboardFrame({
      equippedFrameId: 'frame:ranking:top3',
      xp: 200_000,
      position: 2,
    })?.id,
    'frame:ranking:top3',
  );
});

// ============================================================================
// 2. BUG REPORTS, ASYNC SUPPORT, SERVICE RATING & APP REVIEW GUARDS
// ============================================================================

test('Support service rating is strictly blocked before staff reply and conclusion', () => {
  assert.equal(
    canRateSupportTicket({ status: 'recebido', staffReplyCount: 0, firstStaffReplyAtIso: null }),
    false,
  );
  assert.equal(
    canRateSupportTicket({
      status: 'em_atendimento',
      staffReplyCount: 2,
      firstStaffReplyAtIso: '2026-12-30T10:00:00.000Z',
    }),
    false,
  );
  assert.equal(
    canRateSupportTicket({ status: 'concluido', staffReplyCount: 0, firstStaffReplyAtIso: null }),
    false,
  );
  assert.equal(
    canRateSupportTicket({
      status: 'concluido',
      staffReplyCount: 1,
      firstStaffReplyAtIso: '2026-12-30T10:00:00.000Z',
    }),
    true,
  );
});

test('General App Review prompt never interrupts study, honors snooze/dismiss/rated, and enforces balanced max 3 reasons', () => {
  const nowMs = Date.parse('2026-12-30T12:00:00.000Z');

  // Blocked outside calm home context
  assert.equal(
    shouldShowAppReviewPrompt({
      isCalmHomeContext: false,
      activeStudyDaysCount: 5,
      completedActivitiesCount: 10,
      nowMs,
    }),
    false,
  );

  // Blocked for brand new user
  assert.equal(
    shouldShowAppReviewPrompt({
      isCalmHomeContext: true,
      activeStudyDaysCount: 1,
      completedActivitiesCount: 1,
      nowMs,
    }),
    false,
  );

  // Eligible in calm home context with real usage
  assert.equal(
    shouldShowAppReviewPrompt({
      isCalmHomeContext: true,
      activeStudyDaysCount: 3,
      completedActivitiesCount: 4,
      nowMs,
    }),
    true,
  );

  // Snoozed respects cooldown window
  const snoozed = buildSnoozedAppReviewPromptState(undefined, nowMs);
  assert.equal(
    shouldShowAppReviewPrompt({
      promptState: snoozed,
      isCalmHomeContext: true,
      activeStudyDaysCount: 5,
      completedActivitiesCount: 10,
      nowMs: nowMs + 3 * 86_400_000,
    }),
    false,
  );

  // Dismissed forever never returns
  const dismissed = buildDismissedAppReviewPromptState(undefined, nowMs);
  assert.equal(
    shouldShowAppReviewPrompt({
      promptState: dismissed,
      isCalmHomeContext: true,
      activeStudyDaysCount: 50,
      completedActivitiesCount: 100,
      nowMs: nowMs + 365 * 86_400_000,
    }),
    false,
  );

  // Already rated never returns
  const rated = buildRatedAppReviewPromptState(undefined, nowMs);
  assert.equal(
    shouldShowAppReviewPrompt({
      promptState: rated,
      isCalmHomeContext: true,
      activeStudyDaysCount: 50,
      completedActivitiesCount: 100,
      nowMs: nowMs + 365 * 86_400_000,
    }),
    false,
  );

  // Balanced positive & critical reasons, strictly capped at 3
  assert.equal(APP_REVIEW_REASONS.some((r) => r.sentiment === 'positivo'), true);
  assert.equal(APP_REVIEW_REASONS.some((r) => r.sentiment === 'critico'), true);
  const sanitized = sanitizeAppReviewReasons([
    'facilidade_uso',
    'dificuldade_uso',
    'problemas_encontrados',
    'qualidade_estudos',
    'invalid_id',
  ]);
  assert.equal(sanitized.length, MAX_APP_REVIEW_REASONS);
});

test('Bug, Support and App Review analytics return honest null/INDISPONÍVEL when empty and exact numbers with real data', () => {
  const emptyBugs = computeBugReportsAnalytics([]);
  assert.equal(emptyBugs.avgResolutionHours, null);
  assert.equal(formatDurationHoursLabel(emptyBugs.avgResolutionHours), 'INDISPONÍVEL');

  const sampleBug: BugReportRecord = {
    id: 'bug_1',
    ownerUid: 'u1',
    reporterName: 'Lucas',
    module: 'biblia',
    category: 'erro_visual',
    title: 'Alinhamento no capítulo',
    description: 'Detalhes reais do bug reportado.',
    evidenceNote: '',
    status: 'resolvido',
    priority: 'media',
    technicalMeta: {
      appVersion: '0.6.3',
      module: 'biblia',
      viewport: '390x844',
      platformSummary: 'Mobile · Android',
      online: true,
      capturedAtIso: '2026-12-30T08:00:00.000Z',
    },
    publicResolutionNote: 'Corrigido.',
    createdAtIso: '2026-12-30T08:00:00.000Z',
    updatedAtIso: '2026-12-30T12:00:00.000Z',
    resolvedAtIso: '2026-12-30T12:00:00.000Z',
    lastUpdatedByUid: 'admin1',
    lastUpdatedByName: 'Admin',
  };
  const bugStats = computeBugReportsAnalytics([sampleBug]);
  assert.equal(bugStats.avgResolutionHours, 4);
  assert.equal(bugStats.resolvedCount, 1);

  const emptySupport = computeSupportAnalytics([]);
  assert.equal(emptySupport.avgFirstResponseHours, null);
  assert.equal(emptySupport.avgResolutionHours, null);
  assert.equal(emptySupport.satisfaction.averageStars, null);

  const sampleTicket: SupportTicketRecord = {
    id: 'sup_1',
    ownerUid: 'u1',
    requesterName: 'Lucas',
    category: 'conta_perfil',
    subject: 'Dúvida sobre moldura',
    message: 'Como equipar moldura permanente?',
    status: 'concluido',
    priority: 'baixa',
    appVersion: '0.6.3',
    staffReplyCount: 1,
    userReplyCount: 0,
    lastReplyRole: 'staff',
    lastReplyAtIso: '2026-12-30T10:00:00.000Z',
    firstStaffReplyAtIso: '2026-12-30T10:00:00.000Z',
    resolvedAtIso: '2026-12-30T14:00:00.000Z',
    assignedStaffUid: 'staff1',
    assignedStaffName: 'Atendente Maria',
    userUnreadUpdate: false,
    serviceRating: {
      stars: 5,
      comment: 'Muito claro!',
      reasonTags: ['clareza'],
      ratedAtIso: '2026-12-30T15:00:00.000Z',
      updatedAtIso: '2026-12-30T15:00:00.000Z',
    },
    createdAtIso: '2026-12-30T08:00:00.000Z',
    updatedAtIso: '2026-12-30T15:00:00.000Z',
  };
  const supStats = computeSupportAnalytics([sampleTicket]);
  assert.equal(supStats.avgFirstResponseHours, 2);
  assert.equal(supStats.avgResolutionHours, 6);
  assert.equal(supStats.satisfaction.averageStars, 5);

  const sampleReviews: AppReviewRecord[] = [
    {
      uid: 'u1',
      reviewerName: 'Lucas',
      stars: 5,
      reasons: ['qualidade_estudos'],
      comment: 'Excelente profundidade bíblica.',
      appVersion: '0.6.3',
      createdAtIso: '2026-12-30T10:00:00.000Z',
      updatedAtIso: '2026-12-30T10:00:00.000Z',
    },
    {
      uid: 'u2',
      reviewerName: 'Ana',
      stars: 3,
      reasons: ['dificuldade_uso'],
      comment: '',
      appVersion: '0.6.3',
      createdAtIso: '2026-12-30T11:00:00.000Z',
      updatedAtIso: '2026-12-30T11:00:00.000Z',
    },
  ];
  const revStats = computeAppReviewsAnalytics(sampleReviews, 10);
  assert.equal(revStats.averageStars, 4);
  assert.equal(revStats.commentsCount, 1);
  assert.equal(revStats.participationRatePercent, 20);
});

test('RBAC support_attendant role strictly scopes permissions to bugs & support without admin escalation', () => {
  assert.equal(ALL_ADMIN_PERMISSIONS.length, 29);
  const attendantAccess: AdminAccessState = {
    isAdmin: true,
    checked: true,
    source: 'firestore_admins',
    verifiedAtIso: '2026-12-30T10:00:00.000Z',
    role: 'support_attendant',
    permissions: [...ADMIN_ROLE_DEFINITIONS.support_attendant.permissions],
  };
  assert.equal(hasAdminPermission(attendantAccess, 'bugs:view'), true);
  assert.equal(hasAdminPermission(attendantAccess, 'bugs:manage'), true);
  assert.equal(hasAdminPermission(attendantAccess, 'support:view'), true);
  assert.equal(hasAdminPermission(attendantAccess, 'support:manage'), true);
  assert.equal(hasAdminPermission(attendantAccess, 'finance:view'), false);
  assert.equal(hasAdminPermission(attendantAccess, 'finance:manage'), false);
  assert.equal(hasAdminPermission(attendantAccess, 'settings:manage'), false);
  assert.equal(hasAdminPermission(attendantAccess, 'permissions:manage'), false);
  assert.equal(hasAdminPermission(attendantAccess, 'users:manage_xp'), false);
});
