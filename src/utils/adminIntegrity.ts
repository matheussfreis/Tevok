import {
  ALL_ACHIEVEMENTS,
  DEV_COMMUNITY_ACHIEVEMENT_IDS,
  QUICK_STUDY_ACHIEVEMENT_IDS,
} from '../data/achievementsData';
import { TIMELINE_EVENTS, WORLD_ARTICLES } from '../data/advancedData';
import { ATLAS_LOCATIONS, ATLAS_ROUTES } from '../data/atlasData';
import { LAB_STUDIES } from '../data/bibleLabData';
import { BOOKS_INFO } from '../data/booksData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { BIBLICAL_CIVILIZATIONS } from '../data/civilizationsData';
import { ALL_66_BOOKS_CURRICULUM_MATRIX } from '../data/curriculumAudit';
import { GIFT_CATEGORIES_META, STRUCTURED_GIFTS_LIBRARY } from '../data/giftsStructuredData';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { LEGACY_NT_LESSON_ID_MAP } from '../data/ntLessonMigration';
import { ALL_OT_STUDIES, OT_TOTAL_STUDIES } from '../data/otStudies';
import { BIBLIOMANCY_LIBRARY } from '../data/bibliomancyData';
import { ALL_PROVERBS_PERSPECTIVES } from '../data/proverbsPerspectives';
import {
  ALL_QUICK_STUDIES,
  buildQuickStudyFiveSteps,
  getQuickStudyProgress,
  NT_QUICK_STUDIES,
  OT_QUICK_STUDIES,
  QUICK_STUDY_TOTAL_STEPS,
} from '../data/quickStudies';
import { ALL_COMPARATIVE_PERSPECTIVES } from '../data/theologicalPerspectivesExtra';
import { WORLD_ENCYCLOPEDIA_V040 } from '../data/worldEncyclopediaV040';
import { WORLD_CULTURAL_DOMAINS, WORLD_EXPANSION_V046 } from '../data/worldExpansionV046';
import {
  ALL_FORMATION_TOPICS,
  FORMATION_CATEGORIES,
  FORMATION_JOURNEYS,
} from '../data/christianFormationData';
import { ALL_COLLECTIBLES } from '../data/collectiblesRegistry';
import { DAILY_TASK_MODULE_REGISTRY } from '../engine/dailyGoals';
import { parseBibleReference } from '../engine/scriptureParser';
import type { TeolearnState } from '../types/teolearn';
import { getAtlasCertaintyCounts } from './atlasUtils';
import { runPedagogicalAudit } from './pedagogicalValidator';
import { getNTSchoolStats, getOTSchoolStats } from './schoolProgress';

export const FIRESTORE_ACHIEVEMENT_CAP = 400;
export const FIRESTORE_COMPLETED_UNITS_CAP = 500;

export interface IntegrityIssue {
  severity: 'ok' | 'warn' | 'error';
  area: string;
  message: string;
}

