import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_PROFILE_FRAMES,
  DONOR_PROFILE_FRAMES,
  getProfileFrameById,
  isSafeEquippedFrameId,
  resolveEffectiveProfileFrame,
  resolveProfileFrameInventory,
  resolvePublicLeaderboardFrame,
} from './profileFrames';
import { DONOR_RECOGNITION_ACHIEVEMENT_ID } from '../data/achievementsData';
import { mergeTeolearnStates } from '../services/conflictResolver';
import { createInitialState } from '../engine/storage';

const ROOT_DIR = path.resolve(process.cwd());

test('Platina and Diamante rank frames have unmistakably distinct ornament styles and palettes', () => {
  const platina1 = getProfileFrameById('frame:rank:platina_1');
  const diamante1 = getProfileFrameById('frame:rank:diamante_1');
  assert.ok(platina1 && diamante1);
  assert.equal(platina1.ornamentStyle, 'platinum_chevron');
  assert.equal(diamante1.ornamentStyle, 'diamond_crystal');
  assert.notEqual(platina1.ornamentStyle, diamante1.ornamentStyle);
  assert.notEqual(platina1.palette.primary, diamante1.palette.primary);

  // Every Platina and Diamante division follows the distinct category style and escalates V -> I
  for (const div of [5, 4, 3, 2, 1] as const) {
    const p = getProfileFrameById(`frame:rank:platina_${div}`);
    const d = getProfileFrameById(`frame:rank:diamante_${div}`);
    assert.equal(p?.ornamentStyle, 'platinum_chevron');
    assert.equal(d?.ornamentStyle, 'diamond_crystal');
    assert.equal(p?.ornamentLevel, 6 - div);
    assert.equal(d?.ornamentLevel, 6 - div);
  }
});

test('DOADOR category exists with exclusive ornaments unlocked strictly via verified recognition', () => {
  assert.equal(DONOR_PROFILE_FRAMES.length, 10);
  const donorFrame = DONOR_PROFILE_FRAMES[0];
  assert.equal(donorFrame.id, 'frame:donor:patron');
  assert.equal(donorFrame.category, 'doador');
  assert.equal(donorFrame.ornamentStyle, 'donor_sanctuary');
  assert.equal(donorFrame.isPermanent, true);
  assert.equal(donorFrame.isDynamic, false);
  assert.equal(isSafeEquippedFrameId(donorFrame.id), true);
  assert.equal(isSafeEquippedFrameId('frame:subscriber:ouro_editorial'), false);
  assert.ok(donorFrame.requiredRecognitionIds?.includes(DONOR_RECOGNITION_ACHIEVEMENT_ID));

  // Client-forged persistedUnlockedFrameIds MUST NOT unlock DOADOR frame
  const forgedInventory = resolveProfileFrameInventory({
    xp: 200000,
    specialRecognitionIds: [],
    persistedUnlockedFrameIds: ['frame:donor:patron'],
    currentRankingPosition: 1,
  });
  assert.equal(forgedInventory.countsByCategory.doador.unlocked, 0);
  assert.equal(forgedInventory.unlockedFrameIds.includes('frame:donor:patron'), false);
  const forgedEffective = resolveEffectiveProfileFrame({
    equippedFrameId: 'frame:donor:patron',
    inventory: forgedInventory,
    rankingStatusResolved: true,
  });
  assert.equal(forgedEffective.activeFrameId, null);

  // Verified donation recognition unlocks DOADOR frame permanently and allows leaderboard display
  const verifiedInventory = resolveProfileFrameInventory({
    xp: 500,
    specialRecognitionIds: [DONOR_RECOGNITION_ACHIEVEMENT_ID],
    currentRankingPosition: null,
  });
  assert.equal(verifiedInventory.countsByCategory.doador.unlocked, 1);
  assert.equal(verifiedInventory.permanentUnlockedFrameIds.includes('frame:donor:patron'), true);
  const verifiedEffective = resolveEffectiveProfileFrame({
    equippedFrameId: 'frame:donor:patron',
    inventory: verifiedInventory,
    rankingStatusResolved: true,
  });
  assert.equal(verifiedEffective.activeFrameId, 'frame:donor:patron');
  assert.equal(
    resolvePublicLeaderboardFrame({
      equippedFrameId: 'frame:donor:patron',
      xp: 500,
      position: 50,
      isAnonymous: false,
    })?.id,
    'frame:donor:patron',
  );
  // Anonymous leaderboard entries never expose frames
  assert.equal(
    resolvePublicLeaderboardFrame({
      equippedFrameId: 'frame:donor:patron',
      xp: 500,
      position: 50,
      isAnonymous: true,
    }),
    null,
  );
});

