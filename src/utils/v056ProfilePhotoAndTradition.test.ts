import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCompletedReligiousPromptState,
  buildDismissedReligiousPromptState,
  buildSnoozedReligiousPromptState,
  canDisplayReligiousPreferenceInContext,
  CHRISTIAN_CONTEXTUAL_PERSPECTIVES,
  EVANGELICAL_DENOMINATIONS,
  findMatchingPerspectiveForUser,
  formatReligiousPreferenceLabel,
  MAX_CUSTOM_RELIGIOUS_LABEL_LEN,
  MAX_RELIGIOUS_INVITE_SHOWS,
  normalizeReligiousPreference,
  RELIGIOUS_INVITE_SNOOZE_DAYS,
  RELIGIOUS_TRADITIONS,
  sanitizeCustomReligiousLabel,
  shouldShowReligiousUpdateInvite,
} from '../data/religiousTraditionsData';
import {
  computeSquareCropDrawRect,
  createDefaultProfilePhotoMeta,
  getProfileInitials,
  isSafeHttpsPhotoUrl,
  isSafeProfilePhotoDataUrl,
  isSafeProfilePhotoUrl,
  MAX_PROFILE_PHOTO_DATA_URL_LEN,
  MAX_RANKING_THUMB_DATA_URL_LEN,
  normalizeProfilePhotoMeta,
  resolveEffectiveProfilePhoto,
  resolveRankingPhotoUrl,
  validateProfilePhotoFile,
} from './profilePhoto';
import { buildQueuedLeaderboardWrite } from '../services/leaderboardService';
import { createInitialState, hydrateState } from '../engine/storage';
import { buildProfileShareInput, buildRankingShareInput } from './shareBuilders';
import {
  composeShareCard,
  createShareStudioDraft,
  isShareDraftModified,
  resetShareDraft,
  toggleDraftProfilePhoto,
} from './shareCardModel';
import type { PublicLeaderboardEntry } from './leaderboard';

const VALID_TINY_WEBP_DATA_URL =
  'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
const VALID_TINY_JPEG_DATA_URL =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';
const VALID_GOOGLE_PHOTO_URL = 'https://lh3.googleusercontent.com/a/ACg8ocTestAvatar123456';

test('religious traditions catalog supports 2-tier organization and covers requested options', () => {
  const ids = RELIGIOUS_TRADITIONS.map((t) => t.id);
  assert.deepEqual(ids, ['evangelico', 'catolico', 'outra', 'nao_informar']);

  const denomIds = EVANGELICAL_DENOMINATIONS.map((d) => d.id);
  for (const required of [
    'batista',
    'assembleia_de_deus',
    'presbiteriano',
    'metodista',
    'pentecostal',
    'luterano',
    'adventista',
    'evangelico_geral',
    'outra_denominacao',
  ]) {
    assert.ok(denomIds.includes(required as (typeof denomIds)[number]), `Missing ${required}`);
  }
});

test('religious preference normalization is optional, editable, removable, and defaults privacy to private', () => {
  assert.equal(normalizeReligiousPreference(null), null);
  assert.equal(normalizeReligiousPreference(undefined), null);

  const evangelico = normalizeReligiousPreference({
    traditionId: 'evangelico',
    denominationId: 'batista',
    visibility: 'private',
  });
  assert.ok(evangelico);
  assert.equal(evangelico.traditionId, 'evangelico');
  assert.equal(evangelico.denominationId, 'batista');
  assert.equal(evangelico.visibility, 'private');
  assert.equal(formatReligiousPreferenceLabel(evangelico), 'Evangélico · Batista');

  const withoutVisibility = normalizeReligiousPreference({
    traditionId: 'catolico',
  });
  assert.ok(withoutVisibility);
  assert.equal(withoutVisibility.visibility, 'private');
  assert.equal(formatReligiousPreferenceLabel(withoutVisibility), 'Católico');

  const customSanitized = sanitizeCustomReligiousLabel('  Igreja   Bíblica\n<script>  ');
  assert.ok(customSanitized);
  assert.ok(!customSanitized.includes('<'));
  assert.ok(!customSanitized.includes('>'));
  assert.ok(customSanitized.length <= MAX_CUSTOM_RELIGIOUS_LABEL_LEN);

  const customEv = normalizeReligiousPreference({
    traditionId: 'evangelico',
    denominationId: 'outra_denominacao',
    customLabel: 'Comunidade Reformada',
  });
  assert.equal(formatReligiousPreferenceLabel(customEv), 'Evangélico · Comunidade Reformada');

  const privateChoice = normalizeReligiousPreference({
    traditionId: 'nao_informar',
    visibility: 'public',
  });
  assert.ok(privateChoice);
  assert.equal(privateChoice.visibility, 'private');
});

