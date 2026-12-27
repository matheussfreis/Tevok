import { hydrateOTStudies, type OTStudy, type OTStudySeed } from '../otStudiesTypes';
import { GENESIS_STUDIES_A } from './pentateucoGenA';
import { GENESIS_STUDIES_B } from './pentateucoGenB';
import { EXODUS_STUDIES_A } from './pentateucoExoA';
import { EXODUS_STUDIES_B } from './pentateucoExoB';
import { LEVITICUS_STUDIES } from './pentateucoLev';
import { NUMBERS_STUDIES } from './pentateucoNum';
import { DEUTERONOMY_STUDIES } from './pentateucoDeu';
import { JOSHUA_STUDIES } from './historicosJos';
import { JUDGES_RUTH_STUDIES } from './historicosJdgRut';
import { FIRST_SAMUEL_STUDIES } from './historicos1Sa';
import { SAMUEL2_STUDIES } from './historicos2Sa';
import { KINGS1_STUDIES } from './historicos1Ki';
import { KINGS2_STUDIES } from './historicos2Ki';
import { CHRONICLES_STUDIES } from './historicos1Ch2Ch';
import { EZRA_NEHEMIAH_ESTHER_STUDIES } from './historicosEzrNehEst';
import { JOB_STUDIES } from './poeticosJob';
import { PSALMS_STUDIES_A } from './poeticosPsaA';
import { PSALMS_STUDIES_B } from './poeticosPsaB';
import { PROVERBS_ECC_SNG_STUDIES } from './poeticosProEccSng';
import { ISAIAH_STUDIES_A } from './profMaioresIsaA';
import { ISAIAH_STUDIES_B } from './profMaioresIsaB';
import { JEREMIAH_LAM_STUDIES } from './profMaioresJerLam';
import { EZEKIEL_STUDIES } from './profMaioresEzk';
import { DANIEL_STUDIES } from './profMaioresDan';
import { MINOR_PROPHETS_A } from './profMenoresA';
import { MINOR_PROPHETS_B } from './profMenoresB';
import { MINOR_PROPHETS_C } from './profMenoresC';

export const OT_CANONICAL_BOOK_IDS: readonly string[] = [
  // Pentateuco (5)
  'gen', 'exo', 'lev', 'num', 'deu',
  // Livros Históricos (12)
  'jos', 'jdg', 'rut', '1sa', '2sa', '1ki', '2ki', '1ch', '2ch', 'ezr', 'neh', 'est',
  // Poéticos e Sapienciais (5)
  'job', 'psa', 'pro', 'ecc', 'sng',
  // Profetas Maiores (5)
  'isa', 'jer', 'lam', 'ezk', 'dan',
  // Profetas Menores (12)
  'hos', 'jol', 'amo', 'oba', 'jon', 'mic', 'nam', 'hab', 'zep', 'hag', 'zec', 'mal',
] as const;

const RAW_OT_STUDIES: OTStudySeed[] = [
  ...GENESIS_STUDIES_A,
  ...GENESIS_STUDIES_B,
  ...EXODUS_STUDIES_A,
  ...EXODUS_STUDIES_B,
  ...LEVITICUS_STUDIES,
  ...NUMBERS_STUDIES,
  ...DEUTERONOMY_STUDIES,
  ...JOSHUA_STUDIES,
  ...JUDGES_RUTH_STUDIES,
  ...FIRST_SAMUEL_STUDIES,
  ...SAMUEL2_STUDIES,
  ...KINGS1_STUDIES,
  ...KINGS2_STUDIES,
  ...CHRONICLES_STUDIES,
  ...EZRA_NEHEMIAH_ESTHER_STUDIES,
  ...JOB_STUDIES,
  ...PSALMS_STUDIES_A,
  ...PSALMS_STUDIES_B,
  ...PROVERBS_ECC_SNG_STUDIES,
  ...ISAIAH_STUDIES_A,
  ...ISAIAH_STUDIES_B,
  ...JEREMIAH_LAM_STUDIES,
  ...EZEKIEL_STUDIES,
  ...DANIEL_STUDIES,
  ...MINOR_PROPHETS_A,
  ...MINOR_PROPHETS_B,
  ...MINOR_PROPHETS_C,
];

export const ALL_OT_STUDIES: OTStudy[] = hydrateOTStudies(RAW_OT_STUDIES, 1);

export const OT_STUDIES_BY_BOOK: Record<string, OTStudy[]> = (() => {
  const map: Record<string, OTStudy[]> = {};
  for (const study of ALL_OT_STUDIES) {
    if (!map[study.bookId]) map[study.bookId] = [];
    map[study.bookId].push(study);
  }
  for (const list of Object.values(map)) {
    list.sort((a, b) => a.orderInBook - b.orderInBook);
  }
  return map;
})();

export const OT_BOOK_STUDY_COUNTS: Record<string, number> = Object.fromEntries(
  OT_CANONICAL_BOOK_IDS.map((id) => [id, (OT_STUDIES_BY_BOOK[id] ?? []).length]),
);

export const OT_TOTAL_STUDIES = ALL_OT_STUDIES.length;

export function getStudiesForBook(bookId: string): OTStudy[] {
  return OT_STUDIES_BY_BOOK[bookId] ?? [];
}

export function getStudyById(studyId: string): OTStudy | undefined {
  return ALL_OT_STUDIES.find((s) => s.id === studyId);
}

export function getStudiesForCharacter(charId: string): OTStudy[] {
  return ALL_OT_STUDIES.filter(
    (s) =>
      s.relatedCharacterIds.includes(charId) ||
      s.charactersInvolved.some((c) => c.characterId === charId),
  );
}

export function getStudiesForTerm(termId: string): OTStudy[] {
  return ALL_OT_STUDIES.filter((s) => s.relatedTermIds.includes(termId));
}
