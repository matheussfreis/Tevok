/**
 * TEVOK v0.4.7 — Catálogo Centralizado e Extensível de Colecionáveis
 *
 * Centraliza todos os flashcards existentes no aplicativo em uma única
 * estrutura padronizada e extensível para futuras coleções:
 * - Flashcards de Termos Bíblicos (161 itens de GLOSSARY_TERMS)
 * - Flashcards de Desafios & Quizzes (42 itens de FLASHCARDS)
 * - Categorias preparadas para futuras expansões (personagens, mapas históricos,
 *   marcos de aprendizagem, itens de jornada) sem duplicação de código.
 */

import { GLOSSARY_TERMS, type GlossaryEntry } from './glossaryData';
import { FLASHCARDS } from './quizData';
import type {
  CollectiblesUserState,
  ModuleId,
} from '../types/teolearn';
import { getGlossaryFlashcardId } from '../utils/glossaryFlashcards';

export type CollectibleCategoryId =
  | 'flashcard_termo'
  | 'flashcard_quiz'
  | 'personagem_colecionavel'
  | 'mapa_historico'
  | 'marco_aprendizagem'
  | 'item_jornada';

export interface CollectibleCategoryMeta {
  id: CollectibleCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  active: boolean;
  sourceLabel: string;
}

export const COLLECTIBLE_CATEGORIES: readonly CollectibleCategoryMeta[] = [
  {
    id: 'flashcard_termo',
    label: 'Flashcards de Termos Bíblicos',
    shortLabel: 'Termos',
    description: 'Conceitos teológicos e vocabulário bíblico encontrados durante a leitura e estudos.',
    active: true,
    sourceLabel: 'Leitura Bíblica e Glossário',
  },
  {
    id: 'flashcard_quiz',
    label: 'Flashcards de Desafios e Quizzes',
    shortLabel: 'Quizzes',
    description: 'Cartões de revisão rápida sobre livros, personagens, doutrina e contexto histórico.',
    active: true,
    sourceLabel: 'Quizzes e Desafios',
  },
  {
    id: 'personagem_colecionavel',
    label: 'Personagens Colecionáveis',
    shortLabel: 'Personagens',
    description: 'Categoria preparada para futuras coleções biográficas das Escrituras.',
    active: false,
    sourceLabel: 'Em preparação',
  },
  {
    id: 'mapa_historico',
    label: 'Mapas Históricos',
    shortLabel: 'Mapas',
    description: 'Categoria preparada para cartões geográficos do Atlas e Mundo Bíblico.',
    active: false,
    sourceLabel: 'Em preparação',
  },
  {
    id: 'marco_aprendizagem',
    label: 'Marcos de Aprendizagem',
    shortLabel: 'Marcos',
    description: 'Categoria preparada para selos de conclusão de livros e ciclos bíblicos.',
    active: false,
    sourceLabel: 'Em preparação',
  },
  {
    id: 'item_jornada',
    label: 'Itens de Jornada',
    shortLabel: 'Jornadas',
    description: 'Categoria preparada para cartões de síntese das jornadas de Formação Cristã.',
    active: false,
    sourceLabel: 'Em preparação',
  },
];

export interface CollectibleItem {
  id: string;
  categoryId: CollectibleCategoryId;
  subCategory: string;
  title: string;
  front: string;
  back: string;
  detail?: string;
  reference?: string;
  sourceModule: ModuleId;
  sourceId: string;
  sourceLabel: string;
  testament?: 'AT' | 'NT' | 'GERAL';
}

export function getCollectibleIdForGlossaryTerm(entryOrKey: GlossaryEntry | string): string {
  const canonical = getGlossaryFlashcardId(entryOrKey);
  return canonical.startsWith('col:term:') ? canonical : `col:term:${canonical}`;
}

export function getCollectibleIdForQuizFlashcard(flashcardId: string): string {
  const clean = flashcardId.trim();
  return clean.startsWith('col:quiz:') ? clean : `col:quiz:${clean}`;
}

function buildCollectiblesCatalog(): CollectibleItem[] {
  const items: CollectibleItem[] = [];
  const seen = new Set<string>();

  for (const term of GLOSSARY_TERMS) {
    const id = getCollectibleIdForGlossaryTerm(term);
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({
      id,
      categoryId: 'flashcard_termo',
      subCategory: term.category ?? 'Vocabulário Bíblico',
      title: term.term,
      front: term.term,
      back: term.shortDef,
      detail: term.detail ?? term.theologicalImportance,
      reference: term.biblicalExample,
      sourceModule: 'termos',
      sourceId: term.id ?? term.term,
      sourceLabel: term.origin ?? 'Glossário Teológico',
      testament: 'GERAL',
    });
  }

  for (const fc of FLASHCARDS) {
    const id = getCollectibleIdForQuizFlashcard(fc.id);
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({
      id,
      categoryId: 'flashcard_quiz',
      subCategory: fc.category,
      title: fc.front,
      front: fc.front,
      back: fc.back,
      reference: fc.reference,
      sourceModule: 'quizzes',
      sourceId: fc.id,
      sourceLabel: `Quizzes · ${fc.category}`,
      testament: fc.testament,
    });
  }

  return items;
}

