import { ALL_OT_STUDIES, OT_STUDIES_BY_BOOK } from '../data/otStudies';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { normalizeCompletedUnitIds } from '../data/ntLessonMigration';
import type { OTStudy } from '../data/otStudiesTypes';
import type { NTLesson } from '../data/ntCurriculumData';
import { FULL_BIBLE_BOOKS } from '../engine/bibleLibrary';
import type { TeolearnState } from '../types/teolearn';

export interface TestamentSchoolStats {
  testament: 'AT' | 'NT';
  totalBooks: number;
  completedBooks: number;
  inProgressBooks: number;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  nextRecommendedBookId: string | null;
  nextRecommendedLessonId: string | null;
  nextRecommendedTitle: string | null;
}

export interface BookSchoolProgress {
  bookId: string;
  bookName: string;
  testament: 'AT' | 'NT';
  group: string;
  chaptersCount: number;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  status: 'nao_iniciado' | 'em_andamento' | 'concluido';
}

export function getBookOTProgress(bookId: string, completedUnitIds: ReadonlyArray<string>): BookSchoolProgress {
  const book = FULL_BIBLE_BOOKS.find((b) => b.id === bookId);
  const studies = OT_STUDIES_BY_BOOK[bookId] ?? [];
  const completedSet = new Set(completedUnitIds);
  const completedLessons = studies.filter((s) => completedSet.has(s.id)).length;
  const pct = studies.length > 0 ? Math.round((completedLessons / studies.length) * 100) : 0;
  return {
    bookId,
    bookName: book?.name ?? bookId,
    testament: 'AT',
    group: studies[0]?.group ?? book?.group ?? 'Antigo Testamento',
    chaptersCount: book?.chaptersCount ?? 0,
    totalLessons: studies.length,
    completedLessons,
    completionPercent: pct,
    status:
      completedLessons === 0
        ? 'nao_iniciado'
        : completedLessons >= studies.length
        ? 'concluido'
        : 'em_andamento',
  };
}

export function getBookNTProgress(bookId: string, completedUnitIds: ReadonlyArray<string>): BookSchoolProgress {
  const book = FULL_BIBLE_BOOKS.find((b) => b.id === bookId);
  const lessons = NT_CURRICULUM.filter((l) => l.bookId === bookId);
  const completedSet = new Set(normalizeCompletedUnitIds(completedUnitIds));
  const completedLessons = lessons.filter((l) => completedSet.has(l.id)).length;
  const pct = lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;
  return {
    bookId,
    bookName: book?.name ?? bookId,
    testament: 'NT',
    group: lessons[0]?.group ?? book?.group ?? 'Novo Testamento',
    chaptersCount: book?.chaptersCount ?? 0,
    totalLessons: lessons.length,
    completedLessons,
    completionPercent: pct,
    status:
      completedLessons === 0
        ? 'nao_iniciado'
        : completedLessons >= lessons.length
        ? 'concluido'
        : 'em_andamento',
  };
}

export function getOTSchoolStats(state: Pick<TeolearnState, 'completedUnitIds'>): TestamentSchoolStats {
  const completedSet = new Set(state.completedUnitIds ?? []);
  const otBooks = FULL_BIBLE_BOOKS.filter((b) => b.testament === 'AT');
  let completedBooks = 0;
  let inProgressBooks = 0;

  for (const b of otBooks) {
    const prog = getBookOTProgress(b.id, state.completedUnitIds ?? []);
    if (prog.status === 'concluido') completedBooks++;
    else if (prog.status === 'em_andamento') inProgressBooks++;
  }

  const completedLessons = ALL_OT_STUDIES.filter((s) => completedSet.has(s.id)).length;
  const nextStudy: OTStudy | undefined = ALL_OT_STUDIES.find((s) => !completedSet.has(s.id));

  return {
    testament: 'AT',
    totalBooks: otBooks.length,
    completedBooks,
    inProgressBooks,
    totalLessons: ALL_OT_STUDIES.length,
    completedLessons,
    completionPercent:
      ALL_OT_STUDIES.length > 0 ? Math.round((completedLessons / ALL_OT_STUDIES.length) * 100) : 0,
    nextRecommendedBookId: nextStudy?.bookId ?? null,
    nextRecommendedLessonId: nextStudy?.id ?? null,
    nextRecommendedTitle: nextStudy ? `${nextStudy.bookName}: ${nextStudy.title}` : null,
  };
}

export function getNTSchoolStats(state: Pick<TeolearnState, 'completedUnitIds'>): TestamentSchoolStats {
  const normalizedIds = normalizeCompletedUnitIds(state.completedUnitIds ?? []);
  const completedSet = new Set(normalizedIds);
  const ntBooks = FULL_BIBLE_BOOKS.filter((b) => b.testament === 'NT');
  let completedBooks = 0;
  let inProgressBooks = 0;

  for (const b of ntBooks) {
    const prog = getBookNTProgress(b.id, normalizedIds);
    if (prog.status === 'concluido') completedBooks++;
    else if (prog.status === 'em_andamento') inProgressBooks++;
  }

  const completedLessons = NT_CURRICULUM.filter((l) => completedSet.has(l.id)).length;
  const nextLesson: NTLesson | undefined = NT_CURRICULUM.find((l) => !completedSet.has(l.id));

  return {
    testament: 'NT',
    totalBooks: ntBooks.length,
    completedBooks,
    inProgressBooks,
    totalLessons: NT_CURRICULUM.length,
    completedLessons,
    completionPercent:
      NT_CURRICULUM.length > 0 ? Math.round((completedLessons / NT_CURRICULUM.length) * 100) : 0,
    nextRecommendedBookId: nextLesson?.bookId ?? null,
    nextRecommendedLessonId: nextLesson?.id ?? null,
    nextRecommendedTitle: nextLesson ? `${nextLesson.bookName}: ${nextLesson.title}` : null,
  };
}

