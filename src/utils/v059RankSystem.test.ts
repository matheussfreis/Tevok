import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import {
  EIGHT_RANKS,
  buildAdaptiveRankReason,
  evaluateRankProgress,
  getLevelInfo,
  getRankBadgeForTitle,
} from '../engine/adaptiveEngine';
import { createInitialState, hydrateState } from '../engine/storage';
import {
  LEGACY_RANK_ACHIEVEMENT_MAP,
  RANK_MIGRATION_NOTICE_BODY,
  RANK_MIGRATION_NOTICE_TITLE,
  RANK_MIGRATION_VERSION,
  dismissRankMigrationNotice,
  isLegacyProfileNeedingRankMigration,
  migrateUserRankState,
  shouldShowRankMigrationNotice,
} from './rankMigration';
import {
  FULL_RANK_THRESHOLD_TABLE,
  RANK_CATEGORY_SPECS,
  isLegacyRankString,
  resolveRankFromXp,
} from './rankSystem';
import { buildRankOverviewSummary } from './rankOverview';
import { buildProfileShareInput } from './shareBuilders';
import { compareLeaderboardEntries } from './leaderboard';
import type { TeolearnState } from '../types/teolearn';

// 1. Progressão em todas as divisões (7×5 + Mestre×3 = 38 degraus ascendentes)
test('v0.5.9 #1: progression spans all 8 categories (7×5 + Mestre×3 = 38 strictly ascending tiers)', () => {
  assert.equal(RANK_CATEGORY_SPECS.length, 8);
  assert.deepEqual(
    RANK_CATEGORY_SPECS.map((c) => c.title),
    ['Ferro', 'Bronze', 'Prata', 'Ouro', 'Platina', 'Diamante', 'Líder', 'Mestre'],
  );
  assert.equal(FULL_RANK_THRESHOLD_TABLE.length, 38);

  let prevMin = -1;
  for (const row of FULL_RANK_THRESHOLD_TABLE) {
    assert.ok(row.minXp > prevMin, `Tier ${row.fullTitle} must have strictly higher minXp than previous`);
    if (row.isMax) {
      assert.equal(row.fullTitle, 'Mestre I');
      assert.equal(row.nextXp, null);
    } else {
      assert.ok(row.nextXp !== null && row.nextXp > row.minXp, `Tier ${row.fullTitle} must have nextXp > minXp`);
    }
    const resolved = resolveRankFromXp(row.minXp);
    assert.equal(resolved.fullTitle, row.fullTitle);
    assert.equal(resolved.level, row.rank);
    assert.equal(resolved.subLevel, row.division);
    assert.equal(resolved.divisionRoman, row.divisionRoman);
    prevMin = row.minXp;
  }

  // Gaps must progressively widen across categories
  for (let i = 1; i < RANK_CATEGORY_SPECS.length; i++) {
    assert.ok(
      RANK_CATEGORY_SPECS[i].divisionStepXp > RANK_CATEGORY_SPECS[i - 1].divisionStepXp,
      `Category ${RANK_CATEGORY_SPECS[i].title} step must exceed ${RANK_CATEGORY_SPECS[i - 1].title}`,
    );
  }
});

// 2. Avanço da divisão I de uma categoria para a divisão V da próxima
test('v0.5.9 #2: crossing from division I of any category lands cleanly at division V of next category', () => {
  for (let i = 0; i < RANK_CATEGORY_SPECS.length - 1; i++) {
    const curr = RANK_CATEGORY_SPECS[i];
    const next = RANK_CATEGORY_SPECS[i + 1];

    const topOfCurr = resolveRankFromXp(next.minXp - 1);
    assert.equal(topOfCurr.title, curr.title);
    assert.equal(topOfCurr.divisionRoman, 'I');
    assert.equal(topOfCurr.nextSubLevelLabel, `${next.title} ${next.title === 'Mestre' ? 'III' : 'V'}`);
    assert.equal(topOfCurr.xpRemainingToNext, 1);

    const entryOfNext = resolveRankFromXp(next.minXp);
    assert.equal(entryOfNext.title, next.title);
    assert.equal(entryOfNext.divisionRoman, next.title === 'Mestre' ? 'III' : 'V');
    assert.equal(entryOfNext.progressPercent, 0);
  }
});

