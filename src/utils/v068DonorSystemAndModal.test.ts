import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildDeterministicDonationDocId,
  computeCumulativeVerifiedDonationsCents,
  DONOR_ACHIEVEMENT_IDS,
  DONOR_TIER_BY_LEVEL,
  DONOR_TIERS,
  formatBrlFromCents,
  getDonorTierSpec,
  hasVerifiedDonorRecognitionForLevel,
  LEGACY_DONOR_ACHIEVEMENT_ID,
  LEGACY_DONOR_FRAME_ID,
  normalizeDonationProviderRef,
  parseBrlInputToCents,
  reconcileDonorAwardIds,
  resolveDonorLevelFromTotalCents,
  resolveNextDonorTier,
  resolveUnlockedDonorAchievementIds,
  resolveUnlockedDonorFrameIds,
} from '../config/donorTiers';
import { ALL_ACHIEVEMENTS, DEV_COMMUNITY_ACHIEVEMENT_IDS } from '../data/achievementsData';
import { evaluateAllAchievementIds } from '../data/achievementsData';
import { createInitialState } from '../engine/storage';
import { mergeTeolearnStates } from '../services/conflictResolver';
import {
  ALL_PROFILE_FRAMES,
  DONOR_PROFILE_FRAMES,
  getProfileFrameById,
  isSafeEquippedFrameId,
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
} from './profileFrames';
import { buildProfileShareInput } from './shareBuilders';

const ROOT = process.cwd();

test('v0.6.8 #1: 10 progressive donor tiers have exact BRL centavo thresholds, distinct metadata, and legacy Lv1 compatibility', () => {
  assert.equal(DONOR_TIERS.length, 10);
  const expectedThresholdsCents = [
    100, // I: R$ 1
    2000, // II: R$ 20
    5000, // III: R$ 50
    10000, // IV: R$ 100
    20000, // V: R$ 200
    50000, // VI: R$ 500
    100000, // VII: R$ 1.000
    200000, // VIII: R$ 2.000
    500000, // IX: R$ 5.000
    1000000, // X: R$ 10.000
  ];

  const frameIds = new Set<string>();
  const achIds = new Set<string>();
  const iconKeys = new Set<string>();
  const frameNames = new Set<string>();
  const primaries = new Set<string>();

  DONOR_TIERS.forEach((tier, idx) => {
    assert.equal(tier.level, idx + 1);
    assert.equal(tier.minAmountCents, expectedThresholdsCents[idx]);
    assert.equal(getDonorTierSpec(tier.level)?.tierKey, tier.tierKey);
    assert.equal(DONOR_TIER_BY_LEVEL.get(tier.level)?.frameId, tier.frameId);
    frameIds.add(tier.frameId);
    achIds.add(tier.achievementId);
    iconKeys.add(tier.achievementIcon);
    frameNames.add(tier.frameName);
    primaries.add(tier.palette.primary);
  });

  // All 10 frames, achievements, icon keys, names, and primary tones are strictly unique
  assert.equal(frameIds.size, 10);
  assert.equal(achIds.size, 10);
  assert.equal(iconKeys.size, 10);
  assert.equal(frameNames.size, 10);
  assert.equal(primaries.size, 10);

  // Backward compatibility with v0.6.5 Level 1 donor recognition
  assert.equal(DONOR_TIERS[0].achievementId, LEGACY_DONOR_ACHIEVEMENT_ID);
  assert.equal(DONOR_TIERS[0].frameId, LEGACY_DONOR_FRAME_ID);
  assert.equal(DONOR_TIERS[0].label, 'Doador I');
  assert.equal(DONOR_TIERS[9].label, 'Doador X');
});

