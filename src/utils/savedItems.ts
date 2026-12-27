/**
 * Centralized, extensible Saved Contents library engine for Tevok ("Meus Salvos").
 *
 * Single source of truth for saving, removing, deduplicating, sanitizing,
 * filtering, and bridging saved items across all modules (Orações, Bibliomancias,
 * Estudos Bíblicos, Personagens, Lugares/Atlas, Termos, Bíblia, e conteúdos futuros).
 *
 * Pure and side-effect free for strict unit testing and predictable persistence.
 */

import { BIBLIOMANCY_LIBRARY } from '../data/bibliomancyData';
import {
  ModuleId,
  SavedContentCategory,
  SavedContentItem,
  TeolearnState,
} from '../types/teolearn';

export const MAX_SAVED_ITEMS = 500;

export const SAVED_ITEM_LIMITS = {
  id: 140,
  sourceId: 120,
  title: 160,
  subtitle: 160,
  excerpt: 320,
  reference: 80,
  moduleId: 40,
  targetId: 120,
  chapterId: 32,
  savedAt: 40,
} as const;

export interface SavedCategoryMeta {
  readonly id: SavedContentCategory;
  readonly label: string;
  readonly shortLabel: string;
  readonly badgeTone: string;
}

export const SAVED_CONTENT_CATEGORIES: readonly SavedCategoryMeta[] = [
  {
    id: 'oracao',
    label: 'Orações',
    shortLabel: 'Oração',
    badgeTone: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
  },
  {
    id: 'bibliomancy',
    label: 'Bibliomancias',
    shortLabel: 'Bibliomancia',
    badgeTone: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  {
    id: 'estudo',
    label: 'Estudos bíblicos',
    shortLabel: 'Estudo',
    badgeTone: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  },
  {
    id: 'personagem',
    label: 'Personagens',
    shortLabel: 'Personagem',
    badgeTone: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/25',
  },
  {
    id: 'lugar',
    label: 'Lugares bíblicos',
    shortLabel: 'Lugar',
    badgeTone: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  },
  {
    id: 'termo',
    label: 'Termos teológicos',
    shortLabel: 'Termo',
    badgeTone: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
  },
  {
    id: 'biblia',
    label: 'Bíblia e passagens',
    shortLabel: 'Bíblia',
    badgeTone: 'bg-[#C89E3C]/15 text-[#8A6512] dark:text-[#DFB858] border-[#C89E3C]/30',
  },
  {
    id: 'outro',
    label: 'Outros conteúdos',
    shortLabel: 'Outro',
    badgeTone: 'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25',
  },
] as const;

export const VALID_SAVED_CATEGORIES: ReadonlySet<SavedContentCategory> = new Set(
  SAVED_CONTENT_CATEGORIES.map((c) => c.id),
);

const VALID_MODULE_IDS: ReadonlySet<ModuleId> = new Set<ModuleId>([
  'hub',
  'escola',
  'escola_at',
  'escola_nt',
  'biblia',
  'quizzes',
  'revisao',
  'pregador',
  'oratoria',
  'dons',
  'trilha',
  'gamificacao',
  'livros',
  'proverbios',
  'oracao',
  'laboratorio',
  'atlas',
  'mundo',
  'idiomas',
  'teologia',
  'personagens',
  'termos',
  'conquistas',
  'configuracoes',
  'bibliomancy',
  'admin',
]);

const BIBLIOMANCY_BY_ID = new Map(BIBLIOMANCY_LIBRARY.map((e) => [e.id, e]));

export function getSavedCategoryMeta(category: SavedContentCategory): SavedCategoryMeta {
  return (
    SAVED_CONTENT_CATEGORIES.find((c) => c.id === category) ??
    SAVED_CONTENT_CATEGORIES[SAVED_CONTENT_CATEGORIES.length - 1]
  );
}

/**
 * Deterministic canonical identifier for a saved item, structurally preventing duplicates.
 */
export function makeSavedItemId(category: SavedContentCategory, sourceId: string): string {
  const cleanSource = String(sourceId ?? '').trim().slice(0, SAVED_ITEM_LIMITS.sourceId);
  return `${category}:${cleanSource}`.slice(0, SAVED_ITEM_LIMITS.id);
}

export interface SaveContentInput {
  category: SavedContentCategory;
  sourceId: string;
  title: string;
  subtitle?: string;
  excerpt?: string;
  reference?: string;
  moduleId: ModuleId;
  targetId?: string;
  chapterId?: string;
  verseNumber?: number;
}

function clampOptString(val: unknown, maxLen: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

export function sanitizeSavedContentItem(
  raw: unknown,
  fallbackNowIso = '',
): SavedContentItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const category =
    typeof obj.category === 'string' && VALID_SAVED_CATEGORIES.has(obj.category as SavedContentCategory)
      ? (obj.category as SavedContentCategory)
      : 'outro';
  const sourceId = clampOptString(obj.sourceId, SAVED_ITEM_LIMITS.sourceId);
  const title = clampOptString(obj.title, SAVED_ITEM_LIMITS.title);
  if (!sourceId || !title) return null;

  const moduleId =
    typeof obj.moduleId === 'string' && VALID_MODULE_IDS.has(obj.moduleId as ModuleId)
      ? (obj.moduleId as ModuleId)
      : 'hub';

  const id = makeSavedItemId(category, sourceId);
  const savedAt =
    clampOptString(obj.savedAt, SAVED_ITEM_LIMITS.savedAt) ??
    (fallbackNowIso ? fallbackNowIso.slice(0, SAVED_ITEM_LIMITS.savedAt) : '');

  const verseRaw = obj.verseNumber;
  const verseNumber =
    typeof verseRaw === 'number' && Number.isInteger(verseRaw) && verseRaw >= 1 && verseRaw <= 200
      ? verseRaw
      : undefined;

  const item: SavedContentItem = {
    id,
    category,
    sourceId,
    title,
    moduleId,
    savedAt,
  };

  const subtitle = clampOptString(obj.subtitle, SAVED_ITEM_LIMITS.subtitle);
  const excerpt = clampOptString(obj.excerpt, SAVED_ITEM_LIMITS.excerpt);
  const reference = clampOptString(obj.reference, SAVED_ITEM_LIMITS.reference);
  const targetId = clampOptString(obj.targetId, SAVED_ITEM_LIMITS.targetId);
  const chapterId = clampOptString(obj.chapterId, SAVED_ITEM_LIMITS.chapterId);

  if (subtitle) item.subtitle = subtitle;
  if (excerpt) item.excerpt = excerpt;
  if (reference) item.reference = reference;
  if (targetId) item.targetId = targetId;
  if (chapterId) item.chapterId = chapterId;
  if (verseNumber !== undefined) item.verseNumber = verseNumber;

  return item;
}

export function sanitizeSavedItemsList(raw: unknown): SavedContentItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: SavedContentItem[] = [];
  for (const entry of raw) {
    const clean = sanitizeSavedContentItem(entry);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    result.push(clean);
    if (result.length >= MAX_SAVED_ITEMS) break;
  }
  return result;
}

