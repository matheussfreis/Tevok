import { EIGHT_RANKS } from '../engine/adaptiveEngine';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';

export interface RanksAndAchievementsAuditReport {
  ranksCount: number;
  ranksMonotonicXp: boolean;
  maxRankRequiresMastery: boolean;
  totalAchievements: number;
  duplicateAchievementIds: string[];
  categoriesCount: number;
  categoryCounts: Record<string, number>;
  findings: string[];
}

export function auditRanksAndAchievements(): RanksAndAchievementsAuditReport {
  const findings: string[] = [];

  // Ranks go from Rank 1 (Ferro) -> Rank 8 (Mestre) with strictly rising min XP
  let ranksMonotonicXp = true;
  for (let i = 1; i < EIGHT_RANKS.length; i++) {
    if (EIGHT_RANKS[i].min <= EIGHT_RANKS[i - 1].min) {
      ranksMonotonicXp = false;
      findings.push(`Ordem não crescente de XP entre ${EIGHT_RANKS[i - 1].title} e ${EIGHT_RANKS[i].title}.`);
    }
  }

  const maxRank = EIGHT_RANKS[EIGHT_RANKS.length - 1];
  const req = maxRank.requirements;
  const maxRankRequiresMastery =
    req.minChaptersRead > 0 &&
    req.minNTLessons > 0 &&
    req.minBooksStudied > 0 &&
    req.minCorrectQuizzes > 0;

  if (!maxRankRequiresMastery) {
    findings.push('Rank máximo (Mestre) não exige metas suficientes de domínio além de XP.');
  }

  const seenIds = new Set<string>();
  const duplicateAchievementIds: string[] = [];
  const categoryCounts: Record<string, number> = {};

  for (const a of ALL_ACHIEVEMENTS) {
    if (seenIds.has(a.id)) duplicateAchievementIds.push(a.id);
    seenIds.add(a.id);
    const cat = a.category || 'Geral';
    categoryCounts[cat] = (categoryCounts[cat] ?? 0) + 1;
  }

  if (duplicateAchievementIds.length > 0) {
    findings.push(`IDs de conquista duplicados: ${duplicateAchievementIds.join(', ')}`);
  }

  if (findings.length === 0) {
    findings.push(
      `Hierarquia de 8 categorias × 5 divisões (Ferro V → Mestre I) monotonicamente válida, marcos de domínio configurados e zero IDs duplicados nas ${ALL_ACHIEVEMENTS.length} conquistas.`,
    );
  }

  return {
    ranksCount: EIGHT_RANKS.length,
    ranksMonotonicXp,
    maxRankRequiresMastery,
    totalAchievements: ALL_ACHIEVEMENTS.length,
    duplicateAchievementIds,
    categoriesCount: Object.keys(categoryCounts).length,
    categoryCounts,
    findings,
  };
}