test('v0.6.8 #2: exact integer centavo boundary conditions resolve donor levels 0..10 accurately without rounding drift', () => {
  const cases: Array<[number, number]> = [
    [0, 0],
    [99, 0],
    [100, 1],
    [1999, 1],
    [2000, 2],
    [4999, 2],
    [5000, 3],
    [9999, 3],
    [10000, 4],
    [19999, 4],
    [20000, 5],
    [49999, 5],
    [50000, 6],
    [99999, 6],
    [100000, 7],
    [199999, 7],
    [200000, 8],
    [499999, 8],
    [500000, 9],
    [999999, 9],
    [1000000, 10],
    [2500000, 10],
  ];

  for (const [cents, expectedLevel] of cases) {
    assert.equal(
      resolveDonorLevelFromTotalCents(cents),
      expectedLevel,
      `Expected ${cents} centavos to resolve level ${expectedLevel}`,
    );
  }

  assert.equal(parseBrlInputToCents('19,99'), 1999);
  assert.equal(parseBrlInputToCents('R$ 1.000,50'), 100050);
  assert.equal(parseBrlInputToCents('0'), null);
  assert.equal(parseBrlInputToCents('-10'), null);
  assert.equal(parseBrlInputToCents('abc'), null);
  assert.equal(formatBrlFromCents(1999), 'R$\u00a019,99');

  const nextFrom100 = resolveNextDonorTier(100);
  assert.equal(nextFrom100.nextTier?.level, 2);
  assert.equal(nextFrom100.remainingCents, 1900);

  const nextFromMax = resolveNextDonorTier(1000000);
  assert.equal(nextFromMax.nextTier, null);
  assert.equal(nextFromMax.remainingCents, 0);
  assert.equal(nextFromMax.progressPercent, 100);
});

test('v0.6.8 #3: multi-transaction cumulative total, providerRef deduplication, and refund/revocation reconciliation', () => {
  // Multiple verified donations accumulate, duplicates by providerRef are ignored, pending/refunded/revoked ignored
  const ledger = [
    { amountCents: 1000, status: 'verified' as const, providerRef: 'PIX-2026-001' }, // R$ 10
    { amountCents: 1000, status: 'verified' as const, providerRef: ' pix-2026-001 ' }, // duplicate ref -> ignored!
    { amountCents: 4000, status: 'verified' as const, providerRef: 'PIX-2026-002' }, // +R$ 40 -> total R$ 50 (Level 3)
    { amountCents: 50000, status: 'pending' as const, providerRef: 'PIX-PENDING' }, // ignored
    { amountCents: 500000, status: 'refunded' as const, providerRef: 'PIX-REFUND' }, // ignored
    { amountCents: 500000, status: 'revoked' as const, providerRef: 'PIX-REVOKE' }, // ignored
  ];

  const totalCents = computeCumulativeVerifiedDonationsCents(ledger);
  assert.equal(totalCents, 5000);
  const reached = resolveDonorLevelFromTotalCents(totalCents);
  assert.equal(reached, 3);

  // Deterministic doc ID collisions protect Firestore writes from same transaction ref
  assert.equal(
    buildDeterministicDonationDocId('  PIX-2026-001 '),
    buildDeterministicDonationDocId('pix-2026-001'),
  );
  assert.notEqual(
    buildDeterministicDonationDocId('PIX-2026-001'),
    buildDeterministicDonationDocId('PIX-2026-002'),
  );
  assert.equal(normalizeDonationProviderRef('  PIX   001  '), 'pix 001');

  // Legacy verified doc without amountCents defaults cleanly to 100 centavos (Doador I)
  assert.equal(
    computeCumulativeVerifiedDonationsCents([{ status: 'verified', providerRef: 'legacy-v065' }]),
    100,
  );

  // Reconciling awards keeps non-donor community badges intact on both upgrade and refund downgrade
  const existingCommunityAndOldDonor = [
    'ach-dev-alpha-tester',
    'ach-dev-pioneer',
    'ach-dev-donor-supporter',
    'ach-dev-donor-l2',
    'ach-dev-donor-l3',
    'ach-dev-donor-l4',
    'ach-dev-donor-l5',
  ];
  const afterRefundToLevel1 = reconcileDonorAwardIds(existingCommunityAndOldDonor, 1);
  assert.equal(afterRefundToLevel1.includes('ach-dev-alpha-tester'), true);
  assert.equal(afterRefundToLevel1.includes('ach-dev-pioneer'), true);
  assert.equal(afterRefundToLevel1.includes('ach-dev-donor-supporter'), true);
  assert.equal(afterRefundToLevel1.includes('ach-dev-donor-l2'), false);
  assert.equal(afterRefundToLevel1.includes('ach-dev-donor-l5'), false);

  const afterFullRevoke = reconcileDonorAwardIds(afterRefundToLevel1, 0);
  assert.deepEqual(afterFullRevoke, ['ach-dev-alpha-tester', 'ach-dev-pioneer']);
});