/**
 * Curated, biblically grounded cross-connections between AT and NT books
 * (prophecy, covenant fulfillment, quotations, and restrained typology — never duplicating lessons).
 */
export const AT_NT_BOOK_CONNECTIONS: Record<string, Array<{ targetBookId: string; targetLabel: string; relation: string }>> = {
  gen: [
    { targetBookId: 'jhn', targetLabel: 'João 1', relation: 'Eco da criação (“No princípio”) e Cristo como o Verbo eterno.' },
    { targetBookId: 'rom', targetLabel: 'Romanos 4–5', relation: 'Fé de Abraão e contraste Adão × Cristo.' },
    { targetBookId: 'heb', targetLabel: 'Hebreus 11', relation: 'Patriarcas como testemunhas da promessa pela fé.' },
  ],
  exo: [
    { targetBookId: '1co', targetLabel: '1 Coríntios 5 & 10', relation: 'Páscoa e travessia como sombra da redenção em Cristo.' },
    { targetBookId: 'heb', targetLabel: 'Hebreus 8–10', relation: 'Aliança do Sinai, tabernáculo e sacerdócio cumpridos na Nova Aliança.' },
  ],
  lev: [
    { targetBookId: 'heb', targetLabel: 'Hebreus 9–10', relation: 'Sacrifícios e Dia da Expiação iluminando a obra única de Cristo.' },
    { targetBookId: '1pe', targetLabel: '1 Pedro 1:15–16', relation: 'Chamado à santidade do povo de Deus.' },
  ],
  psa: [
    { targetBookId: 'act', targetLabel: 'Atos 2 & 13', relation: 'Salmos messiânicos citados na pregação apostólica da ressurreição.' },
    { targetBookId: 'heb', targetLabel: 'Hebreus 1', relation: 'Citações dos Salmos exaltando o Filho.' },
  ],
  isa: [
    { targetBookId: 'mat', targetLabel: 'Mateus 1–12', relation: 'Profecias messiânicas cumpridas na vida de Jesus.' },
    { targetBookId: 'luk', targetLabel: 'Lucas 4:18–21', relation: 'Leitura de Isaías 61 no início do ministério de Jesus.' },
    { targetBookId: 'rom', targetLabel: 'Romanos 9–11', relation: 'Citações de Isaías sobre fé, remanescente e salvação.' },
  ],
  jer: [
    { targetBookId: 'heb', targetLabel: 'Hebreus 8:8–12', relation: 'A promessa da Nova Aliança (Jeremias 31:31–34).' },
  ],
  dan: [
    { targetBookId: 'rev', targetLabel: 'Apocalipse', relation: 'Simbolismo apocalíptico, soberania divina e Reino eterno.' },
  ],
  mat: [
    { targetBookId: 'isa', targetLabel: 'Isaías', relation: 'Cumprimento das promessas messiânicas e do Servo.' },
    { targetBookId: 'deu', targetLabel: 'Deuteronômio', relation: 'Jesus cita Deuteronômio na tentação e no resumo da Lei.' },
  ],
  jhn: [
    { targetBookId: 'gen', targetLabel: 'Gênesis 1', relation: 'Prólogo retoma o princípio da criação.' },
    { targetBookId: 'exo', targetLabel: 'Êxodo', relation: 'Cordeiro, maná e presença de Deus habitando entre nós.' },
  ],
  rom: [
    { targetBookId: 'gen', targetLabel: 'Gênesis 15', relation: 'Justificação pela fé exemplificada em Abraão.' },
    { targetBookId: 'hab', targetLabel: 'Habacuque 2:4', relation: '“O justo viverá pela fé” (Romanos 1:17).' },
  ],
  heb: [
    { targetBookId: 'lev', targetLabel: 'Levítico', relation: 'Sacerdócio e sacrifícios comparados ao sacrifício único de Jesus.' },
    { targetBookId: 'jer', targetLabel: 'Jeremias 31', relation: 'Nova Aliança superior escrita no coração.' },
  ],
  rev: [
    { targetBookId: 'dan', targetLabel: 'Daniel', relation: 'Visões de juízo, reinos e vitória do Filho do Homem.' },
    { targetBookId: 'ezk', targetLabel: 'Ezequiel', relation: 'Imagens do trono, rio da vida e nova Jerusalém.' },
    { targetBookId: 'gen', targetLabel: 'Gênesis 1–3', relation: 'Árvore da vida e restauração plena da criação.' },
  ],
};

export function getCrossTestamentConnections(bookId: string) {
  return AT_NT_BOOK_CONNECTIONS[bookId] ?? [];
}
