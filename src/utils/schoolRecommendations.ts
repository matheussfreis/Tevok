import { BOOKS_INFO } from '../data/booksData';
import { ALL_OT_STUDIES, OT_STUDIES_BY_BOOK } from '../data/otStudies';
import type { OTStudy, OTGroup } from '../data/otStudiesTypes';
import { NT_CURRICULUM, type NTLesson } from '../data/ntCurriculumData';
import { normalizeCompletedUnitIds } from '../data/ntLessonMigration';
import { getLastResumedLessonForTestament } from './lessonResume';
import { normalizeSearchText } from './textSearch';
import type { TeolearnState } from '../types/teolearn';

export interface SchoolStudyRecommendation<T> {
  item: T;
  isResumed: boolean;
  reason: string;
  source:
    | 'resume'
    | 'book_in_progress'
    | 'weak_area'
    | 'track_or_interest'
    | 'essential_unexplored'
    | 'sequential_next';
}

const OT_ESSENTIAL_ORDER: readonly string[] = [
  'gen',
  'exo',
  'psa',
  'pro',
  'isa',
  'dan',
  'rut',
  '1sa',
  'jer',
  'deu',
];

const NT_ESSENTIAL_ORDER: readonly string[] = [
  'jhn',
  'mat',
  'luk',
  'mrk',
  'act',
  'rom',
  'eph',
  'php',
  'heb',
  'jas',
  'rev',
];

const OT_INTEREST_TO_GROUP: Record<string, OTGroup> = {
  pentateuco: 'Pentateuco',
  historicos: 'Livros Históricos',
  poeticos: 'Poéticos e Sapienciais',
  profetas_maiores: 'Profetas Maiores',
  profetas_menores: 'Profetas Menores',
};

const TRACK_TO_OT_BOOKS: Record<string, readonly string[]> = {
  'trilha-fundamentos': ['gen', 'exo', 'psa', 'isa'],
  'trilha-pentateuco': ['gen', 'exo', 'lev', 'num', 'deu'],
  'trilha-sabedoria': ['psa', 'pro', 'job', 'ecc'],
  'trilha-profetas': ['isa', 'jer', 'ezk', 'dan', 'mic'],
  'trilha-historia': ['jos', 'jdg', 'rut', '1sa', '2sa', '1ki', 'neh'],
};

const TRACK_TO_NT_BOOKS: Record<string, readonly string[]> = {
  'trilha-fundamentos': ['jhn', 'mat', 'act', 'rom'],
  'trilha-evangelhos': ['mat', 'mrk', 'luk', 'jhn'],
  'trilha-igreja': ['act', '1co', 'eph', '1ti'],
  'trilha-doutrina': ['rom', 'gal', 'heb', 'col'],
  'trilha-escatologia': ['1th', '2th', 'rev', 'mat'],
};

function findWeakBookIdsForTestament(
  state: TeolearnState,
  testament: 'AT' | 'NT',
): string[] {
  const weakCategories = new Set<string>();
  for (const r of state.reviews ?? []) {
    if (!r.mastered && r.category) {
      weakCategories.add(r.category.toLowerCase());
    }
  }
  const recentMisses = (state.attempts ?? [])
    .slice(-40)
    .filter((a) => a.outcome !== 'correct');
  for (const a of recentMisses) {
    if (a.category) weakCategories.add(a.category.toLowerCase());
  }
  if (weakCategories.size === 0) return [];

  const directMatches: string[] = [];
  for (const cat of weakCategories) {
    const normCat = normalizeSearchText(cat);
    for (const book of BOOKS_INFO) {
      if (book.testament !== testament) continue;
      const normName = normalizeSearchText(book.name);
      if (normCat === normName || (normName.length >= 4 && normCat.includes(normName))) {
        directMatches.push(book.id);
      }
    }
  }

  if (testament === 'AT') {
    const out: string[] = [...directMatches];
    for (const cat of weakCategories) {
      if (cat.includes('pentateuco') || cat.includes('criação') || cat.includes('lei')) {
        out.push('gen', 'exo', 'deu');
      } else if (cat.includes('profet') || cat.includes('messias')) {
        out.push('isa', 'jer', 'dan');
      } else if (cat.includes('salmo') || cat.includes('sabedoria') || cat.includes('poét')) {
        out.push('psa', 'pro', 'job');
      } else if (cat.includes('histór') || cat.includes('aliança') || cat.includes('reino')) {
        out.push('jos', '1sa', '2sa');
      }
    }
    return Array.from(new Set(out));
  }

  const out: string[] = [...directMatches];
  for (const cat of weakCategories) {
    if (cat.includes('evangelho') || cat.includes('jesus') || cat.includes('cristologia')) {
      out.push('jhn', 'mat', 'luk', 'mrk');
    } else if (cat.includes('ato') || cat.includes('espírito') || cat.includes('missão') || cat.includes('igreja')) {
      out.push('act', '1co', 'eph');
    } else if (cat.includes('paulo') || cat.includes('graça') || cat.includes('justific') || cat.includes('doutrin')) {
      out.push('rom', 'gal', 'eph', 'col');
    } else if (cat.includes('escatolog') || cat.includes('apocalip')) {
      out.push('rev', '1th', '2th');
    } else if (cat.includes('geral') || cat.includes('fé') || cat.includes('sacerd')) {
      out.push('heb', 'jas', '1pe', '1jn');
    }
  }
  return Array.from(new Set(out));
}