test('v0.6.8 #4: 10 donor achievements grant 0 XP, unlock cumulatively/cascadingly, and never auto-unlock', () => {
  const donorAchDefs = ALL_ACHIEVEMENTS.filter((a) => DONOR_ACHIEVEMENT_IDS.includes(a.id));
  assert.equal(donorAchDefs.length, 10);

  for (const def of donorAchDefs) {
    assert.equal(def.xpReward, 0, `${def.id} must grant 0 XP`);
    assert.ok(typeof def.donorLevel === 'number' && def.donorLevel >= 1 && def.donorLevel <= 10);
    assert.ok(def.iconKey && def.iconKey.length > 0);
    assert.ok(DEV_COMMUNITY_ACHIEVEMENT_IDS.includes(def.id));
  }

  // Fresh user with 0 verified recognition unlocks NONE of the 10 donor achievements
  const fresh = createInitialState();
  const unlockedFresh = evaluateAllAchievementIds(fresh, {});
  for (const id of DONOR_ACHIEVEMENT_IDS) {
    assert.equal(unlockedFresh.includes(id), false, `${id} must never auto-unlock`);
  }

  // Having only highest tier ID (or cascaded IDs) unlocks all levels <= reachedLevel cleanly
  const withL5 = createInitialState();
  withL5.specialRecognitionIds = resolveUnlockedDonorAchievementIds(5);
  const unlockedL5 = evaluateAllAchievementIds(withL5, {});
  for (let lv = 1; lv <= 5; lv += 1) {
    assert.equal(
      unlockedL5.includes(DONOR_TIERS[lv - 1].achievementId),
      true,
      `Level ${lv} achievement must unlock when Doador V is verified`,
    );
  }
  for (let lv = 6; lv <= 10; lv += 1) {
    assert.equal(unlockedL5.includes(DONOR_TIERS[lv - 1].achievementId), false);
  }
});

test('v0.6.8 #5: 10 distinct ornamental donor frames cascade securely, block client forgery, and render clean share inputs', () => {
  assert.equal(DONOR_PROFILE_FRAMES.length, 10);
  const levels = new Set(DONOR_PROFILE_FRAMES.map((f) => f.donorLevel));
  assert.equal(levels.size, 10, 'Each of the 10 donor frames must map to a unique donorLevel 1..10');
  const geomSrc = fs.readFileSync(path.join(ROOT, 'src/components/DonorFrameGeometry.tsx'), 'utf8');
  assert.ok(geomSrc.includes('getDonorCardBorderSpec'), 'DonorFrameGeometry must provide structural border specs across I..X');

  for (const tier of DONOR_TIERS) {
    const frame = getProfileFrameById(tier.frameId);
    assert.ok(frame, `Missing frame for ${tier.tierKey}`);
    assert.equal(frame.category, 'doador');
    assert.equal(frame.donorLevel, tier.level);
    assert.equal(frame.isPermanent, true);
    assert.equal(frame.isDynamic, false);
    assert.equal(isSafeEquippedFrameId(frame.id), true);
  }

  // Forged persistedUnlockedFrameIds MUST NOT unlock any donor frame without verified specialRecognitionIds
  const forged = resolveProfileFrameInventory({
    xp: 500000,
    specialRecognitionIds: [],
    persistedUnlockedFrameIds: DONOR_TIERS.map((t) => t.frameId),
    currentRankingPosition: 1,
  });
  assert.equal(forged.countsByCategory.doador.unlocked, 0);

  // Verified Level 6 unlocks levels 1..6 and blocks 7..10
  const recognitionsL6 = resolveUnlockedDonorAchievementIds(6);
  const invL6 = resolveProfileFrameInventory({
    xp: 1200,
    specialRecognitionIds: recognitionsL6,
    currentRankingPosition: null,
  });
  assert.equal(invL6.countsByCategory.doador.unlocked, 6);
  assert.equal(invL6.countsByCategory.doador.total, 10);
  for (const fId of resolveUnlockedDonorFrameIds(6)) {
    assert.equal(invL6.unlockedFrameIds.includes(fId), true);
  }
  assert.equal(invL6.unlockedFrameIds.includes(DONOR_TIERS[6].frameId), false);
  assert.equal(hasVerifiedDonorRecognitionForLevel(new Set(recognitionsL6), 6), true);
  assert.equal(hasVerifiedDonorRecognitionForLevel(new Set(recognitionsL6), 7), false);

  // Refund downgrade strips now-revoked equipped frame automatically via resolveEffectiveProfileFrame
  const invAfterRefundToL2 = resolveProfileFrameInventory({
    xp: 1200,
    specialRecognitionIds: resolveUnlockedDonorAchievementIds(2),
    currentRankingPosition: null,
  });
  const effectiveAfterRefund = resolveEffectiveProfileFrame({
    equippedFrameId: DONOR_TIERS[5].frameId, // was L6
    inventory: invAfterRefundToL2,
    rankingStatusResolved: true,
  });
  assert.equal(effectiveAfterRefund.activeFrameId, null);

  // Share Card input carries equipped Doador X frame cleanly
  const shareState = createInitialState();
  shareState.xp = 35420;
  shareState.specialRecognitionIds = resolveUnlockedDonorAchievementIds(10);
  shareState.profile.name = 'Doador Teste';
  shareState.profile.equippedFrameId = DONOR_TIERS[9].frameId;
  const shareInput = buildProfileShareInput({
    state: shareState,
    displayName: 'Doador Teste',
    avatarId: 'scroll-gold',
  });
  assert.equal(shareInput.visualData?.avatarFrameId, DONOR_TIERS[9].frameId);
  assert.ok(ALL_PROFILE_FRAMES.length >= 67);
});

