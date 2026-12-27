/**
 * Safe legacy NT lesson ID migration map (Tevok 0.4.2).
 *
 * When the NT curriculum was pedagogically rebalanced from an artificial fixed
 * 8 lessons/book (216 lessons) to an organic, chapter-and-complexity-aligned
 * 170-lesson curriculum (3–10 lessons per book), duplicated and over-fragmented
 * lesson IDs were consolidated into their canonical surviving counterparts.
 *
 * Every removed ID maps to an active canonical lesson ID in the exact same book
 * so existing students NEVER lose completed progress, XP, history, achievements,
 * or rank eligibility.
 */

export const LEGACY_NT_LESSON_ID_MAP: Readonly<Record<string, string>> = {
  // Marcos (duplicate Marcos 10:45)
  'nt-mrk-3': 'nt-mrk',

  // Lucas (duplicate Lucas 19:9-10)
  'nt-luk-7': 'nt-luk',

  // João (duplicates João 4:24 & João 15:5)
  'nt-jhn-5': 'nt-jhn',
  'nt-jhn-8': 'nt-jhn-3',

  // Atos (duplicate Atos 2:42)
  'nt-act-4': 'nt-act-2',

  // Romanos (duplicates Romanos 8:38-39 & Romanos 12:1-2)
  'nt-rom-6': 'nt-rom-2',
  'nt-rom-7': 'nt-rom-3',

  // 1 Coríntios (duplicates 1Co 12:4-7 & 1Co 13:4-7)
  'nt-1co-2': 'nt-1co',
  'nt-1co-7': 'nt-1co-3',

  // 2 Coríntios (duplicates 2Co 12:9 & 2Co 5:17-19)
  'nt-2co-3': 'nt-2co',
  'nt-2co-6': 'nt-2co-2',

  // Gálatas (duplicate Gl 5:22-23 & overlap Gl 4:6-7 -> filiação em Cristo)
  'nt-gal-3': 'nt-gal',
  'nt-gal-7': 'nt-gal-6',

  // Efésios (duplicates Ef 2:8-9 & Ef 6:10-18)
  'nt-eph-2': 'nt-eph',
  'nt-eph-8': 'nt-eph-3',

  // Filipenses (duplicates Fp 4:6-8 & Fp 2:5-11)
  'nt-php-3': 'nt-php',
  'nt-php-5': 'nt-php-2',
  'nt-php-8': 'nt-php',

  // Colossenses (triple Col 1:15-18 & duplicate Col 3:23)
  'nt-col-2': 'nt-col',
  'nt-col-4': 'nt-col',
  'nt-col-8': 'nt-col-3',

  // 1 Tessalonicenses (duplicates 1Ts 4:13-18, 1Ts 5:5-8, 1Ts 5:16-18)
  'nt-1th-3': 'nt-1th',
  'nt-1th-7': 'nt-1th',
  'nt-1th-8': 'nt-1th-2',

  // 2 Tessalonicenses (consolidated 8 -> 4 dense lessons)
  'nt-2th-3': 'nt-2th',
  'nt-2th-6': 'nt-2th-2',
  'nt-2th-7': 'nt-2th-4',
  'nt-2th-8': 'nt-2th-2',

  // 1 Timóteo (duplicates 1Tm 2:1-5 & 1Tm 6:6-12)
  'nt-1ti-5': 'nt-1ti-2',
  'nt-1ti-8': 'nt-1ti-3',

  // 2 Timóteo (duplicates 2Tm 3:16-17, 2Tm 1:7 & overlap 2Tm 4:2)
  'nt-2ti-3': 'nt-2ti',
  'nt-2ti-4': 'nt-2ti-2',
  'nt-2ti-7': 'nt-2ti-6',

  // Tito (consolidated 8 -> 4 dense lessons)
  'nt-tit-4': 'nt-tit',
  'nt-tit-5': 'nt-tit-2',
  'nt-tit-6': 'nt-tit-2',
  'nt-tit-8': 'nt-tit-3',

  // Filemom (1 capítulo: consolidated 8 -> 3 dense lessons)
  'nt-phm-4': 'nt-phm',
  'nt-phm-5': 'nt-phm-2',
  'nt-phm-6': 'nt-phm-2',
  'nt-phm-7': 'nt-phm-3',
  'nt-phm-8': 'nt-phm-3',

  // Hebreus (duplicates Hb 4:14-16 & Hb 11-12)
  'nt-heb-5': 'nt-heb-2',
  'nt-heb-7': 'nt-heb-3',
  'nt-heb-8': 'nt-heb-3',

  // Tiago (duplicates Tg 2-3 & Tg 4)
  'nt-jas-3': 'nt-jas',
  'nt-jas-6': 'nt-jas-2',
  'nt-jas-7': 'nt-jas-4',

  // 1 Pedro (duplicates 1Pe 1:3, 1Pe 2:9 & 1Pe 5:6-7)
  'nt-1pe-4': 'nt-1pe',
  'nt-1pe-5': 'nt-1pe-2',
  'nt-1pe-8': 'nt-1pe-3',

  // 2 Pedro (consolidated 8 -> 4 dense lessons)
  'nt-2pe-2': 'nt-2pe',
  'nt-2pe-3': 'nt-2pe-8',
  'nt-2pe-6': 'nt-2pe-4',
  'nt-2pe-7': 'nt-2pe-8',

  // 1 João (duplicates 1Jo 1:5-9, 1Jo 3:1 & 1Jo 4:18-19)
  'nt-1jn-4': 'nt-1jn-2',
  'nt-1jn-6': 'nt-1jn',
  'nt-1jn-7': 'nt-1jn-3',

  // 2 João (1 capítulo: consolidated 8 -> 3 dense lessons)
  'nt-2jn-4': 'nt-2jn',
  'nt-2jn-5': 'nt-2jn-2',
  'nt-2jn-6': 'nt-2jn-2',
  'nt-2jn-7': 'nt-2jn-3',
  'nt-2jn-8': 'nt-2jn-3',

  // 3 João (1 capítulo: consolidated 8 -> 3 dense lessons)
  'nt-3jn-4': 'nt-3jn',
  'nt-3jn-5': 'nt-3jn-2',
  'nt-3jn-6': 'nt-3jn-3',
  'nt-3jn-7': 'nt-3jn',
  'nt-3jn-8': 'nt-3jn-3',

  // Judas (1 capítulo: consolidated 8 -> 3 dense lessons)
  'nt-jud-4': 'nt-jud',
  'nt-jud-5': 'nt-jud',
  'nt-jud-6': 'nt-jud-2',
  'nt-jud-7': 'nt-jud-2',
  'nt-jud-8': 'nt-jud-3',

  // Apocalipse (duplicate Ap 22:17, 20)
  'nt-rev-8': 'nt-rev-3',
};

