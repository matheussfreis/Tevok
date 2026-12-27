import {
  getEntityMatchersList,
  LexiconEntityKind,
  MatchedEntity,
  resolveMatchedEntity,
} from '../data/entityLexicon';
import { GlossaryEntry } from '../data/glossaryData';
import { BibleBookMeta } from '../types/teolearn';
import { FULL_BIBLE_BOOKS, RawBibleData } from './bibleLibrary';

export interface ParsedScriptureRef {
  raw: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
  /** Explicit ordered list of verses for non-contiguous refs like "João 1:1, 14" */
  verseList?: number[];
  chapterId: string;
  label: string;
}

export interface RichTextToken {
  type: 'text' | 'scripture' | 'glossary' | 'entity';
  value: string;
  scripture?: ParsedScriptureRef;
  glossary?: GlossaryEntry;
  entity?: MatchedEntity;
}

function stripAccents(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Build flexible alias lookup covering full names, standard Portuguese abbreviations, and common short forms
const BOOK_ALIAS_MAP = new Map<string, BibleBookMeta>();

const EXTRA_ALIASES: Record<string, string[]> = {
  gen: ['gen', 'gn'],
  exo: ['exo', 'ex', 'êx'],
  lev: ['lev', 'lv'],
  num: ['num', 'nm'],
  deu: ['deu', 'dt'],
  jos: ['jos', 'js'],
  jdg: ['jz', 'jui'],
  rut: ['rt', 'rut'],
  '1sa': ['1sm', '1 sm', '1 sam', '1sam', '1 samuel'],
  '2sa': ['2sm', '2 sm', '2 sam', '2sam', '2 samuel'],
  '1ki': ['1rs', '1 rs', '1 reis'],
  '2ki': ['2rs', '2 rs', '2 reis'],
  '1ch': ['1cr', '1 cr', '1 cronicas'],
  '2ch': ['2cr', '2 cr', '2 cronicas'],
  ezr: ['ed', 'esd'],
  neh: ['ne', 'nee'],
  est: ['et', 'est'],
  job: ['jo', 'job'], // NOTE: overridden for 'jo' -> João in NT below!
  psa: ['sl', 'sal', 'salmo', 'salmos'],
  pro: ['pv', 'prov', 'proverbios'],
  ecc: ['ec', 'ecl'],
  sng: ['ct', 'cantares', 'canticos', 'cânticos'],
  isa: ['is', 'isa'],
  jer: ['jr', 'jer'],
  lam: ['lm', 'lam'],
  ezk: ['ez', 'eze'],
  dan: ['dn', 'dan'],
  hos: ['os', 'ose', 'oseias', 'oséias'],
  jol: ['jl', 'joe'],
  amo: ['am', 'amo'],
  oba: ['ob', 'oba'],
  jon: ['jn', 'jon'],
  mic: ['mq', 'miq', 'miqueias', 'miquéias'],
  nam: ['na', 'nau'],
  hab: ['hc', 'hab'],
  zep: ['sf', 'sof'],
  hag: ['ag', 'age'],
  zec: ['zc', 'zac'],
  mal: ['ml', 'mal'],
  mat: ['mt', 'mat', 'mateus'],
  mrk: ['mc', 'mar', 'marcos'],
  luk: ['lc', 'luc', 'lucas'],
  jhn: ['jo', 'jhn', 'joao', 'joão'],
  act: ['at', 'atos'],
  rom: ['rm', 'rom', 'romanos'],
  '1co': ['1co', '1 co', '1 cor', '1cor', '1 corintios'],
  '2co': ['2co', '2 co', '2 cor', '2cor', '2 corintios'],
  gal: ['gl', 'gal', 'galatas'],
  eph: ['ef', 'efe', 'efesios'],
  php: ['fp', 'fil', 'filipenses'],
  col: ['cl', 'col', 'colossenses'],
  '1th': ['1ts', '1 ts', '1 tess', '1 tessalonicenses'],
  '2th': ['2ts', '2 ts', '2 tess', '2 tessalonicenses'],
  '1ti': ['1tm', '1 tm', '1 tim', '1 timoteo'],
  '2ti': ['2tm', '2 tm', '2 tim', '2 timoteo'],
  tit: ['tt', 'tit', 'tito'],
  phm: ['fm', 'flm', 'filemom'],
  heb: ['hb', 'heb', 'hebreus'],
  jas: ['tg', 'tia', 'tiago'],
  '1pe': ['1pe', '1 pe', '1 ped', '1 pedro'],
  '2pe': ['2pe', '2 pe', '2 ped', '2 pedro'],
  '1jn': ['1jo', '1 jo', '1 joao'],
  '2jn': ['2jo', '2 jo', '2 joao'],
  '3jn': ['3jo', '3 jo', '3 joao'],
  jud: ['jd', 'jud', 'judas'],
  rev: ['ap', 'apc', 'apocalipse'],
};

for (const book of FULL_BIBLE_BOOKS) {
  BOOK_ALIAS_MAP.set(stripAccents(book.name), book);
  BOOK_ALIAS_MAP.set(stripAccents(book.abbrev), book);
  const extras = EXTRA_ALIASES[book.id] ?? [];
  for (const a of extras) {
    BOOK_ALIAS_MAP.set(stripAccents(a), book);
  }
}
// Ensure bare "jo" resolves to João (NT) and accented "jó" is handled explicitly
const joaoBook = FULL_BIBLE_BOOKS.find((b) => b.id === 'jhn')!;
BOOK_ALIAS_MAP.set('jo', joaoBook);
BOOK_ALIAS_MAP.set('joao', joaoBook);

// Sort aliases longest-first so "1 Coríntios" matches before "Coríntios" or "1Co" before "Co"
const BOOK_PATTERNS = Array.from(BOOK_ALIAS_MAP.keys())
  .sort((a, b) => b.length - a.length)
  .map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

// Match e.g. "João 4:7–14", "1 Coríntios 12:4-11", "Rm 8.1-2", "At 2", "Salmo 23:1–6"
// Also supports accented characters in Portuguese book names directly via explicit alternation.
const FULL_BOOK_NAME_LIST = Array.from(
  new Set([
    ...FULL_BIBLE_BOOKS.map((b) => b.name),
    ...FULL_BIBLE_BOOKS.map((b) => b.abbrev),
    'Salmo',
    '1 Co',
    '2 Co',
    '1 Tm',
    '2 Tm',
    '1 Ts',
    '2 Ts',
    '1 Pe',
    '2 Pe',
    '1 Jo',
    '2 Jo',
    '3 Jo',
    '1 Sm',
    '2 Sm',
    '1 Rs',
    '2 Rs',
    '1 Cr',
    '2 Cr',
    'Joao',
    'Efesios',
    'Galatas',
    'Hebreus',
    'Colossenses',
    'Filipenses',
    'Romanos',
    'Corintios',
    'Gênesis',
    'Êxodo',
    'Deuteronômio',
    'Jeremias',
    'Isaías',
    'Ezequiel',
    'Miquéias',
    'Miqueias',
    'Oséias',
    'Oseias',
    'Cânticos',
    '1 Coríntios',
    '2 Coríntios',
    '1 Tessalonicenses',
    '2 Tessalonicenses',
    '1 Timóteo',
    '2 Timóteo',
    '1 Pedro',
    '2 Pedro',
    '1 João',
    '2 João',
    '3 João',
    '1 Samuel',
    '2 Samuel',
    '1 Reis',
    '2 Reis',
    '1 Crônicas',
    '2 Crônicas',
    '1Sm', '2Sm', '1Rs', '2Rs', '1Cr', '2Cr', '1Co', '2Co', '1Ts', '2Ts', '1Tm', '2Tm', '1Pe', '2Pe', '1Jo', '2Jo', '3Jo',
    'Gn', 'Êx', 'Ex', 'Lv', 'Nm', 'Dt', 'Js', 'Jz', 'Rt', 'Ed', 'Ne', 'Et', 'Jó', 'Sl', 'Pv', 'Ec', 'Ct',
    'Is', 'Jr', 'Lm', 'Ez', 'Dn', 'Os', 'Jl', 'Am', 'Ob', 'Jn', 'Mq', 'Na', 'Hc', 'Sf', 'Ag', 'Zc', 'Ml',
    'Mt', 'Mc', 'Lc', 'Jo', 'At', 'Rm', 'Gl', 'Ef', 'Fp', 'Cl', 'Tt', 'Fm', 'Hb', 'Tg', 'Jd', 'Ap',
    'Sal', 'Prov', 'Cor', 'Fil', 'Col', 'Heb', 'Tia', 'Rom', 'Gal', 'Efe', '1Cor', '2Cor', '1Tes', '2Tes', '1Tim', '2Tim',
  ])
)
  .sort((a, b) => b.length - a.length)
  .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const VERSE_LIST_GROUP = `(\\d{1,3}(?:\\s*[–—-]\\s*\\d{1,3})?(?:\\s*,\\s*\\d{1,3}(?:\\s*[–—-]\\s*\\d{1,3})?)*)`;

const SCRIPTURE_REGEX = new RegExp(
  `(?<![\\p{L}\\d])(${FULL_BOOK_NAME_LIST.join('|')})\\s+(\\d{1,3})(?:[:.]${VERSE_LIST_GROUP}|[–—-](\\d{1,3}))?(?![\\p{L}\\d])`,
  'giu'
);

export function findBookByRawName(rawName: string): BibleBookMeta | undefined {
  const trimmed = rawName.trim();
  if (trimmed.toLowerCase() === 'jó') {
    return FULL_BIBLE_BOOKS.find((b) => b.id === 'job');
  }
  return BOOK_ALIAS_MAP.get(stripAccents(trimmed));
}

function parseVerseSpec(spec: string): {
  verseStart?: number;
  verseEnd?: number;
  verseList?: number[];
  formatted: string;
} {
  const segments = spec
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const list: number[] = [];
  const seen = new Set<number>();
  const formattedParts: string[] = [];

  for (const seg of segments) {
    const rangeMatch = /^(\d{1,3})\s*[–—-]\s*(\d{1,3})$/.exec(seg);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      if (Number.isFinite(a) && Number.isFinite(b) && a >= 1 && b >= a) {
        formattedParts.push(`${a}–${b}`);
        for (let v = a; v <= b && list.length < 40; v++) {
          if (!seen.has(v)) {
            seen.add(v);
            list.push(v);
          }
        }
      }
    } else if (/^\d{1,3}$/.test(seg)) {
      const n = Number(seg);
      if (Number.isFinite(n) && n >= 1) {
        formattedParts.push(`${n}`);
        if (!seen.has(n)) {
          seen.add(n);
          list.push(n);
        }
      }
    }
  }

  const isMultipleDiscrete = segments.length > 1;
  const verseStart = list[0];
  const verseEnd = !isMultipleDiscrete && list.length > 1 ? list[list.length - 1] : undefined;

  return {
    verseStart,
    verseEnd,
    verseList: isMultipleDiscrete ? list : undefined,
    formatted: formattedParts.join(', '),
  };
}