export interface AdminIntegrityReport {
  generatedAt: string;
  counts: {
    books: number;
    otBooks: number;
    ntBooks: number;
    otStudies: number;
    ntStudies: number;
    totalSchoolStudies: number;
    otQuickStudies: number;
    ntQuickStudies: number;
    totalQuickStudies: number;
    quickStudyStepsPerItem: number;
    quickStudyAchievements: number;
    devCommunityAchievements: number;
    characters: number;
    terms: number;
    atlasLocations: number;
    atlasRoutes: number;
    atlasConfirmed: number;
    atlasTraditional: number;
    atlasHypothetical: number;
    comparativePerspectives: number;
    labStudies: number;
    labUniqueTitles: number;
    worldCivilizations: number;
    worldCulturalDomains: number;
    worldCulturalDossiers: number;
    worldArticles: number;
    worldTimelineEvents: number;
    worldArcheologyEntries: number;
    giftsCategories: number;
    giftsStructuredItems: number;
    proverbsPerspectives: number;
    bibliomancyVerses: number;
    achievements: number;
    firestoreAchievementCap: number;
    firestoreUnitsCap: number;
    formationCategories: number;
    formationTopics: number;
    formationJourneys: number;
    collectiblesTotal: number;
    dailyTaskModules: number;
  };
  schoolsAudit: {
    atDistributionRange: string;
    ntDistributionRange: string;
    ntUniformDistributionDetected: boolean;
    outOfRangeBooksCount: number;
    outOfRangeBookNames: string[];
    invalidRefsTotal: number;
    duplicateIdsTotal: number;
    duplicateTitlesTotal: number;
    legacyMigrationKeysCount: number;
    brokenLegacyTargetsCount: number;
    brokenBookLinksCount: number;
  };
  userProgressSnapshot: {
    atLessonsCompleted: number;
    atLessonsPending: number;
    ntLessonsCompleted: number;
    ntLessonsPending: number;
    atQuickCompleted: number;
    atQuickPending: number;
    ntQuickCompleted: number;
    ntQuickPending: number;
    quickAchievementsUnlocked: number;
    quickAchievementsTotal: number;
    quickReconciliationsCount: number;
    collectedFlashcards: number;
    savedFlashcards: number;
    featuredAchievementsCount: number;
    specialRecognitionsCount: number;
  };
  issues: IntegrityIssue[];
  healthy: boolean;
  xpCheck: {
    currentXp: number;
    rewardedKeysCount: number;
    duplicateRewardKeys: number;
    negativeXp: boolean;
  };
  summaryText: string;
}

function findDuplicateIds(ids: string[]): string[] {
  const seen = new Set<string>();
  const dups = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) dups.add(id);
    seen.add(id);
  }
  return Array.from(dups);
}

/**
 * Pure, PII-free content and data-integrity audit for the Tevok admin panel.
 * Computes every single count live from active data catalogs and user state
 * (zero hardcoded numbers).
 */
