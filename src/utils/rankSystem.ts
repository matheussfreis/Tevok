/**
 * Canonical 8-category ascending rank system for Tevok v0.6.0 (38 total tiers).
 *
 * Categories (lowest → highest):
 *   1. Ferro     (0 – 2.500 XP,       500 / divisão,    5 divisões: V → I)
 *   2. Bronze    (2.500 – 7.500 XP,   1.000 / divisão,  5 divisões: V → I)
 *   3. Prata     (7.500 – 16.500 XP,  1.800 / divisão,  5 divisões: V → I)
 *   4. Ouro      (16.500 – 32.000 XP, 3.100 / divisão,  5 divisões: V → I)
 *   5. Platina   (32.000 – 56.000 XP, 4.800 / divisão,  5 divisões: V → I)
 *   6. Diamante  (56.000 – 92.000 XP, 7.200 / divisão,  5 divisões: V → I)
 *   7. Líder     (92.000 – 145.000 XP, 10.600 / divisão, 5 divisões: V → I)
 *   8. Mestre    (145.000 – 195.000+ XP, 25.000 / divisão, 3 divisões: III → II → I)
 *
 * Divisions:
 *   - Ferro through Líder: V (entrada) → IV → III → II → I (máxima da categoria)
 *   - Mestre (exclusivamente): III (145.000) → II (170.000) → I (195.000+, rank máximo)
 */

import type {
  AcademicDepth,
  MinistryCategory,
  RankDivisionNumber,
  RankDivisionRoman,
} from '../types/teolearn';

export const RANK_DIVISIONS_ORDER: readonly RankDivisionNumber[] = [5, 4, 3, 2, 1];
export const MESTRE_DIVISIONS_ORDER: readonly RankDivisionNumber[] = [3, 2, 1];
export const TOTAL_RANK_TIERS = 38;

export const DIVISION_TO_ROMAN: Record<RankDivisionNumber, RankDivisionRoman> = {
  5: 'V',
  4: 'IV',
  3: 'III',
  2: 'II',
  1: 'I',
};

export const ROMAN_TO_DIVISION: Record<RankDivisionRoman, RankDivisionNumber> = {
  V: 5,
  IV: 4,
  III: 3,
  II: 2,
  I: 1,
};

export interface RankVisualTheme {
  /** Primary accent hex for icons, bars and canvas rendering */
  readonly accentHex: string;
  /** Secondary highlight hex */
  readonly highlightHex: string;
  /** Subtle dark card tint hex */
  readonly tintHex: string;
  /** Border accent hex */
  readonly borderHex: string;
  /** Tailwind classes for compact inline badge pill */
  readonly pillClass: string;
  /** Tailwind classes for card surface gradient on dark hero */
  readonly darkCardClass: string;
  /** Tailwind classes for light/dark adaptive card border */
  readonly cardBorderClass: string;
  /** Tailwind classes for progress fill bar */
  readonly barClass: string;
  /** Tailwind text accent class */
  readonly textAccentClass: string;
  /** Subtle ring color on emblem */
  readonly emblemRingClass: string;
  /** Emblem background gradient class */
  readonly emblemBgClass: string;
  /** Number of visual crest facets / stars (1..4) for progressive refinement */
  readonly prestigeLevel: number;
}

export interface RankCategorySpec {
  readonly rank: number; // 1 (Ferro) → 8 (Mestre)
  readonly id: string;
  readonly title: MinistryCategory;
  readonly divisionCount: 3 | 5;
  readonly divisions: readonly RankDivisionNumber[];
  readonly minXp: number;
  readonly maxXp: number; // next category minXp (or Mestre I max threshold)
  readonly divisionStepXp: number;
  readonly suggestedDepth: AcademicDepth;
  readonly description: string;
  readonly theme: RankVisualTheme;
}