export function parseBibleReference(raw: string): ParsedScriptureRef | null {
  const cleaned = raw.trim();

  // Support cross-chapter verse ranges (e.g. "Gênesis 1:26–2:25", "Êxodo 1:1–2:25")
  const crossChapterMatch = new RegExp(
    `^(${FULL_BOOK_NAME_LIST.join('|')})\\s+(\\d{1,3})[:.](\\d{1,3})\\s*[–—-]\\s*(\\d{1,3})[:.](\\d{1,3})$`,
    'iu'
  ).exec(cleaned);
  if (crossChapterMatch) {
    const book = findBookByRawName(crossChapterMatch[1]);
    if (!book) return null;
    const ch1 = Number(crossChapterMatch[2]);
    const v1 = Number(crossChapterMatch[3]);
    const ch2 = Number(crossChapterMatch[4]);
    const v2 = Number(crossChapterMatch[5]);
    if (
      !Number.isFinite(ch1) ||
      !Number.isFinite(ch2) ||
      ch1 < 1 ||
      ch2 < ch1 ||
      ch2 > book.chaptersCount ||
      !Number.isFinite(v1) ||
      v1 < 1 ||
      !Number.isFinite(v2) ||
      v2 < 1
    ) {
      return null;
    }
    return {
      raw: cleaned,
      bookId: book.id,
      bookName: book.name,
      chapter: ch1,
      verseStart: v1,
      chapterId: `${book.id}-${ch1}`,
      label: `${book.name} ${ch1}:${v1}–${ch2}:${v2}`,
    };
  }

  const match = new RegExp(
    `^(${FULL_BOOK_NAME_LIST.join('|')})\\s+(\\d{1,3})(?:[:.]${VERSE_LIST_GROUP}|[–—-](\\d{1,3}))?$`,
    'iu'
  ).exec(cleaned);

  if (!match) return null;
  const book = findBookByRawName(match[1]);
  if (!book) return null;

  const chapter = Number(match[2]);
  if (!Number.isFinite(chapter) || chapter < 1) return null;

  // For single-chapter books (Obadias, Filemom, 2 João, 3 João, Judas), "Obadias 10–14" means chapter 1, verses 10–14
  if (!match[3] && book.chaptersCount === 1 && (chapter > 1 || match[4])) {
    const vStart = chapter;
    const vEnd = match[4] ? Number(match[4]) : undefined;
    if (vEnd && (!Number.isFinite(vEnd) || vEnd < vStart)) return null;
    return {
      raw: cleaned,
      bookId: book.id,
      bookName: book.name,
      chapter: 1,
      verseStart: vStart,
      verseEnd: vEnd,
      chapterId: `${book.id}-1`,
      label: vEnd ? `${book.name} 1:${vStart}–${vEnd}` : `${book.name} 1:${vStart}`,
    };
  }

  if (chapter > book.chaptersCount) return null;

  if (!match[3]) {
    const chapterEnd = match[4] ? Number(match[4]) : undefined;
    const validEnd =
      chapterEnd && Number.isFinite(chapterEnd) && chapterEnd > chapter && chapterEnd <= book.chaptersCount
        ? chapterEnd
        : undefined;
    return {
      raw: cleaned,
      bookId: book.id,
      bookName: book.name,
      chapter,
      chapterId: `${book.id}-${chapter}`,
      label: validEnd ? `${book.name} ${chapter}–${validEnd}` : `${book.name} ${chapter}`,
    };
  }

  const parsed = parseVerseSpec(match[3]);
  const label = parsed.formatted
    ? `${book.name} ${chapter}:${parsed.formatted}`
    : `${book.name} ${chapter}`;

  return {
    raw: cleaned,
    bookId: book.id,
    bookName: book.name,
    chapter,
    verseStart: parsed.verseStart,
    verseEnd: parsed.verseEnd,
    verseList: parsed.verseList,
    chapterId: `${book.id}-${chapter}`,
    label,
  };
}

