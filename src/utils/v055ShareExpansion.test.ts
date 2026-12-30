import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildPublicUrl,
  getPublicShareHostLabel,
  getPublicShareUrl,
  PUBLIC_APP_DISPLAY_HOST,
  PUBLIC_APP_ORIGIN,
  PUBLIC_PROFILE_ROUTE_ENABLED,
  PUBLIC_ROUTES,
} from '../config/publicUrls';
import {
  composeShareCard,
  createShareStudioDraft,
  resetShareDraft,
  sanitizePublicText,
  SHARE_FORMATS,
  SHARE_TEMPLATES,
  toggleDraftMetric,
  type ShareFormatId,
  type ShareTemplateId,
} from './shareCardModel';
import {
  buildAchievementCollectionShareInput,
  buildAchievementShareInput,
  buildMilestoneShareInput,
  buildProfileShareInput,
  buildProgressShareInput,
  buildQuizResultShareInput,
  buildRankingShareInput,
} from './shareBuilders';
import { buildNativeImageShareData } from './shareCardCanvas';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { createInitialState } from '../engine/storage';
import { resolveProfileAvatar } from './profileIdentity';
import type { PublicLeaderboardEntry, RankingMedal } from './leaderboard';
import type { RewardNotification } from '../types/teolearn';

const ROOT_DIR = path.resolve(process.cwd());

function makeMedal(position: number): RankingMedal {
  if (position === 1) {
    return {
      id: 'pos_1',
      label: '1º Lugar Global',
      shortLabel: '#1',
      tier: 'top_3',
      description: 'Pódio de Ouro',
      minPosition: 1,
      maxPosition: 1,
    };
  }
  if (position === 2) {
    return {
      id: 'pos_2',
      label: '2º Lugar Global',
      shortLabel: '#2',
      tier: 'top_3',
      description: 'Pódio de Prata',
      minPosition: 2,
      maxPosition: 2,
    };
  }
  return {
    id: 'pos_7',
    label: 'Top 9 Global',
    shortLabel: '#7',
    tier: 'top_9',
    description: 'Destaque entre os 9 primeiros',
    minPosition: 7,
    maxPosition: 7,
  };
}

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, acc);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

test('Centralized public domain configuration is the single source of truth in runtime code', () => {
  assert.equal(PUBLIC_APP_ORIGIN, 'https://tevok.vercel.app');
  assert.equal(PUBLIC_APP_DISPLAY_HOST, 'tevok.vercel.app');
  assert.equal(PUBLIC_PROFILE_ROUTE_ENABLED, false);
  assert.equal(PUBLIC_ROUTES.home, '/');
  assert.equal(PUBLIC_ROUTES.publicProfileTemplate, null);

  assert.equal(getPublicShareHostLabel(), 'tevok.vercel.app');
  assert.equal(buildPublicUrl(), 'https://tevok.vercel.app');
  assert.equal(buildPublicUrl('/'), 'https://tevok.vercel.app');
  assert.equal(buildPublicUrl('sobre'), 'https://tevok.vercel.app/sobre');
  assert.equal(buildPublicUrl('/sobre'), 'https://tevok.vercel.app/sobre');

  // Honest routing: never fabricates non-existent /perfil/* routes
  assert.equal(getPublicShareUrl('home'), 'https://tevok.vercel.app');
  assert.equal(getPublicShareUrl('profile', { profileSlug: 'joao' }), 'https://tevok.vercel.app');
  assert.equal(getPublicShareUrl('achievement', { achievementId: 'ach-1' }), 'https://tevok.vercel.app');
  assert.equal(getPublicShareUrl('ranking'), 'https://tevok.vercel.app');

  // Static audit: runtime source files must NOT hardcode tevok.vercel.app outside publicUrls.ts
  const srcDir = path.join(ROOT_DIR, 'src');
  const allowedRelPaths = new Set([
    path.normalize('src/config/publicUrls.ts'),
    path.normalize('src/config/versioning.ts'),
    path.normalize('src/config/technicalDossierData.ts'),
  ]);

  const offenders: string[] = [];
  for (const filePath of walkSourceFiles(srcDir)) {
    const rel = path.normalize(path.relative(ROOT_DIR, filePath));
    if (rel.endsWith('.test.ts') || allowedRelPaths.has(rel)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('tevok.vercel.app')) {
      offenders.push(rel);
    }
  }
  assert.deepEqual(
    offenders,
    [],
    `Found hardcoded "tevok.vercel.app" outside src/config/publicUrls.ts: ${offenders.join(', ')}`,
  );
});