/**
 * Adaptive recommendation engine for Escola Bíblica — Antigo Testamento.
 * Considers:
 *  1. Unfinished resumed study in progress
 *  2. Current AT book already started (avoids erratic jumps mid-book)
 *  3. Weak categories / quiz misses needing reinforcement
 *  4. Active track or user-selected AT interest groups
 *  5. Essential unexplored AT books (Gênesis, Êxodo, Salmos, Provérbios, Isaías…)
 *  6. Next sequential pending AT study
 */
export function recommendNextATStudy(
  state: TeolearnState,
  resumeScopeKey?: string,
): SchoolStudyRecommendation<OTStudy> {
  const completedSet = new Set(normalizeCompletedUnitIds(state.completedUnitIds));

  // 1. Paused / resumed AT study
  if (resumeScopeKey) {
    const resumed = getLastResumedLessonForTestament(resumeScopeKey, 'AT');
    if (resumed && !completedSet.has(resumed.lessonId)) {
      const found = ALL_OT_STUDIES.find((s) => s.id === resumed.lessonId);
      if (found) {
        return {
          item: found,
          isResumed: true,
          reason: `Continuar estudo em andamento em ${found.bookName}`,
          source: 'resume',
        };
      }
    }
  }

  // 2. Book currently in progress (started, not finished)
  const bookIdsInOrder = Object.keys(OT_STUDIES_BY_BOOK);
  for (const bookId of bookIdsInOrder) {
    const list = OT_STUDIES_BY_BOOK[bookId] ?? [];
    const doneCount = list.filter((s) => completedSet.has(s.id)).length;
    if (doneCount > 0 && doneCount < list.length) {
      const nextInBook = list.find((s) => !completedSet.has(s.id));
      if (nextInBook) {
        return {
          item: nextInBook,
          isResumed: false,
          reason: `Continuar ${nextInBook.bookName} (${doneCount}/${list.length} concluídos)`,
          source: 'book_in_progress',
        };
      }
    }
  }

  // 3. Weak area reinforcement from quizzes/reviews
  const weakBookIds = findWeakBookIdsForTestament(state, 'AT');
  for (const bookId of weakBookIds) {
    const candidate = (OT_STUDIES_BY_BOOK[bookId] ?? []).find((s) => !completedSet.has(s.id));
    if (candidate) {
      return {
        item: candidate,
        isResumed: false,
        reason: `Recomendado para fortalecer ${candidate.group}`,
        source: 'weak_area',
      };
    }
  }

  // 4. Active track or interested AT groups
  const trackBooks = state.profile.activeTrackId
    ? TRACK_TO_OT_BOOKS[state.profile.activeTrackId] ?? []
    : [];
  for (const bookId of trackBooks) {
    const candidate = (OT_STUDIES_BY_BOOK[bookId] ?? []).find((s) => !completedSet.has(s.id));
    if (candidate) {
      return {
        item: candidate,
        isResumed: false,
        reason: 'Alinhado à sua trilha ativa de estudo',
        source: 'track_or_interest',
      };
    }
  }

  for (const interestId of state.interestedATGroups ?? []) {
    const grp = OT_INTEREST_TO_GROUP[interestId];
    if (!grp) continue;
    const candidate = ALL_OT_STUDIES.find((s) => s.group === grp && !completedSet.has(s.id));
    if (candidate) {
      return {
        item: candidate,
        isResumed: false,
        reason: `Baseado no seu interesse em ${grp}`,
        source: 'track_or_interest',
      };
    }
  }

  // 5. Essential unexplored AT books
  for (const bookId of OT_ESSENTIAL_ORDER) {
    const candidate = (OT_STUDIES_BY_BOOK[bookId] ?? []).find((s) => !completedSet.has(s.id));
    if (candidate) {
      return {
        item: candidate,
        isResumed: false,
        reason: 'Livro essencial do Antigo Testamento para sua base',
        source: 'essential_unexplored',
      };
    }
  }

  // 6. Sequential fallback
  const sequential = ALL_OT_STUDIES.find((s) => !completedSet.has(s.id)) ?? ALL_OT_STUDIES[0];
  return {
    item: sequential,
    isResumed: false,
    reason: completedSet.has(sequential.id)
      ? 'Revisão sugerida — todos os estudos do AT concluídos'
      : 'Próximo passo na sequência canônica do AT',
    source: 'sequential_next',
  };
}