export interface ResolvedVerseSnippet {
  reference: string;
  chapterId: string;
  verses: Array<{ number: number; text: string }>;
  truncated: boolean;
}

export function resolveVerseSnippet(
  data: RawBibleData,
  ref: ParsedScriptureRef,
  maxVerses = 4
): ResolvedVerseSnippet | null {
  const book = FULL_BIBLE_BOOKS.find((b) => b.id === ref.bookId);
  if (!book) return null;
  const chapterArr = data[book.index]?.chapters[ref.chapter - 1];
  if (!chapterArr || chapterArr.length === 0) return null;

  if (ref.verseList && ref.verseList.length > 0) {
    const cap = Math.max(maxVerses, Math.min(ref.verseList.length, 16));
    const slice = ref.verseList.slice(0, cap);
    const verses: Array<{ number: number; text: string }> = [];
    for (const vNum of slice) {
      const text = chapterArr[vNum - 1];
      if (text) verses.push({ number: vNum, text });
    }
    if (verses.length === 0) return null;
    return {
      reference: ref.label,
      chapterId: ref.chapterId,
      verses,
      truncated: ref.verseList.length > cap,
    };
  }

  const start = Math.max(1, ref.verseStart ?? 1);
  const rawEnd = ref.verseEnd ?? (ref.verseStart ? ref.verseStart : Math.min(chapterArr.length, start + maxVerses - 1));
  const cappedEnd = Math.min(chapterArr.length, rawEnd, start + maxVerses - 1);
  const truncated = rawEnd > cappedEnd;

  const verses: Array<{ number: number; text: string }> = [];
  for (let v = start; v <= cappedEnd; v++) {
    const text = chapterArr[v - 1];
    if (text) verses.push({ number: v, text });
  }
  if (verses.length === 0) return null;

  return {
    reference: ref.label,
    chapterId: ref.chapterId,
    verses,
    truncated,
  };
}