/**
 * Checks whether a given content entry is currently saved in the active profile state,
 * honoring both the unified `savedItems` store and legacy module mirrors.
 */
export function isContentSavedInState(
  state: Pick<TeolearnState, 'savedItems' | 'bibliomancySavedIds' | 'favorites' | 'savedDiscoveries'>,
  category: SavedContentCategory,
  sourceId: string,
): boolean {
  const canonicalId = makeSavedItemId(category, sourceId);
  if ((state.savedItems ?? []).some((item) => item.id === canonicalId)) {
    return true;
  }
  if (category === 'bibliomancy' && (state.bibliomancySavedIds ?? []).includes(sourceId)) {
    return true;
  }
  if (category === 'biblia' && (state.favorites ?? []).some((f) => f.key === sourceId)) {
    return true;
  }
  if (category === 'estudo' && (state.savedDiscoveries ?? []).some((d) => d.id === sourceId)) {
    return true;
  }
  return false;
}

/**
 * Toggles a content item inside the centralized `savedItems` store and keeps
 * compatible module mirrors (`bibliomancySavedIds`, `favorites`) synchronized.
 * Strictly deduplicated by canonical `${category}:${sourceId}`.
 */
export function toggleSavedItemInState(
  prev: TeolearnState,
  input: SaveContentInput,
  nowIso: string = new Date().toISOString(),
): { nextState: TeolearnState; saved: boolean; item: SavedContentItem } {
  const item = sanitizeSavedContentItem(
    {
      ...input,
      id: makeSavedItemId(input.category, input.sourceId),
      savedAt: nowIso,
    },
    nowIso,
  );

  if (!item) {
    return {
      nextState: prev,
      saved: false,
      item: {
        id: makeSavedItemId(input.category, input.sourceId),
        category: input.category,
        sourceId: input.sourceId,
        title: input.title || 'Conteúdo salvo',
        moduleId: input.moduleId,
        savedAt: nowIso,
      },
    };
  }

  const currentlySaved = isContentSavedInState(prev, item.category, item.sourceId);
  if (currentlySaved) {
    const removedState = removeSavedItemFromState(prev, item.id);
    return { nextState: removedState, saved: false, item };
  }

  const currentItems = prev.savedItems ?? [];
  const nextItems = [item, ...currentItems.filter((existing) => existing.id !== item.id)].slice(
    0,
    MAX_SAVED_ITEMS,
  );

  let nextState: TeolearnState = {
    ...prev,
    savedItems: nextItems,
  };

  if (item.category === 'bibliomancy') {
    const prevBib = prev.bibliomancySavedIds ?? [];
    nextState = {
      ...nextState,
      bibliomancySavedIds: [
        item.sourceId,
        ...prevBib.filter((id) => id !== item.sourceId),
      ].slice(0, 300),
    };
  }

  return { nextState, saved: true, item };
}