export const RANK_CATEGORY_SPECS: readonly RankCategorySpec[] = [
  {
    rank: 1,
    id: 'ferro',
    title: 'Ferro',
    divisionCount: 5,
    divisions: RANK_DIVISIONS_ORDER,
    minXp: 0,
    maxXp: 2500,
    divisionStepXp: 500,
    suggestedDepth: 'Essencial',
    description: 'Aliança firme no início da caminhada: constância nas leituras, orações e primeiros estudos.',
    theme: {
      accentHex: '#94A3B8',
      highlightHex: '#CBD5E1',
      tintHex: '#152033',
      borderHex: '#64748B',
      pillClass: 'bg-slate-500/15 text-slate-200 border-slate-400/35',
      darkCardClass: 'from-[#162235] via-[#0F1B2E] to-[#0B1628]',
      cardBorderClass: 'border-slate-400/35 dark:border-slate-500/45',
      barClass: 'from-slate-400 to-slate-200',
      textAccentClass: 'text-slate-600 dark:text-slate-300',
      emblemRingClass: 'border-slate-400/50',
      emblemBgClass: 'from-slate-600/35 to-slate-800/70 text-slate-200',
      prestigeLevel: 1,
    },
  },
  {
    rank: 2,
    id: 'bronze',
    title: 'Bronze',
    divisionCount: 5,
    divisions: RANK_DIVISIONS_ORDER,
    minXp: 2500,
    maxXp: 7500,
    divisionStepXp: 1000,
    suggestedDepth: 'Essencial',
    description: 'Base sólida nas Escrituras, ritmo diário firmado e revisão honesta de dúvidas.',
    theme: {
      accentHex: '#C5844A',
      highlightHex: '#E5AE78',
      tintHex: '#1D1A1E',
      borderHex: '#B6733A',
      pillClass: 'bg-amber-700/20 text-amber-200 border-amber-500/40',
      darkCardClass: 'from-[#261B16] via-[#131D30] to-[#0B1628]',
      cardBorderClass: 'border-amber-600/40 dark:border-amber-500/40',
      barClass: 'from-[#A56734] to-[#E5AE78]',
      textAccentClass: 'text-amber-700 dark:text-amber-300',
      emblemRingClass: 'border-amber-500/55',
      emblemBgClass: 'from-amber-700/40 to-[#24160D] text-amber-200',
      prestigeLevel: 1,
    },
  },
  {
    rank: 3,
    id: 'prata',
    title: 'Prata',
    divisionCount: 5,
    divisions: RANK_DIVISIONS_ORDER,
    minXp: 7500,
    maxXp: 16500,
    divisionStepXp: 1800,
    suggestedDepth: 'Contextual',
    description: 'Disciplina madura unindo leitura bíblica, estudo histórico e domínio crescente do NT.',
    theme: {
      accentHex: '#CBD5E1',
      highlightHex: '#F1F5F9',
      tintHex: '#162338',
      borderHex: '#94A3B8',
      pillClass: 'bg-slate-200/15 text-slate-100 border-slate-200/40',
      darkCardClass: 'from-[#1F2C42] via-[#111E33] to-[#0B1628]',
      cardBorderClass: 'border-slate-300/55 dark:border-slate-300/40',
      barClass: 'from-slate-300 to-white',
      textAccentClass: 'text-slate-700 dark:text-slate-200',
      emblemRingClass: 'border-slate-200/60',
      emblemBgClass: 'from-slate-400/35 to-[#162338] text-slate-100',
      prestigeLevel: 2,
    },
  },
  {
    rank: 4,
    id: 'ouro',
    title: 'Ouro',
    divisionCount: 5,
    divisions: RANK_DIVISIONS_ORDER,
    minXp: 16500,
    maxXp: 32000,
    divisionStepXp: 3100,
    suggestedDepth: 'Contextual',
    description: 'Dedicação exemplar em estudo contextual, prática devocional e constância comprovada.',
    theme: {
      accentHex: '#C89E3C',
      highlightHex: '#F2D078',
      tintHex: '#211D14',
      borderHex: '#DFB858',
      pillClass: 'bg-[#C89E3C]/20 text-[#F5DC8E] border-[#DFB858]/50',
      darkCardClass: 'from-[#2A220F] via-[#122036] to-[#0B1628]',
      cardBorderClass: 'border-[#C89E3C]/55 dark:border-[#DFB858]/50',
      barClass: 'from-[#B58B2A] to-[#F2D078]',
      textAccentClass: 'text-[#9A7420] dark:text-[#E7C66E]',
      emblemRingClass: 'border-[#DFB858]/65',
      emblemBgClass: 'from-[#C89E3C]/40 to-[#241B08] text-[#F5DC8E]',
      prestigeLevel: 2,
    },
  },
  {
    rank: 5,
    id: 'platina',
    title: 'Platina',
    divisionCount: 5,
    divisions: RANK_DIVISIONS_ORDER,
    minXp: 32000,
    maxXp: 56000,
    divisionStepXp: 4800,
    suggestedDepth: 'Analítico',
    description: 'Amplitude teológica consistente, síntese entre AT e NT e alta precisão em revisões.',
    theme: {
      accentHex: '#93C5FD',
      highlightHex: '#E0F2FE',
      tintHex: '#132238',
      borderHex: '#7DD3FC',
      pillClass: 'bg-sky-400/15 text-sky-100 border-sky-300/45',
      darkCardClass: 'from-[#162D45] via-[#101F35] to-[#0B1628]',
      cardBorderClass: 'border-sky-300/50 dark:border-sky-300/40',
      barClass: 'from-sky-400 to-slate-100',
      textAccentClass: 'text-sky-700 dark:text-sky-300',
      emblemRingClass: 'border-sky-200/65',
      emblemBgClass: 'from-sky-400/30 to-[#0E1E33] text-sky-100',
      prestigeLevel: 3,
    },
  },
  {
    rank: 6,
    id: 'diamante',
    title: 'Diamante',
    divisionCount: 5,
    divisions: RANK_DIVISIONS_ORDER,
    minXp: 56000,
    maxXp: 92000,
    divisionStepXp: 7200,
    suggestedDepth: 'Analítico',
    description: 'Excelência analítica nas Escrituras, retenção sólida e engajamento em múltiplos módulos.',
    theme: {
      accentHex: '#60A5FA',
      highlightHex: '#DBEAFE',
      tintHex: '#10203D',
      borderHex: '#93C5FD',
      pillClass: 'bg-blue-500/20 text-blue-100 border-blue-300/55',
      darkCardClass: 'from-[#142A52] via-[#101E38] to-[#0A1426]',
      cardBorderClass: 'border-blue-400/55 dark:border-blue-300/50',
      barClass: 'from-blue-500 via-sky-300 to-white',
      textAccentClass: 'text-blue-700 dark:text-blue-300',
      emblemRingClass: 'border-blue-200/75',
      emblemBgClass: 'from-blue-500/35 to-[#0D1E3D] text-blue-100',
      prestigeLevel: 3,
    },
  },
  {
    rank: 7,
    id: 'lider',
    title: 'Líder',
    divisionCount: 5,
    divisions: RANK_DIVISIONS_ORDER,
    minXp: 92000,
    maxXp: 145000,
    divisionStepXp: 10600,
    suggestedDepth: 'Acadêmico',
    description: 'Referência de dedicação, clareza comunicacional e formação contínua profunda.',
    theme: {
      accentHex: '#DFB858',
      highlightHex: '#FEF08A',
      tintHex: '#1B1F38',
      borderHex: '#E5C66B',
      pillClass: 'bg-gradient-to-r from-[#1A2D4F] to-[#2B2412] text-[#F7DF94] border-[#DFB858]/70',
      darkCardClass: 'from-[#2A2413] via-[#142341] to-[#0B1628]',
      cardBorderClass: 'border-[#DFB858]/65 dark:border-[#E5C66B]/60',
      barClass: 'from-[#C89E3C] via-[#F2D078] to-[#FEF08A]',
      textAccentClass: 'text-[#8F6A16] dark:text-[#F2D078]',
      emblemRingClass: 'border-[#E5C66B]/80',
      emblemBgClass: 'from-[#C89E3C]/45 via-[#18294A] to-[#0D182B] text-[#F7DF94]',
      prestigeLevel: 4,
    },
  },
  {
    rank: 8,
    id: 'mestre',
    title: 'Mestre',
    divisionCount: 3,
    divisions: MESTRE_DIVISIONS_ORDER,
    minXp: 145000,
    maxXp: 195000,
    divisionStepXp: 25000,
    suggestedDepth: 'Acadêmico',
    description: 'Ápice do percurso no Tevok (3 divisões: III → II → I): perseverança extraordinária, rigor de estudo e prática fiel.',
    theme: {
      accentHex: '#F2CE6D',
      highlightHex: '#FFF6CF',
      tintHex: '#241D0B',
      borderHex: '#F2CE6D',
      pillClass: 'bg-gradient-to-r from-[#342608] via-[#1A2742] to-[#342608] text-[#FFF0B8] border-[#F2CE6D]/80',
      darkCardClass: 'from-[#352809] via-[#12203A] to-[#0A1322]',
      cardBorderClass: 'border-[#E5C158]/80 dark:border-[#F2CE6D]/75',
      barClass: 'from-[#C89E3C] via-[#F5DC8E] to-[#FFF6CF]',
      textAccentClass: 'text-[#87610C] dark:text-[#F7DF94]',
      emblemRingClass: 'border-[#F5DC8E]/90',
      emblemBgClass: 'from-[#D4A73A]/55 via-[#1C2A47] to-[#2B1E05] text-[#FFF2BF]',
      prestigeLevel: 4,
    },
  },
] as const;

