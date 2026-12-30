import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { evaluateRankProgress, getLevelInfo } from '../engine/adaptiveEngine';
import { createInitialState } from '../engine/storage';
import {
  FULL_RANK_THRESHOLD_TABLE,
  RANK_CATEGORY_SPECS,
  TOTAL_RANK_TIERS,
  formatCategoryRangeLabel,
  formatCategoryXpSpanLabel,
  getDivisionsForCategory,
  isInvalidMestreDivisionString,
  resolveRankFromXp,
} from './rankSystem';
import { migrateUserRankState, shouldShowRankMigrationNotice } from './rankMigration';
import { buildRankOverviewSummary } from './rankOverview';
import { buildRankingShareInput } from './shareBuilders';
import { composeShareCard, createShareStudioDraft, type ShareFormatId } from './shareCardModel';
import type { PublicLeaderboardEntry } from './leaderboard';
import { resolveProfileAvatar } from './profileIdentity';

function makePublicEntry(overrides: Partial<PublicLeaderboardEntry> = {}): PublicLeaderboardEntry {
  return {
    position: 1,
    displayName: 'Maria Oliveira',
    avatar: resolveProfileAvatar('scroll-gold'),
    photoUrl: 'https://example.com/maria.jpg',
    isAnonymous: false,
    xp: 185_000,
    rankBadgeLabel: 'Mestre II',
    rankTitle: 'Mestre II',
    tier: 'top_3',
    currentMedal: {
      id: 'pos_1',
      label: '1º Lugar',
      shortLabel: '1º',
      tier: 'top_3',
      description: 'Líder atual do ranking global.',
      minPosition: 1,
      maxPosition: 1,
    },
    bestPosition: 1,
    bestMedal: null,
    isCurrentUser: false,
    createdAtIso: '2026-01-15T10:00:00.000Z',
    joinedDateLabel: '15/01/2026',
    accountAgeLabel: '11 meses',
    accountAgeDays: 330,
    featuredAchievementIds: ['ach-rank-mestre'],
    publicStats: {
      readChapters: 120,
      completedLessons: 85,
      achievements: 64,
      streakDays: 21,
      studyDays: 90,
    },
    ...overrides,
  };
}

// 1. Todas as cinco divisões das categorias comuns (Ferro → Líder)
test('v0.6.0 #1: all 7 common categories keep exactly 5 divisions (V → IV → III → II → I)', () => {
  const common = RANK_CATEGORY_SPECS.slice(0, 7);
  assert.equal(common.length, 7);
  assert.deepEqual(
    common.map((c) => c.title),
    ['Ferro', 'Bronze', 'Prata', 'Ouro', 'Platina', 'Diamante', 'Líder'],
  );

  for (const cat of common) {
    assert.equal(cat.divisionCount, 5);
    assert.deepEqual(cat.divisions, [5, 4, 3, 2, 1]);
    assert.equal(formatCategoryRangeLabel(cat), 'V → I');
    const rows = getDivisionsForCategory(cat.title, cat.minXp);
    assert.equal(rows.length, 5);
    assert.deepEqual(
      rows.map((r) => r.divisionRoman),
      ['V', 'IV', 'III', 'II', 'I'],
    );
  }
});