/**
 * Removes a saved item by its canonical `savedId` from `savedItems` AND any
 * legacy module mirror (`bibliomancySavedIds`, `favorites`, `savedDiscoveries`),
 * guaranteeing instant two-way consistency between "Meus Salvos" and source modules.
 */
export function removeSavedItemFromState(
  prev: TeolearnState,
  savedId: string,
): TeolearnState {
  const trimmedId = savedId.trim();
  const prevItems = prev.savedItems ?? [];
  const target = prevItems.find((i) => i.id === trimmedId);
  const sepIdx = trimmedId.indexOf(':');
  const category =
    target?.category ??
    (sepIdx > 0 ? (trimmedId.slice(0, sepIdx) as SavedContentCategory) : undefined);
  const sourceId =
    target?.sourceId ?? (sepIdx > 0 ? trimmedId.slice(sepIdx + 1) : '');

  const nextSavedItems = prevItems.filter((i) => i.id !== trimmedId);
  let nextBibSaved = prev.bibliomancySavedIds;
  let nextFavorites = prev.favorites;
  let nextDiscoveries = prev.savedDiscoveries;

  if (category === 'bibliomancy' && sourceId && prev.bibliomancySavedIds) {
    nextBibSaved = prev.bibliomancySavedIds.filter((id) => id !== sourceId);
  }
  if (category === 'biblia' && sourceId && prev.favorites) {
    nextFavorites = prev.favorites.filter((f) => f.key !== sourceId);
  }
  if (category === 'estudo' && sourceId && prev.savedDiscoveries) {
    nextDiscoveries = prev.savedDiscoveries.filter((d) => d.id !== sourceId);
  }

  return {
    ...prev,
    savedItems: nextSavedItems,
    ...(nextBibSaved !== prev.bibliomancySavedIds ? { bibliomancySavedIds: nextBibSaved } : {}),
    ...(nextFavorites !== prev.favorites ? { favorites: nextFavorites } : {}),
    ...(nextDiscoveries !== prev.savedDiscoveries ? { savedDiscoveries: nextDiscoveries } : {}),
  };
}

/**
 * Non-destructive unified projection for "Meus Salvos".
 * Combines explicit `savedItems` with legacy `bibliomancySavedIds`, Bible `favorites`,
 * and `savedDiscoveries` without losing or duplicating any user data.
 */