/**
 * Adaptive recommendation engine for Escola Bíblica — Novo Testamento.
 * Mirrors AT recommendation intelligence identically while preserving free navigation.
 */
export function recommendNextNTStudy(
  state: TeolearnState,
  resumeScopeKey?: string,
): SchoolStudyRecommendation<NTLesson> {
  const completedSet = new Set(normalizeCompletedUnitIds(state.completedUnitIds));

  // 1. Paused / resumed NT lesson
  if (resumeScopeKey) {
    const resumed = getLastResumedLessonForTestament(resumeScopeKey, 'NT');
    if (resumed && !completedSet.has(resumed.lessonId)) {
      const found = NT_CURRICULUM.find((l) => l.id === resumed.lessonId);
      if (found) {
        return {
          item: found,
          isResumed: true,
          reason: `Continuar estudo em andamento em ${found.bookName}`,
          source: 'resume',
        };
      }
    }
  }

  // 2. Book currently in progress (started, not finished)
  const seenBooks: string[] = [];
  const lessonsByBook = new Map<string, NTLesson[]>();
  for (const l of NT_CURRICULUM) {
    const arr = lessonsByBook.get(l.bookId);
    if (arr) arr.push(l);
    else {
      seenBooks.push(l.bookId);
      lessonsByBook.set(l.bookId, [l]);
    }
  }

  for (const bookId of seenBooks) {
    const list = lessonsByBook.get(bookId) ?? [];
    const doneCount = list.filter((l) => completedSet.has(l.id)).length;
    if (doneCount > 0 && doneCount < list.length) {
      const nextInBook = list.find((l) => !completedSet.has(l.id));
      if (nextInBook) {
        return {
          item: nextInBook,
          isResumed: false,
          reason: `Continuar ${nextInBook.bookName} (${doneCount}/${list.length} concluídas)`,
          source: 'book_in_progress',
        };
      }
    }
  }

  // 3. Weak area reinforcement from quizzes/reviews
  const weakBookIds = findWeakBookIdsForTestament(state, 'NT');
  for (const bookId of weakBookIds) {
    const candidate = (lessonsByBook.get(bookId) ?? []).find((l) => !completedSet.has(l.id));
    if (candidate) {
      return {
        item: candidate,
        isResumed: false,
        reason: `Recomendado para reforçar ${candidate.group}`,
        source: 'weak_area',
      };
    }
  }

  // 4. Active track or user focus
  const trackBooks = state.profile.activeTrackId
    ? TRACK_TO_NT_BOOKS[state.profile.activeTrackId] ?? []
    : [];
  for (const bookId of trackBooks) {
    const candidate = (lessonsByBook.get(bookId) ?? []).find((l) => !completedSet.has(l.id));
    if (candidate) {
      return {
        item: candidate,
        isResumed: false,
        reason: 'Alinhado à sua trilha ativa de estudo',
        source: 'track_or_interest',
      };
    }
  }

  // 5. Essential unexplored NT books (start naturally with Evangelhos / Atos / Romanos)
  for (const bookId of NT_ESSENTIAL_ORDER) {
    const candidate = (lessonsByBook.get(bookId) ?? []).find((l) => !completedSet.has(l.id));
    if (candidate) {
      return {
        item: candidate,
        isResumed: false,
        reason: 'Livro essencial do Novo Testamento para sua jornada',
        source: 'essential_unexplored',
      };
    }
  }

  // 6. Sequential fallback
  const sequential = NT_CURRICULUM.find((l) => !completedSet.has(l.id)) ?? NT_CURRICULUM[0];
  return {
    item: sequential,
    isResumed: false,
    reason: completedSet.has(sequential.id)
      ? 'Revisão sugerida — todas as aulas do NT concluídas'
      : 'Próximo passo na sequência canônica do NT',
    source: 'sequential_next',
  };
}