export interface RankDivisionThresholdRow {
  readonly order: number; // 1..38
  readonly rank: number; // 1..8
  readonly category: MinistryCategory;
  readonly division: RankDivisionNumber;
  readonly divisionRoman: RankDivisionRoman;
  readonly fullTitle: string;
  readonly minXp: number;
  /** XP required to advance to the next tier, or null for Mestre I (max rank) */
  readonly nextXp: number | null;
  readonly isMax: boolean;
}

/**
 * Generates the exact 38-tier ascending progression table:
 * Ferro V → Líder I (7 × 5 = 35 tiers) + Mestre III → Mestre I (3 tiers).
 */
export function buildFullRankThresholdTable(): RankDivisionThresholdRow[] {
  const rows: RankDivisionThresholdRow[] = [];
  let order = 1;
  for (let cIdx = 0; cIdx < RANK_CATEGORY_SPECS.length; cIdx++) {
    const cat = RANK_CATEGORY_SPECS[cIdx];
    const isTopCategory = cIdx === RANK_CATEGORY_SPECS.length - 1;
    for (let step = 0; step < cat.divisionCount; step++) {
      const division = (cat.divisionCount - step) as RankDivisionNumber;
      const minXp = cat.minXp + step * cat.divisionStepXp;
      const isMax = isTopCategory && division === 1;
      const nextXp = isMax ? null : cat.minXp + (step + 1) * cat.divisionStepXp;
      rows.push({
        order: order++,
        rank: cat.rank,
        category: cat.title,
        division,
        divisionRoman: DIVISION_TO_ROMAN[division],
        fullTitle: `${cat.title} ${DIVISION_TO_ROMAN[division]}`,
        minXp,
        nextXp,
        isMax,
      });
    }
  }
  return rows;
}