// 3. Cálculo correto de XP e XP restante para avançar
test('v0.5.9 #3: exact XP remaining and progress percentage calculation', () => {
  const atZero = getLevelInfo(0);
  assert.equal(atZero.fullTitle, 'Ferro V');
  assert.equal(atZero.xpRemainingToNext, 500);
  assert.equal(atZero.progressPercent, 0);

  const midFerroV = getLevelInfo(250);
  assert.equal(midFerroV.fullTitle, 'Ferro V');
  assert.equal(midFerroV.xpRemainingToNext, 250);
  assert.equal(midFerroV.progressPercent, 50);

  const mestreMax = getLevelInfo(250_000);
  assert.equal(mestreMax.fullTitle, 'Mestre I');
  assert.equal(mestreMax.xpRemainingToNext, 0);
  assert.equal(mestreMax.progressPercent, 100);
  assert.equal(mestreMax.nextSubLevelLabel, 'Patamar máximo');
});

// 4. Usuários com XP baixo, intermediário e alto
test('v0.5.9 #4: low, intermediate, and high XP users resolve identically across all helpers', () => {
  const cases: Array<{ xp: number; expected: string }> = [
    { xp: 0, expected: 'Ferro V' },
    { xp: 1200, expected: 'Ferro III' },
    { xp: 2500, expected: 'Bronze V' },
    { xp: 10000, expected: 'Prata IV' },
    { xp: 22700, expected: 'Ouro III' },
    { xp: 45000, expected: 'Platina III' },
    { xp: 78000, expected: 'Diamante II' },
    { xp: 120000, expected: 'Líder III' },
    { xp: 145000, expected: 'Mestre III' },
    { xp: 170000, expected: 'Mestre II' },
    { xp: 195000, expected: 'Mestre I' },
    { xp: 350000, expected: 'Mestre I' },
  ];

  for (const c of cases) {
    const s = createInitialState();
    s.xp = c.xp;
    assert.equal(getLevelInfo(c.xp).fullTitle, c.expected);
    assert.equal(evaluateRankProgress(s).fullTitle, c.expected);
    assert.equal(evaluateRankProgress(s).blockedByMastery, false);
    assert.equal(getRankBadgeForTitle(c.expected, 'fallback'), c.expected);
  }
});

