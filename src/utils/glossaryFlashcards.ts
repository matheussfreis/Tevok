import { GLOSSARY_TERMS, type GlossaryEntry } from '../data/glossaryData';
import { normalizeStudyItemId } from './studyXp';

export function getGlossaryFlashcardId(entryOrKey: GlossaryEntry | string): string {
  if (typeof entryOrKey === 'string') {
    const trimmed = entryOrKey.trim();
    const byId = GLOSSARY_TERMS.find((t) => t.id === trimmed);
    if (byId?.id) return byId.id;
    const norm = normalizeStudyItemId(trimmed);
    const byNorm = GLOSSARY_TERMS.find(
      (t) => normalizeStudyItemId(t.term) === norm || (t.id && normalizeStudyItemId(t.id) === norm)
    );
    if (byNorm) return byNorm.id ?? `term-${normalizeStudyItemId(byNorm.term)}`;
    return `term-${norm}`;
  }
  return entryOrKey.id ?? `term-${normalizeStudyItemId(entryOrKey.term)}`;
}

export function isFlashcardCollected(
  collectedIds: string[] | undefined,
  entryOrKey: GlossaryEntry | string
): boolean {
  if (!collectedIds || collectedIds.length === 0) return false;
  const canonicalId = getGlossaryFlashcardId(entryOrKey);
  const normTerm =
    typeof entryOrKey === 'string'
      ? normalizeStudyItemId(entryOrKey)
      : normalizeStudyItemId(entryOrKey.term);
  return collectedIds.some(
    (id) => id === canonicalId || normalizeStudyItemId(id) === normTerm
  );
}

export function collectGlossaryFlashcard(
  currentIds: string[] | undefined,
  entryOrKey: GlossaryEntry | string
): { nextIds: string[]; newlyCollected: boolean; canonicalId: string } {
  const safe = Array.isArray(currentIds) ? currentIds : [];
  const canonicalId = getGlossaryFlashcardId(entryOrKey);
  if (isFlashcardCollected(safe, entryOrKey)) {
    return { nextIds: safe, newlyCollected: false, canonicalId };
  }
  return {
    nextIds: [...safe, canonicalId],
    newlyCollected: true,
    canonicalId,
  };
}

export function toggleSavedGlossaryFlashcard(
  currentSavedIds: string[] | undefined,
  entryOrKey: GlossaryEntry | string
): { nextIds: string[]; saved: boolean; canonicalId: string } {
  const safe = Array.isArray(currentSavedIds) ? currentSavedIds : [];
  const canonicalId = getGlossaryFlashcardId(entryOrKey);
  const normTerm =
    typeof entryOrKey === 'string'
      ? normalizeStudyItemId(entryOrKey)
      : normalizeStudyItemId(entryOrKey.term);
  const exists = safe.some(
    (id) => id === canonicalId || normalizeStudyItemId(id) === normTerm
  );
  if (exists) {
    return {
      nextIds: safe.filter(
        (id) => id !== canonicalId && normalizeStudyItemId(id) !== normTerm
      ),
      saved: false,
      canonicalId,
    };
  }
  return {
    nextIds: [...safe, canonicalId],
    saved: true,
    canonicalId,
  };
}

export function getFlashcardCollectionStats(
  collectedIds: string[] | undefined,
  savedIds: string[] | undefined,
  masteredTermIds: string[] | undefined
): {
  total: number;
  collectedCount: number;
  savedCount: number;
  masteredCount: number;
  percentCollected: number;
} {
  const total = GLOSSARY_TERMS.length;
  let collectedCount = 0;
  let savedCount = 0;
  let masteredCount = 0;
  const masteredNorms = new Set((masteredTermIds ?? []).map((t) => normalizeStudyItemId(t)));

  for (const entry of GLOSSARY_TERMS) {
    if (isFlashcardCollected(collectedIds, entry)) collectedCount += 1;
    if (isFlashcardCollected(savedIds, entry)) savedCount += 1;
    if (masteredNorms.has(normalizeStudyItemId(entry.term))) masteredCount += 1;
  }

  return {
    total,
    collectedCount,
    savedCount,
    masteredCount,
    percentCollected: total > 0 ? Math.round((collectedCount / total) * 100) : 0,
  };
}