export const ALL_COLLECTIBLES: readonly CollectibleItem[] = buildCollectiblesCatalog();

export const COLLECTIBLES_BY_ID: ReadonlyMap<string, CollectibleItem> = new Map(
  ALL_COLLECTIBLES.map((item) => [item.id, item]),
);

export const EMPTY_COLLECTIBLES_STATE: CollectiblesUserState = {
  migrationVersion: 1,
  unlockedIds: [],
  savedIds: [],
  reviewedIds: [],
  recentUnlocks: [],
};

export const MAX_RECENT_UNLOCKS = 30;

export function normalizeCollectiblesState(
  input?: Partial<CollectiblesUserState> | null,
): CollectiblesUserState {
  if (!input || typeof input !== 'object') {
    return {
      migrationVersion: 0,
      unlockedIds: [],
      savedIds: [],
      reviewedIds: [],
      recentUnlocks: [],
    };
  }
  const dedupeValid = (arr: unknown): string[] => {
    if (!Array.isArray(arr)) return [];
    const set = new Set<string>();
    for (const v of arr) {
      if (typeof v === 'string' && v.trim()) {
        set.add(v.trim());
      }
    }
    return Array.from(set);
  };

  const recentUnlocks = Array.isArray(input.recentUnlocks)
    ? input.recentUnlocks
        .filter(
          (r): r is { id: string; unlockedAt: string; sourceModule: string } =>
            Boolean(r && typeof r.id === 'string' && typeof r.unlockedAt === 'string'),
        )
        .slice(0, MAX_RECENT_UNLOCKS)
    : [];

  return {
    migrationVersion: typeof input.migrationVersion === 'number' ? input.migrationVersion : 0,
    unlockedIds: dedupeValid(input.unlockedIds),
    savedIds: dedupeValid(input.savedIds),
    reviewedIds: dedupeValid(input.reviewedIds),
    recentUnlocks,
    migratedAtIso: typeof input.migratedAtIso === 'string' ? input.migratedAtIso : undefined,
    lastMigratedLegacyCount:
      typeof input.lastMigratedLegacyCount === 'number' ? input.lastMigratedLegacyCount : undefined,
  };
}

export function unlockCollectible(
  current: CollectiblesUserState | undefined,
  collectibleId: string,
  sourceModule: string,
  nowIso = new Date().toISOString(),
): { nextState: CollectiblesUserState; newlyUnlocked: boolean } {
  const base = normalizeCollectiblesState(current);
  if (!collectibleId || !COLLECTIBLES_BY_ID.has(collectibleId)) {
    return { nextState: base, newlyUnlocked: false };
  }
  if (base.unlockedIds.includes(collectibleId)) {
    return { nextState: base, newlyUnlocked: false };
  }

  const nextRecent = [
    { id: collectibleId, unlockedAt: nowIso, sourceModule },
    ...base.recentUnlocks.filter((r) => r.id !== collectibleId),
  ].slice(0, MAX_RECENT_UNLOCKS);

  return {
    newlyUnlocked: true,
    nextState: {
      ...base,
      migrationVersion: Math.max(1, base.migrationVersion),
      unlockedIds: [...base.unlockedIds, collectibleId],
      recentUnlocks: nextRecent,
    },
  };
}

export function toggleSaveCollectible(
  current: CollectiblesUserState | undefined,
  collectibleId: string,
): { nextState: CollectiblesUserState; saved: boolean } {
  const base = normalizeCollectiblesState(current);
  if (!collectibleId || !COLLECTIBLES_BY_ID.has(collectibleId)) {
    return { nextState: base, saved: false };
  }
  const exists = base.savedIds.includes(collectibleId);
  if (exists) {
    return {
      saved: false,
      nextState: {
        ...base,
        savedIds: base.savedIds.filter((id) => id !== collectibleId),
      },
    };
  }
  return {
    saved: true,
    nextState: {
      ...base,
      savedIds: [...base.savedIds, collectibleId],
    },
  };
}

export function markCollectibleReviewed(
  current: CollectiblesUserState | undefined,
  collectibleId: string,
  sourceModule = 'colecionaveis',
  nowIso = new Date().toISOString(),
): { nextState: CollectiblesUserState; newlyReviewed: boolean; newlyUnlocked: boolean } {
  const { nextState: afterUnlock, newlyUnlocked } = unlockCollectible(
    current,
    collectibleId,
    sourceModule,
    nowIso,
  );
  if (!COLLECTIBLES_BY_ID.has(collectibleId)) {
    return { nextState: afterUnlock, newlyReviewed: false, newlyUnlocked: false };
  }
  const alreadyReviewed = afterUnlock.reviewedIds.includes(collectibleId);
  if (alreadyReviewed) {
    return { nextState: afterUnlock, newlyReviewed: false, newlyUnlocked };
  }
  return {
    newlyReviewed: true,
    newlyUnlocked,
    nextState: {
      ...afterUnlock,
      reviewedIds: [...afterUnlock.reviewedIds, collectibleId],
    },
  };
}