// 5 & 9. Migração de usuário antigo preservando 100% do XP, histórico e recompensas já recebidas
test('v0.5.9 #5 & #9: legacy migration preserves XP, xpHistory, rewards, and remaps legacy rank names & history', () => {
  const legacy: TeolearnState = {
    ...createInitialState(),
    xp: 18500,
    xpHistory: [
      { date: '2026-10-01', xp: 1000, label: 'Estudo' },
      { date: '2026-11-15', xp: 18500, label: 'Revisão' },
    ],
    unlockedAchievementIds: ['ach-rank-discipulo', 'ach-rank-obreiro', 'ach-fav-5'],
    achievementUnlockDates: {
      'ach-rank-discipulo': '2026-10-05',
      'ach-rank-obreiro': '2026-10-20',
      'ach-fav-5': '2026-10-02',
    },
    featuredAchievementIds: ['ach-rank-obreiro', 'ach-fav-5'],
    rankHistory: [
      { rankTitle: 'Novo Convertido 5', badgeLabel: 'Rank 8', date: '2026-10-01', xp: 0 },
      { rankTitle: 'Missionário 3', badgeLabel: 'Rank 4', date: '2026-11-15', xp: 18500 },
    ],
    profile: {
      ...createInitialState().profile,
      name: 'Estudante Antigo',
      category: 'Missionário' as unknown as TeolearnState['profile']['category'],
      algorithmRankTitle: 'Missionário 3',
      onboardingComplete: true,
      rankMigrationVersion: undefined,
      rankMigrationNotice: undefined,
    },
  };

  assert.equal(isLegacyProfileNeedingRankMigration(legacy), true);

  const result = migrateUserRankState(legacy, '2026-12-30T10:00:00.000Z');
  assert.equal(result.migrated, true);
  assert.equal(result.changed, true);

  // XP & XP history MUST remain 100% preserved (never wiped, reduced, or duplicated)
  assert.equal(result.state.xp, 18500);
  assert.deepEqual(result.state.xpHistory, legacy.xpHistory);

  // Rank updated cleanly to new ladder
  assert.equal(result.state.profile.category, 'Ouro');
  assert.equal(result.state.profile.algorithmRankTitle, 'Ouro V');
  assert.equal(result.state.profile.rankMigrationVersion, RANK_MIGRATION_VERSION);
  assert.equal(isLegacyRankString(result.state.profile.algorithmRankTitle), false);

  // Rank history has zero legacy names left
  for (const h of result.state.rankHistory ?? []) {
    assert.equal(isLegacyRankString(h.rankTitle), false);
    assert.equal(isLegacyRankString(h.badgeLabel), false);
  }

  // Legacy achievements remapped & preserved with zero loss
  assert.ok(result.state.unlockedAchievementIds.includes('ach-rank-bronze'));
  assert.ok(result.state.unlockedAchievementIds.includes('ach-rank-prata'));
  assert.ok(result.state.unlockedAchievementIds.includes('ach-rank-ouro'));
  assert.ok(result.state.unlockedAchievementIds.includes('ach-estudante-dedicado'));
  assert.ok(result.state.unlockedAchievementIds.includes('ach-fav-5'));
  assert.ok(!result.state.unlockedAchievementIds.includes('ach-rank-discipulo'));
  assert.ok(!result.state.unlockedAchievementIds.includes('ach-rank-obreiro'));
  assert.equal(result.state.achievementUnlockDates?.['ach-rank-bronze'], '2026-10-05');
  assert.equal(result.state.achievementUnlockDates?.['ach-rank-prata'], '2026-10-20');
  assert.ok(result.state.featuredAchievementIds?.includes('ach-rank-prata'));
  assert.ok(result.state.featuredAchievementIds?.includes('ach-fav-5'));
});

// 6. Reexecução da migração (idempotência absoluta)
test('v0.5.9 #6: re-running migration is strictly idempotent with zero side effects or duplicate rewards', () => {
  const legacy: TeolearnState = {
    ...createInitialState(),
    xp: 8200,
    unlockedAchievementIds: ['ach-rank-obreiro'],
    profile: {
      ...createInitialState().profile,
      category: 'Obreiro' as unknown as TeolearnState['profile']['category'],
      algorithmRankTitle: 'Obreiro 2',
      onboardingComplete: true,
      rankMigrationVersion: undefined,
      rankMigrationNotice: undefined,
    },
  };

  const first = migrateUserRankState(legacy, '2026-12-30T10:00:00.000Z');
  assert.equal(first.migrated, true);
  assert.equal(first.state.xp, 8200);

  const second = migrateUserRankState(first.state, '2026-12-31T12:00:00.000Z');
  assert.equal(second.migrated, false);
  assert.equal(second.changed, false);
  assert.equal(second.state.xp, 8200);
  assert.deepEqual(second.state.unlockedAchievementIds, first.state.unlockedAchievementIds);
  assert.deepEqual(second.state.profile.rankMigrationNotice, first.state.profile.rankMigrationNotice);

  // Even after dismissal, re-running migration/hydration must NEVER reopen the notice
  const dismissed = dismissRankMigrationNotice(first.state, '2026-12-30T10:05:00.000Z');
  const third = hydrateState(dismissed);
  assert.equal(shouldShowRankMigrationNotice(third), false);
  assert.equal(third.profile.rankMigrationNotice?.status, 'seen');
});

