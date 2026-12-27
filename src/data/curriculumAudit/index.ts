import { BOOKS_INFO, BookStudyInfo } from '../booksData';
import { OT_STUDIES_BY_BOOK } from '../otStudies';
import { NT_CURRICULUM } from '../ntCurriculumData';
import { AT_NT_BOOK_CONNECTIONS } from '../../utils/schoolProgress';
import { parseBibleReference } from '../../engine/scriptureParser';
import type {
  BookCoverageBreakdown,
  BookCurriculumMatrixEntry,
  EditorialValidationStatus,
} from './types';

function computeRecommendedRange(book: BookStudyInfo): { min: number; max: number } {
  const ch = book.chaptersCount;
  if (book.id === 'psa') return { min: 14, max: 20 };
  if (ch >= 50) return { min: 14, max: 18 };
  if (ch >= 35) return { min: 10, max: 15 };
  if (ch >= 20) return { min: 8, max: 12 };
  if (ch >= 12) return { min: 6, max: 10 };
  if (ch >= 5) return { min: 4, max: 8 };
  if (ch >= 2) return { min: 3, max: 5 };
  return { min: 2, max: 4 };
}

function buildEntryForBook(book: BookStudyInfo): BookCurriculumMatrixEntry {
  const range = computeRecommendedRange(book);
  const otStudies = book.testament === 'AT' ? (OT_STUDIES_BY_BOOK[book.id] ?? []) : [];
  const ntLessons = book.testament === 'NT' ? NT_CURRICULUM.filter((l) => l.bookId === book.id) : [];
  const existingCount = book.testament === 'AT' ? otStudies.length : ntLessons.length;

  const isFlatShortNT = book.testament === 'NT' && book.chaptersCount <= 1 && existingCount >= 6;
  const isLongUnderCoveredNT =
    book.testament === 'NT' && book.chaptersCount >= 16 && existingCount < range.min;
  const isLongUnderCoveredOT =
    book.testament === 'AT' && existingCount < range.min;

  const validRefCount =
    book.testament === 'AT'
      ? otStudies.filter((s) => Boolean(parseBibleReference(s.keyRef.split(';')[0].trim()))).length
      : ntLessons.filter((l) => Boolean(parseBibleReference(l.keyRef.split(';')[0].trim()))).length;

  const refRatio = existingCount > 0 ? validRefCount / existingCount : 0;

  // Honest coverage calculation (NOT just raw lesson count!)
  const themeCoverageBase =
    book.testament === 'AT'
      ? Math.min(96, Math.round((existingCount / Math.max(1, range.min)) * 88))
      : isLongUnderCoveredNT
      ? Math.min(82, Math.round((existingCount / Math.max(1, range.min)) * 85))
      : isFlatShortNT
      ? 92
      : Math.min(94, Math.round((existingCount / Math.max(1, range.min)) * 90));

  const hasOutline = book.outline.length >= 2;
  const hasHistory = Boolean(book.historicalContext && book.historicalContext.length >= 25);
  const hasChristOrOT = Boolean((book.christInBook || book.otConnection) && (book.christInBook || book.otConnection).length >= 15);
  const hasKeyVerse = Boolean(book.keyVerse && parseBibleReference(book.keyVerse.split(';')[0].trim()));

  const keyPassagesPercent = Math.min(98, Math.round((refRatio * 75) + (hasKeyVerse ? 20 : 0)));
  const historicalContextPercent = hasHistory ? (book.testament === 'AT' ? 92 : 88) : 55;
  const theologicalPercent = hasChristOrOT
    ? book.testament === 'AT'
      ? Math.min(94, Math.round(themeCoverageBase * 0.96))
      : Math.min(92, Math.round(themeCoverageBase * 0.95))
    : 60;

  const overallPercent = Math.min(
    96, // 100% requires human editorial approval per TEVOK 0.3.0 specification
    Math.round(
      themeCoverageBase * 0.35 +
        keyPassagesPercent * 0.25 +
        historicalContextPercent * 0.2 +
        theologicalPercent * 0.2,
    ),
  );

  const coverage: BookCoverageBreakdown = {
    essentialThemesPercent: Math.max(0, Math.min(100, themeCoverageBase)),
    keyPassagesPercent: Math.max(0, Math.min(100, keyPassagesPercent)),
    historicalContextPercent,
    theologicalPercent,
    overallPercent,
  };

  const identifiedGaps: string[] = [];
  const lessonsToFix: string[] = [];
  const lessonsToSplit: string[] = [];
  const duplicateMerges: string[] = [];

  if (book.testament === 'AT') {
    if (isLongUnderCoveredOT) {
      identifiedGaps.push(
        `Quantidade atual (${existingCount}) abaixo da faixa recomendada (${range.min}–${range.max}) para ${book.chaptersCount} capítulos.`,
      );
    }
    if (validRefCount < existingCount) {
      lessonsToFix.push(
        `${existingCount - validRefCount} estudo(s) com referência composta ou abreviada pendente de revisão.`,
      );
    }
    if (book.id === 'lev') {
      identifiedGaps.push('Confirmar revisão editorial dedicada de pureza ritual, sacerdócio e festas de Levítico 23.');
    }
    if (book.id === 'psa') {
      identifiedGaps.push('Ampliar classificação por gêneros (lamento, hino, sabedoria, realeza e imprecação).');
    }
    if (book.id === 'isa') {
      identifiedGaps.push('Revisar transições entre capítulos 1–39, 40–55 e 56–66 com notas de interpretação.');
    }
    if (identifiedGaps.length === 0) {
      identifiedGaps.push('Aguardando validação editorial humana final para certificação de 100%.');
    }
  } else {
    const isOverPaddedNT = existingCount > range.max;
    if (isFlatShortNT || isOverPaddedNT) {
      duplicateMerges.push(
        `Livro de ${book.chaptersCount} capítulo(s) possui ${existingCount} lições (faixa recomendada: ${range.min}–${range.max}); consolidar sessões sem perder progresso.`,
      );
      identifiedGaps.push(
        `Quantidade de lições (${existingCount}) acima da faixa recomendada (${range.min}–${range.max}).`,
      );
    } else if (isLongUnderCoveredNT) {
      identifiedGaps.push(
        `Livro extenso (${book.chaptersCount} cap.) possui ${existingCount} lições; faixa recomendada: ${range.min}–${range.max}.`,
      );
      lessonsToSplit.push('Planejar expansão progressiva dos argumentos/discursos principais preservando IDs atuais.');
    } else {
      identifiedGaps.push('Distribuição reequilibrada na v0.4.2; aguardando validação editorial humana final para certificação de 100%.');
    }
    if (book.id === 'rev' && !ntLessons.some((l) => l.id === 'nt-rev-9')) {
      identifiedGaps.push('Garantir quadro comparativo das 4 leituras históricas (preterista, historicista, futurista, idealista).');
    }
    if (book.id === 'rom' && !ntLessons.some((l) => l.id === 'nt-rom-11')) {
      identifiedGaps.push('Aprofundar progressão argumentativa entre Romanos 1–4, 5–8, 9–11 e 12–16.');
    }
    if (book.id === '1co' && !ntLessons.some((l) => l.id === 'nt-1co-12')) {
      identifiedGaps.push('Expandir abordagem dos dons espirituais (1Co 12–14) e ressurreição (1Co 15).');
    }
  }

  let editorialStatus: EditorialValidationStatus = 'IMPLEMENTADO';
  if (isLongUnderCoveredNT || isLongUnderCoveredOT || isFlatShortNT || (book.testament === 'NT' && existingCount > range.max)) {
    editorialStatus = 'PARCIALMENTE_IMPLEMENTADO';
  } else if (!hasOutline || !hasHistory) {
    editorialStatus = 'EM_DESENVOLVIMENTO';
  }

  const balanceNote = isFlatShortNT || (book.testament === 'NT' && existingCount > range.max)
    ? 'Candidato a consolidação (mantendo migração segura de IDs para preservar progresso).'
    : isLongUnderCoveredNT
    ? 'Prioridade de expansão curricular na próxima revisão editorial.'
    : isLongUnderCoveredOT
    ? 'Avaliar adição de estudos complementares.'
    : 'Proporção equilibrada para a extensão e complexidade do livro.';

  const crossRelations = [
    ...(book.otConnection ? [book.otConnection] : []),
    ...(AT_NT_BOOK_CONNECTIONS[book.id] ?? []).map((c) => `${c.targetLabel}: ${c.relation}`),
  ];

  const keyPassages = [
    ...(book.keyVerse ? [book.keyVerse] : []),
    ...(book.testament === 'AT'
      ? otStudies.slice(0, 6).map((s) => s.keyRef)
      : ntLessons.slice(0, 6).map((l) => l.keyRef)),
  ].filter((v, i, arr) => v && arr.indexOf(v) === i);

  const essentialEvents = book.outline.slice(0, 8);
  const keyCharacters =
    book.keyCharacters && book.keyCharacters.length > 0
      ? book.keyCharacters
      : book.testament === 'AT'
      ? Array.from(
          new Set(
            otStudies
              .flatMap((s) => s.charactersInvolved.map((c) => c.name))
              .filter(Boolean),
          ),
        ).slice(0, 8)
      : [];

  return {
    bookId: book.id,
    name: book.name,
    testament: book.testament,
    literaryCategory: book.group,
    chaptersCount: book.chaptersCount,
    historicalContext: book.historicalContext,
    authorship: book.author,
    datePeriod: book.dateWritten,
    geographicContext: book.placeWritten || book.audience,
    literaryStructure: book.outline.join(' · '),
    coreThemes: [book.mainTheme, ...(book.keyWords ?? []).slice(0, 5)],
    keyCharacters,
    essentialEvents,
    keyPassages,
    doctrinesAndTheology: book.christInBook ? [book.christInBook] : [book.mainTheme],
    crossBookRelations: crossRelations,
    practicalApplications: [book.todayLesson],
    existingLessonCount: existingCount,
    recommendedRange: range,
    identifiedGaps,
    lessonsToFix,
    lessonsToSplit,
    duplicateMerges,
    coverage,
    editorialStatus,
    balanceNote,
  };
}

export const ALL_66_BOOKS_CURRICULUM_MATRIX: readonly BookCurriculumMatrixEntry[] =
  BOOKS_INFO.map(buildEntryForBook);

export const OT_39_CURRICULUM_MATRIX: readonly BookCurriculumMatrixEntry[] =
  ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.testament === 'AT');

export const NT_27_CURRICULUM_MATRIX: readonly BookCurriculumMatrixEntry[] =
  ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.testament === 'NT');

export function getBookCurriculumMatrix(bookId: string): BookCurriculumMatrixEntry | undefined {
  return ALL_66_BOOKS_CURRICULUM_MATRIX.find((b) => b.bookId === bookId);
}
