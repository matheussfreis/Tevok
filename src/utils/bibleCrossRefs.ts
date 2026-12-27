import { ATLAS_LOCATIONS, type AtlasLocation } from '../data/atlasData';
import { BIBLICAL_CHARACTERS, type BiblicalCharacter } from '../data/charactersData';
import { GLOSSARY_TERMS, findGlossaryEntry, type GlossaryEntry } from '../data/glossaryData';
import {
  ALL_OT_STUDIES,
  getStudiesForBook,
  getStudiesForCharacter,
  getStudiesForTerm,
} from '../data/otStudies';
import type { OTStudy } from '../data/otStudiesTypes';

/**
 * Legacy alias mapping for the first 10 pre-existing OT study modules
 * so every atlas reference resolves cleanly to an existing ATLAS_LOCATIONS entry.
 */
const ATLAS_ID_ALIASES: Record<string, string> = {
  'atlas-canaa': 'jerusalem',
  'atlas-egito': 'menfis',
  'atlas-sinai': 'sinai',
  'atlas-jerusalem': 'jerusalem',
};

const CHAR_BY_ID = new Map<string, BiblicalCharacter>(
  BIBLICAL_CHARACTERS.map((c) => [c.id, c])
);

const ATLAS_BY_ID = new Map<string, AtlasLocation>(
  ATLAS_LOCATIONS.map((p) => [p.id, p])
);

const TERM_BY_ID = new Map<string, GlossaryEntry>(
  GLOSSARY_TERMS.filter((t) => Boolean(t.id)).map((t) => [t.id!.toLowerCase(), t])
);

export function resolveCharacterById(id: string): BiblicalCharacter | undefined {
  return CHAR_BY_ID.get(id);
}

export function resolveRelatedCharacters(ids?: string[]): BiblicalCharacter[] {
  if (!ids?.length) return [];
  const seen = new Set<string>();
  const list: BiblicalCharacter[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    const found = CHAR_BY_ID.get(id);
    if (found) {
      seen.add(id);
      list.push(found);
    }
  }
  return list;
}

export function resolveTermByIdOrName(idOrName: string): GlossaryEntry | undefined {
  const norm = idOrName.toLowerCase().trim();
  return TERM_BY_ID.get(norm) ?? findGlossaryEntry(norm);
}

export function resolveRelatedTerms(idsOrNames?: string[]): GlossaryEntry[] {
  if (!idsOrNames?.length) return [];
  const seen = new Set<string>();
  const list: GlossaryEntry[] = [];
  for (const item of idsOrNames) {
    const found = resolveTermByIdOrName(item);
    const key = found?.id ?? found?.term.toLowerCase();
    if (found && key && !seen.has(key)) {
      seen.add(key);
      list.push(found);
    }
  }
  return list;
}

export function resolveAtlasPlaceId(rawId: string): string | undefined {
  const mapped = ATLAS_ID_ALIASES[rawId] ?? rawId;
  return ATLAS_BY_ID.has(mapped) ? mapped : undefined;
}

export function getAtlasPlace(rawId: string): AtlasLocation | undefined {
  const resolved = resolveAtlasPlaceId(rawId);
  return resolved ? ATLAS_BY_ID.get(resolved) : undefined;
}

export function getRelatedStudiesForBook(bookId: string): OTStudy[] {
  return getStudiesForBook(bookId);
}

export function getRelatedStudiesForCharacter(characterId: string): OTStudy[] {
  return getStudiesForCharacter(characterId);
}

export function getRelatedStudiesForTerm(termIdOrName: string): OTStudy[] {
  const resolved = resolveTermByIdOrName(termIdOrName);
  const id = resolved?.id ?? termIdOrName;
  return getStudiesForTerm(id);
}

export function getRelatedStudiesForAtlasPlace(placeId: string): OTStudy[] {
  const target = placeId.toLowerCase();
  return ALL_OT_STUDIES.filter((s) =>
    (s.atlasPlaceIds ?? []).some((raw) => {
      const resolved = resolveAtlasPlaceId(raw);
      return raw.toLowerCase() === target || resolved?.toLowerCase() === target;
    })
  );
}

export function getRelatedCharactersForTerm(entry: GlossaryEntry): BiblicalCharacter[] {
  const direct = resolveRelatedCharacters(entry.relatedCharacterIds);
  if (direct.length > 0) return direct;
  // Infer characters from OT studies referencing this term ID
  if (!entry.id) return [];
  const studies = getStudiesForTerm(entry.id);
  const inferredIds: string[] = [];
  for (const st of studies) {
    for (const cid of st.relatedCharacterIds) {
      if (!inferredIds.includes(cid)) inferredIds.push(cid);
      if (inferredIds.length >= 6) break;
    }
    if (inferredIds.length >= 6) break;
  }
  return resolveRelatedCharacters(inferredIds);
}

export function getRelatedTermsForCharacter(characterId: string): GlossaryEntry[] {
  const studies = getStudiesForCharacter(characterId);
  const termIds: string[] = [];
  for (const st of studies) {
    for (const tid of st.relatedTermIds) {
      if (!termIds.includes(tid)) termIds.push(tid);
      if (termIds.length >= 8) break;
    }
    if (termIds.length >= 8) break;
  }
  return resolveRelatedTerms(termIds);
}

export function getBookStudySummary(bookId: string): {
  count: number;
  totalMinutes: number;
} {
  const studies = getStudiesForBook(bookId);
  const totalMinutes = studies.reduce((acc, s) => acc + s.estimatedMin, 0);
  return { count: studies.length, totalMinutes };
}

export function searchAllLibraryContent(query: string): {
  studies: OTStudy[];
  characters: BiblicalCharacter[];
  terms: GlossaryEntry[];
} {
  const q = query.trim().toLowerCase();
  if (!q) return { studies: [], characters: [], terms: [] };
  return {
    studies: ALL_OT_STUDIES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.bookName.toLowerCase().includes(q) ||
        s.keyRef.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
    ).slice(0, 12),
    characters: BIBLICAL_CHARACTERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.epithet.toLowerCase().includes(q) ||
        (c.summary ?? '').toLowerCase().includes(q)
    ).slice(0, 12),
    terms: GLOSSARY_TERMS.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        t.shortDef.toLowerCase().includes(q) ||
        t.aliases?.some((a) => a.toLowerCase().includes(q))
    ).slice(0, 12),
  };
}