test('v0.6.8 #6: Frame modal uses preview-only selection with APLICAR MUDANÇA beside CONCLUIR & App persists frame explicitly', () => {
  const modalSrc = fs.readFileSync(path.join(ROOT, 'src/components/ProfileFramesStudioModal.tsx'), 'utf8');
  assert.ok(modalSrc.includes('Aplicar mudança') && modalSrc.includes('uppercase'), 'Modal must label primary confirmation button APLICAR MUDANÇA');
  assert.ok(modalSrc.includes('Concluir'), 'Modal must keep CONCLUIR button');
  assert.ok(
    modalSrc.includes('previewFrameId !== equippedFrameId'),
    'APLICAR MUDANÇA must only show when a different frame is selected',
  );
  assert.ok(
    modalSrc.includes('Pré-visualização — não aplicada'),
    'Modal must clearly communicate preview-only status before applying',
  );
  assert.ok(
    modalSrc.includes('onApplyFrame'),
    'Modal must persist only on async onApplyFrame confirmation handler',
  );

  const profileSrc = fs.readFileSync(path.join(ROOT, 'src/components/ProfileModule.tsx'), 'utf8');
  assert.ok(
    profileSrc.includes('onSaveProfileFrame') && profileSrc.includes('handleApplyFrame'),
    'ProfileModule must pass explicit persistence handler',
  );

  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.ok(appSrc.includes('handleSaveProfileFrame'), 'App must implement dedicated handleSaveProfileFrame');
  assert.ok(appSrc.includes('fetchVerifiedDonorSummaryWithStatus'), 'App login sync must reconcile verified donor summary');
  assert.ok(appSrc.includes('reconcileDonorAwardIds'), 'App login sync must handle upgrades and refund revocations');

  // Verify conflictResolver preserves cleared/explicitly applied equippedFrameId cleanly
  const base = createInitialState();
  const local = createInitialState();
  local.profile.equippedFrameId = DONOR_TIERS[3].frameId;
  const remote = createInitialState();
  remote.profile.equippedFrameId = LEGACY_DONOR_FRAME_ID;
  const merged = mergeTeolearnStates(base, local, remote);
  assert.equal(merged.mergedState.profile.equippedFrameId, DONOR_TIERS[3].frameId);

  // Confirm NO payment gateway SDKs or checkout API calls exist
  const donorSvcSrc = fs.readFileSync(path.join(ROOT, 'src/services/donorRecognitionService.ts'), 'utf8');
  assert.equal(/from ['"].*(stripe|mercadopago|pagseguro|paypal)|loadStripe\(/i.test(donorSvcSrc), false);
  const rulesSrc = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
  assert.ok(rulesSrc.includes('amountCents') && rulesSrc.includes("data.currency == 'BRL'"));
  assert.ok(rulesSrc.includes('refunded') && rulesSrc.includes('revoked'));
});