export const FULL_RANK_THRESHOLD_TABLE: readonly RankDivisionThresholdRow[] =
  buildFullRankThresholdTable();

export function getRankCategorySpec(title: string | undefined): RankCategorySpec {
  if (!title) return RANK_CATEGORY_SPECS[0];
  const normalized = title
    .replace(/\s+(V|IV|III|II|I|[1-5])$/i, '')
    .replace(/\s+N[íi]vel\s+[1-5]$/i, '')
    .trim()
    .toLowerCase();
  const found = RANK_CATEGORY_SPECS.find(
    (c) => c.title.toLowerCase() === normalized || c.id === normalized,
  );
  return found ?? RANK_CATEGORY_SPECS[0];
}

export function getRankThemeForTitle(title: string | undefined): RankVisualTheme {
  return getRankCategorySpec(title).theme;
}

export function formatRankFullTitle(
  category: MinistryCategory,
  division: RankDivisionNumber,
): string {
  return `${category} ${DIVISION_TO_ROMAN[division]}`;
}

export function formatCategoryRangeLabel(spec: Pick<RankCategorySpec, 'divisionCount'>): string {
  return spec.divisionCount === 3 ? 'III → I' : 'V → I';
}

export function formatCategoryXpSpanLabel(
  spec: Pick<RankCategorySpec, 'minXp' | 'maxXp' | 'divisionCount'>,
): string {
  const minLabel = spec.minXp.toLocaleString('pt-BR');
  const maxLabel = spec.maxXp.toLocaleString('pt-BR');
  return spec.divisionCount === 3
    ? `${minLabel}–${maxLabel}+ XP`
    : `${minLabel}–${maxLabel} XP`;
}

