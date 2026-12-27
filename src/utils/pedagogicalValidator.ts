import { ALL_OT_STUDIES } from '../data/otStudies';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { ALL_66_BOOKS_CURRICULUM_MATRIX } from '../data/curriculumAudit';
import { parseBibleReference } from '../engine/scriptureParser';
import { normalizeSearchText } from './textSearch';
import type {
  ContentValidationIssue,
  ContentValidationReport,
  EditorialValidationStatus,
  LessonAuditClassification,
} from '../data/curriculumAudit/types';

/**
 * Automated pedagogical quality auditor inspecting ALL 66 books and ALL 514 lessons (298 AT + 216 NT).
 * Never inflates results: flags flat NT distributions, invalid refs, missing fields, duplicates,
 * and books awaiting human editorial certification.
 */
export function runPedagogicalAudit(): ContentValidationReport {
  const issues: ContentValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenTitlesByBook = new Set<string>();

  let validRefsCount = 0;
  let invalidRefsCount = 0;
  let duplicateIdsCount = 0;
  let duplicateTitlesCount = 0;
  let missingObjectivesCount = 0;
  let quizIssuesCount = 0;

  const lessonStatusCounts: Record<LessonAuditClassification, number> = {
    ADEQUADO: 0,
    INCOMPLETO: 0,
    SUPERFICIAL: 0,
    REPETIDO: 0,
    DESCONTEXTUALIZADO: 0,
    PRECISA_SER_DIVIDIDO: 0,
    PRECISA_SER_REESTRUTURADO: 0,
    PRECISA_SER_CRIADO: 0,
  };

  // 1. Audit all AT studies
  for (const s of ALL_OT_STUDIES) {
    let status: LessonAuditClassification = 'ADEQUADO';

    if (seenIds.has(s.id)) {
      duplicateIdsCount++;
      status = 'REPETIDO';
      issues.push({
        id: `dup-id-${s.id}`,
        severity: 'error',
        code: 'DUPLICATE_ID',
        scope: 'AT',
        bookId: s.bookId,
        lessonId: s.id,
        message: `ID duplicado detectado em AT: ${s.id}`,
      });
    }
    seenIds.add(s.id);

    const titleKey = `${s.bookId}:${normalizeSearchText(s.title)}`;
    if (seenTitlesByBook.has(titleKey)) {
      duplicateTitlesCount++;
      status = 'REPETIDO';
      issues.push({
        id: `dup-title-${s.id}`,
        severity: 'warn',
        code: 'DUPLICATE_TITLE',
        scope: 'AT',
        bookId: s.bookId,
        lessonId: s.id,
        message: `Título repetido em ${s.bookName}: "${s.title}"`,
      });
    }
    seenTitlesByBook.add(titleKey);

    if (!s.keyRef?.trim()) {
      invalidRefsCount++;
      status = 'INCOMPLETO';
      issues.push({
        id: `miss-ref-${s.id}`,
        severity: 'error',
        code: 'MISSING_REF',
        scope: 'AT',
        bookId: s.bookId,
        lessonId: s.id,
        message: `Estudo sem referência bíblica: ${s.id}`,
      });
    } else if (!parseBibleReference(s.keyRef.split(';')[0].trim())) {
      invalidRefsCount++;
      status = 'INCOMPLETO';
      issues.push({
        id: `bad-ref-${s.id}`,
        severity: 'warn',
        code: 'INVALID_REF',
        scope: 'AT',
        bookId: s.bookId,
        lessonId: s.id,
        message: `Referência AT requer revisão de formato em ${s.id}: "${s.keyRef}"`,
      });
    } else {
      validRefsCount++;
    }

    if (!s.learningObjective || s.learningObjective.trim().length < 10) {
      missingObjectivesCount++;
      status = 'INCOMPLETO';
      issues.push({
        id: `miss-obj-${s.id}`,
        severity: 'warn',
        code: 'MISSING_OBJECTIVE',
        scope: 'AT',
        bookId: s.bookId,
        lessonId: s.id,
        message: `Estudo sem objetivo claro: ${s.id}`,
      });
    }

    if (
      !s.quickQuiz ||
      !Array.isArray(s.quickQuiz.options) ||
      s.quickQuiz.options.length < 2 ||
      s.quickQuiz.correctIndex < 0 ||
      s.quickQuiz.correctIndex >= s.quickQuiz.options.length
    ) {
      quizIssuesCount++;
      status = 'INCOMPLETO';
      issues.push({
        id: `quiz-err-${s.id}`,
        severity: 'error',
        code: 'QUIZ_NO_ANSWER',
        scope: 'AT',
        bookId: s.bookId,
        lessonId: s.id,
        message: `Quiz inválido ou sem gabarito em ${s.id}`,
      });
    }

    lessonStatusCounts[status]++;
  }

  // 2. Audit all NT lessons
  for (const l of NT_CURRICULUM) {
    let status: LessonAuditClassification = 'ADEQUADO';

    if (seenIds.has(l.id)) {
      duplicateIdsCount++;
      status = 'REPETIDO';
      issues.push({
        id: `dup-id-${l.id}`,
        severity: 'error',
        code: 'DUPLICATE_ID',
        scope: 'NT',
        bookId: l.bookId,
        lessonId: l.id,
        message: `ID duplicado detectado em NT: ${l.id}`,
      });
    }
    seenIds.add(l.id);

    const titleKey = `${l.bookId}:${normalizeSearchText(l.title)}`;
    if (seenTitlesByBook.has(titleKey)) {
      duplicateTitlesCount++;
      status = 'REPETIDO';
      issues.push({
        id: `dup-title-${l.id}`,
        severity: 'warn',
        code: 'DUPLICATE_TITLE',
        scope: 'NT',
        bookId: l.bookId,
        lessonId: l.id,
        message: `Título repetido em ${l.bookName}: "${l.title}"`,
      });
    }
    seenTitlesByBook.add(titleKey);

    if (!l.keyRef?.trim()) {
      invalidRefsCount++;
      status = 'INCOMPLETO';
      issues.push({
        id: `miss-ref-${l.id}`,
        severity: 'error',
        code: 'MISSING_REF',
        scope: 'NT',
        bookId: l.bookId,
        lessonId: l.id,
        message: `Lição NT sem referência bíblica: ${l.id}`,
      });
    } else if (!parseBibleReference(l.keyRef.split(';')[0].trim())) {
      invalidRefsCount++;
      status = 'INCOMPLETO';
      issues.push({
        id: `bad-ref-${l.id}`,
        severity: 'warn',
        code: 'INVALID_REF',
        scope: 'NT',
        bookId: l.bookId,
        lessonId: l.id,
        message: `Referência NT requer revisão em ${l.id}: "${l.keyRef}"`,
      });
    } else {
      validRefsCount++;
    }

    if (!l.whyItMatters || l.whyItMatters.trim().length < 10) {
      missingObjectivesCount++;
      status = 'INCOMPLETO';
    }

    if (
      !l.quickQuiz ||
      !Array.isArray(l.quickQuiz.options) ||
      l.quickQuiz.options.length < 2 ||
      l.quickQuiz.correctIndex < 0 ||
      l.quickQuiz.correctIndex >= l.quickQuiz.options.length
    ) {
      quizIssuesCount++;
      status = 'INCOMPLETO';
      issues.push({
        id: `quiz-err-${l.id}`,
        severity: 'error',
        code: 'QUIZ_NO_ANSWER',
        scope: 'NT',
        bookId: l.bookId,
        lessonId: l.id,
        message: `Quiz inválido ou sem gabarito em ${l.id}`,
      });
    }

    // Honest classification for short 1-chapter NT books with flat 8 lessons
    const matrix = ALL_66_BOOKS_CURRICULUM_MATRIX.find((b) => b.bookId === l.bookId);
    if (status === 'ADEQUADO' && matrix && matrix.duplicateMerges.length > 0) {
      status = 'PRECISA_SER_REESTRUTURADO';
    }

    lessonStatusCounts[status]++;
  }

  // 3. Book-level distribution & coverage audit
  const editorialCounts: Record<EditorialValidationStatus, number> = {
    IMPLEMENTADO: 0,
    PARCIALMENTE_IMPLEMENTADO: 0,
    EM_DESENVOLVIMENTO: 0,
    PENDENTE: 0,
    NAO_VALIDADO: 0,
  };

  let booksBelow75Coverage = 0;
  let totalCov = 0;

  for (const b of ALL_66_BOOKS_CURRICULUM_MATRIX) {
    editorialCounts[b.editorialStatus]++;
    totalCov += b.coverage.overallPercent;
    if (b.coverage.overallPercent < 75) {
      booksBelow75Coverage++;
      issues.push({
        id: `low-cov-${b.bookId}`,
        severity: 'warn',
        code: 'LOW_COVERAGE',
        scope: 'BOOK',
        bookId: b.bookId,
        message: `${b.name} com cobertura curricular estimada de ${b.coverage.overallPercent}%.`,
      });
    }
    if (b.duplicateMerges.length > 0) {
      issues.push({
        id: `flat-${b.bookId}`,
        severity: 'info',
        code: 'FLAT_DISTRIBUTION',
        scope: 'BOOK',
        bookId: b.bookId,
        message: `${b.name}: ${b.duplicateMerges[0]}`,
      });
    }
  }

  const ntDistinctCounts = new Set(
    ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.testament === 'NT').map((b) => b.existingLessonCount),
  );
  if (ntDistinctCounts.size === 1) {
    issues.push({
      id: 'nt-flat-global',
      severity: 'info',
      code: 'FLAT_DISTRIBUTION',
      scope: 'NT',
      message:
        'Distribuição uniforme detectada no NT: todos os 27 livros possuem exatamente 8 lições fixas. Expansão de livros extensos e consolidação de livros de 1 capítulo registradas no plano editorial.',
    });
  }

  return {
    generatedAtIso: new Date().toISOString(),
    totalBooks: ALL_66_BOOKS_CURRICULUM_MATRIX.length,
    otBooksCount: ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.testament === 'AT').length,
    ntBooksCount: ALL_66_BOOKS_CURRICULUM_MATRIX.filter((b) => b.testament === 'NT').length,
    totalLessons: ALL_OT_STUDIES.length + NT_CURRICULUM.length,
    otLessonsCount: ALL_OT_STUDIES.length,
    ntLessonsCount: NT_CURRICULUM.length,
    validRefsCount,
    invalidRefsCount,
    duplicateIdsCount,
    duplicateTitlesCount,
    missingObjectivesCount,
    quizIssuesCount,
    booksBelow75Coverage,
    editorialCounts,
    lessonStatusCounts,
    issues,
    averageCoveragePercent:
      ALL_66_BOOKS_CURRICULUM_MATRIX.length > 0
        ? Math.round(totalCov / ALL_66_BOOKS_CURRICULUM_MATRIX.length)
        : 0,
  };
}
