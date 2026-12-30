import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeInteractiveTooltipPosition,
  hasExceededLongPressDrag,
  INTERACTIVE_ICON_MAX_DRAG_PX,
} from './interactiveIconTooltip';
import {
  __resetModalStackForTests,
  dispatchTopModalEscape,
  getActiveModalStackDepth,
  getModalStackZIndex,
  isTopMostModal,
  registerModalInStack,
  unregisterModalFromStack,
} from './modalStack';
import {
  ALL_PROFILE_FRAMES,
  getProfileFrameById,
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
} from './profileFrames';
import { buildProfileShareInput, buildRankingShareInput } from './shareBuilders';
import { createInitialState } from '../engine/storage';
import { resolveProfileAvatar } from './profileIdentity';
import type { PublicLeaderboardEntry, RankingMedal } from './leaderboard';

const TOP1_MEDAL: RankingMedal = {
  id: 'pos_1',
  label: '1º Lugar',
  shortLabel: '#1',
  tier: 'top_3',
  description: 'Líder do Ranking Global',
  minPosition: 1,
  maxPosition: 1,
};

test('interactiveIconTooltip: drag tolerance distinguishes steady long-press from scroll/drag', () => {
  assert.equal(hasExceededLongPressDrag(100, 200, 104, 205), false);
  assert.equal(
    hasExceededLongPressDrag(100, 200, 100 + INTERACTIVE_ICON_MAX_DRAG_PX, 200),
    false,
  );
  assert.equal(
    hasExceededLongPressDrag(100, 200, 100 + INTERACTIVE_ICON_MAX_DRAG_PX + 1, 200),
    true,
  );
  assert.equal(hasExceededLongPressDrag(100, 200, 108, 209), true);
});

test('interactiveIconTooltip: clamps horizontally and flips to bottom near top edge', () => {
  const topLeft = computeInteractiveTooltipPosition({
    anchor: { left: 8, top: 12, width: 36, height: 36 },
    tooltipWidth: 210,
    tooltipHeight: 40,
    viewport: { width: 390, height: 844 },
    preferredPlacement: 'top',
  });
  assert.equal(topLeft.placement, 'bottom');
  assert.ok(topLeft.left >= 12, `expected left >= 12, got ${topLeft.left}`);
  assert.ok(topLeft.left + 210 <= 390 - 12);

  const rightEdge = computeInteractiveTooltipPosition({
    anchor: { left: 342, top: 320, width: 40, height: 40 },
    tooltipWidth: 220,
    tooltipHeight: 38,
    viewport: { width: 390, height: 844 },
    preferredPlacement: 'top',
  });
  assert.equal(rightEdge.placement, 'top');
  assert.ok(rightEdge.left + 220 <= 390 - 12);
  assert.ok(rightEdge.arrowOffsetX >= 14 && rightEdge.arrowOffsetX <= 220 - 14);
});

test('modalStack: allocates ascending z-index and dispatches Escape only to the top-most modal', () => {
  __resetModalStackForTests();
  const closed: string[] = [];

  const firstZ = registerModalInStack('modal-1', () => closed.push('first'));
  const secondZ = registerModalInStack('modal-2', () => closed.push('second'));
  registerModalInStack('modal-3', () => closed.push('third'));
  const thirdZ = getModalStackZIndex('modal-3', 120);

  assert.equal(getActiveModalStackDepth(), 3);
  assert.ok(secondZ > firstZ, 'second modal must stack above first');
  assert.ok(thirdZ >= 120 && thirdZ > secondZ);
  assert.equal(isTopMostModal('modal-1'), false);
  assert.equal(isTopMostModal('modal-2'), false);
  assert.equal(isTopMostModal('modal-3'), true);

  assert.equal(dispatchTopModalEscape(), true);
  assert.deepEqual(closed, ['third']);

  unregisterModalFromStack('modal-3');
  assert.equal(isTopMostModal('modal-2'), true);
  assert.equal(dispatchTopModalEscape(), true);
  assert.deepEqual(closed, ['third', 'second']);

  unregisterModalFromStack('modal-2');
  unregisterModalFromStack('modal-1');
  assert.equal(getActiveModalStackDepth(), 0);
  assert.equal(dispatchTopModalEscape(), false);
});