export interface ComputedRankDivision {
  readonly level: number; // 1 (Ferro) → 8 (Mestre)
  readonly orderIndex: number; // 0..7
  readonly title: MinistryCategory;
  readonly divisionCount: 3 | 5;
  readonly subLevel: RankDivisionNumber; // 5→1 (common) or 3→1 (Mestre)
  readonly divisionRoman: RankDivisionRoman;
  readonly fullTitle: string; // e.g. 'Ouro III' or 'Mestre II'
  readonly badgeLabel: string; // e.g. 'Ouro III' or 'Mestre II'
  readonly suggestedDepth: AcademicDepth;
  readonly categoryMinXp: number;
  readonly categoryMaxXp: number;
  readonly currentMin: number;
  readonly nextMin: number;
  readonly xpRemainingToNext: number;
  readonly nextTitle: string;
  readonly nextSubLevelLabel: string;
  readonly progressPercent: number;
  readonly rankProgressPercent: number;
  readonly isMaxed: boolean;
  readonly theme: RankVisualTheme;
}

/**
 * Pure, authoritative XP → Rank & Division resolver.
 * Never decreases XP and guarantees monotonic ascending progression across all 38 tiers.
 * Mestre resolves strictly to III (145.000), II (170.000), or I (195.000+, max rank).
 */
export function resolveRankFromXp(rawXp: number): ComputedRankDivision {
  const xp = Math.max(0, Math.floor(Number.isFinite(rawXp) ? rawXp : 0));

  let currentIdx = 0;
  for (let i = 0; i < RANK_CATEGORY_SPECS.length; i++) {
    if (xp >= RANK_CATEGORY_SPECS[i].minXp) {
      currentIdx = i;
    }
  }

  const current = RANK_CATEGORY_SPECS[currentIdx];
  const next = RANK_CATEGORY_SPECS[currentIdx + 1];

  const rankSpan = Math.max(1, current.maxXp - current.minXp);
  const clampedIntoRank = Math.max(0, xp - current.minXp);
  const maxStepIndex = current.divisionCount - 1;
  const stepIndex = Math.min(maxStepIndex, Math.floor(clampedIntoRank / current.divisionStepXp));
  const subLevel = (current.divisionCount - stepIndex) as RankDivisionNumber;
  const divisionRoman = DIVISION_TO_ROMAN[subLevel];

  const subStart = current.minXp + stepIndex * current.divisionStepXp;
  const isMaxed = !next && subLevel === 1;
  const subEnd = isMaxed ? subStart : current.minXp + (stepIndex + 1) * current.divisionStepXp;

  const progressPercent = isMaxed
    ? 100
    : Math.min(100, Math.max(0, Math.round(((xp - subStart) / current.divisionStepXp) * 100)));

  const rankProgressPercent = isMaxed
    ? 100
    : Math.min(100, Math.max(0, Math.round((clampedIntoRank / rankSpan) * 100)));

  const xpRemainingToNext = isMaxed ? 0 : Math.max(0, subEnd - xp);

  const nextSubLevelLabel = isMaxed
    ? 'Patamar máximo'
    : subLevel > 1
      ? formatRankFullTitle(current.title, (subLevel - 1) as RankDivisionNumber)
      : next
        ? formatRankFullTitle(next.title, next.divisionCount)
        : 'Patamar máximo';

  const fullTitle = formatRankFullTitle(current.title, subLevel);

  return {
    level: current.rank,
    orderIndex: currentIdx,
    title: current.title,
    divisionCount: current.divisionCount,
    subLevel,
    divisionRoman,
    fullTitle,
    badgeLabel: fullTitle,
    suggestedDepth: current.suggestedDepth,
    categoryMinXp: current.minXp,
    categoryMaxXp: current.maxXp,
    currentMin: subStart,
    nextMin: subEnd,
    xpRemainingToNext,
    nextTitle: next ? next.title : 'Patamar máximo',
    nextSubLevelLabel,
    progressPercent,
    rankProgressPercent,
    isMaxed,
    theme: current.theme,
  };
}

