/**
 * Shared text normalization and search helpers for Tevok.
 * Centralizes accent/diacritic stripping and safe query matching across modules.
 */

export function normalizeSearchText(raw: string | null | undefined): string {
  return String(raw ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifySearchId(raw: string | null | undefined, maxLen = 64): string {
  return normalizeSearchText(raw)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen);
}

export function matchesSearchQuery(
  query: string | null | undefined,
  fields: ReadonlyArray<string | null | undefined>,
): boolean {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return true;
  const tokens = normQuery.split(' ').filter(Boolean);
  const haystack = fields.map((f) => normalizeSearchText(f)).join(' ');
  return tokens.every((tok) => haystack.includes(tok));
}