export interface CollectiblesFilterOptions {
  categoryId?: CollectibleCategoryId | 'all';
  status?: 'all' | 'unlocked' | 'saved' | 'locked';
  query?: string;
}

export function filterCollectibles(
  userState: CollectiblesUserState | undefined,
  options: CollectiblesFilterOptions = {},
): CollectibleItem[] {
  const safe = normalizeCollectiblesState(userState);
  const unlockedSet = new Set(safe.unlockedIds);
  const savedSet = new Set(safe.savedIds);
  const q = (options.query ?? '').trim().toLowerCase();

  return ALL_COLLECTIBLES.filter((item) => {
    if (options.categoryId && options.categoryId !== 'all' && item.categoryId !== options.categoryId) {
      return false;
    }
    const unlocked = unlockedSet.has(item.id);
    const saved = savedSet.has(item.id);
    if (options.status === 'unlocked' && !unlocked) return false;
    if (options.status === 'saved' && !saved) return false;
    if (options.status === 'locked' && unlocked) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subCategory.toLowerCase().includes(q) ||
      (item.reference ?? '').toLowerCase().includes(q) ||
      (unlocked &&
        (item.front.toLowerCase().includes(q) || item.back.toLowerCase().includes(q)))
    );
  });
}

export interface CollectibleNavigationTarget {
  readonly canStudyContent: boolean;
  readonly actionLabel: string;
  readonly unlockHint: string;
  readonly moduleId: ModuleId;
  readonly targetId?: string;
}

export function getCollectibleUnlockHint(item: CollectibleItem): string {
  if (item.categoryId === 'flashcard_termo') {
    return `Desbloqueie este cartão ao encontrar "${item.title}" durante a leitura da Bíblia, estudos das Escolas Bíblicas ou ao dominar o termo no módulo Termos.`;
  }
  return `Desbloqueie este cartão de fixação respondendo questões da categoria "${item.subCategory}" na aba Desafios (Quizzes).`;
}

export function resolveCollectibleNavigation(
  item: CollectibleItem,
  isUnlocked: boolean,
): CollectibleNavigationTarget {
  const unlockHint = getCollectibleUnlockHint(item);
  if (isUnlocked) {
    if (item.categoryId === 'flashcard_termo') {
      return {
        canStudyContent: true,
        actionLabel: 'Estudar sobre isso',
        unlockHint,
        moduleId: 'termos',
        targetId: item.sourceId,
      };
    }
    return {
      canStudyContent: true,
      actionLabel: 'Estudar sobre isso',
      unlockHint,
      moduleId: 'quizzes',
      targetId: `category:${item.subCategory}`,
    };
  }

  // Locked collectible: NEVER treat as unlocked or open secret answer — guide user to where it can be discovered
  if (item.categoryId === 'flashcard_termo') {
    return {
      canStudyContent: false,
      actionLabel: 'Explorar em Termos',
      unlockHint,
      moduleId: 'termos',
      targetId: undefined,
    };
  }
  return {
    canStudyContent: false,
    actionLabel: 'Praticar em Desafios',
    unlockHint,
    moduleId: 'quizzes',
    targetId: `category:${item.subCategory}`,
  };
}

export interface CollectiblesStats {
  totalCatalog: number;
  unlockedCount: number;
  savedCount: number;
  reviewedCount: number;
  percentUnlocked: number;
  byCategory: Record<CollectibleCategoryId, { total: number; unlocked: number; saved: number }>;
}

export function getCollectiblesStats(
  userState: CollectiblesUserState | undefined,
): CollectiblesStats {
  const safe = normalizeCollectiblesState(userState);
  const unlockedSet = new Set(safe.unlockedIds);
  const savedSet = new Set(safe.savedIds);
  const reviewedSet = new Set(safe.reviewedIds);

  const byCategory = {} as Record<
    CollectibleCategoryId,
    { total: number; unlocked: number; saved: number }
  >;
  for (const cat of COLLECTIBLE_CATEGORIES) {
    byCategory[cat.id] = { total: 0, unlocked: 0, saved: 0 };
  }

  let unlockedCount = 0;
  let savedCount = 0;
  let reviewedCount = 0;

  for (const item of ALL_COLLECTIBLES) {
    const bucket = byCategory[item.categoryId];
    bucket.total += 1;
    if (unlockedSet.has(item.id)) {
      bucket.unlocked += 1;
      unlockedCount += 1;
    }
    if (savedSet.has(item.id)) {
      bucket.saved += 1;
      savedCount += 1;
    }
    if (reviewedSet.has(item.id)) {
      reviewedCount += 1;
    }
  }

  const totalCatalog = ALL_COLLECTIBLES.length;
  return {
    totalCatalog,
    unlockedCount,
    savedCount,
    reviewedCount,
    percentUnlocked: totalCatalog > 0 ? Math.round((unlockedCount / totalCatalog) * 100) : 0,
    byCategory,
  };
}