test('Individual achievement sharing only allows unlocked achievements and preserves integrity', () => {
  const state = createInitialState();
  const sampleAch = ALL_ACHIEVEMENTS[0];
  const lockedAch = ALL_ACHIEVEMENTS[1];
  assert.ok(sampleAch && lockedAch);

  state.unlockedAchievementIds = [sampleAch.id];
  state.achievementUnlockDates = { [sampleAch.id]: '2026-12-29' };

  // Locked achievement must return null
  assert.equal(buildAchievementShareInput(lockedAch, state), null);

  // Unlocked achievement builds complete achievement card
  const input = buildAchievementShareInput(sampleAch, state);
  assert.ok(input);
  assert.equal(input.origin, 'conquistas');
  assert.equal(input.visualKind, 'achievement');
  assert.equal(input.title, sampleAch.title);
  assert.equal(input.visualData?.dateLabel, '29/12/2026');

  const draft = createShareStudioDraft(input);
  assert.equal(draft.includeDescription, false);
  const composed = composeShareCard(draft);
  assert.equal(composed.visualKind, 'achievement');
  assert.equal(composed.shareUrl, 'https://tevok.vercel.app');
  assert.equal(composed.displayHost, 'tevok.vercel.app');
  assert.ok(composed.copyableText.includes('https://tevok.vercel.app'));
  assert.ok(composed.copyableText.includes(sampleAch.title));
});

test('Curated multi-achievement collection filters locked IDs, deduplicates, and caps at 6 items', () => {
  const state = createInitialState();
  const unlockedSlice = ALL_ACHIEVEMENTS.slice(0, 8);
  const lockedAch = ALL_ACHIEVEMENTS[10];
  assert.ok(unlockedSlice.length === 8 && lockedAch);

  state.unlockedAchievementIds = unlockedSlice.map((a) => a.id);
  state.xp = 1420;

  // Only locked IDs -> null
  assert.equal(buildAchievementCollectionShareInput([lockedAch.id], state), null);

  // Single unlocked + locked mixed -> delegates to individual achievement card
  const single = buildAchievementCollectionShareInput([lockedAch.id, unlockedSlice[0].id], state);
  assert.ok(single);
  assert.equal(single.title, unlockedSlice[0].title);
  assert.equal(single.visualData?.items, undefined);

  // Multiple unlocked + duplicates + locked -> filters locked, deduplicates, caps at 6
  const collection = buildAchievementCollectionShareInput(
    [
      lockedAch.id,
      unlockedSlice[0].id,
      unlockedSlice[0].id,
      unlockedSlice[1].id,
      unlockedSlice[2].id,
      unlockedSlice[3].id,
      unlockedSlice[4].id,
      unlockedSlice[5].id,
      unlockedSlice[6].id,
      unlockedSlice[7].id,
    ],
    state,
    'Ana Clara',
  );
  assert.ok(collection);
  assert.equal(collection.visualKind, 'achievement');
  assert.equal(collection.visualData?.items?.length, 6);
  assert.ok(!collection.visualData?.items?.some((item) => item.id === lockedAch.id));

  const composed = composeShareCard(createShareStudioDraft(collection));
  assert.equal(composed.visualData.items.length, 6);
  assert.equal(composed.shareUrl, 'https://tevok.vercel.app');
});