test('doctrinal contextualization preserves Tevok core position across all 7 topics without syncretism', () => {
  const expectedIds = [
    'dons_espirituais',
    'batismo_espirito',
    'manifestacoes_espirituais',
    'escatologia',
    'sacramentos_ordenancas',
    'eclesiologia_ministerios',
    'interpretacao_passagens',
  ];
  assert.equal(CHRISTIAN_CONTEXTUAL_PERSPECTIVES.length, expectedIds.length);
  for (const id of expectedIds) {
    const topic = CHRISTIAN_CONTEXTUAL_PERSPECTIVES.find((t) => t.id === id);
    assert.ok(topic, `Missing doctrinal topic ${id}`);
    assert.ok(topic.tevokPosition.summary.length > 40, `Core Tevok position missing on ${id}`);
    assert.ok(topic.tevokPosition.biblicalBasis.length > 0, `Biblical basis missing on ${id}`);
    assert.ok(topic.perspectives.length >= 2, `Alternative perspectives missing on ${id}`);
    assert.ok(topic.convergences.length > 0);
    assert.ok(topic.divergences.length > 0);
    assert.ok(topic.doctrinalBoundaryNote.length > 20);

    // Ensure no endorsement of saint veneration or image worship as official teaching
    const combinedCore = `${topic.tevokPosition.summary} ${topic.doctrinalBoundaryNote}`.toLowerCase();
    assert.ok(
      !combinedCore.includes('veneramos santos') &&
        !combinedCore.includes('adoramos imagens') &&
        !combinedCore.includes('culto às imagens é bíblico'),
      `Core doctrine safeguard violated on ${id}`,
    );
  }

  const donsTopic = CHRISTIAN_CONTEXTUAL_PERSPECTIVES.find((t) => t.id === 'dons_espirituais')!;
  const matchedPent = findMatchingPerspectiveForUser(donsTopic, {
    traditionId: 'evangelico',
    denominationId: 'assembleia_de_deus',
    visibility: 'private',
    updatedAtIso: '2026-12-29T12:00:00.000Z',
  });
  assert.ok(matchedPent, 'Expected matching perspective for Assembleia de Deus');
});

test('LGPD privacy gate strictly isolates religious preference from ranking, shares, analytics, and admin', () => {
  const publicPref = normalizeReligiousPreference({
    traditionId: 'evangelico',
    denominationId: 'presbiteriano',
    visibility: 'public',
  })!;
  const privatePref = normalizeReligiousPreference({
    traditionId: 'catolico',
    visibility: 'private',
  })!;

  // Owner always sees their own setting
  assert.equal(canDisplayReligiousPreferenceInContext(privatePref, 'own_profile'), true);
  assert.equal(canDisplayReligiousPreferenceInContext(publicPref, 'own_profile'), true);

  // Public profile respects visibility
  assert.equal(canDisplayReligiousPreferenceInContext(privatePref, 'public_profile_opt_in'), false);
  assert.equal(canDisplayReligiousPreferenceInContext(publicPref, 'public_profile_opt_in'), true);

  // NEVER auto-exposed in ranking, share cards, analytics, or admin panels
  for (const forbidden of ['ranking', 'share_auto', 'analytics', 'admin'] as const) {
    assert.equal(canDisplayReligiousPreferenceInContext(privatePref, forbidden), false);
    assert.equal(canDisplayReligiousPreferenceInContext(publicPref, forbidden), false);
  }

  // Verify leaderboard payload & share card NEVER contain religious preference
  const state = createInitialState();
  state.profile.name = 'João Silva';
  state.religiousPreference = publicPref;
  const builtLb = buildQueuedLeaderboardWrite({
    uid: 'user-123',
    slot: 'slot_1',
    displayName: 'João Silva',
    avatarId: 'scroll-gold',
    state,
  });
  const lbJson = JSON.stringify(builtLb.payload).toLowerCase();
  assert.ok(!lbJson.includes('religiouspreference'));
  assert.ok(!lbJson.includes('presbiteriano'));

  const profileCard = buildProfileShareInput({
    state,
    displayName: 'João Silva',
    avatarId: 'scroll-gold',
    avatarPhotoUrl: VALID_GOOGLE_PHOTO_URL,
  });
  const cardJson = JSON.stringify(profileCard).toLowerCase();
  assert.ok(!cardJson.includes('presbiteriano'));
  assert.ok(!cardJson.includes('religiouspreference'));
});