export function buildUnifiedSavedItemsList(
  state: Pick<TeolearnState, 'savedItems' | 'bibliomancySavedIds' | 'favorites' | 'savedDiscoveries'>,
): SavedContentItem[] {
  const byId = new Map<string, SavedContentItem>();

  for (const raw of state.savedItems ?? []) {
    const clean = sanitizeSavedContentItem(raw);
    if (clean && !byId.has(clean.id)) {
      byId.set(clean.id, clean);
    }
  }

  // Bridge legacy Bibliomancy saved IDs automatically
  for (const bibId of state.bibliomancySavedIds ?? []) {
    const canonicalId = makeSavedItemId('bibliomancy', bibId);
    if (byId.has(canonicalId)) continue;
    const entry = BIBLIOMANCY_BY_ID.get(bibId);
    const bridged = sanitizeSavedContentItem({
      id: canonicalId,
      category: 'bibliomancy',
      sourceId: bibId,
      title: entry ? `${entry.reference} — ${entry.theme}` : `Bibliomancia (${bibId})`,
      subtitle: entry?.theme,
      excerpt: entry?.verseText ?? entry?.reflection,
      reference: entry?.reference,
      moduleId: 'bibliomancy',
      targetId: bibId,
      savedAt: '',
    });
    if (bridged) byId.set(bridged.id, bridged);
  }

  // Bridge Bible favorite verses automatically
  for (const fav of state.favorites ?? []) {
    if (!fav?.key || !fav?.chapterId) continue;
    const canonicalId = makeSavedItemId('biblia', fav.key);
    if (byId.has(canonicalId)) continue;
    const bridged = sanitizeSavedContentItem({
      id: canonicalId,
      category: 'biblia',
      sourceId: fav.key,
      title: fav.reference || fav.key,
      subtitle: 'Versículo favorito',
      excerpt: fav.text,
      reference: fav.reference,
      moduleId: 'biblia',
      chapterId: fav.chapterId,
      verseNumber: fav.verseNumber,
      savedAt: fav.createdAt || '',
    });
    if (bridged) byId.set(bridged.id, bridged);
  }

  // Bridge BibleLab saved discoveries automatically
  for (const disc of state.savedDiscoveries ?? []) {
    if (!disc?.id || !disc?.title) continue;
    const canonicalId = makeSavedItemId('estudo', disc.id);
    if (byId.has(canonicalId)) continue;
    const bridged = sanitizeSavedContentItem({
      id: canonicalId,
      category: 'estudo',
      sourceId: disc.id,
      title: disc.title,
      subtitle: 'Descoberta do Laboratório Bíblico',
      excerpt: disc.note,
      moduleId: 'laboratorio',
      targetId: disc.studyId,
      savedAt: disc.createdAt || '',
    });
    if (bridged) byId.set(bridged.id, bridged);
  }

  const list = Array.from(byId.values());
  list.sort((a, b) => {
    const aMs = a.savedAt ? Date.parse(a.savedAt) : 0;
    const bMs = b.savedAt ? Date.parse(b.savedAt) : 0;
    const safeA = Number.isNaN(aMs) ? 0 : aMs;
    const safeB = Number.isNaN(bMs) ? 0 : bMs;
    if (safeB !== safeA) return safeB - safeA;
    return a.title.localeCompare(b.title, 'pt-BR');
  });

  return list;
}

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterSavedItems(
  items: readonly SavedContentItem[],
  category: 'all' | SavedContentCategory,
  query = '',
): SavedContentItem[] {
  const q = normalizeSearch(query);
  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    const haystack = normalizeSearch(
      `${item.title} ${item.subtitle ?? ''} ${item.reference ?? ''} ${item.excerpt ?? ''}`,
    );
    return haystack.includes(q);
  });
}

export function countSavedItemsByCategory(
  items: readonly SavedContentItem[],
): Record<'all' | SavedContentCategory, number> {
  const counts: Record<'all' | SavedContentCategory, number> = {
    all: items.length,
    oracao: 0,
    bibliomancy: 0,
    estudo: 0,
    personagem: 0,
    lugar: 0,
    termo: 0,
    biblia: 0,
    outro: 0,
  };
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}
