/**
 * TEVOK v0.4.7 — Migração Segura e Idempotente de Flashcards para Colecionáveis
 *
 * Executa a migração em etapas verificáveis sem perda nem duplicação de dados:
 * 1. Audita fontes legadas (`collectedFlashcardIds`, `savedFlashcardIds`, `masteredTermIds`, `collectiblesData`)
 * 2. Mapeia cada registro legado para IDs canônicos (`col:term:*` e `col:quiz:*`)
 * 3. Mescla de forma idempotente com o estado atual de `collectiblesData`
 * 4. Preserva os campos legados intactos como fallback seguro (nunca apaga dados antigos)
 * 5. Valida integridade pós-migração (zero duplicatas, todos os IDs válidos no catálogo)
 */

import {
  COLLECTIBLES_BY_ID,
  getCollectibleIdForGlossaryTerm,
  getCollectibleIdForQuizFlashcard,
  MAX_RECENT_UNLOCKS,
  normalizeCollectiblesState,
} from '../data/collectiblesRegistry';
import type { CollectiblesUserState, TeolearnState } from '../types/teolearn';

export const CURRENT_COLLECTIBLES_MIGRATION_VERSION = 1;

export interface CollectiblesMigrationReport {
  changed: boolean;
  nextCollectiblesData: CollectiblesUserState;
  legacyCollectedMapped: number;
  legacySavedMapped: number;
  legacyMasteredMapped: number;
  totalUnlockedAfter: number;
  totalSavedAfter: number;
  totalReviewedAfter: number;
  integrityOk: boolean;
}

function resolveLegacyFlashcardId(rawId: string): string | null {
  const clean = rawId.trim();
  if (!clean) return null;
  if (COLLECTIBLES_BY_ID.has(clean)) return clean;

  const asQuiz = getCollectibleIdForQuizFlashcard(clean);
  if (COLLECTIBLES_BY_ID.has(asQuiz)) return asQuiz;

  const asTerm = getCollectibleIdForGlossaryTerm(clean);
  if (COLLECTIBLES_BY_ID.has(asTerm)) return asTerm;

  return null;
}

/**
 * Idempotent, non-destructive migration from legacy flashcard arrays to `state.collectiblesData`.
 * Safe to invoke on every profile load: if nothing new needs migrating, returns `changed: false`.
 */
export function migrateLegacyFlashcardsToCollectibles(
  state: Pick<
    TeolearnState,
    'collectedFlashcardIds' | 'savedFlashcardIds' | 'masteredTermIds' | 'collectiblesData'
  >,
  nowIso = new Date().toISOString(),
): CollectiblesMigrationReport {
  const current = normalizeCollectiblesState(state.collectiblesData);

  const unlockedSet = new Set<string>(
    current.unlockedIds.filter((id) => COLLECTIBLES_BY_ID.has(id)),
  );
  const savedSet = new Set<string>(
    current.savedIds.filter((id) => COLLECTIBLES_BY_ID.has(id)),
  );
  const reviewedSet = new Set<string>(
    current.reviewedIds.filter((id) => COLLECTIBLES_BY_ID.has(id)),
  );

  const prevUnlockedCount = unlockedSet.size;
  const prevSavedCount = savedSet.size;
  const prevReviewedCount = reviewedSet.size;

  let legacyCollectedMapped = 0;
  let legacySavedMapped = 0;
  let legacyMasteredMapped = 0;

  // Map legacy collectedFlashcardIds -> unlockedIds
  for (const raw of state.collectedFlashcardIds ?? []) {
    if (typeof raw !== 'string') continue;
    const cid = resolveLegacyFlashcardId(raw);
    if (cid) {
      unlockedSet.add(cid);
      legacyCollectedMapped += 1;
    }
  }

  // Map legacy masteredTermIds -> unlockedIds + reviewedIds
  for (const raw of state.masteredTermIds ?? []) {
    if (typeof raw !== 'string') continue;
    const cid = resolveLegacyFlashcardId(raw);
    if (cid) {
      unlockedSet.add(cid);
      reviewedSet.add(cid);
      legacyMasteredMapped += 1;
    }
  }

  // Map legacy savedFlashcardIds -> savedIds (and ensure saved items are marked unlocked if collected/mastered)
  for (const raw of state.savedFlashcardIds ?? []) {
    if (typeof raw !== 'string') continue;
    const cid = resolveLegacyFlashcardId(raw);
    if (cid) {
      savedSet.add(cid);
      legacySavedMapped += 1;
    }
  }

  const nextUnlockedIds = Array.from(unlockedSet);
  const nextSavedIds = Array.from(savedSet);
  const nextReviewedIds = Array.from(reviewedSet);

  const needsVersionBump = current.migrationVersion < CURRENT_COLLECTIBLES_MIGRATION_VERSION;
  const addedUnlocked = nextUnlockedIds.length > prevUnlockedCount;
  const addedSaved = nextSavedIds.length > prevSavedCount;
  const addedReviewed = nextReviewedIds.length > prevReviewedCount;
  const cleanedInvalid =
    current.unlockedIds.length !== prevUnlockedCount ||
    current.savedIds.length !== prevSavedCount ||
    current.reviewedIds.length !== prevReviewedCount;

  const changed = needsVersionBump || addedUnlocked || addedSaved || addedReviewed || cleanedInvalid;

  const existingRecentIds = new Set(current.recentUnlocks.map((r) => r.id));
  const mergedRecent = [...current.recentUnlocks.filter((r) => COLLECTIBLES_BY_ID.has(r.id))];
  if (addedUnlocked) {
    for (const id of nextUnlockedIds) {
      if (!existingRecentIds.has(id) && mergedRecent.length < MAX_RECENT_UNLOCKS) {
        mergedRecent.push({
          id,
          unlockedAt: current.migratedAtIso ?? nowIso,
          sourceModule: id.startsWith('col:quiz:') ? 'quizzes' : 'termos',
        });
        existingRecentIds.add(id);
      }
    }
  }

  const nextCollectiblesData: CollectiblesUserState = {
    migrationVersion: Math.max(CURRENT_COLLECTIBLES_MIGRATION_VERSION, current.migrationVersion),
    unlockedIds: nextUnlockedIds,
    savedIds: nextSavedIds,
    reviewedIds: nextReviewedIds,
    recentUnlocks: mergedRecent.slice(0, MAX_RECENT_UNLOCKS),
    migratedAtIso: current.migratedAtIso ?? nowIso,
    lastMigratedLegacyCount: legacyCollectedMapped + legacySavedMapped + legacyMasteredMapped,
  };

  // Post-migration integrity verification
  const integrityOk =
    new Set(nextCollectiblesData.unlockedIds).size === nextCollectiblesData.unlockedIds.length &&
    new Set(nextCollectiblesData.savedIds).size === nextCollectiblesData.savedIds.length &&
    new Set(nextCollectiblesData.reviewedIds).size === nextCollectiblesData.reviewedIds.length &&
    nextCollectiblesData.unlockedIds.every((id) => COLLECTIBLES_BY_ID.has(id)) &&
    nextCollectiblesData.savedIds.every((id) => COLLECTIBLES_BY_ID.has(id)) &&
    nextCollectiblesData.reviewedIds.every((id) => COLLECTIBLES_BY_ID.has(id));

  return {
    changed,
    nextCollectiblesData,
    legacyCollectedMapped,
    legacySavedMapped,
    legacyMasteredMapped,
    totalUnlockedAfter: nextUnlockedIds.length,
    totalSavedAfter: nextSavedIds.length,
    totalReviewedAfter: nextReviewedIds.length,
    integrityOk,
  };
}