test('existing user religious preference invite supports snooze, dismiss, completion, and max show cap', () => {
  const baseNow = new Date('2026-12-29T12:00:00.000Z');
  assert.equal(shouldShowReligiousUpdateInvite(undefined, undefined, baseNow), true);

  const snoozed = buildSnoozedReligiousPromptState(undefined, baseNow);
  assert.equal(snoozed.status, 'snoozed');
  assert.equal(
    shouldShowReligiousUpdateInvite(undefined, snoozed, new Date(baseNow.getTime() + 1000)),
    false,
  );
  const afterSnooze = new Date(
    baseNow.getTime() + (RELIGIOUS_INVITE_SNOOZE_DAYS + 1) * 24 * 60 * 60 * 1000,
  );
  assert.equal(shouldShowReligiousUpdateInvite(undefined, snoozed, afterSnooze), true);

  const dismissed = buildDismissedReligiousPromptState(snoozed, baseNow);
  assert.equal(dismissed.status, 'dismissed');
  assert.equal(shouldShowReligiousUpdateInvite(undefined, dismissed, afterSnooze), false);

  const completed = buildCompletedReligiousPromptState(undefined, baseNow);
  assert.equal(completed.status, 'completed');
  assert.equal(shouldShowReligiousUpdateInvite(undefined, completed, afterSnooze), false);

  assert.equal(
    shouldShowReligiousUpdateInvite(
      undefined,
      { status: 'pending', promptShownCount: MAX_RELIGIOUS_INVITE_SHOWS },
      baseNow,
    ),
    false,
  );
  assert.equal(
    shouldShowReligiousUpdateInvite(
      {
        traditionId: 'catolico',
        visibility: 'private',
        updatedAtIso: baseNow.toISOString(),
      },
      undefined,
      baseNow,
    ),
    false,
  );
});