// 2. As três divisões de Mestre (sem Mestre IV nem Mestre V)
test('v0.6.0 #2: Mestre has exclusively 3 divisions (III → II → I) with zero IV/V references', () => {
  assert.equal(TOTAL_RANK_TIERS, 38);
  assert.equal(FULL_RANK_THRESHOLD_TABLE.length, 38);

  const mestre = RANK_CATEGORY_SPECS[7];
  assert.equal(mestre.title, 'Mestre');
  assert.equal(mestre.divisionCount, 3);
  assert.deepEqual(mestre.divisions, [3, 2, 1]);
  assert.equal(mestre.minXp, 145_000);
  assert.equal(mestre.maxXp, 195_000);
  assert.equal(mestre.divisionStepXp, 25_000);
  assert.equal(formatCategoryRangeLabel(mestre), 'III → I');
  assert.equal(formatCategoryXpSpanLabel(mestre), '145.000–195.000+ XP');

  const mestreRows = FULL_RANK_THRESHOLD_TABLE.filter((r) => r.category === 'Mestre');
  assert.deepEqual(
    mestreRows.map((r) => r.fullTitle),
    ['Mestre III', 'Mestre II', 'Mestre I'],
  );
  assert.deepEqual(
    mestreRows.map((r) => r.minXp),
    [145_000, 170_000, 195_000],
  );
  assert.equal(mestreRows[0].nextXp, 170_000);
  assert.equal(mestreRows[1].nextXp, 195_000);
  assert.equal(mestreRows[2].nextXp, null);
  assert.equal(mestreRows[2].isMax, true);

  // Zero Mestre IV / V anywhere in table or achievements
  const forbidden = FULL_RANK_THRESHOLD_TABLE.filter((r) => isInvalidMestreDivisionString(r.fullTitle));
  assert.equal(forbidden.length, 0);

  const mestreAch = ALL_ACHIEVEMENTS.find((a) => a.id === 'ach-rank-mestre');
  assert.ok(mestreAch);
  assert.ok(mestreAch.description.includes('Mestre III'));
  assert.ok(mestreAch.criteriaLabel.includes('Mestre III'));
  assert.ok(!/Mestre\s+(IV|V)\b/.test(mestreAch.description));
  assert.ok(!/Mestre\s+(IV|V)\b/.test(mestreAch.criteriaLabel));

  // Silent normalization of already-migrated v2 profile carrying stale Mestre V / IV
  const stale = createInitialState();
  stale.xp = 152_000;
  stale.profile.rankMigrationVersion = 2;
  stale.profile.category = 'Mestre';
  stale.profile.algorithmRankTitle = 'Mestre V';
  stale.rankHistory = [
    { rankTitle: 'Mestre V', badgeLabel: 'Mestre V', date: '2026-12-30', xp: 145_000 },
    { rankTitle: 'Mestre IV', badgeLabel: 'Mestre IV', date: '2026-12-30', xp: 170_000 },
  ];
  const fixed = migrateUserRankState(stale);
  assert.equal(fixed.changed, true);
  assert.equal(fixed.migrated, false);
  assert.equal(fixed.state.xp, 152_000);
  assert.equal(fixed.state.profile.algorithmRankTitle, 'Mestre III');
  assert.equal(fixed.state.rankHistory?.[0]?.rankTitle, 'Mestre III');
  assert.equal(fixed.state.rankHistory?.[1]?.rankTitle, 'Mestre II');
  assert.equal(shouldShowRankMigrationNotice(fixed.state), false);
});

// 3. Cálculo do XP necessário por divisão (zero bugs only for Ferro V initial 0 XP)
test('v0.6.0 #3: per-division required XP is strictly positive except Ferro V initial (0 XP)', () => {
  for (const cat of RANK_CATEGORY_SPECS) {
    const divs = getDivisionsForCategory(cat.title, 0);
    for (const d of divs) {
      if (d.fullTitle === 'Ferro V') {
        assert.equal(d.requiredXp, 0);
      } else {
        assert.ok(d.requiredXp > 0, `${d.fullTitle} must require > 0 XP`);
      }
      assert.equal(d.xpRemaining, Math.max(0, d.requiredXp));
    }
  }
});

// 4. Exibição do XP restante e barras de progresso
test('v0.6.0 #4: remaining XP and progress bars stay accurate and non-negative', () => {
  const userXp = 162_500; // Midpoint of Mestre III (145k → 170k)
  const resolved = resolveRankFromXp(userXp);
  assert.equal(resolved.fullTitle, 'Mestre III');
  assert.equal(resolved.xpRemainingToNext, 7_500);
  assert.equal(resolved.progressPercent, 70);
  assert.equal(resolved.isMaxed, false);

  const divs = getDivisionsForCategory('Mestre', userXp);
  assert.equal(divs[0].fullTitle, 'Mestre III');
  assert.equal(divs[0].isCurrent, true);
  assert.equal(divs[0].isUnlocked, true);
  assert.equal(divs[0].xpRemaining, 0);
  assert.equal(divs[0].progressPercent, 70);

  assert.equal(divs[1].fullTitle, 'Mestre II');
  assert.equal(divs[1].isUnlocked, false);
  assert.equal(divs[1].xpRemaining, 7_500);

  assert.equal(divs[2].fullTitle, 'Mestre I');
  assert.equal(divs[2].isUnlocked, false);
  assert.equal(divs[2].xpRemaining, 32_500);
});

