/**
 * Tevok — Canonical Biblical Character Completion & Idempotency Engine
 *
 * Solves canonical ID vs normalized-name drift across CharactersModule, RichBibleText,
 * WorldModule, Achievements, AdaptiveEngine, and Activity History (e.g. `ch-maria-mae`
 * vs `maria-mae-de-jesus`), guaranteeing:
 * - Uniform completion & XP behavior across all 120 biblical characters.
 * - Strict idempotency (double clicks, reloads, or cross-module study never double-award XP).
 * - Automatic repair of legacy alias entries and unmatched completions/rewards.
 */

import { BIBLICAL_CHARACTERS, type BiblicalCharacter } from '../data/charactersData';
import type { TeolearnState } from '../types/teolearn';
import { makeStudyActionKey, normalizeStudyItemId } from './studyXp';

const CHARACTER_BY_ID = new Map<string, BiblicalCharacter>();
const CHARACTER_BY_NORM_ID = new Map<string, BiblicalCharacter>();
const CHARACTER_BY_NORM_NAME = new Map<string, BiblicalCharacter>();

for (const ch of BIBLICAL_CHARACTERS) {
  CHARACTER_BY_ID.set(ch.id, ch);
  CHARACTER_BY_NORM_ID.set(normalizeStudyItemId(ch.id), ch);
  CHARACTER_BY_NORM_NAME.set(normalizeStudyItemId(ch.name), ch);
}

/**
 * Standard XP granted when completing any biblical character study across Tevok.
 * Matches STUDY_XP_RULES.character.defaultXp (8 XP) and is kept identical across
 * CharactersModule UI, RichBibleText popover, and App handlers.
 */
export const STANDARD_CHARACTER_XP = 8;

/**
 * Resolves any stored character identifier (canonical ID like `ch-maria-mae`,
 * normalized name like `maria-mae-de-jesus`, or raw display name) to its canonical catalog entry.
 */
export function resolveCanonicalCharacter(rawIdOrName: string | undefined | null): BiblicalCharacter | null {
  if (!rawIdOrName) return null;
  const direct = CHARACTER_BY_ID.get(rawIdOrName);
  if (direct) return direct;
  const norm = normalizeStudyItemId(rawIdOrName);
  if (!norm) return null;
  return CHARACTER_BY_NORM_ID.get(norm) ?? CHARACTER_BY_NORM_NAME.get(norm) ?? null;
}

/**
 * Returns both canonical action keys (`study:character:<id>` and legacy `study:character:<normName>`)
 * associated with a biblical character so deduplication works seamlessly across legacy and new states.
 */
export function getCharacterActionKeys(character: Pick<BiblicalCharacter, 'id' | 'name'>): {
  canonicalKey: string;
  legacyNameKey: string;
} {
  return {
    canonicalKey: makeStudyActionKey('character', character.id),
    legacyNameKey: makeStudyActionKey('character', character.name),
  };
}

/**
 * Checks whether a character has already been studied by matching canonical ID,
 * normalized display name, or canonical/legacy study reward keys.
 */
export function isCharacterStudied(
  state: Pick<TeolearnState, 'studiedCharacterIds' | 'rewardedActionIds'>,
  character: Pick<BiblicalCharacter, 'id' | 'name'>,
): boolean {
  const studied = state.studiedCharacterIds ?? [];
  const normName = normalizeStudyItemId(character.name);
  const normId = normalizeStudyItemId(character.id);
  for (const entry of studied) {
    if (entry === character.id) return true;
    const normEntry = normalizeStudyItemId(entry);
    if (normEntry && (normEntry === normId || normEntry === normName)) {
      return true;
    }
  }
  const rewarded = state.rewardedActionIds ?? [];
  const { canonicalKey, legacyNameKey } = getCharacterActionKeys(character);
  return rewarded.includes(canonicalKey) || rewarded.includes(legacyNameKey);
}

/**
 * Checks whether XP was already granted for this character via either canonical or legacy action key.
 */
export function isCharacterRewarded(
  state: Pick<TeolearnState, 'rewardedActionIds'>,
  character: Pick<BiblicalCharacter, 'id' | 'name'>,
): boolean {
  const rewarded = state.rewardedActionIds ?? [];
  const { canonicalKey, legacyNameKey } = getCharacterActionKeys(character);
  return rewarded.includes(canonicalKey) || rewarded.includes(legacyNameKey);
}

/**
 * Normalizes a `studiedCharacterIds` array to canonical catalog IDs (`ch-*`),
 * eliminating duplicates like `['ch-maria-mae', 'maria-mae-de-jesus']` while preserving
 * any unknown custom IDs safely.
 */