test('Profile share card enforces strict privacy, respects ranking privacy flags, and supports toggleable metrics', () => {
  const state = createInitialState();
  state.profile.name = 'Lucas Martins';
  state.profile.birthDate = '1994-05-18';
  state.profile.joinedAt = '2026-01-10T12:00:00.000Z';
  state.profile.hideRankingBadgeOnProfile = false;
  state.profile.rankingVisibility = 'visible';
  state.xp = 2350;
  state.readChapterIds = ['GEN-1', 'GEN-2', 'JHN-1', 'JHN-3'];
  state.unlockedAchievementIds = ALL_ACHIEVEMENTS.slice(0, 4).map((a) => a.id);
  state.featuredAchievementIds = ALL_ACHIEVEMENTS.slice(0, 2).map((a) => a.id);
  state.christianFormationDiary = [
    {
      id: 'secret-entry-1',
      topicId: 'cf-amor',
      date: '2026-12-28',
      title: 'Reflexão íntima',
      content: 'CONFIDENCIAL_DIARIO_PESSOAL_NAO_COMPARTILHAR',
      createdAtIso: '2026-12-28T12:00:00.000Z',
    },
  ];

  const rankingEntry: PublicLeaderboardEntry = {
    position: 7,
    bestPosition: 2,
    displayName: 'Lucas Martins',
    isAnonymous: false,
    isCurrentUser: true,
    avatar: resolveProfileAvatar('scroll'),
    photoUrl: null,
    xp: 2350,
    rankBadgeLabel: 'Rank 5',
    rankTitle: 'Estudante Aplicado',
    tier: 'top_9',
    currentMedal: makeMedal(7),
    bestMedal: makeMedal(2),
    createdAtIso: '2026-01-10T12:00:00.000Z',
    joinedDateLabel: '10/01/2026',
    accountAgeLabel: '353 dias',
    accountAgeDays: 353,
    featuredAchievementIds: state.featuredAchievementIds,
    publicStats: {
      readChapters: 4,
      completedLessons: 12,
      achievements: 4,
      streakDays: 5,
      studyDays: 18,
    },
  };

  const input = buildProfileShareInput({
    state,
    displayName: 'Lucas Martins',
    avatarId: 'scroll',
    rankingEntry,
  });

  assert.equal(input.origin, 'perfil');
  assert.equal(input.visualKind, 'profile');
  assert.equal(input.visualData?.hasDirectPublicRoute, false);
  assert.equal(input.visualData?.positionNumber, 7);
  assert.equal(input.visualData?.medalName, 'Top 9 Global');

  let draft = createShareStudioDraft(input);
  assert.equal(draft.includeDescription, false);
  assert.equal(draft.visualData.hasDirectPublicRoute, false);

  const composed = composeShareCard(draft);
  const serialized = JSON.stringify(composed);

  // Strict privacy checks: zero private diary, birthDate, UID, or email
  assert.ok(!serialized.includes('CONFIDENCIAL_DIARIO_PESSOAL_NAO_COMPARTILHAR'));
  assert.ok(!serialized.includes('1994-05-18'));
  assert.ok(!serialized.includes('secret-entry-1'));
  assert.equal(composed.shareUrl, 'https://tevok.vercel.app');

  // Toggle metric off & restore default
  const initialEnabledCount = draft.visualData.metrics.filter((m) => m.enabled).length;
  draft = toggleDraftMetric(draft, 'chapters');
  assert.equal(draft.visualData.metrics.filter((m) => m.enabled).length, initialEnabledCount - 1);
  draft = resetShareDraft(draft);
  assert.equal(draft.visualData.metrics.filter((m) => m.enabled).length, initialEnabledCount);

  // Respects hideRankingBadgeOnProfile
  state.profile.hideRankingBadgeOnProfile = true;
  const hiddenBadgeInput = buildProfileShareInput({ state, rankingEntry });
  assert.equal(hiddenBadgeInput.visualData?.positionNumber, null);
  assert.equal(hiddenBadgeInput.visualData?.positionLabel, '');

  // Respects anonymous ranking visibility
  state.profile.hideRankingBadgeOnProfile = false;
  state.profile.rankingVisibility = 'anonymous';
  const anonInput = buildProfileShareInput({ state, rankingEntry });
  assert.equal(anonInput.visualData?.positionNumber, null);

  // PII email stripping helper
  assert.equal(sanitizePublicText('Contato: user.secret@gmail.com no estudo'), 'Contato: no estudo');
});