// 5. Rank máximo Mestre I (sem divisão inexistente)
test('v0.6.0 #5: Mestre I reports explicit max rank with zero remaining XP and no nonexistent next tier', () => {
  for (const xp of [195_000, 220_000, 500_000]) {
    const s = createInitialState();
    s.xp = xp;
    const lvl = evaluateRankProgress(s);
    const info = getLevelInfo(xp);
    const overview = buildRankOverviewSummary(s, null);

    assert.equal(lvl.fullTitle, 'Mestre I');
    assert.equal(info.fullTitle, 'Mestre I');
    assert.equal(lvl.isMaxed, true);
    assert.equal(info.isMaxed, true);
    assert.equal(overview.isMaxed, true);
    assert.equal(lvl.xpRemainingToNext, 0);
    assert.equal(overview.xpRemainingToNext, 0);
    assert.equal(lvl.progressPercent, 100);
    assert.equal(lvl.nextSubLevelLabel, 'Patamar máximo');

    const divs = getDivisionsForCategory('Mestre', xp);
    assert.equal(divs[2].fullTitle, 'Mestre I');
    assert.equal(divs[2].isMax, true);
    assert.equal(divs[2].isCurrent, true);
    assert.equal(divs[2].isUnlocked, true);
    assert.equal(divs[2].nextXp, null);
    assert.equal(divs[2].progressPercent, 100);
  }
});

// 6. Perfis com diferentes níveis de XP
test('v0.6.0 #6: varying XP profiles stay synchronized across resolve, levelInfo, evaluateRankProgress, and overview', () => {
  const sampleXps = [0, 499, 500, 2499, 2500, 16500, 92000, 144999, 145000, 169999, 170000, 194999, 195000];
  for (const xp of sampleXps) {
    const s = createInitialState();
    s.xp = xp;
    const r = resolveRankFromXp(xp);
    const l = getLevelInfo(xp);
    const e = evaluateRankProgress(s);
    const o = buildRankOverviewSummary(s, null);

    assert.equal(l.fullTitle, r.fullTitle);
    assert.equal(e.fullTitle, r.fullTitle);
    assert.equal(o.rankFullTitle, r.fullTitle);
    assert.equal(o.xpRemainingToNext, r.xpRemainingToNext);
    assert.equal(o.isMaxed, r.isMaxed);
  }
});

// 7. Compartilhamento dos 1º, 2º e 3º colocados
test('v0.6.0 #7: 1st, 2nd, and 3rd podium ranking share cards preserve placement hierarchy and identity', () => {
  const podium = [
    makePublicEntry({ position: 1, displayName: 'Ana Primeira', xp: 205_000, rankTitle: 'Mestre I', rankBadgeLabel: 'Mestre I' }),
    makePublicEntry({ position: 2, displayName: 'Bruno Segundo', xp: 175_000, rankTitle: 'Mestre II', rankBadgeLabel: 'Mestre II' }),
    makePublicEntry({ position: 3, displayName: 'Carla Terceira', xp: 150_000, rankTitle: 'Mestre III', rankBadgeLabel: 'Mestre III' }),
  ];

  for (const p of podium) {
    const input = buildRankingShareInput(p);
    assert.equal(input.visualKind, 'ranking');
    assert.equal(input.title, p.displayName);
    assert.equal(input.visualData?.positionNumber, p.position);
    assert.equal(input.visualData?.rankTitle, p.rankTitle);
    assert.equal(input.visualData?.xpValue, p.xp);
    assert.equal(input.visualData?.badgeIcon, 'crown');
  }
});

