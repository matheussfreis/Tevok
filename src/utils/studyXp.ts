/**
 * Unified, anti-abuse educational study XP engine for Tevok.
 *
 * Guarantees:
 * - Rewards genuine study engagement only (never bare clicks, empty opens, or reviews).
 * - Uses canonical domain keys `study:{category}:{normalizedId}` inside `rewardedActionIds`
 *   AND honors legacy completion arrays (`studiedCharacterIds`, `masteredTermIds`,
 *   `studiedBookIds`, `exploredPerspectiveIds`) so studying from either a main module or
 *   an inline RichBibleText popover never awards duplicate XP.
 * - Strictly pure & deterministic so every rule and race/retry guard is testable under `node:test`.
 */

import { evaluateRankProgress } from '../engine/adaptiveEngine';
import type { AtlasLocation } from '../data/atlasData';
import type { RewardNotification, TeolearnState } from '../types/teolearn';
import { resolveCanonicalCharacter } from './characterProgress';

export type StudyXpCategory =
  | 'city'
  | 'place_region'
  | 'character'
  | 'term'
  | 'civilization'
  | 'event_period'
  | 'original_word'
  | 'book'
  | 'perspective'
  | 'bible_lab'
  | 'language_stage'
  | 'preacher_stage'
  | 'oratory_stage'
  | 'gifts_stage'
  | 'gift_study'
  | 'gift_theme'
  | 'adaptive_review';

export interface StudyXpRule {
  readonly category: StudyXpCategory;
  readonly label: string;
  readonly defaultXp: number;
  readonly estimatedMinutes: number;
}

export const STUDY_XP_RULES: Record<StudyXpCategory, StudyXpRule> = {
  city: {
    category: 'city',
    label: 'Cidade bíblica',
    defaultXp: 6,
    estimatedMinutes: 2,
  },
  place_region: {
    category: 'place_region',
    label: 'Lugar, monte, rio ou região',
    defaultXp: 6,
    estimatedMinutes: 2,
  },
  character: {
    category: 'character',
    label: 'Personagem bíblico',
    defaultXp: 8,
    estimatedMinutes: 3,
  },
  term: {
    category: 'term',
    label: 'Termo teológico',
    defaultXp: 6,
    estimatedMinutes: 1,
  },
  civilization: {
    category: 'civilization',
    label: 'Povo e civilização bíblica',
    defaultXp: 7,
    estimatedMinutes: 3,
  },
  event_period: {
    category: 'event_period',
    label: 'Evento e contexto histórico',
    defaultXp: 6,
    estimatedMinutes: 2,
  },
  original_word: {
    category: 'original_word',
    label: 'Palavra em idioma original',
    defaultXp: 6,
    estimatedMinutes: 2,
  },
  book: {
    category: 'book',
    label: 'Livro da Bíblia',
    defaultXp: 8,
    estimatedMinutes: 3,
  },
  perspective: {
    category: 'perspective',
    label: 'Perspectiva teológica',
    defaultXp: 8,
    estimatedMinutes: 2,
  },
  bible_lab: {
    category: 'bible_lab',
    label: 'Laboratório bíblico',
    defaultXp: 8,
    estimatedMinutes: 5,
  },
  language_stage: {
    category: 'language_stage',
    label: 'Etapa de Idiomas Originais',
    defaultXp: 12,
    estimatedMinutes: 5,
  },
  preacher_stage: {
    category: 'preacher_stage',
    label: 'Etapa da Escola do Pregador',
    defaultXp: 14,
    estimatedMinutes: 6,
  },
  oratory_stage: {
    category: 'oratory_stage',
    label: 'Etapa de Oratória',
    defaultXp: 12,
    estimatedMinutes: 5,
  },
  gifts_stage: {
    category: 'gifts_stage',
    label: 'Estudo de Dons Espirituais',
    defaultXp: 10,
    estimatedMinutes: 4,
  },
  gift_study: {
    category: 'gift_study',
    label: 'Dom Espiritual concluído (7 etapas)',
    defaultXp: 12,
    estimatedMinutes: 5,
  },
  gift_theme: {
    category: 'gift_theme',
    label: 'Jornada Temática de Dons concluída',
    defaultXp: 20,
    estimatedMinutes: 6,
  },
  adaptive_review: {
    category: 'adaptive_review',
    label: 'Sessão de Revisão Adaptativa',
    defaultXp: 10,
    estimatedMinutes: 4,
  },
};

