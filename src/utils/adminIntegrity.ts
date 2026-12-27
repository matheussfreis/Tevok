import { ALL_ACHIEVEMENTS, QUICK_STUDY_ACHIEVEMENT_IDS } from '../data/achievementsData';
import { ATLAS_LOCATIONS, ATLAS_ROUTES } from '../data/atlasData';
import { LAB_STUDIES } from '../data/bibleLabData';
import { BOOKS_INFO } from '../data/booksData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { ALL_66_BOOKS_CURRICULUM_MATRIX } from '../data/curriculumAudit';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { LEGACY_NT_LESSON_ID_MAP } from '../data/ntLessonMigration';
import { ALL_OT_STUDIES, OT_TOTAL_STUDIES } from '../data/otStudies';
import {
  ALL_QUICK_STUDIES,
  getQuickStudyProgress,
  NT_QUICK_STUDIES,
  OT_QUICK_STUDIES,
} from '../data/quickStudies';
import { ALL_COMPARATIVE_PERSPECTIVES } from '../data/theologicalPerspectivesExtra';
import { parseBibleReference } from '../engine/scriptureParser';
import type { TeolearnState } from '../types/teolearn';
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
    quickStudyAchievements: number;
    characters: number;
    terms: number;
    atlasLocations: number;
    atlasRoutes: number;
    comparativePerspectives: number;
    labStudies: number;
    achievements: number;
    firestoreAchievementCap: number;
    firestoreUnitsCap: number;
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
 * Validates AT & NT Bible Schools, 100 Quick Studies, 10 Quick Study achievements,
 * pedagogical distribution, cross-references, legacy migration map, Firestore caps,
 * and XP anti-farming consistency — always derived dynamically from live app data.
 */