export function canonicalizeStudiedCharacterIds(
  studiedIds: readonly string[] | undefined,
): { ids: string[]; changed: boolean } {
  const source = Array.isArray(studiedIds) ? studiedIds : [];
  const seen = new Set<string>();
  const out: string[] = [];
  let changed = false;

  for (const raw of source) {
    if (typeof raw !== 'string' || !raw.trim()) {
      changed = true;
      continue;
    }
    const resolved = resolveCanonicalCharacter(raw);
    const canonical = resolved ? resolved.id : raw.trim();
    if (canonical !== raw) changed = true;
    if (seen.has(canonical)) {
      changed = true;
      continue;
    }
    seen.add(canonical);
    out.push(canonical);
  }

  return { ids: out, changed };
}

/**
 * Finds all canonical character IDs whose completion was recorded in `rewardedActionIds`
 * (`study:character:*`) so orphaned reward records without a corresponding `studiedCharacterIds`
 * entry can be repaired cleanly without re-granting XP.
 */
export function extractRewardedCanonicalCharacterIds(
  rewardedActionIds: readonly string[] | undefined,
): string[] {
  const prefix = 'study:character:';
  const found = new Set<string>();
  for (const key of rewardedActionIds ?? []) {
    if (typeof key !== 'string' || !key.startsWith(prefix)) continue;
    const rawPart = key.slice(prefix.length);
    const resolved = resolveCanonicalCharacter(rawPart);
    if (resolved) {
      found.add(resolved.id);
    }
  }
  return Array.from(found);
}

export interface CharacterCompletionTransition {
  changed: boolean;
  newlyCompleted: boolean;
  repairedOnly: boolean;
  xpAwarded: number;
  nextStudiedCharacterIds: string[];
  nextRewardedActionIds: string[];
  canonicalKey: string;
}

/**
 * Pure, strictly idempotent character study completion transition.
 *
 * - First real completion: adds canonical `character.id`, records `study:character:<id>`, grants `STANDARD_CHARACTER_XP` (8 XP).
 * - Legacy alias / rewarded-without-studied mismatch (the exact "Maria, mãe de Jesus" bug):
 *   repairs `studiedCharacterIds` to canonical `character.id` and normalizes action key with **0 extra XP**.
 * - Repeated clicks on an already canonical + rewarded character: no-op (`changed: false`).
 */
export function resolveCharacterCompletionTransition(
  prev: Pick<TeolearnState, 'studiedCharacterIds' | 'rewardedActionIds'>,
  character: Pick<BiblicalCharacter, 'id' | 'name'>,
): CharacterCompletionTransition {
  const { ids: canonicalStudied, changed: normalizedChanged } = canonicalizeStudiedCharacterIds(
    prev.studiedCharacterIds,
  );
  const alreadyInStudied = canonicalStudied.includes(character.id);
  const alreadyRewarded = isCharacterRewarded(prev, character);
  const { canonicalKey } = getCharacterActionKeys(character);
  const prevRewarded = Array.isArray(prev.rewardedActionIds) ? prev.rewardedActionIds : [];
  const hasCanonicalKey = prevRewarded.includes(canonicalKey);

  // Already canonically completed and rewarded -> pure idempotent no-op
  if (alreadyInStudied && alreadyRewarded && hasCanonicalKey && !normalizedChanged) {
    return {
      changed: false,
      newlyCompleted: false,
      repairedOnly: false,
      xpAwarded: 0,
      nextStudiedCharacterIds: prev.studiedCharacterIds ?? [],
      nextRewardedActionIds: prevRewarded,
      canonicalKey,
    };
  }

  const nextStudied = alreadyInStudied
    ? canonicalStudied
    : [...canonicalStudied, character.id].slice(0, 500);

  const nextRewarded = hasCanonicalKey
    ? prevRewarded
    : [...prevRewarded, canonicalKey].slice(-2500);

  // Only grant XP if the character was NOT previously rewarded AND NOT previously studied
  // (if already studied without reward, recovery grants the single missing reward safely)
  const xpAwarded = alreadyRewarded ? 0 : STANDARD_CHARACTER_XP;
  const newlyCompleted = !alreadyInStudied && !alreadyRewarded;
  const repairedOnly = !newlyCompleted;

  return {
    changed: true,
    newlyCompleted,
    repairedOnly,
    xpAwarded,
    nextStudiedCharacterIds: nextStudied,
    nextRewardedActionIds: nextRewarded,
    canonicalKey,
  };
}