test('Ranking, Progress, Quiz Result and Milestone builders render cleanly across all 3 formats and 4 templates', () => {
  const rankingInput = buildRankingShareInput({
    position: 2,
    bestPosition: 1,
    displayName: 'Maria Beatriz',
    isAnonymous: false,
    isCurrentUser: true,
    avatar: resolveProfileAvatar('olive'),
    photoUrl: null,
    xp: 5800,
    rankBadgeLabel: 'Rank 2',
    rankTitle: 'Expositor Bíblico',
    tier: 'top_3',
    currentMedal: makeMedal(2),
    bestMedal: makeMedal(1),
    createdAtIso: '2026-01-01T12:00:00.000Z',
    joinedDateLabel: '01/01/2026',
    accountAgeLabel: '362 dias',
    accountAgeDays: 362,
    featuredAchievementIds: [],
    publicStats: {
      readChapters: 90,
      completedLessons: 45,
      achievements: 40,
      streakDays: 14,
      studyDays: 60,
    },
  });
  assert.equal(rankingInput.kicker, '2º Lugar Global');
  assert.ok(rankingInput.extraText?.includes('1º Lugar Global'));

  const progressInput = buildProgressShareInput({
    origin: 'pregador',
    moduleLabel: 'Escola do Pregador',
    kicker: 'Formação em Pregação Bíblica',
    title: 'Progresso na Escola do Pregador',
    summary: 'Avançando com fidelidade ao texto bíblico e clareza na exposição.',
    completedCount: 7,
    totalCount: 10,
    unitLabel: 'etapas do curso',
    badgeIcon: 'graduation',
  });

  const quizInput = buildQuizResultShareInput({
    title: 'Desafio dos Evangelhos',
    correct: 9,
    total: 10,
    idk: 1,
    xpEarned: 45,
    verdict: 'Excelente domínio!',
  });

  const milestoneNotif: RewardNotification = {
    id: 'notif-1',
    kind: 'rank_up',
    title: 'Rank 4 Alcançado',
    subtitle: 'Você evoluiu para Estudante Pesquisador nas Escrituras.',
    xpBonus: 120,
    rankTitle: 'Estudante Pesquisador',
    rankBadge: 'Rank 4',
    progressPercent: 100,
  };
  const milestoneInput = buildMilestoneShareInput(milestoneNotif);

  const inputs = [rankingInput, progressInput, quizInput, milestoneInput];
  const formats: ShareFormatId[] = SHARE_FORMATS.map((f) => f.id);
  const templates: ShareTemplateId[] = SHARE_TEMPLATES.map((t) => t.id);

  for (const input of inputs) {
    for (const format of formats) {
      for (const templateId of templates) {
        const draft = createShareStudioDraft(input, {
          preferredFormat: format,
          preferredTemplate: templateId,
        });
        assert.equal(draft.includeDescription, false);
        const card = composeShareCard(draft);
        assert.equal(card.shareUrl, 'https://tevok.vercel.app');
        assert.equal(card.displayHost, 'tevok.vercel.app');
        assert.ok(card.title.length > 0);
        assert.ok(card.copyableText.includes('https://tevok.vercel.app'));
        assert.ok(card.width >= 1080 && card.height >= 1080);

        // Native image share payload sends ONLY files when includeDescription is false
        const fakeFile = new File(['png'], card.fileName, { type: 'image/png' });
        const nativeOnlyFile = buildNativeImageShareData(fakeFile, card);
        assert.deepEqual(Object.keys(nativeOnlyFile), ['files']);
      }
    }
  }
});