export const CONSOLIDATED_REMOVED_NT_LESSON_IDS: ReadonlySet<string> = new Set(
  Object.keys(LEGACY_NT_LESSON_ID_MAP),
);

/**
 * Resolves any legacy consolidated NT lesson ID to its active canonical ID.
 * Non-migrated IDs (AT studies, active NT lessons, etc.) pass through unchanged.
 */
export function resolveCanonicalLessonId(lessonId: string): string {
  return LEGACY_NT_LESSON_ID_MAP[lessonId] ?? lessonId;
}

/**
 * Normalizes a user's completedUnitIds array by migrating legacy NT lesson IDs
 * to their surviving canonical IDs and deduplicating without losing any record.
 */
export function normalizeCompletedUnitIds(ids: readonly string[] | undefined): string[] {
  if (!ids || ids.length === 0) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const canonical = resolveCanonicalLessonId(raw);
    if (!seen.has(canonical)) {
      seen.add(canonical);
      out.push(canonical);
    }
  }
  return out;
}

/**
 * Checks whether a canonical lesson ID is completed, accounting for legacy IDs
 * in case an un-normalized state snapshot is queried directly.
 */
export function isCanonicalLessonCompleted(
  completedUnitIds: readonly string[] | undefined,
  lessonId: string,
): boolean {
  if (!completedUnitIds || completedUnitIds.length === 0) return false;
  const target = resolveCanonicalLessonId(lessonId);
  for (const raw of completedUnitIds) {
    if (resolveCanonicalLessonId(raw) === target) return true;
  }
  return false;
}