// Keep unused BOOK_PATTERNS out of lint warning by using it in sanity check helper
export function getKnownBookAliasesCount(): number {
  return BOOK_PATTERNS.length;
}

function buildGlossaryRegex(entries: GlossaryEntry[]): {
  regex: RegExp;
  lookup: Map<string, GlossaryEntry>;
} {
  const lookup = new Map<string, GlossaryEntry>();
  const words: string[] = [];
  for (const e of entries) {
    words.push(e.term);
    lookup.set(e.term.toLowerCase(), e);
    if (e.aliases) {
      for (const a of e.aliases) {
        words.push(a);
        lookup.set(a.toLowerCase(), e);
      }
    }
  }
  const unique = Array.from(new Set(words)).sort((a, b) => b.length - a.length);
  const pattern = unique.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return {
    regex: new RegExp(`(?<![\\p{L}\\d])(${pattern})(?![\\p{L}\\d])`, 'giu'),
    lookup,
  };
}

const glossaryCache = new WeakMap<GlossaryEntry[], { regex: RegExp; lookup: Map<string, GlossaryEntry> }>();

function getGlossaryMatcher(entries: GlossaryEntry[]) {
  let cached = glossaryCache.get(entries);
  if (!cached) {
    cached = buildGlossaryRegex(entries);
    glossaryCache.set(entries, cached);
  }
  return cached;
}