export const STUDY_REWARDED_ACTION_LIMIT = 2500;

export function normalizeStudyItemId(raw: string): string {
  return String(raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

/**
 * Canonical deduplication key across ALL study modules and inline entity popovers.
 * Also maps legacy prefix aliases cleanly.
 */
export function makeStudyActionKey(category: StudyXpCategory, rawId: string): string {
  const norm = normalizeStudyItemId(rawId);
  return `study:${category}:${norm}`;
}

/**
 * Distinguishes biblical cities from mountains, rivers, seas, deserts, islands, and regions
 * without requiring manual edits to all 50+ Atlas records.
 */
const PLACE_REGION_KEYWORD_RE =
  /\b(monte|montanha|montes|serra|rio|ribeiro|mar|lago|deserto|vale|planície|planicie|região|regiao|ilha|península|peninsula|peninsula|peníns|passo|estreito|bosque)\b/i;

export function classifyAtlasLocationCategory(
  loc: Pick<AtlasLocation, 'name' | 'id'>,
): 'city' | 'place_region' {
  const idLower = loc.id.toLowerCase();
  if (
    idLower.startsWith('monte-') ||
    idLower.startsWith('rio-') ||
    idLower.startsWith('mar-') ||
    idLower.startsWith('deserto-') ||
    idLower.startsWith('ilha-') ||
    idLower.startsWith('vale-') ||
    idLower === 'sinai' ||
    idLower === 'galileia' ||
    idLower === 'samaria' ||
    idLower === 'judeia' ||
    idLower === 'pereia' ||
    idLower === 'decapolis' ||
    idLower === 'idumeia' ||
    idLower === 'fenicia' ||
    idLower === 'siria' ||
    idLower === 'mesopotamia' ||
    idLower === 'chipre' ||
    idLower === 'creta' ||
    idLower === 'malta' ||
    idLower === 'patmos'
  ) {
    return 'place_region';
  }
  if (PLACE_REGION_KEYWORD_RE.test(loc.name)) {
    return 'place_region';
  }
  return 'city';
}

export interface StudyVerificationCheck {
  readonly prompt: string;
  readonly options: readonly [string, string, string];
  readonly correctIndex: 0 | 1 | 2;
}

const ATLAS_DISTRACTOR_REGIONS = [
  'Norte da Ásia Menor',
  'Península Ibérica',
  'Costa do Mar Báltico',
  'Alta Mesopotâmia',
  'Vale do Rio Nilo',
  'Galileia',
  'Judeia',
];

const ERA_DISTRACTORS = [
  'Período Patrístico (séc. IV d.C.)',
  'Reforma Protestante (séc. XVI)',
  'Concílio de Calcedônia (451 d.C.)',
  'Idade Média Ocidental',
];

function deterministicIndex(seed: string, modulo: number): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % modulo;
}

function buildThreeOptions(
  correct: string,
  candidates: readonly string[],
  seed: string,
): { options: readonly [string, string, string]; correctIndex: 0 | 1 | 2 } {
  const cleanCorrect = correct.trim();
  const distractors: string[] = [];
  for (const c of candidates) {
    const t = c.trim();
    if (!t || t.toLowerCase() === cleanCorrect.toLowerCase()) continue;
    if (!distractors.some((d) => d.toLowerCase() === t.toLowerCase())) {
      distractors.push(t);
    }
    if (distractors.length === 2) break;
  }
  while (distractors.length < 2) {
    distractors.push(
      distractors.length === 0 ? 'Outro contexto não bíblico' : 'Região fora do cânon bíblico',
    );
  }

  const slot = (deterministicIndex(seed, 3) as 0 | 1 | 2);
  const arr: [string, string, string] = ['', '', ''];
  arr[slot] = cleanCorrect;
  let dIdx = 0;
  for (let i = 0; i < 3; i++) {
    if (i !== slot) {
      arr[i] = distractors[dIdx++];
    }
  }
  return { options: arr, correctIndex: slot };
}

export function buildAtlasStudyCheck(loc: AtlasLocation): StudyVerificationCheck {
  const correctLabel = `${loc.region} (${loc.testament})`;
  const candidates = ATLAS_DISTRACTOR_REGIONS.filter(
    (r) => !loc.region.toLowerCase().includes(r.toLowerCase()),
  ).map((r, idx) => `${r} (${idx % 2 === 0 ? 'AT' : 'NT'})`);
  const { options, correctIndex } = buildThreeOptions(
    correctLabel,
    candidates,
    `atlas-${loc.id}`,
  );
  return {
    prompt: `Confirme o contexto geográfico e bíblico de ${loc.name}:`,
    options,
    correctIndex,
  };
}

export function buildWorldPersonStudyCheck(person: {
  id: string;
  name: string;
  testament: 'AT' | 'NT';
  period: string;
}): StudyVerificationCheck {
  const correctLabel = `${person.testament} · ${person.period}`;
  const otherT = person.testament === 'AT' ? 'NT' : 'AT';
  const candidates = [
    `${otherT} · ${ERA_DISTRACTORS[0]}`,
    `${otherT} · ${person.period}`,
    `AT · ${ERA_DISTRACTORS[1]}`,
  ];
  const { options, correctIndex } = buildThreeOptions(
    correctLabel,
    candidates,
    `wp-${person.id}`,
  );
  return {
    prompt: `Em qual testamento e contexto ${person.name} atua nas Escrituras?`,
    options,
    correctIndex,
  };
}

export function buildTimelineStudyCheck(event: {
  id: string;
  title: string;
  period: string;
}): StudyVerificationCheck {
  const candidates = [
    'Século XVI d.C. (Reforma)',
    'Século IV d.C. (Concílio de Niceia)',
    'Século XXI d.C.',
  ];
  const { options, correctIndex } = buildThreeOptions(
    event.period,
    candidates,
    `ev-${event.id}`,
  );
  return {
    prompt: `Qual período histórico corresponde a “${event.title}”?`,
    options,
    correctIndex,
  };
}

export function buildArticleStudyCheck(article: {
  id: string;
  title: string;
  section: string;
}): StudyVerificationCheck {
  const allSections = [
    'História',
    'Arqueologia',
    'Cultura',
    'Política e sociedade',
    'Mitologia greco-romana tardia',
    'Direito medieval europeu',
  ];
  const { options, correctIndex } = buildThreeOptions(
    article.section,
    allSections,
    `art-${article.id}`,
  );
  return {
    prompt: `A qual eixo histórico-cultural pertence “${article.title}”?`,
    options,
    correctIndex,
  };
}

export function buildOriginalWordStudyCheck(word: {
  id: string;
  transliteration: string;
  language: string;
  meaning: string;
}): StudyVerificationCheck {
  const meaningSnippet = word.meaning.split(';')[0].split(',')[0].trim();
  const correctLabel = `${word.language}: ${meaningSnippet}`;
  const otherLangs = ['Grego koiné', 'Hebraico bíblico', 'Aramaico', 'Latim medieval'].filter(
    (l) => l !== word.language,
  );
  const candidates = [
    `${otherLangs[0]}: título político exclusivamente secular`,
    `${otherLangs[1]}: medida agrícola do império persa`,
  ];
  const { options, correctIndex } = buildThreeOptions(
    correctLabel,
    candidates,
    `orig-${word.id}`,
  );
  return {
    prompt: `Qual é o idioma e sentido principal de "${word.transliteration}"?`,
    options,
    correctIndex,
  };
}

export interface StudyRewardRequest {
  readonly category: StudyXpCategory;
  readonly itemId: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly xpOverride?: number;
  readonly minutesOverride?: number;
  /** Anti-farming engagement gate: MUST be true after valid study action/check */
  readonly verified: boolean;
  /** Optional ISO date string (YYYY-MM-DD) for deterministic tests */
  readonly dateKey?: string;
}

export interface StudyRewardResult {
  readonly granted: boolean;
  readonly reason:
    | 'granted'
    | 'already_rewarded'
    | 'verification_required'
    | 'invalid_id';
  readonly actionKey: string;
  readonly xpAwarded: number;
  readonly nextState: TeolearnState;
  readonly toastNotification: RewardNotification | null;
}

function appendUniqueLimited(
  list: readonly string[] | undefined,
  value: string,
  maxItems: number,
): string[] {
  const existing = Array.isArray(list) ? list : [];
  if (existing.includes(value)) return [...existing];
  const next = [...existing, value];
  if (next.length > maxItems) {
    return next.slice(next.length - maxItems);
  }
  return next;
}

export function isStudyItemAlreadyRewarded(
  state: TeolearnState,
  category: StudyXpCategory,
  rawItemId: string,
): boolean {
  const norm = normalizeStudyItemId(rawItemId);
  if (!norm) return false;
  const actionKey = makeStudyActionKey(category, rawItemId);
  if ((state.rewardedActionIds ?? []).includes(actionKey)) return true;

  switch (category) {
    case 'character': {
      const canonical = resolveCanonicalCharacter(rawItemId);
      const canonicalId = canonical?.id ?? rawItemId;
      const normName = canonical ? normalizeStudyItemId(canonical.name) : norm;
      const canonicalKey = makeStudyActionKey('character', canonicalId);
      const legacyNameKey = makeStudyActionKey('character', normName);
      if (
        (state.rewardedActionIds ?? []).includes(canonicalKey) ||
        (state.rewardedActionIds ?? []).includes(legacyNameKey)
      ) {
        return true;
      }
      return (state.studiedCharacterIds ?? []).some(
        (id) =>
          id === rawItemId ||
          id === canonicalId ||
          normalizeStudyItemId(id) === norm ||
          normalizeStudyItemId(id) === normName,
      );
    }
    case 'term':
      return (state.masteredTermIds ?? []).some(
        (t) => t === rawItemId || normalizeStudyItemId(t) === norm,
      );
    case 'book':
      return (state.studiedBookIds ?? []).some(
        (id) => id === rawItemId || normalizeStudyItemId(id) === norm,
      );
    case 'perspective':
      return (state.exploredPerspectiveIds ?? []).some(
        (id) => id === rawItemId || normalizeStudyItemId(id) === norm,
      );
    case 'bible_lab':
      return (state.rewardedActionIds ?? []).includes(`lab-${rawItemId}`);
    default:
      return false;
  }
}

/**
 * Pure, atomic study reward transition.
 * Safe against concurrent double-taps, re-renders, cross-module duplicates,
 * and re-reads (reviews always remain accessible with 0 extra XP).
 */
export function applyVerifiedStudyReward(
  prev: TeolearnState,
  request: StudyRewardRequest,
): StudyRewardResult {
  const resolvedCharacter =
    request.category === 'character' ? resolveCanonicalCharacter(request.itemId) : null;
  const effectiveItemId = resolvedCharacter ? resolvedCharacter.id : request.itemId;
  const normId = normalizeStudyItemId(effectiveItemId);
  const actionKey = makeStudyActionKey(request.category, effectiveItemId);

  if (!normId) {
    return {
      granted: false,
      reason: 'invalid_id',
      actionKey,
      xpAwarded: 0,
      nextState: prev,
      toastNotification: null,
    };
  }

  if (!request.verified) {
    return {
      granted: false,
      reason: 'verification_required',
      actionKey,
      xpAwarded: 0,
      nextState: prev,
      toastNotification: null,
    };
  }

  if (isStudyItemAlreadyRewarded(prev, request.category, effectiveItemId)) {
    return {
      granted: false,
      reason: 'already_rewarded',
      actionKey,
      xpAwarded: 0,
      nextState: prev,
      toastNotification: null,
    };
  }

  const rule = STUDY_XP_RULES[request.category];
  const rawXp =
    typeof request.xpOverride === 'number' && Number.isFinite(request.xpOverride)
      ? Math.round(request.xpOverride)
      : rule.defaultXp;
  const xpAwarded = Math.max(1, Math.min(25, rawXp));
  const mins = Math.max(0, Math.min(15, request.minutesOverride ?? rule.estimatedMinutes));

  const newXp = Math.max(0, Math.floor(prev.xp ?? 0)) + xpAwarded;
  const today = request.dateKey ?? prev.lastActiveDate;

  let nextRewardedActions = appendUniqueLimited(
    prev.rewardedActionIds,
    actionKey,
    STUDY_REWARDED_ACTION_LIMIT,
  );
  if (request.category === 'bible_lab') {
    nextRewardedActions = appendUniqueLimited(
      nextRewardedActions,
      `lab-${request.itemId}`,
      STUDY_REWARDED_ACTION_LIMIT,
    );
  }

  let nextState: TeolearnState = {
    ...prev,
    xp: newXp,
    rewardedActionIds: nextRewardedActions,
    minutesStudiedToday: (prev.minutesStudiedToday ?? 0) + mins,
    activeStudyDates: today
      ? appendUniqueLimited(prev.activeStudyDates, today, 366)
      : prev.activeStudyDates,
  };

  if (request.category === 'city' || request.category === 'place_region') {
    nextState = {
      ...nextState,
      atlasVisitedPlaceIds: appendUniqueLimited(
        prev.atlasVisitedPlaceIds,
        effectiveItemId,
        300,
      ),
    };
  } else if (request.category === 'character') {
    nextState = {
      ...nextState,
      studiedCharacterIds: appendUniqueLimited(prev.studiedCharacterIds, effectiveItemId, 500),
    };
  } else if (request.category === 'term') {
    nextState = {
      ...nextState,
      masteredTermIds: appendUniqueLimited(prev.masteredTermIds, effectiveItemId, 500),
    };
  } else if (request.category === 'book') {
    nextState = {
      ...nextState,
      studiedBookIds: appendUniqueLimited(prev.studiedBookIds, effectiveItemId, 200),
    };
  } else if (request.category === 'perspective') {
    nextState = {
      ...nextState,
      exploredPerspectiveIds: appendUniqueLimited(
        prev.exploredPerspectiveIds,
        request.itemId,
        200,
      ),
    };
  }

  const lvl = evaluateRankProgress(nextState);
  const toastNotification: RewardNotification = {
    id: `study-${request.category}-${normId}-${newXp}`,
    kind: 'study',
    title: request.title,
    subtitle: request.subtitle || `${rule.label} · Conhecimento registrado`,
    xpBonus: xpAwarded,
    prevXp: prev.xp,
    newXp,
    rankTitle: lvl.fullTitle,
    rankBadge: lvl.badgeLabel,
    nextRankTitle: lvl.nextSubLevelLabel,
    progressPercent: lvl.progressPercent,
  };

  return {
    granted: true,
    reason: 'granted',
    actionKey,
    xpAwarded,
    nextState,
    toastNotification,
  };
}