export interface CategoryDivisionProgress {
  readonly order: number;
  readonly category: MinistryCategory;
  readonly division: RankDivisionNumber;
  readonly divisionRoman: RankDivisionRoman;
  readonly fullTitle: string;
  readonly requiredXp: number;
  readonly nextXp: number | null;
  readonly xpRemaining: number;
  readonly isUnlocked: boolean;
  readonly isCurrent: boolean;
  readonly isMax: boolean;
  readonly progressPercent: number;
}

/**
 * Single source of truth for per-division XP breakdown, remaining XP, and progress bars
 * inside the Categories panel, Profile, and Ranking views.
 */
export function getDivisionsForCategory(
  categoryOrTitle: string | undefined,
  rawXp: number,
): CategoryDivisionProgress[] {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(rawXp) ? rawXp : 0));
  const spec = getRankCategorySpec(categoryOrTitle);
  const currentResolved = resolveRankFromXp(safeXp);

  return FULL_RANK_THRESHOLD_TABLE.filter((row) => row.category === spec.title).map((row) => {
    const isCurrent =
      currentResolved.title === row.category && currentResolved.subLevel === row.division;
    const isUnlocked = safeXp >= row.minXp;
    const xpRemaining = Math.max(0, row.minXp - safeXp);

    let progressPercent = 0;
    if (row.isMax) {
      progressPercent = isUnlocked ? 100 : Math.min(99, Math.round((safeXp / Math.max(1, row.minXp)) * 100));
    } else if (row.nextXp !== null) {
      if (safeXp >= row.nextXp) {
        progressPercent = 100;
      } else if (safeXp <= row.minXp) {
        progressPercent = 0;
      } else {
        const span = Math.max(1, row.nextXp - row.minXp);
        progressPercent = Math.min(100, Math.max(0, Math.round(((safeXp - row.minXp) / span) * 100)));
      }
    }

    return {
      order: row.order,
      category: row.category,
      division: row.division,
      divisionRoman: row.divisionRoman,
      fullTitle: row.fullTitle,
      requiredXp: row.minXp,
      nextXp: row.nextXp,
      xpRemaining,
      isUnlocked,
      isCurrent,
      isMax: row.isMax,
      progressPercent,
    };
  });
}

/**
 * Detects whether a persisted rank title or category string belongs to the legacy system.
 */
export function isLegacyRankString(value: string | undefined | null): boolean {
  if (!value) return false;
  return /^(novo convertido|disc[íi]pulo|obreiro|di[áa]cono|mission[áa]rio|evangelista|presb[íi]tero|pastor|rank\s*[1-8])\b/i.test(
    value.trim(),
  );
}

/**
 * Detects obsolete Mestre IV / Mestre V labels that must be silently normalized to III–I.
 */
export function isInvalidMestreDivisionString(value: string | undefined | null): boolean {
  if (!value) return false;
  return /^mestre\s+(v|iv|5|4)\b/i.test(value.trim());
}