let cachedEntityMatcher: { regex: RegExp; kindMap: Map<string, LexiconEntityKind> } | null = null;

function getEntityMatcher() {
  if (!cachedEntityMatcher) {
    const entries = getEntityMatchersList();
    const kindMap = new Map<string, LexiconEntityKind>();
    for (const e of entries) {
      kindMap.set(e.key.toLowerCase(), e.kind);
    }
    const pattern = entries.map((e) => e.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    cachedEntityMatcher = {
      regex: new RegExp(`(?<![\\p{L}\\d])(${pattern})(?![\\p{L}\\d])`, 'giu'),
      kindMap,
    };
  }
  return cachedEntityMatcher;
}

// Short 2-letter abbreviations that collide with common Portuguese articles, prepositions, or acronyms
const STRONG_FUNCTION_WORD_ALIASES = new Set(['os', 'na']);
const AMBIGUOUS_SHORT_ALIASES = new Set([
  'os',
  'na',
  'am',
  'at',
  'is',
  'et',
  'ed',
  'ne',
  'ag',
  'ex',
  'jo',
]);

// Words commonly counted immediately after a numeric article phrase ("Os 8 ranks", "Os 12 apóstolos")
const COMMON_COUNTED_NOUN_AFTER_NUMBER_REGEX =
  /^\s+(?:[ªº]|%|px|min|km|mb|kb|gb|ms|ranks?|dias?|anos?|meses?|semanas?|horas?|minutos?|segundos?|perfis?|perfil|cap[ií]tulos?|vers[ií]culos?|disc[ií]pulos?|ap[oó]stolos?|mandamentos?|selos?|trombetas?|ta[cç]as?|livros?|evangelhos?|n[ií]veis?|passos?|itens?|pontos?|quizzes?|quiz|m[oó]dulos?|temas?|p[aã]es?|peixes?|homens?|mulheres?|reis?|profetas?|anjos?|anci[aã]os?|tribos?|pragas?|cartas?|ep[ií]stolas?|partes?|etapas?|perguntas?|quest[oõ]es?|exemplos?|tipos?|modos?|grupos?|vezes?|primeiros?|primeiras?|[uú]ltimos?|[uú]ltimas?|maiores?|menores?|principais?|outros?|outras?|novos?|novas?|antigos?|antigas?|bons?|boas?|maus?|m[aá]s?|grandes?|pequenos?|pequenas?|santos?|santas?|fi[eé]is?|irm[aã]os?|filhos?|povos?|na[cç][oõ]es?|cidades?|viagens?|igrejas?|p[aá]ginas?|blocos?|cards?|abas?|recursos?|crit[eé]rios?|fatos?|mitos?|valores?|erros?|acertos?|tradu[cç][oõ]es?|vers[oõ]es?|metas?|h[aá]bitos?|miss[oõ]es?|conquistas?|medalhas?|sistemas?|conceitos?|pilares?|fundamentos?|passagens?|textos?|trechos?|palavras?|frases?|par[aá]grafos?|sinais?|milagres?|par[aá]bolas?|dons?|frutos?|pecados?|virtudes?|atributos?|nomes?|t[ií]tulos?|s[ií]mbolos?|elementos?|componentes?|campos?|bot[oõ]es?|telas?|se[cç][oõ]es?|regras?|testes?|casos?|cen[aá]rios?|filtros?|categorias?|op[cç][oõ]es?|escolhas?|benef[ií]cios?|desafios?|li[cç][oõ]es?|cursos?|estudos?|trilhas?|planos?|leis?|alian[cç]as?|dispensa[cç][oõ]es?|conc[ií]lios?|reinos?|imp[eé]rios?|montes?|rios?|mares?|lugares?|personagens?|autores?|escritores?|ju[ií]zes?|sacerdotes?|levitas?)(?![\p{L}\d])/iu;

const BIBLICAL_CONTEXT_BEFORE_REGEX =
  /(?:[([;—–]\s*|(?:^|[^\p{L}\d])(?:cf\.?|ver|veja|confira|leia|em|livro\s+de|profeta|cap\.?)\s+)$/iu;

const UNIT_OR_ORDINAL_AFTER_REGEX = /^\s*[ªº%°]/u;

export function isContextualScriptureMatch(
  fullText: string,
  matchStart: number,
  matchText: string,
  parsed: ParsedScriptureRef
): boolean {
  const matchEnd = matchStart + matchText.length;
  const after = fullText.slice(matchEnd, matchEnd + 40);

  // Never match if immediately followed by ordinal/unit symbols like "1ª", "2º", "5%"
  if (UNIT_OR_ORDINAL_AFTER_REGEX.test(after)) {
    return false;
  }

  const rawBookToken = matchText.split(/\s+/)[0] ?? '';
  const normalizedToken = stripAccents(rawBookToken);
  const hasExplicitVerse =
    parsed.verseStart !== undefined ||
    (parsed.verseList !== undefined && parsed.verseList.length > 0);
  const hasChapterRange = /–|—|-/.test(matchText) && !hasExplicitVerse;

  // Full book names and non-ambiguous abbreviations (e.g. "Oséias 8", "Rm 8", "Sl 23") are always valid
  if (!AMBIGUOUS_SHORT_ALIASES.has(normalizedToken)) {
    return true;
  }

  // With explicit verse separator (e.g. "Os 8:1", "Am 5.24", "Jo 3:16"), accept if properly capitalized
  // or clearly preceded by citation punctuation/keywords
  const startsWithUpper =
    rawBookToken.length > 0 && rawBookToken[0] === rawBookToken[0].toUpperCase() && rawBookToken[0] !== rawBookToken[0].toLowerCase();
  const before = fullText.slice(Math.max(0, matchStart - 24), matchStart);
  const hasCitationContextBefore = BIBLICAL_CONTEXT_BEFORE_REGEX.test(before);

  if (hasExplicitVerse) {
    // Reject only lowercase "os 8:30" (time-like) if no citation context; allow normal "Os 8:1", "Jo 3:16"
    return startsWithUpper || hasCitationContextBefore;
  }

  // Reject bare ambiguous abbreviations followed by counted common nouns ("Os 8 ranks", "os 12 apóstolos")
  if (COMMON_COUNTED_NOUN_AFTER_NUMBER_REGEX.test(after)) {
    return false;
  }

  // For strong Portuguese function words ("os", "na") without ":verse", require explicit citation context
  // like "(Os 8)", "[Os 8]", "cf. Os 8", "ver Os 8", "; Os 8", or an explicit chapter range with uppercase ("Os 8–9")
  if (STRONG_FUNCTION_WORD_ALIASES.has(normalizedToken)) {
    const insideParensOrBrackets =
      /(?:^|[\s])[([;]\s*$/.test(before) ||
      /(?:^|[^\p{L}\d])(?:cf\.?|ver|veja|confira|leia|livro\s+de|profeta|cap\.?)\s+$/iu.test(before);
    return insideParensOrBrackets || (startsWithUpper && hasChapterRange);
  }

  // For remaining ambiguous 2-letter aliases (am, at, is, et, ed, ne, ag, ex, jo) without ":verse",
  // require capitalization AND explicit biblical citation context before
  return startsWithUpper && hasCitationContextBefore;
}

export function tokenizeRichText(
  text: string,
  glossaryEntries: GlossaryEntry[],
  options: {
    enableScripture: boolean;
    enableGlossary: boolean;
    enableEntities?: boolean;
    enableOriginalWords?: boolean;
    excludeKeys?: string[];
  }
): RichTextToken[] {
  if (!text) return [];
  const excludedSet = new Set((options.excludeKeys ?? []).map((k) => k.toLowerCase().trim()));
  const wantsEntities = Boolean(options.enableEntities || options.enableOriginalWords);
  if (!options.enableScripture && !options.enableGlossary && !wantsEntities) {
    return [{ type: 'text', value: text }];
  }

  // Pass 1: Extract scripture references first so "João 4:5" never collides with person "João"
  const step1: RichTextToken[] = [];
  if (options.enableScripture) {
    SCRIPTURE_REGEX.lastIndex = 0;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = SCRIPTURE_REGEX.exec(text)) !== null) {
      const parsed = parseBibleReference(m[0]);
      if (!parsed) continue;
      if (!isContextualScriptureMatch(text, m.index, m[0], parsed)) continue;
      if (m.index > last) {
        step1.push({ type: 'text', value: text.slice(last, m.index) });
      }
      step1.push({ type: 'scripture', value: m[0], scripture: parsed });
      last = m.index + m[0].length;
    }
    if (last < text.length) {
      step1.push({ type: 'text', value: text.slice(last) });
    }
  } else {
    step1.push({ type: 'text', value: text });
  }

  // Pass 2: Extract glossary terms (highlight each unique term at most once per text block to keep reading calm)
  const step2: RichTextToken[] = [];
  if (options.enableGlossary && glossaryEntries.length > 0) {
    const { regex, lookup } = getGlossaryMatcher(glossaryEntries);
    const seenTerms = new Set<string>();

    for (const tok of step1) {
      if (tok.type !== 'text') {
        step2.push(tok);
        continue;
      }
      regex.lastIndex = 0;
      let last = 0;
      let m: RegExpExecArray | null;
      while ((m = regex.exec(tok.value)) !== null) {
        const matched = m[0];
        const entry = lookup.get(matched.toLowerCase());
        if (!entry || seenTerms.has(entry.term) || excludedSet.has(entry.term.toLowerCase()) || excludedSet.has(matched.toLowerCase())) continue;
        seenTerms.add(entry.term);
        if (m.index > last) {
          step2.push({ type: 'text', value: tok.value.slice(last, m.index) });
        }
        step2.push({ type: 'glossary', value: matched, glossary: entry });
        last = m.index + matched.length;
      }
      if (last < tok.value.length) {
        step2.push({ type: 'text', value: tok.value.slice(last) });
      }
    }
  } else {
    step2.push(...step1);
  }

  if (!wantsEntities) return step2;

  // Pass 3: Extract biblical cities, characters & original Greek/Hebrew/Aramaic words
  const { regex: entityRegex, kindMap } = getEntityMatcher();
  const seenEntities = new Set<string>();
  const finalTokens: RichTextToken[] = [];

  for (const tok of step2) {
    if (tok.type !== 'text') {
      finalTokens.push(tok);
      continue;
    }
    entityRegex.lastIndex = 0;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = entityRegex.exec(tok.value)) !== null) {
      const matched = m[0];
      const kind = kindMap.get(matched.toLowerCase());
      if (!kind) continue;
      if (kind === 'original' && !options.enableOriginalWords) continue;
      if ((kind === 'city' || kind === 'person') && !options.enableEntities) continue;

      const resolved = resolveMatchedEntity(matched, kind);
      if (!resolved) continue;
      const canonicalId =
        resolved.original?.word ?? resolved.city?.id ?? resolved.person?.id ?? matched.toLowerCase();
      if (
        seenEntities.has(`${resolved.kind}:${canonicalId}`) ||
        excludedSet.has(matched.toLowerCase()) ||
        excludedSet.has(canonicalId.toLowerCase()) ||
        excludedSet.has(resolved.label.toLowerCase())
      ) continue;
      seenEntities.add(`${resolved.kind}:${canonicalId}`);

      if (m.index > last) {
        finalTokens.push({ type: 'text', value: tok.value.slice(last, m.index) });
      }
      finalTokens.push({ type: 'entity', value: matched, entity: resolved });
      last = m.index + matched.length;
    }
    if (last < tok.value.length) {
      finalTokens.push({ type: 'text', value: tok.value.slice(last) });
    }
  }

  return finalTokens;
}