test('rankingStatusResolved=false preserves equipped dynamic ranking frame without premature wipe', () => {
  const inventoryWithoutRank = resolveProfileFrameInventory({
    xp: 10000,
    currentRankingPosition: null,
  });

  // Async loading / unresolved session: keep active frame & do NOT mark expired
  const pending = resolveEffectiveProfileFrame({
    equippedFrameId: 'frame:ranking:top10',
    fallbackPermanentFrameId: 'frame:rank:ferro_5',
    inventory: inventoryWithoutRank,
    currentRankingPosition: null,
    rankingStatusResolved: false,
  });
  assert.equal(pending.activeFrameId, 'frame:ranking:top10');
  assert.equal(pending.dynamicFrameExpired, false);
  assert.equal(pending.fallbackApplied, false);

  // Once real ranking resolves outside Top 10: expire cleanly & fall back to permanent frame
  const resolvedOut = resolveEffectiveProfileFrame({
    equippedFrameId: 'frame:ranking:top10',
    fallbackPermanentFrameId: 'frame:rank:ferro_5',
    inventory: inventoryWithoutRank,
    currentRankingPosition: 42,
    rankingStatusResolved: true,
  });
  assert.equal(resolvedOut.dynamicFrameExpired, true);
  assert.equal(resolvedOut.fallbackApplied, true);
  assert.equal(resolvedOut.activeFrameId, 'frame:rank:ferro_5');
});

test('conflict resolution preserves equippedFrameId, explicit null, fallback, and unions unlockedFrameIds', () => {
  const base = createInitialState();
  base.profile.name = 'Ana';
  base.profile.equippedFrameId = 'frame:rank:ferro_5';
  base.profile.fallbackPermanentFrameId = 'frame:rank:ferro_5';
  base.unlockedFrameIds = ['frame:rank:ferro_5'];

  // Local device equipped Platina II + earned Ouro I
  const local = structuredClone(base);
  local.profile.equippedFrameId = 'frame:rank:platina_2';
  local.profile.fallbackPermanentFrameId = 'frame:rank:ouro_1';
  local.unlockedFrameIds = ['frame:rank:ferro_5', 'frame:rank:ouro_1'];

  // Remote device made an unrelated XP/frame unlock change
  const remote = structuredClone(base);
  remote.xp = 1500;
  remote.unlockedFrameIds = ['frame:rank:ferro_5', 'frame:rank:platina_2'];

  const merged = mergeTeolearnStates(base, local, remote);
  assert.equal(merged.mergedState.profile.equippedFrameId, 'frame:rank:platina_2');
  assert.equal(merged.mergedState.profile.fallbackPermanentFrameId, 'frame:rank:ouro_1');
  assert.ok(merged.mergedState.unlockedFrameIds?.includes('frame:rank:ouro_1'));
  assert.ok(merged.mergedState.unlockedFrameIds?.includes('frame:rank:platina_2'));

  // Explicit null ("Sem moldura") wins when changed locally against untouched remote frame
  const localClear = structuredClone(base);
  localClear.profile.equippedFrameId = null;
  localClear.profile.fallbackPermanentFrameId = null;
  const mergedClear = mergeTeolearnStates(base, localClear, remote);
  assert.equal(mergedClear.mergedState.profile.equippedFrameId, null);
  assert.equal(mergedClear.mergedState.profile.fallbackPermanentFrameId, null);
});

test('v0.6.5+ catalog total is 86 and regenerated TVK web/PWA icons exist with valid PNG sizes', () => {
  assert.equal(ALL_PROFILE_FRAMES.length, 86);

  const svg = fs.readFileSync(path.join(ROOT_DIR, 'public/icon.svg'), 'utf8');
  assert.ok(svg.includes('viewBox="0 0 1024 1024"'), 'public/icon.svg must use 1024x1024 master canvas');
  assert.ok(svg.includes('M 147 147'), 'public/icon.svg must contain the integrated TVK monogram path');
  assert.ok(svg.includes('#0A192E'), 'public/icon.svg must use official Tevok Navy');
  assert.ok(svg.includes('#D4AC33'), 'public/icon.svg must use official Tevok Gold');

  const pngExpectations = [
    { file: 'public/pwa-192x192.png', minBytes: 1500, width: 192, height: 192 },
    { file: 'public/pwa-512x512.png', minBytes: 5000, width: 512, height: 512 },
    { file: 'public/pwa-maskable-512x512.png', minBytes: 5000, width: 512, height: 512 },
    { file: 'public/apple-touch-icon.png', minBytes: 1500, width: 180, height: 180 },
  ];
  for (const exp of pngExpectations) {
    const buf = fs.readFileSync(path.join(ROOT_DIR, exp.file));
    assert.ok(buf.length >= exp.minBytes, `${exp.file} size too small: ${buf.length}`);
    // Verify PNG signature & exact IHDR width/height
    assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(buf.readUInt32BE(16), exp.width, `${exp.file} width mismatch`);
    assert.equal(buf.readUInt32BE(20), exp.height, `${exp.file} height mismatch`);
  }
});