// 7. Notificação única exibida apenas para usuários antigos migrados, nunca novos
test('v0.5.9 #7: one-time notification shows ONLY for confirmed migrated legacy users and persists dismissal', () => {
  const brandNew = createInitialState();
  assert.equal(brandNew.profile.rankMigrationVersion, RANK_MIGRATION_VERSION);
  assert.equal(shouldShowRankMigrationNotice(brandNew), false);
  assert.equal(isLegacyProfileNeedingRankMigration(brandNew), false);

  const hydratedNew = hydrateState(brandNew);
  assert.equal(shouldShowRankMigrationNotice(hydratedNew), false);

  const legacy: TeolearnState = {
    ...createInitialState(),
    xp: 3100,
    profile: {
      ...createInitialState().profile,
      category: 'Discípulo' as unknown as TeolearnState['profile']['category'],
      algorithmRankTitle: 'Discípulo 4',
      onboardingComplete: true,
      rankMigrationVersion: undefined,
      rankMigrationNotice: undefined,
    },
  };
  const migrated = hydrateState(legacy);
  assert.equal(shouldShowRankMigrationNotice(migrated), true);
  assert.equal(migrated.profile.rankMigrationNotice?.newRankTitle, 'Bronze V');
  assert.ok(RANK_MIGRATION_NOTICE_TITLE.includes('Seu rank no Tevok evoluiu!'));
  assert.ok(RANK_MIGRATION_NOTICE_BODY.includes('Seu XP e histórico foram preservados'));

  const dismissed = dismissRankMigrationNotice(migrated, '2026-12-30T11:00:00.000Z');
  assert.equal(shouldShowRankMigrationNotice(dismissed), false);
  assert.equal(dismissed.profile.rankMigrationNotice?.status, 'seen');
  assert.equal(dismissed.profile.rankMigrationNotice?.dismissedAtIso, '2026-12-30T11:00:00.000Z');
});

// 8. Atualização e integridade das conquistas de rank antigas
test('v0.5.9 #8: rank achievements use new Ferro → Mestre names and respect Firestore 400 cap', () => {
  assert.ok(ALL_ACHIEVEMENTS.length <= 400, `Catalog must stay <= 400, got ${ALL_ACHIEVEMENTS.length}`);
  const rankAchs = ALL_ACHIEVEMENTS.filter((a) => a.category === 'Ranks');
  assert.equal(rankAchs.length, 14);
  const ladderAchs = rankAchs.filter(
    (a) => a.id === 'ach-estudante-dedicado' || a.id.startsWith('ach-rank-'),
  );
  assert.equal(ladderAchs.length, 8);

  const catalogIds = new Set(ALL_ACHIEVEMENTS.map((a) => a.id));
  for (const [oldId, newId] of Object.entries(LEGACY_RANK_ACHIEVEMENT_MAP)) {
    assert.ok(!catalogIds.has(oldId), `Legacy achievement ID ${oldId} must not remain in active catalog`);
    assert.ok(catalogIds.has(newId), `Mapped target achievement ID ${newId} must exist in catalog`);
  }

  for (const ach of rankAchs) {
    assert.equal(isLegacyRankString(ach.title), false, `Achievement title must not be legacy: ${ach.title}`);
  }
});