export function buildAdminIntegrityReport(
  state?: Pick<
    TeolearnState,
    'xp' | 'rewardedActionIds' | 'completedUnitIds' | 'completedMissionIds' | 'unlockedAchievementIds'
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

  // 1. Duplicate ID checks across ALL core catalogs (AT, NT, Quick Studies, Reference, Achievements)
  const dupChecks: Array<[string, string[]]> = [
    ['Estudos AT', findDuplicateIds(ALL_OT_STUDIES.map((s) => s.id))],
    ['Estudos NT', findDuplicateIds(NT_CURRICULUM.map((l) => l.id))],
    ['Estudos Rápidos (AT+NT)', findDuplicateIds(ALL_QUICK_STUDIES.map((q) => q.id))],
    ['Personagens', findDuplicateIds(BIBLICAL_CHARACTERS.map((c) => c.id))],
    ['Termos (com ID)', findDuplicateIds(GLOSSARY_TERMS.filter((t) => t.id).map((t) => t.id!))],
    ['Atlas (locais)', findDuplicateIds(ATLAS_LOCATIONS.map((l) => l.id))],
    ['Atlas (rotas)', findDuplicateIds(ATLAS_ROUTES.map((r) => r.id))],
    ['Perspectivas', findDuplicateIds(ALL_COMPARATIVE_PERSPECTIVES.map((p) => p.id))],
    ['Laboratório', findDuplicateIds(LAB_STUDIES.map((l) => l.id))],
    ['Conquistas', findDuplicateIds(ALL_ACHIEVEMENTS.map((a) => a.id))],
  ];
  for (const [area, dups] of dupChecks) {
    if (dups.length > 0) {
      issues.push({
        severity: 'error',
        area,
        message: `${dups.length} ID(s) duplicado(s): ${dups.slice(0, 5).join(', ')}`,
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

  // 3. Validate Quick Studies (50 AT + 50 NT) refs, books & 10 achievements
  let invalidQuickRefs = 0;
  let brokenBookLinks = 0;
  for (const qs of ALL_QUICK_STUDIES) {
    if (!parseBibleReference(qs.keyRef)) invalidQuickRefs += 1;
    if (!bookIds.has(qs.bookId)) brokenBookLinks += 1;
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

  // 4. Legacy NT lesson migration map integrity
  const legacyEntries = Object.entries(LEGACY_NT_LESSON_ID_MAP);
  const brokenLegacyTargets = legacyEntries.filter(([, target]) => !ntLessonIds.has(target));
  if (brokenLegacyTargets.length > 0) {
    issues.push({
      severity: 'error',
      area: 'Migração NT',
      message: `${brokenLegacyTargets.length} destino(s) de migração NT não existe(m) no currículo ativo.`,
    });
  }

  // 5. Pedagogical audit errors (refs, titles, quizzes)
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

  // 6. Broken cross-refs in Atlas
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

  // 7. Broken cross-refs in Perspectives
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

  // 8. Firestore rules caps check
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

  // 9. XP / rewardedActionIds consistency (no PII)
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

  if (issues.length === 0) {
    issues.push({
      severity: 'ok',
      area: 'Integridade Geral',
      message:
        'Escolas AT (39 livros) e NT (27 livros), 100 Estudos Rápidos, 10 conquistas de estudos rápidos, migração de IDs, referências cruzadas, limites do Firestore e chaves de XP estão íntegros.',
    });
  }

  // Live session progress snapshot (zero PII)
  const otStats = getOTSchoolStats({ completedUnitIds: state?.completedUnitIds ?? [] });
  const ntStats = getNTSchoolStats({ completedUnitIds: state?.completedUnitIds ?? [] });
  const atQuickProg = getQuickStudyProgress('AT', state?.completedMissionIds);
  const ntQuickProg = getQuickStudyProgress('NT', state?.completedMissionIds);
  const unlockedSet = new Set(state?.unlockedAchievementIds ?? []);
  const quickAchievementsUnlocked = QUICK_STUDY_ACHIEVEMENT_IDS.filter((id) => unlockedSet.has(id)).length;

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
    quickStudyAchievements: QUICK_STUDY_ACHIEVEMENT_IDS.length - missingQuickAchs.length,
    characters: BIBLICAL_CHARACTERS.length,
    terms: GLOSSARY_TERMS.length,
    atlasLocations: ATLAS_LOCATIONS.length,
    atlasRoutes: ATLAS_ROUTES.length,
    comparativePerspectives: ALL_COMPARATIVE_PERSPECTIVES.length,
    labStudies: LAB_STUDIES.length,
    achievements: ALL_ACHIEVEMENTS.length,
    firestoreAchievementCap: FIRESTORE_ACHIEVEMENT_CAP,
    firestoreUnitsCap: FIRESTORE_COMPLETED_UNITS_CAP,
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
  };

  const healthy = !issues.some((i) => i.severity === 'error');
  const generatedAt = new Date().toISOString();

  const summaryLines = [
    `TEVOK — Log de Auditoria de Conteúdo & Integridade (${generatedAt})`,
    `Status: ${healthy ? 'SAUDÁVEL' : 'REQUER ATENÇÃO'}`,
    `Escola AT: ${counts.otBooks} livros | ${counts.otStudies} estudos (${schoolsAudit.atDistributionRange}) | Concluídos: ${userProgressSnapshot.atLessonsCompleted}/${counts.otStudies}`,
    `Escola NT: ${counts.ntBooks} livros | ${counts.ntStudies} estudos (${schoolsAudit.ntDistributionRange}) | Concluídos: ${userProgressSnapshot.ntLessonsCompleted}/${counts.ntStudies}`,
    `Estudos Rápidos: AT ${userProgressSnapshot.atQuickCompleted}/${counts.otQuickStudies} | NT ${userProgressSnapshot.ntQuickCompleted}/${counts.ntQuickStudies} (Total: ${counts.totalQuickStudies})`,
    `Conquistas Estudos Rápidos: ${counts.quickStudyAchievements}/${QUICK_STUDY_ACHIEVEMENT_IDS.length} cadastradas (${userProgressSnapshot.quickAchievementsUnlocked} desbloqueadas)`,
    `Distribuição Pedagógica: uniforme NT=${schoolsAudit.ntUniformDistributionDetected ? 'SIM' : 'NÃO'} | fora da faixa=${schoolsAudit.outOfRangeBooksCount} | migração NT=${schoolsAudit.legacyMigrationKeysCount} IDs (${schoolsAudit.brokenLegacyTargetsCount} quebrados)`,
    `Referências inválidas: ${schoolsAudit.invalidRefsTotal} | Duplicados (IDs/títulos): ${schoolsAudit.duplicateIdsTotal}/${schoolsAudit.duplicateTitlesTotal} | Vínculos de livros quebrados: ${schoolsAudit.brokenBookLinksCount}`,
    `Biblioteca: ${counts.books} livros | ${counts.characters} personagens | ${counts.terms} termos | Atlas ${counts.atlasLocations} locais / ${counts.atlasRoutes} rotas`,
    `Perspectivas Comparativas: ${counts.comparativePerspectives} | Laboratório: ${counts.labStudies}`,
    `Conquistas: ${counts.achievements} / limite Firestore ${counts.firestoreAchievementCap} | Estudos totais: ${counts.totalSchoolStudies} / limite ${counts.firestoreUnitsCap}`,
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