test('ornamental frames catalog preserves all 86 frames (incl. DOADOR, Atividade, História) with valid artistic ornament specs', () => {
  assert.equal(ALL_PROFILE_FRAMES.length, 86);
  const styles = new Set<string>();
  for (const frame of ALL_PROFILE_FRAMES) {
    assert.ok(frame.palette.primary.startsWith('#'));
    assert.ok(frame.palette.secondary.startsWith('#'));
    assert.ok(frame.palette.accent.startsWith('#'));
    assert.ok(frame.ornamentLevel >= 1 && frame.ornamentLevel <= 6);
    styles.add(frame.ornamentStyle);
    assert.equal(getProfileFrameById(frame.id)?.id, frame.id);
  }
  assert.ok(styles.size >= 8, `expected rich diversity of ornament styles, got ${styles.size}`);
});

test('share cards propagate valid equipped frames and block future subscriber/invalid/anonymous frames', () => {
  const baseState = createInitialState();
  baseState.profile.name = 'Lucas Almeida';
  baseState.xp = 200000; // Mestre I unlocked
  baseState.profile.equippedFrameId = 'frame:rank:mestre_1';

  const inventory = resolveProfileFrameInventory({
    xp: baseState.xp,
    unlockedAchievementIds: baseState.unlockedAchievementIds,
    specialRecognitionIds: baseState.specialRecognitionIds,
    persistedUnlockedFrameIds: baseState.unlockedFrameIds,
    currentRankingPosition: 1,
  });

  const mestreFrame = resolveEffectiveProfileFrame({
    equippedFrameId: baseState.profile.equippedFrameId,
    fallbackPermanentFrameId: null,
    inventory,
    currentRankingPosition: 1,
  });
  assert.equal(mestreFrame.activeFrameId, 'frame:rank:mestre_1');

  const top1Entry: PublicLeaderboardEntry = {
    position: 1,
    displayName: 'Lucas Almeida',
    avatar: resolveProfileAvatar('scroll-gold'),
    photoUrl: null,
    equippedFrameId: 'frame:ranking:rank1',
    isAnonymous: false,
    isCurrentUser: true,
    xp: 200000,
    rankBadgeLabel: 'Cat. 8/8',
    rankTitle: 'Mestre I',
    tier: 'top_3',
    currentMedal: TOP1_MEDAL,
    bestMedal: TOP1_MEDAL,
    bestPosition: 1,
    createdAtIso: '2026-01-15T12:00:00.000Z',
    joinedDateLabel: '15/01/2026',
    accountAgeLabel: '11 meses',
    accountAgeDays: 340,
    publicStats: {
      readChapters: 42,
      completedLessons: 18,
      achievements: 30,
      streakDays: 14,
      studyDays: 20,
    },
    featuredAchievementIds: [],
  };

  const profileShare = buildProfileShareInput({
    state: baseState,
    displayName: 'Lucas Almeida',
    rankingEntry: top1Entry,
  });
  assert.equal(profileShare.visualData?.avatarFrameId, 'frame:rank:mestre_1');
  assert.equal(profileShare.visualData?.avatarRankingPosition, 1);

  // Blocked future subscriber frame must never reach Share Card
  const blockedState = createInitialState();
  blockedState.profile.name = 'Lucas Almeida';
  blockedState.xp = 200000;
  blockedState.profile.equippedFrameId = 'frame:subscriber:ouro-imperial';
  blockedState.profile.hideRankingBadgeOnProfile = true;

  const blockedShare = buildProfileShareInput({
    state: blockedState,
    rankingEntry: top1Entry,
  });
  assert.equal(blockedShare.visualData?.avatarFrameId, null);
  assert.equal(blockedShare.visualData?.avatarRankingPosition, null);

  // Ranking share respects anonymity and blocks ranking badge/frame
  const anonEntry: PublicLeaderboardEntry = {
    ...top1Entry,
    displayName: 'Perfil anônimo',
    position: 4,
    tier: 'top_9',
    isAnonymous: true,
    isCurrentUser: false,
    equippedFrameId: 'frame:ranking:top10',
  };
  const anonRankingShare = buildRankingShareInput(anonEntry);
  assert.equal(anonRankingShare.visualData?.avatarFrameId, null);
  assert.equal(anonRankingShare.visualData?.avatarRankingPosition, null);

  // Public Top #1 entry propagates verified dynamic frame and position
  const publicRankingShare = buildRankingShareInput(top1Entry);
  assert.equal(publicRankingShare.visualData?.avatarFrameId, 'frame:ranking:rank1');
  assert.equal(publicRankingShare.visualData?.avatarRankingPosition, 1);
});