test('profile photo URL validation strictly blocks blob, http, javascript, svg, and oversized payloads', () => {
  assert.equal(isSafeHttpsPhotoUrl(VALID_GOOGLE_PHOTO_URL), true);
  assert.equal(isSafeHttpsPhotoUrl('http://example.com/photo.jpg'), false);
  assert.equal(isSafeHttpsPhotoUrl('blob:https://tevok.vercel.app/1234'), false);
  assert.equal(isSafeHttpsPhotoUrl('javascript:alert(1)'), false);

  assert.equal(isSafeProfilePhotoDataUrl(VALID_TINY_WEBP_DATA_URL), true);
  assert.equal(isSafeProfilePhotoDataUrl(VALID_TINY_JPEG_DATA_URL), true);
  assert.equal(isSafeProfilePhotoDataUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='), false);
  assert.equal(
    isSafeProfilePhotoDataUrl(`data:image/webp;base64,${'A'.repeat(MAX_PROFILE_PHOTO_DATA_URL_LEN)}`),
    false,
  );

  assert.equal(isSafeProfilePhotoUrl(VALID_GOOGLE_PHOTO_URL), true);
  assert.equal(isSafeProfilePhotoUrl(VALID_TINY_WEBP_DATA_URL), true);
  assert.equal(isSafeProfilePhotoUrl('blob:http://localhost:3000/abc'), false);
  assert.equal(isSafeProfilePhotoUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='), false);

  assert.equal(validateProfilePhotoFile({ type: 'image/jpeg', size: 1024 }).ok, true);
  assert.equal(validateProfilePhotoFile({ type: 'image/svg+xml', size: 1024 }).ok, false);
  assert.equal(validateProfilePhotoFile({ type: 'image/png', size: 10 * 1024 * 1024 }).ok, false);

  assert.equal(getProfileInitials('Maria Clara'), 'MC');
  assert.equal(getProfileInitials('Pedro'), 'PE');
  assert.equal(getProfileInitials(''), 'TV');
});

test('crop rect calculation keeps square framing centered and clamped without distortion', () => {
  const rect = computeSquareCropDrawRect(800, 400, 256, { zoom: 1, offsetX: 0, offsetY: 0 });
  assert.equal(rect.dw, 512);
  assert.equal(rect.dh, 256);
  assert.equal(Math.round(rect.dx), -128);
  assert.equal(Math.round(rect.dy), 0);

  const zoomed = computeSquareCropDrawRect(400, 800, 256, { zoom: 2, offsetX: 5, offsetY: -5 });
  assert.equal(zoomed.dw, 512);
  assert.equal(zoomed.dh, 1024);
  assert.ok(zoomed.dx <= 0 && zoomed.dx + zoomed.dw >= 256);
  assert.ok(zoomed.dy <= 0 && zoomed.dy + zoomed.dh >= 256);
});

test('independent showPhotoInRanking toggle preserves private photo while controlling leaderboard visibility', () => {
  const uploadedMeta = normalizeProfilePhotoMeta({
    source: 'upload',
    showPhotoInRanking: false,
  });

  // Owner always sees their private custom photo even when ranking visibility is OFF
  const ownerPhoto = resolveEffectiveProfilePhoto({
    photoMeta: uploadedMeta,
    customPhotoDataUrl: VALID_TINY_WEBP_DATA_URL,
    displayName: 'Ana Costa',
  });
  assert.equal(ownerPhoto.url, VALID_TINY_WEBP_DATA_URL);
  assert.equal(ownerPhoto.isNeutralDefault, false);

  // Public ranking MUST strip photo when showPhotoInRanking === false
  assert.equal(
    resolveRankingPhotoUrl({
      photoMeta: uploadedMeta,
      rankingThumbDataUrl: VALID_TINY_WEBP_DATA_URL,
    }),
    null,
  );

  // Enabling showPhotoInRanking publishes the compact thumbnail
  const visibleMeta = { ...uploadedMeta, showPhotoInRanking: true };
  assert.equal(
    resolveRankingPhotoUrl({
      photoMeta: visibleMeta,
      rankingThumbDataUrl: VALID_TINY_WEBP_DATA_URL,
    }),
    VALID_TINY_WEBP_DATA_URL,
  );

  // Anonymous ranking mode ALWAYS strips photo even when showPhotoInRanking === true
  assert.equal(
    resolveRankingPhotoUrl({
      photoMeta: visibleMeta,
      rankingThumbDataUrl: VALID_TINY_WEBP_DATA_URL,
      isAnonymous: true,
    }),
    null,
  );

  // Leaderboard write builder propagates photo only when allowed and within thumb limit
  const state = createInitialState();
  state.profile.photoMeta = visibleMeta;
  const builtVisible = buildQueuedLeaderboardWrite({
    uid: 'u1',
    slot: 'slot_1',
    displayName: 'Ana Costa',
    avatarId: 'scroll-gold',
    rankingThumbDataUrl: VALID_TINY_WEBP_DATA_URL,
    state,
  });
  assert.equal(builtVisible.payload.photoUrl, VALID_TINY_WEBP_DATA_URL);

  const oversizedThumb = `data:image/webp;base64,${'A'.repeat(MAX_RANKING_THUMB_DATA_URL_LEN)}`;
  const builtOversized = buildQueuedLeaderboardWrite({
    uid: 'u1',
    slot: 'slot_1',
    displayName: 'Ana Costa',
    avatarId: 'scroll-gold',
    rankingThumbDataUrl: oversizedThumb,
    state,
  });
  assert.equal(builtOversized.payload.photoUrl, undefined);

  state.profile.photoMeta = uploadedMeta;
  const builtHidden = buildQueuedLeaderboardWrite({
    uid: 'u1',
    slot: 'slot_1',
    displayName: 'Ana Costa',
    avatarId: 'scroll-gold',
    rankingThumbDataUrl: VALID_TINY_WEBP_DATA_URL,
    state,
  });
  assert.equal(builtHidden.payload.photoUrl, undefined);
});

test('share cards support compressed raster profile photos, opt-in toggle, and no legacy emoji avatarSymbol', () => {
  const state = createInitialState();
  state.profile.name = 'Lucas Martins';
  const profileInput = buildProfileShareInput({
    state,
    displayName: 'Lucas Martins',
    avatarId: 'scroll-gold',
    avatarPhotoUrl: VALID_TINY_WEBP_DATA_URL,
  });
  assert.equal(profileInput.visualData?.avatarSymbol, '');
  assert.equal(profileInput.visualData?.avatarPhotoUrl, VALID_TINY_WEBP_DATA_URL);

  const draft = createShareStudioDraft(profileInput);
  assert.equal(draft.includeProfilePhoto, true);
  assert.equal(draft.visualData.avatarPhotoUrl, VALID_TINY_WEBP_DATA_URL);
  assert.equal(isShareDraftModified(draft), false);

  const composedWithPhoto = composeShareCard(draft);
  assert.equal(composedWithPhoto.visualData.avatarPhotoUrl, VALID_TINY_WEBP_DATA_URL);

  const toggledOff = toggleDraftProfilePhoto(draft);
  assert.equal(toggledOff.includeProfilePhoto, false);
  assert.equal(isShareDraftModified(toggledOff), true);
  const composedWithoutPhoto = composeShareCard(toggledOff);
  assert.equal(composedWithoutPhoto.visualData.avatarPhotoUrl, null);

  const reset = resetShareDraft(toggledOff);
  assert.equal(reset.includeProfilePhoto, true);

  const rankingEntry: PublicLeaderboardEntry = {
    position: 2,
    displayName: 'Lucas Martins',
    avatar: {
      id: 'scroll-gold',
      label: 'Pergaminho Dourado',
      symbol: '📜',
      accent: '#C89E3C',
      isFallback: false,
    },
    photoUrl: VALID_TINY_WEBP_DATA_URL,
    isAnonymous: false,
    isCurrentUser: true,
    xp: 2400,
    rankBadgeLabel: 'Rank 4',
    rankTitle: 'Estudante Dedicado',
    tier: 'top_3',
    currentMedal: {
      id: 'pos_2',
      label: '2º Lugar',
      shortLabel: '2º',
      tier: 'top_3',
      description: '2ª posição',
      minPosition: 2,
      maxPosition: 2,
    },
    bestMedal: null,
    bestPosition: 2,
    createdAtIso: '2026-01-01T00:00:00.000Z',
    joinedDateLabel: '01/01/2026',
    accountAgeLabel: 'há 362 dias',
    accountAgeDays: 362,
    publicStats: {
      readChapters: 40,
      completedLessons: 18,
      achievements: 12,
      streakDays: 9,
      studyDays: 35,
    },
    featuredAchievementIds: [],
  };
  const rankingInput = buildRankingShareInput(rankingEntry);
  assert.equal(rankingInput.visualData?.avatarSymbol, '');
  assert.equal(rankingInput.visualData?.avatarPhotoUrl, VALID_TINY_WEBP_DATA_URL);
});

test('legacy profile migration preserves 100% of existing progress, XP, achievements, history, and defaults photoMeta safely', () => {
  const legacyRaw = {
    xp: 1850,
    streakDays: 14,
    unlockedAchievementIds: ['ach-1', 'ach-2'],
    completedUnitIds: ['nt-mat-1', 'nt-mat-2'],
    readChapterIds: ['GEN-1', 'JHN-3'],
    journal: [{ id: 'j-1', title: 'Nota', text: 'Estudo fiel', createdAt: '2026-06-01T12:00:00.000Z' }],
    sermons: [],
    profile: {
      name: 'Perfil Legado',
      age: 30,
      joinedAt: '2025-11-10T10:00:00.000Z',
    },
  };
  const hydrated = hydrateState(legacyRaw as unknown as Parameters<typeof hydrateState>[0]);
  assert.equal(hydrated.xp, 1850);
  assert.equal(hydrated.streakDays, 14);
  assert.ok(hydrated.unlockedAchievementIds.includes('ach-1'));
  assert.ok(hydrated.unlockedAchievementIds.includes('ach-2'));
  assert.equal(hydrated.profile.algorithmRankTitle, 'Ferro II');
  assert.deepEqual(hydrated.completedUnitIds, ['nt-mat-1', 'nt-mat-2']);
  assert.deepEqual(hydrated.readChapterIds, ['GEN-1', 'JHN-3']);
  assert.equal(hydrated.journal.length, 1);
  assert.equal(hydrated.religiousPreference ?? null, null);
  assert.deepEqual(hydrated.profile.photoMeta, createDefaultProfilePhotoMeta());
});