export function buildAdminIntegrityReport(
  state?: Pick<
    TeolearnState,
    | 'xp'
    | 'rewardedActionIds'
    | 'completedUnitIds'
    | 'completedMissionIds'
    | 'unlockedAchievementIds'
    | 'collectedFlashcardIds'
    | 'savedFlashcardIds'
    | 'featuredAchievementIds'
    | 'specialRecognitionIds'
    | 'quickStudyReconciliations'
  >,
): AdminIntegrityReport {
  const issues: IntegrityIssue[] = [];

  const bookIds = new Set(BOOKS_INFO.map((b) => b.id));
  const charIds = new Set(BIBLICAL_CHARACTERS.map((c) => c.id));
  const termIds = new Set(GLOSSARY_TERMS.filter((t) => Boolean(t.id)).map((t) => t.id!));
  const otStudyIds = new Set(ALL_OT_STUDIES.map((s) => s.id));
  const ntLessonIds = new Set(NT_CURRICULUM.map((l) => l.id));
  const locIds = new Set(ATLAS_LOCATIONS.map((l) => l.id));
  const achIds = new Set(ALL_ACHIEVEMENTS.map((a) => a.id));

  // 1. Duplicate ID checks across ALL core catalogs
  const dupChecks: Array<[string, string[]]> = [
    ['Estudos AT', findDuplicateIds(ALL_OT_STUDIES.map((s) => s.id))],
    ['Estudos NT', findDuplicateIds(NT_CURRICULUM.map((l) => l.id))],
    ['Estudos Rápidos (AT+NT)', findDuplicateIds(ALL_QUICK_STUDIES.map((q) => q.id))],
    ['Personagens', findDuplicateIds(BIBLICAL_CHARACTERS.map((c) => c.id))],
    ['Termos (com ID)', findDuplicateIds(GLOSSARY_TERMS.filter((t) => t.id).map((t) => t.id!))],
    ['Atlas (locais)', findDuplicateIds(ATLAS_LOCATIONS.map((l) => l.id))],
    ['Atlas (rotas)', findDuplicateIds(ATLAS_ROUTES.map((r) => r.id))],
    ['Perspectivas', findDuplicateIds(ALL_COMPARATIVE_PERSPECTIVES.map((p) => p.id))],
    ['Laboratório (IDs)', findDuplicateIds(LAB_STUDIES.map((l) => l.id))],
    ['Laboratório (Títulos)', findDuplicateIds(LAB_STUDIES.map((l) => l.title.trim().toLowerCase()))],
    ['Mundo Bíblico (Cultura)', findDuplicateIds(WORLD_EXPANSION_V046.map((w) => w.id))],
    ['Dons Estruturados', findDuplicateIds(STRUCTURED_GIFTS_LIBRARY.map((g) => g.id))],
    ['Provérbios (Perspectivas)', findDuplicateIds(ALL_PROVERBS_PERSPECTIVES.map((p) => p.id))],
    ['Bibliomancia (IDs)', findDuplicateIds(BIBLIOMANCY_LIBRARY.map((b) => b.id))],
    [
      'Bibliomancia (Referências)',
      findDuplicateIds(
        BIBLIOMANCY_LIBRARY.map((b) =>
          b.reference.trim().toLowerCase().replace(/[–—]/g, '-').replace(/\s+/g, ' '),
        ),
      ),
    ],
    ['Conquistas', findDuplicateIds(ALL_ACHIEVEMENTS.map((a) => a.id))],
    ['Formação Cristã (Temas)', findDuplicateIds(ALL_FORMATION_TOPICS.map((t) => t.id))],
    ['Formação Cristã (Jornadas)', findDuplicateIds(FORMATION_JOURNEYS.map((j) => j.id))],
    ['Colecionáveis', findDuplicateIds(ALL_COLLECTIBLES.map((c) => c.id))],
  ];
  for (const [area, dups] of dupChecks) {
    if (dups.length > 0) {
      issues.push({
        severity: 'error',
        area,
        message: `${dups.length} item(ns) duplicado(s): ${dups.slice(0, 5).join(', ')}`,
      });
    }
  }

  // 2. Pedagogical distribution & audit across ALL 66 books (AT + NT)
  const pedAudit = runPedagogicalAudit();
  const otMatrix = ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.testament === 'AT');
  const ntMatrix = ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.testament === 'NT');
  const otCounts = otMatrix.map((b) => b.existingLessonCount);
  const ntCounts = ntMatrix.map((b) => b.existingLessonCount);
  const atMin = otCounts.length ? Math.min(...otCounts) : 0;
  const atMax = otCounts.length ? Math.max(...otCounts) : 0;
  const ntMin = ntCounts.length ? Math.min(...ntCounts) : 0;
  const ntMax = ntCounts.length ? Math.max(...ntCounts) : 0;
  const ntUniformDistributionDetected = ntCounts.length > 0 && new Set(ntCounts).size === 1;

  const outOfRangeBooks = ALL_66_BOOKS_CURRICULUM_MATRIX.filter(
    (b) => b.existingLessonCount < b.recommendedRange.min || b.existingLessonCount > b.recommendedRange.max,
  );

  if (ntUniformDistributionDetected) {
    issues.push({
      severity: 'warn',
      area: 'Distribuição NT',
      message: `Distribuição uniforme detectada no NT (todos os ${ntMatrix.length} livros com ${ntMin} lições).`,
    });
  }
  if (outOfRangeBooks.length > 0) {
    issues.push({
      severity: 'warn',
      area: 'Distribuição Pedagógica',
      message: `${outOfRangeBooks.length} livro(s) fora da faixa recomendada: ${outOfRangeBooks.slice(0, 5).map((b) => `${b.name} (${b.existingLessonCount})`).join(', ')}`,
    });
  }

  // 3. Validate Quick Studies (50 AT + 50 NT, 5 steps each) & achievements
  let invalidQuickRefs = 0;
  let brokenBookLinks = 0;
  let invalidQuickSteps = 0;
  for (const qs of ALL_QUICK_STUDIES) {
    if (!parseBibleReference(qs.keyRef)) invalidQuickRefs += 1;
    if (!bookIds.has(qs.bookId)) brokenBookLinks += 1;
    const steps = buildQuickStudyFiveSteps(qs);
    if (
      !steps.intro.summary.trim() ||
      !steps.explanation.body.trim() ||
      !steps.centralReference.contextNote.trim() ||
      !steps.biblicalConnection.connectionText.trim() ||
      !steps.reflection.synthesis.trim()
    ) {
      invalidQuickSteps += 1;
    }
  }
  for (const l of NT_CURRICULUM) {
    if (!bookIds.has(l.bookId)) brokenBookLinks += 1;
  }
  for (const s of ALL_OT_STUDIES) {
    if (!bookIds.has(s.bookId)) brokenBookLinks += 1;
  }
  if (OT_QUICK_STUDIES.length !== 50 || NT_QUICK_STUDIES.length !== 50) {
    issues.push({
      severity: 'warn',
      area: 'Estudos Rápidos',
      message: `Esperados 50 AT + 50 NT; encontrados ${OT_QUICK_STUDIES.length} AT e ${NT_QUICK_STUDIES.length} NT.`,
    });
  }
  if (invalidQuickSteps > 0) {
    issues.push({
      severity: 'error',
      area: 'Estudos Rápidos (5 Etapas)',
      message: `${invalidQuickSteps} estudo(s) rápido(s) com etapa vazia.`,
    });
  }
  if (invalidQuickRefs > 0) {
    issues.push({
      severity: 'error',
      area: 'Estudos Rápidos → Referências',
      message: `${invalidQuickRefs} referência(s) bíblica(s) inválida(s) nos Estudos Rápidos.`,
    });
  }
  if (brokenBookLinks > 0) {
    issues.push({
      severity: 'error',
      area: 'Escolas → Livros',
      message: `${brokenBookLinks} vínculo(s) com bookId inexistente no catálogo de 66 livros.`,
    });
  }

  const missingQuickAchs = QUICK_STUDY_ACHIEVEMENT_IDS.filter((id) => !achIds.has(id));
  if (missingQuickAchs.length > 0) {
    issues.push({
      severity: 'error',
      area: 'Conquistas (Estudos Rápidos)',
      message: `${missingQuickAchs.length} conquista(s) de Estudos Rápidos ausente(s): ${missingQuickAchs.join(', ')}`,
    });
  }

  const missingDevAchs = DEV_COMMUNITY_ACHIEVEMENT_IDS.filter((id) => !achIds.has(id));
  if (missingDevAchs.length > 0) {
    issues.push({
      severity: 'error',
      area: 'Conquistas (Desenvolvimento/Comunidade)',
      message: `${missingDevAchs.length} conquista(s) de comunidade ausente(s).`,
    });
  }

  // 4. Bible Lab (>= 100 studies), Gifts (5 categories × 7 sections), World (10 domains), Proverbs (93)
  if (LAB_STUDIES.length < 100) {
    issues.push({
      severity: 'warn',
      area: 'Laboratório Bíblico',
      message: `Esperados >= 100 estudos únicos; encontrados ${LAB_STUDIES.length}.`,
    });
  }
  const incompleteGifts = STRUCTURED_GIFTS_LIBRARY.filter(
    (g) =>
      !g.definitionAndIntro.trim() ||
      !g.biblicalFoundation.trim() ||
      !g.theologicalExplanation.trim() ||
      !g.biblicalExamples.trim() ||
      !g.practicalApplication.trim() ||
      !g.deepening.trim() ||
      !g.reflectionAndConclusion.trim(),
  );
  if (incompleteGifts.length > 0) {
    issues.push({
      severity: 'error',
      area: 'Dons Estruturados',
      message: `${incompleteGifts.length} item(ns) sem todas as 7 seções obrigatórias.`,
    });
  }
  if (ALL_PROVERBS_PERSPECTIVES.length !== 93) {
    issues.push({
      severity: 'warn',
      area: 'Provérbios do Dia',
      message: `Esperadas 93 perspectivas (31 × 3); encontradas ${ALL_PROVERBS_PERSPECTIVES.length}.`,
    });
  }
  if (BIBLIOMANCY_LIBRARY.length !== 400) {
    issues.push({
      severity: 'warn',
      area: 'Bibliomancia',
      message: `Esperados 400 versículos distintos; encontrados ${BIBLIOMANCY_LIBRARY.length}.`,
    });
  }

  // 5. Legacy NT lesson migration map integrity
  const legacyEntries = Object.entries(LEGACY_NT_LESSON_ID_MAP);
  const brokenLegacyTargets = legacyEntries.filter(([, target]) => !ntLessonIds.has(target));
  if (brokenLegacyTargets.length > 0) {
    issues.push({
      severity: 'error',
      area: 'Migração NT',
      message: `${brokenLegacyTargets.length} destino(s) de migração NT não existe(m) no currículo ativo.`,
    });
  }

  // 6. Pedagogical audit errors
  if (pedAudit.invalidRefsCount > 0) {
    issues.push({
      severity: 'warn',
      area: 'Referências AT/NT',
      message: `${pedAudit.invalidRefsCount} referência(s) pendente(s) de revisão de formato.`,
    });
  }
  if (pedAudit.duplicateTitlesCount > 0) {
    issues.push({
      severity: 'warn',
      area: 'Títulos Repetidos',
      message: `${pedAudit.duplicateTitlesCount} título(s) duplicado(s) dentro do mesmo livro.`,
    });
  }
  if (pedAudit.quizIssuesCount > 0) {
    issues.push({
      severity: 'error',
      area: 'Quizzes das Lições',
      message: `${pedAudit.quizIssuesCount} quiz(zes) inválido(s) ou sem gabarito.`,
    });
  }

  // 7. Broken cross-refs in Atlas & World Expansion
  let brokenAtlasChars = 0;
  let brokenAtlasConnected = 0;
  for (const loc of ATLAS_LOCATIONS) {
    for (const cid of loc.relatedCharacterIds ?? []) {
      if (!charIds.has(cid)) brokenAtlasChars += 1;
    }
    for (const lid of loc.connectedLocationIds ?? []) {
      if (!locIds.has(lid)) brokenAtlasConnected += 1;
    }
  }
  let brokenRouteStops = 0;
  for (const rt of ATLAS_ROUTES) {
    for (const st of rt.stops) {
      if (!locIds.has(st)) brokenRouteStops += 1;
    }
  }
  if (brokenAtlasChars > 0) {
    issues.push({ severity: 'error', area: 'Atlas → Personagens', message: `${brokenAtlasChars} referência(s) inválida(s)` });
  }
  if (brokenAtlasConnected > 0) {
    issues.push({ severity: 'error', area: 'Atlas → Locais', message: `${brokenAtlasConnected} conexão(ões) inválida(s)` });
  }
  if (brokenRouteStops > 0) {
    issues.push({ severity: 'error', area: 'Atlas → Rotas', message: `${brokenRouteStops} parada(s) inexistente(s)` });
  }

  // 8. Broken cross-refs in Perspectives
  let brokenPerspRefs = 0;
  for (const p of ALL_COMPARATIVE_PERSPECTIVES) {
    for (const cid of p.relatedCharacterIds) if (!charIds.has(cid)) brokenPerspRefs += 1;
    for (const tid of p.relatedTermIds) if (!termIds.has(tid)) brokenPerspRefs += 1;
    for (const sid of p.relatedStudyIds) if (!otStudyIds.has(sid)) brokenPerspRefs += 1;
    for (const aid of p.relatedAtlasPlaceIds) if (!locIds.has(aid)) brokenPerspRefs += 1;
  }
  if (brokenPerspRefs > 0) {
    issues.push({ severity: 'error', area: 'Perspectivas → Referências', message: `${brokenPerspRefs} referência(s) quebrada(s)` });
  }

  // 9. Firestore rules caps check
  if (ALL_ACHIEVEMENTS.length > FIRESTORE_ACHIEVEMENT_CAP) {
    issues.push({
      severity: 'error',
      area: 'Firestore Rules',
      message: `Total de conquistas (${ALL_ACHIEVEMENTS.length}) excede o limite das regras (${FIRESTORE_ACHIEVEMENT_CAP})`,
    });
  }
  const totalSchoolStudies = OT_TOTAL_STUDIES + NT_CURRICULUM.length;
  if (totalSchoolStudies > FIRESTORE_COMPLETED_UNITS_CAP) {
    issues.push({
      severity: 'error',
      area: 'Firestore Rules',
      message: `Total de estudos AT+NT (${totalSchoolStudies}) excede o limite de completedUnitIds (${FIRESTORE_COMPLETED_UNITS_CAP})`,
    });
  }

  // 10. XP / rewardedActionIds consistency (no PII)
  const rawKeys = state?.rewardedActionIds ?? [];
  const dupRewardKeys = findDuplicateIds(rawKeys).length;
  const currentXp = state?.xp ?? 0;
  const negativeXp = currentXp < 0;
  if (negativeXp) {
    issues.push({ severity: 'error', area: 'XP', message: `XP negativo detectado (${currentXp})` });
  }
  if (dupRewardKeys > 0) {
    issues.push({ severity: 'warn', area: 'Anti-farming', message: `${dupRewardKeys} chave(s) de recompensa repetida(s)` });
  }

  // 9b. Formação Cristã biblical references validation
  let invalidFormationRefs = 0;
  for (const topic of ALL_FORMATION_TOPICS) {
    for (const refObj of topic.biblicalFoundation.references) {
      if (!parseBibleReference(refObj.reference)) {
        invalidFormationRefs += 1;
      }
    }
  }
  if (invalidFormationRefs > 0) {
    issues.push({
      severity: 'error',
      area: 'Formação Cristã → Referências',
      message: `${invalidFormationRefs} referência(s) bíblica(s) inválida(s) nos temas de Formação Cristã.`,
    });
  }

  if (issues.length === 0) {
    issues.push({
      severity: 'ok',
      area: 'Integridade Geral',
      message:
        `Escolas AT/NT (${totalSchoolStudies}), ${ALL_QUICK_STUDIES.length} Estudos Rápidos (${QUICK_STUDY_TOTAL_STEPS} etapas), ${FORMATION_JOURNEYS.length} jornadas e ${ALL_FORMATION_TOPICS.length} temas de Formação Cristã, ${ALL_COLLECTIBLES.length} Colecionáveis, ${DAILY_TASK_MODULE_REGISTRY.length} módulos nas Tarefas Diárias, ${LAB_STUDIES.length} Laboratórios e ${ALL_ACHIEVEMENTS.length} conquistas estão 100% íntegros.`,
    });
  }

  // Live session progress snapshot (zero PII)
  const otStats = getOTSchoolStats({ completedUnitIds: state?.completedUnitIds ?? [] });
  const ntStats = getNTSchoolStats({ completedUnitIds: state?.completedUnitIds ?? [] });
  const atQuickProg = getQuickStudyProgress('AT', state?.completedMissionIds);
  const ntQuickProg = getQuickStudyProgress('NT', state?.completedMissionIds);
  const unlockedSet = new Set(state?.unlockedAchievementIds ?? []);
  const quickAchievementsUnlocked = QUICK_STUDY_ACHIEVEMENT_IDS.filter((id) => unlockedSet.has(id)).length;
  const atlasCertainty = getAtlasCertaintyCounts(ATLAS_LOCATIONS);
  const labUniqueTitles = new Set(LAB_STUDIES.map((s) => s.title.trim().toLowerCase())).size;

  const counts = {
    books: BOOKS_INFO.length,
    otBooks: otMatrix.length,
    ntBooks: ntMatrix.length,
    otStudies: OT_TOTAL_STUDIES,
    ntStudies: NT_CURRICULUM.length,
    totalSchoolStudies,
    otQuickStudies: OT_QUICK_STUDIES.length,
    ntQuickStudies: NT_QUICK_STUDIES.length,
    totalQuickStudies: ALL_QUICK_STUDIES.length,
    quickStudyStepsPerItem: QUICK_STUDY_TOTAL_STEPS,
    quickStudyAchievements: QUICK_STUDY_ACHIEVEMENT_IDS.length - missingQuickAchs.length,
    devCommunityAchievements: DEV_COMMUNITY_ACHIEVEMENT_IDS.length - missingDevAchs.length,
    characters: BIBLICAL_CHARACTERS.length,
    terms: GLOSSARY_TERMS.length,
    atlasLocations: ATLAS_LOCATIONS.length,
    atlasRoutes: ATLAS_ROUTES.length,
    atlasConfirmed: atlasCertainty.confirmed,
    atlasTraditional: atlasCertainty.probable,
    atlasHypothetical: atlasCertainty.debated,
    comparativePerspectives: ALL_COMPARATIVE_PERSPECTIVES.length,
    labStudies: LAB_STUDIES.length,
    labUniqueTitles,
    worldCivilizations: BIBLICAL_CIVILIZATIONS.length,
    worldCulturalDomains: WORLD_CULTURAL_DOMAINS.length,
    worldCulturalDossiers: WORLD_EXPANSION_V046.length,
    worldArticles: WORLD_ARTICLES.length,
    worldTimelineEvents: TIMELINE_EVENTS.length,
    worldArcheologyEntries: WORLD_ENCYCLOPEDIA_V040.length,
    giftsCategories: GIFT_CATEGORIES_META.length,
    giftsStructuredItems: STRUCTURED_GIFTS_LIBRARY.length,
    proverbsPerspectives: ALL_PROVERBS_PERSPECTIVES.length,
    bibliomancyVerses: BIBLIOMANCY_LIBRARY.length,
    achievements: ALL_ACHIEVEMENTS.length,
    firestoreAchievementCap: FIRESTORE_ACHIEVEMENT_CAP,
    firestoreUnitsCap: FIRESTORE_COMPLETED_UNITS_CAP,
    formationCategories: FORMATION_CATEGORIES.length,
    formationTopics: ALL_FORMATION_TOPICS.length,
    formationJourneys: FORMATION_JOURNEYS.length,
    collectiblesTotal: ALL_COLLECTIBLES.length,
    dailyTaskModules: DAILY_TASK_MODULE_REGISTRY.length,
  };

  const schoolsAudit = {
    atDistributionRange: `${atMin}–${atMax} estudos/livro`,
    ntDistributionRange: `${ntMin}–${ntMax} estudos/livro`,
    ntUniformDistributionDetected,
    outOfRangeBooksCount: outOfRangeBooks.length,
    outOfRangeBookNames: outOfRangeBooks.map((b) => b.name),
    invalidRefsTotal: pedAudit.invalidRefsCount + invalidQuickRefs,
    duplicateIdsTotal: pedAudit.duplicateIdsCount,
    duplicateTitlesTotal: pedAudit.duplicateTitlesCount,
    legacyMigrationKeysCount: legacyEntries.length,
    brokenLegacyTargetsCount: brokenLegacyTargets.length,
    brokenBookLinksCount: brokenBookLinks,
  };

  const userProgressSnapshot = {
    atLessonsCompleted: otStats.completedLessons,
    atLessonsPending: Math.max(0, otStats.totalLessons - otStats.completedLessons),
    ntLessonsCompleted: ntStats.completedLessons,
    ntLessonsPending: Math.max(0, ntStats.totalLessons - ntStats.completedLessons),
    atQuickCompleted: atQuickProg.completed,
    atQuickPending: atQuickProg.pending,
    ntQuickCompleted: ntQuickProg.completed,
    ntQuickPending: ntQuickProg.pending,
    quickAchievementsUnlocked,
    quickAchievementsTotal: QUICK_STUDY_ACHIEVEMENT_IDS.length,
    quickReconciliationsCount: (state?.quickStudyReconciliations ?? []).length,
    collectedFlashcards: (state?.collectedFlashcardIds ?? []).length,
    savedFlashcards: (state?.savedFlashcardIds ?? []).length,
    featuredAchievementsCount: (state?.featuredAchievementIds ?? []).length,
    specialRecognitionsCount: (state?.specialRecognitionIds ?? []).length,
  };

  const healthy = !issues.some((i) => i.severity === 'error');
  const generatedAt = new Date().toISOString();

  const summaryLines = [
    `TEVOK — Log de Auditoria de Conteúdo & Integridade (${generatedAt})`,
    `Status: ${healthy ? 'SAUDÁVEL' : 'REQUER ATENÇÃO'}`,
    `Escola AT: ${counts.otBooks} livros | ${counts.otStudies} estudos (${schoolsAudit.atDistributionRange}) | Concluídos: ${userProgressSnapshot.atLessonsCompleted}/${counts.otStudies}`,
    `Escola NT: ${counts.ntBooks} livros | ${counts.ntStudies} estudos (${schoolsAudit.ntDistributionRange}) | Concluídos: ${userProgressSnapshot.ntLessonsCompleted}/${counts.ntStudies}`,
    `Estudos Rápidos: AT ${userProgressSnapshot.atQuickCompleted}/${counts.otQuickStudies} | NT ${userProgressSnapshot.ntQuickCompleted}/${counts.ntQuickStudies} (${counts.totalQuickStudies} × ${counts.quickStudyStepsPerItem} etapas | Reconciliações: ${userProgressSnapshot.quickReconciliationsCount})`,
    `Laboratório Bíblico: ${counts.labStudies} estudos (${counts.labUniqueTitles} títulos únicos)`,
    `Atlas Bíblico: ${counts.atlasLocations} locais (${counts.atlasConfirmed} Confirmadas, ${counts.atlasTraditional} Tradicionais, ${counts.atlasHypothetical} Hipotéticas) / ${counts.atlasRoutes} rotas`,
    `Glossário & Flashcards: ${counts.terms} termos (${userProgressSnapshot.collectedFlashcards} colecionados · ${userProgressSnapshot.savedFlashcards} salvos)`,
    `Mundo Bíblico: ${counts.worldCivilizations} povos | ${counts.worldCulturalDossiers} dossiês em ${counts.worldCulturalDomains} domínios | ${counts.worldArticles} artigos | ${counts.worldTimelineEvents} marcos | ${counts.worldArcheologyEntries} arqueol.`,
    `Dons & Mordomia: ${counts.giftsCategories} categorias | ${counts.giftsStructuredItems} fichas estruturadas em 7 seções`,
    `Provérbios do Dia: 31 capítulos × 3 perspectivas = ${counts.proverbsPerspectives} perspectivas únicas`,
    `Formação Cristã: ${counts.formationJourneys} jornadas | ${counts.formationTopics} temas em ${counts.formationCategories} categorias`,
    `Colecionáveis: ${counts.collectiblesTotal} itens centralizados | Tarefas Diárias: ${counts.dailyTaskModules} módulos configuráveis`,
    `Conquistas: ${counts.achievements} / ${counts.firestoreAchievementCap} (${counts.devCommunityAchievements} especiais verificadas | Destaques ativos: ${userProgressSnapshot.featuredAchievementsCount}/3)`,
    `XP local da sessão: ${currentXp} | Chaves de recompensa: ${rawKeys.length} (duplicadas: ${dupRewardKeys})`,
    'Ocorrências:',
    ...issues.map((i) => `- [${i.severity.toUpperCase()}] ${i.area}: ${i.message}`),
  ];

  return {
    generatedAt,
    counts,
    schoolsAudit,
    userProgressSnapshot,
    issues,
    healthy,
    xpCheck: {
      currentXp,
      rewardedKeysCount: rawKeys.length,
      duplicateRewardKeys: dupRewardKeys,
      negativeXp,
    },
    summaryText: summaryLines.join('\n'),
  };
}
