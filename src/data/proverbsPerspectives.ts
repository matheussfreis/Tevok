import { PROVERBS_DAILY_ENTRIES, ProverbDayEntry } from './proverbsData';
import { PROVERBS_EXTRA_PART_A } from './proverbsPerspectivesPartA';
import { PROVERBS_EXTRA_PART_B } from './proverbsPerspectivesPartB';

export type ProverbPerspectiveLens = 'pratica' | 'coracao' | 'cristo';

export interface ProverbPerspectiveEntry {
  id: string;
  day: number;
  chapter: number;
  lens: ProverbPerspectiveLens;
  lensLabel: string;
  title: string;
  focusVerseRef: string;
  focusVerseText: string;
  focusVerseSummary: string;
  reflection: string;
  practicalStep: string;
  practicalChallenge: string;
  prayer: string;
  takeaways: string[];
  contextNote?: string;
  crossRef?: string;
}

export interface RawExtraProverbPerspective {
  title: string;
  focusVerseRef: string;
  focusVerseText: string;
  reflection: string;
  practicalStep: string;
  prayer: string;
  takeaways: string[];
  contextNote?: string;
  crossRef?: string;
}

export const PROVERB_LENS_META: Record<
  ProverbPerspectiveLens,
  { label: string; shortLabel: string; description: string }
> = {
  pratica: {
    label: 'Prática e Aplicação Pessoal',
    shortLabel: 'Prática',
    description: 'Decisões concretas, hábitos a revisar e passos objetivos para viver a sabedoria deste capítulo.',
  },
  coracao: {
    label: 'Humana e Comportamental',
    shortLabel: 'Comportamental',
    description: 'Caráter, emoções, relacionamentos, contrastes e comportamentos confrontados pelo texto.',
  },
  cristo: {
    label: 'Espiritual e Teológica',
    shortLabel: 'Teológica',
    description: 'O que o capítulo revela sobre Deus, Sua sabedoria, Seu caráter, Seus princípios e a vida de fé.',
  },
};

const EXTRA_PERSPECTIVES_BY_DAY: Record<
  number,
  { coracao: RawExtraProverbPerspective; cristo: RawExtraProverbPerspective }
> = {
  ...PROVERBS_EXTRA_PART_A,
  ...PROVERBS_EXTRA_PART_B,
};

function normalizePerspectivePrayer(prayer: string): string {
  const trimmed = prayer.trim();
  if (trimmed.endsWith('Em nome de Jesus, amém.')) return trimmed;
  return trimmed.replace(/\s*Am[eé]m\.?$/i, '').replace(/\.$/, '') + '. Em nome de Jesus, amém.';
}

function buildPerspectivesForDay(base: ProverbDayEntry): ProverbPerspectiveEntry[] {
  const extra = EXTRA_PERSPECTIVES_BY_DAY[base.day];
  const pratica: ProverbPerspectiveEntry = {
    id: `pro-${base.day}-pratica`,
    day: base.day,
    chapter: base.chapter,
    lens: 'pratica',
    lensLabel: PROVERB_LENS_META.pratica.label,
    title: base.title,
    focusVerseRef: base.focusVerseRef,
    focusVerseText: base.focusVerseText,
    focusVerseSummary: base.focusVerseSummary,
    reflection: base.reflection,
    practicalStep: base.practicalStep,
    practicalChallenge: base.practicalChallenge,
    prayer: normalizePerspectivePrayer(base.prayer),
    takeaways: base.takeaways,
    contextNote: base.contextNote,
    crossRef: base.crossRef,
  };

  if (!extra) return [pratica];

  const coracao: ProverbPerspectiveEntry = {
    id: `pro-${base.day}-coracao`,
    day: base.day,
    chapter: base.chapter,
    lens: 'coracao',
    lensLabel: PROVERB_LENS_META.coracao.label,
    ...extra.coracao,
    focusVerseSummary: extra.coracao.focusVerseText,
    practicalChallenge: extra.coracao.practicalStep,
    prayer: normalizePerspectivePrayer(extra.coracao.prayer),
  };

  const cristo: ProverbPerspectiveEntry = {
    id: `pro-${base.day}-cristo`,
    day: base.day,
    chapter: base.chapter,
    lens: 'cristo',
    lensLabel: PROVERB_LENS_META.cristo.label,
    ...extra.cristo,
    focusVerseSummary: extra.cristo.focusVerseText,
    practicalChallenge: extra.cristo.practicalStep,
    prayer: normalizePerspectivePrayer(extra.cristo.prayer),
  };

  return [pratica, coracao, cristo];
}

export const PROVERBS_PERSPECTIVES_BY_DAY: Record<number, ProverbPerspectiveEntry[]> =
  Object.fromEntries(
    PROVERBS_DAILY_ENTRIES.map((entry) => [entry.day, buildPerspectivesForDay(entry)]),
  );

export const ALL_PROVERBS_PERSPECTIVES: ProverbPerspectiveEntry[] = Object.values(
  PROVERBS_PERSPECTIVES_BY_DAY,
).flat();

export function getProverbPerspectivesForDay(day: number): ProverbPerspectiveEntry[] {
  return PROVERBS_PERSPECTIVES_BY_DAY[day] ?? PROVERBS_PERSPECTIVES_BY_DAY[1] ?? [];
}

/**
 * Picks an initial perspective index (0, 1, or 2) randomly so each chapter opens
 * with a fresh, distinct angle while allowing the user to explore all 3 perspectives.
 */
export function pickInitialPerspectiveIndex(randomFn: () => number = Math.random): number {
  const r = randomFn();
  if (r < 1 / 3) return 0;
  if (r < 2 / 3) return 1;
  return 2;
}