// 10. Ordenação correta do pódio (DOM/mobile 1º → 2º → 3º; desktop sm+ 2º | 1º | 3º)
test('v0.5.9 #10: podium sorting and responsive CSS order prevent 2nd appearing before 1st on mobile', () => {
  const sample = [
    {
      entryId: 'lb_c',
      displayName: 'C',
      avatarId: 'neutral',
      isAnonymous: false,
      xp: 5000,
      rankBadgeLabel: 'Bronze III',
      rankTitle: 'Bronze III',
      createdAtIso: '2026-01-01T00:00:00Z',
    },
    {
      entryId: 'lb_a',
      displayName: 'A',
      avatarId: 'neutral',
      isAnonymous: false,
      xp: 18000,
      rankBadgeLabel: 'Ouro V',
      rankTitle: 'Ouro V',
      createdAtIso: '2026-01-02T00:00:00Z',
    },
    {
      entryId: 'lb_b',
      displayName: 'B',
      avatarId: 'neutral',
      isAnonymous: false,
      xp: 12000,
      rankBadgeLabel: 'Prata III',
      rankTitle: 'Prata III',
      createdAtIso: '2026-01-01T00:00:00Z',
    },
  ];
  const sorted = [...sample].sort(compareLeaderboardEntries);
  assert.deepEqual(sorted.map((s) => s.entryId), ['lb_a', 'lb_b', 'lb_c']);

  const src = readFileSync('src/components/LeaderboardSection.tsx', 'utf8');
  assert.ok(src.includes('order-1 sm:order-2'), '1st place must be order-1 on mobile and center (sm:order-2) on desktop');
  assert.ok(src.includes('order-2 sm:order-1'), '2nd place must be order-2 on mobile and left (sm:order-1) on desktop');
  assert.ok(src.includes('order-3 sm:order-3'), '3rd place must be order-3 on mobile and right (sm:order-3) on desktop');
  assert.ok(!src.includes('return [second, first, third]'), 'Legacy inverted DOM ordering [second, first, third] must be removed');
});

// 11. Consistência entre Perfil, Ranking Geral, Rank Overview e Cartão Compartilhável
test('v0.5.9 #11: profile, rank overview, adaptive reason, and share card report identical rank & division', () => {
  const state = createInitialState();
  state.xp = 36800; // Exact start of Platina IV
  state.profile.name = 'Ana';
  state.profile.onboardingComplete = true;

  const lvl = evaluateRankProgress(state);
  const overview = buildRankOverviewSummary(state, null);
  const reason = buildAdaptiveRankReason(state, lvl);
  const share = buildProfileShareInput({
    state,
    displayName: 'Ana',
    avatarId: 'scroll-gold',
    avatarPhotoUrl: null,
    rankingEntry: null,
  });

  assert.equal(EIGHT_RANKS.length, 8);
  assert.equal(lvl.fullTitle, 'Platina IV');
  assert.equal(overview.rankFullTitle, 'Platina IV');
  assert.equal(overview.xpRemainingToNext, 4800);
  assert.equal(share.kicker, 'Platina IV');
  assert.equal(share.visualData?.rankTitle, 'Platina IV');
  assert.ok(reason.includes('Platina IV'));
  assert.ok(!share.kicker?.includes('Platina IV · Platina IV'));
});

// 12. Responsividade estrutural Android & Desktop (sem overflow horizontal nem ordem quebrada)
test('v0.5.9 #12: RankEmblem, RankMigrationNoticeModal and LeaderboardSection define responsive layout guards', () => {
  const emblemSrc = readFileSync('src/components/RankEmblem.tsx', 'utf8');
  assert.ok(emblemSrc.includes('min-w-0'));
  assert.ok(emblemSrc.includes('flex-wrap'));

  const modalSrc = readFileSync('src/components/RankMigrationNoticeModal.tsx', 'utf8');
  assert.ok(modalSrc.includes('max-h-[88dvh]'));
  assert.ok(modalSrc.includes('overflow-y-auto'));
  assert.ok(modalSrc.includes('min-h-[44px]'));

  const lbSrc = readFileSync('src/components/LeaderboardSection.tsx', 'utf8');
  assert.ok(lbSrc.includes('grid-cols-1 sm:grid-cols-3'));
});