// 8. Compartilhamento de outros usuários pelo modal aberto no ranking (sem vazamento do usuário logado)
test('v0.6.0 #8: sharing another user from LeaderboardProfileModal uses strictly that selected profile and respects anonymity', () => {
  const otherPublic = makePublicEntry({
    position: 4,
    displayName: 'Lucas Mendes',
    xp: 98_000,
    rankTitle: 'Líder V',
    rankBadgeLabel: 'Líder V',
    isCurrentUser: false,
    isAnonymous: false,
    photoUrl: 'https://example.com/lucas.jpg',
  });
  const otherAnon = makePublicEntry({
    position: 7,
    displayName: 'Estudante anônimo #7',
    xp: 70_000,
    rankTitle: 'Diamante III',
    rankBadgeLabel: 'Diamante III',
    isCurrentUser: false,
    isAnonymous: true,
    photoUrl: 'https://example.com/should-be-stripped.jpg',
  });

  const publicShare = buildRankingShareInput(otherPublic);
  assert.equal(publicShare.title, 'Lucas Mendes');
  assert.equal(publicShare.visualData?.positionNumber, 4);
  assert.equal(publicShare.visualData?.rankTitle, 'Líder V');
  assert.equal(publicShare.visualData?.xpValue, 98_000);
  assert.equal(publicShare.visualData?.avatarPhotoUrl, 'https://example.com/lucas.jpg');
  assert.ok(!publicShare.quote?.startsWith('Alcançando'));

  const anonShare = buildRankingShareInput(otherAnon);
  assert.equal(anonShare.visualData?.avatarPhotoUrl, null);

  // Modal memoizes input & keys ShareStudyButton by stable profile key to prevent stale state across profiles
  const modalSrc = readFileSync('src/components/LeaderboardProfileModal.tsx', 'utf8');
  assert.ok(modalSrc.includes('useMemo('));
  assert.ok(modalSrc.includes('key={`${entry.position}:${entry.displayName}:${entry.xp}:${entry.createdAtIso}`}'));
  assert.ok(modalSrc.includes('entry.isCurrentUser || !entry.isAnonymous'));
});

// 9. Todos os 3 formatos de imagem (1:1, 9:16, 4:5)
test('v0.6.0 #9: ranking share card composes cleanly across 1:1, 9:16, and 4:5 with format-specific canvas layout', () => {
  const entry = makePublicEntry();
  const input = buildRankingShareInput(entry);
  const formats: Array<{ id: ShareFormatId; w: number; h: number }> = [
    { id: 'square', w: 1080, h: 1080 },
    { id: 'stories', w: 1080, h: 1920 },
    { id: 'feed', w: 1080, h: 1350 },
  ];

  for (const f of formats) {
    const draft = createShareStudioDraft(input, { preferredFormat: f.id, preferredTemplate: 'navy_gold' });
    const card = composeShareCard(draft);
    assert.equal(card.width, f.w);
    assert.equal(card.height, f.h);
    assert.equal(card.visualKind, 'ranking');
    assert.equal(card.title, 'Maria Oliveira');
    assert.equal(card.visualData.rankTitle, 'Mestre II');
    assert.equal(card.visualData.positionNumber, 1);
  }

  // Ensure renderRankingBody clamps hero position number & uses dedicated monogram helper
  const canvasSrc = readFileSync('src/utils/shareCardCanvas.ts', 'utf8');
  assert.ok(canvasSrc.includes('clampSingleLine(ctx, posDisplay, crestW - 64)'));
  assert.ok(canvasSrc.includes('drawProfileAvatarCircle(ctx, centerX, avatarCy, avatarR, displayName, pal, avatarImg)'));
  assert.ok(canvasSrc.includes('1º LUGAR · PÓDIO'));
  assert.ok(canvasSrc.includes('2º LUGAR · PÓDIO'));
  assert.ok(canvasSrc.includes('3º LUGAR · PÓDIO'));
});

// 10. Guardas estruturais Android & Desktop no painel de categorias
test('v0.6.0 #10: Categories panel renders divisions, avoids /0 display, and stays responsive', () => {
  const src = readFileSync('src/components/AdaptiveModule.tsx', 'utf8');
  assert.ok(src.includes('getDivisionsForCategory(rk.title, userXp)'));
  assert.ok(src.includes('Ferro a Líder: 5 divisões (V → I) · Mestre: 3 divisões (III → II → I)'));
  assert.ok(src.includes('0 XP (inicial)'));
  assert.ok(src.includes('Rank máximo alcançado · Mestre I'));
  assert.ok(src.includes('grid-cols-1 sm:grid-cols-2'));
});
