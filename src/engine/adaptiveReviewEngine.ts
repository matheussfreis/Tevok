/**
 * Tevok Adaptive Review Engine (v0.5.3)
 *
 * Pure, deterministic, unit-testable engine powering the Adaptive Review Center.
 *
 * Strict pedagogical guarantees:
 * 1. NEVER classifies unstudied content as "revisão". Every item in `reviewItems`
 *    comes exclusively from real user learning history (attempts, spaced reviews,
 *    read chapters, studied characters, mastered terms, completed school units,
 *    original words/courses, Christian Formation topics, or unlocked collectibles).
 * 2. Clearly separates unstudied starting recommendations into `learningSuggestions`
 *    ("Sugestões de aprendizado"), never mixing them into pending/recommended reviews.
 * 3. Prioritizes review items transparently by real pedagogical signals:
 *    - `alta`: "Não sei" responses, repeated errors, overdue spaced reviews, or low-accuracy categories.
 *    - `media`: Recently studied items approaching retention decay or unreviewed unlocked collectibles.
 *    - `manutencao`: Consolidated/mastered items kept for periodic retention reinforcement.
 */

import { getMegaQuizBank } from './megaQuizBank';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { ORIGINAL_WORDS } from '../data/advancedData';
import { ALL_FORMATION_TOPICS } from '../data/christianFormationData';
import { NT_CURRICULUM } from '../data/ntCurriculumData';
import { ALL_COLLECTIBLES, normalizeCollectiblesState } from '../data/collectiblesRegistry';
import {
  ALL_GIFT_QUIZ_QUESTIONS,
  GIFT_STUDY_BY_ID,
  GIFT_THEME_BY_ID,
  normalizeGiftsProgress,
} from '../data/giftsThemesData';
import { parseChapterId } from './bibleLibrary';
import { makeStudyActionKey } from '../utils/studyXp';
import type { MainTab, ModuleId, QuizQuestion, TeolearnState } from '../types/teolearn';

export type ReviewStatusBucket = 'recomendados' | 'pendentes' | 'revisados';
export type ReviewPriority = 'alta' | 'media' | 'manutencao';
export type ReviewDomain =
  | 'quizzes'
  | 'biblia'
  | 'escolas'
  | 'personagens'
  | 'termos'
  | 'idiomas'
  | 'formacao_crista'
  | 'colecionaveis'
  | 'dons'
  | 'cursos';

export interface AdaptiveReviewItem {
  id: string;
  title: string;
  subtitle: string;
  domain: ReviewDomain;
  domainLabel: string;
  status: ReviewStatusBucket;
  priority: ReviewPriority;
  reason: string;
  lastContactIso?: string;
  daysSinceContact?: number;
  /** Target module & ID to open directly for deep study/review */
  moduleId?: ModuleId;
  tab?: MainTab;
  targetId?: string;
  /** Optional inline interactive question or flashcard for direct review inside the center */
  inlineQuizQuestionId?: string;
  inlineFlashcard?: {
    front: string;
    back: string;
    reference?: string;
    collectibleId?: string;
  };
}

export interface LearningSuggestionItem {
  id: string;
  title: string;
  subtitle: string;
  reason: string;
  domainLabel: string;
  moduleId?: ModuleId;
  tab?: MainTab;
  targetId?: string;
}

export interface AdaptiveReviewSummary {
  recomendadosCount: number;
  pendentesCount: number;
  revisadosCount: number;
  altaPrioridadeCount: number;
  idkPendingCount: number;
  wrongPendingCount: number;
  totalStudiedPool: number;
  hasRealHistory: boolean;
}

export interface AdaptiveReviewPlan {
  items: AdaptiveReviewItem[];
  byStatus: Record<ReviewStatusBucket, AdaptiveReviewItem[]>;
  learningSuggestions: LearningSuggestionItem[];
  summary: AdaptiveReviewSummary;
  /** Up to 8 interactive items ready for an immediate inline Review Session */
  quickSessionDeck: InlineReviewCard[];
}

export interface InlineReviewCard {
  id: string;
  kind: 'quiz' | 'flashcard';
  domainLabel: string;
  priority: ReviewPriority;
  reason: string;
  title: string;
  question?: QuizQuestion;
  front?: string;
  back?: string;
  reference?: string;
  sourceModuleId?: ModuleId;
  sourceTargetId?: string;
  collectibleId?: string;
}

const DOMAIN_LABELS: Record<ReviewDomain, string> = {
  quizzes: 'Quizzes e Fixação',
  biblia: 'Capítulos Bíblicos',
  escolas: 'Escolas Bíblicas',
  personagens: 'Personagens',
  termos: 'Termos Bíblicos',
  idiomas: 'Idiomas Originais',
  formacao_crista: 'Formação Cristã',
  colecionaveis: 'Colecionáveis',
  dons: 'Dons Espirituais',
  cursos: 'Cursos Ministeriais',
};

const PRIORITY_WEIGHT: Record<ReviewPriority, number> = {
  alta: 0,
  media: 1,
  manutencao: 2,
};

function daysBetween(olderIso: string | undefined, nowMs: number): number | undefined {
  if (!olderIso) return undefined;
  const t = new Date(olderIso).getTime();
  if (Number.isNaN(t)) return undefined;
  return Math.max(0, Math.floor((nowMs - t) / (1000 * 60 * 60 * 24)));
}

export function buildAdaptiveReviewPlan(
  state: TeolearnState,
  nowIso: string = new Date().toISOString(),
): AdaptiveReviewPlan {
  const nowMs = Number.isNaN(new Date(nowIso).getTime()) ? Date.now() : new Date(nowIso).getTime();
  const items: AdaptiveReviewItem[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (item: AdaptiveReviewItem) => {
    if (seenIds.has(item.id)) return;
    seenIds.add(item.id);
    items.push(item);
  };

  const questionById = new Map<string, QuizQuestion>([
    ...getMegaQuizBank().map((q): [string, QuizQuestion] => [q.id, q]),
    ...ALL_GIFT_QUIZ_QUESTIONS.map((q): [string, QuizQuestion] => [q.id, q]),
  ]);
  const termByNorm = new Map(GLOSSARY_TERMS.map((t) => [t.term.toLowerCase(), t]));
  const charById = new Map(BIBLICAL_CHARACTERS.map((c) => [c.id, c]));
  const ntLessonById = new Map(NT_CURRICULUM.map((l) => [l.id, l]));
  const formationById = new Map(ALL_FORMATION_TOPICS.map((t) => [t.id, t]));
  const collectibleById = new Map(ALL_COLLECTIBLES.map((c) => [c.id, c]));

  let idkPendingCount = 0;
  let wrongPendingCount = 0;

  // 1. Spaced review items (from real quiz errors, "Não sei", and completed units)
  for (const rev of state.reviews ?? []) {
    const dueMs = new Date(rev.dueAt).getTime();
    const isDue = Number.isNaN(dueMs) ? true : dueMs <= nowMs;
    const daysSince = daysBetween(rev.lastReviewedAt, nowMs);

    if (rev.itemType === 'question') {
      const q = questionById.get(rev.refId);
      const isIdk = rev.reason === 'idk' && !rev.mastered;
      const isWrong = rev.reason === 'wrong' && !rev.mastered;
      if (isIdk) idkPendingCount += 1;
      if (isWrong) wrongPendingCount += 1;

      const status: ReviewStatusBucket = rev.mastered
        ? 'revisados'
        : isDue || isIdk
        ? 'recomendados'
        : 'pendentes';

      const priority: ReviewPriority = rev.mastered
        ? 'manutencao'
        : isIdk || isWrong
        ? 'alta'
        : 'media';

      const reason = rev.mastered
        ? rev.learnedFromIdk
          ? 'Dúvida de “Não sei” consolidada — manutenção periódica.'
          : 'Revisão dominada — reforço opcional de longo prazo.'
        : isIdk
        ? 'Você marcou “Não sei” — alta prioridade para consolidar.'
        : isWrong
        ? 'Erro anterior registrado — revise para firmar a resposta correta.'
        : isDue
        ? 'Ciclo de revisão espaçada vencido hoje.'
        : 'Agendada no seu ciclo de revisão espaçada.';

      pushUnique({
        id: `rev-q:${rev.refId}`,
        title: q ? q.prompt : rev.title,
        subtitle: `${rev.category}${q?.reference ? ` · ${q.reference}` : ''}`,
        domain: 'quizzes',
        domainLabel: DOMAIN_LABELS.quizzes,
        status,
        priority,
        reason,
        lastContactIso: rev.lastReviewedAt,
        daysSinceContact: daysSince,
        tab: 'desafios',
        moduleId: 'quizzes',
        targetId: 'review',
        inlineQuizQuestionId: q ? q.id : undefined,
      });
    } else if (rev.itemType === 'unit') {
      const status: ReviewStatusBucket = rev.mastered
        ? 'revisados'
        : isDue
        ? 'recomendados'
        : 'pendentes';
      pushUnique({
        id: `rev-u:${rev.refId}`,
        title: rev.title,
        subtitle: rev.category,
        domain: 'escolas',
        domainLabel: DOMAIN_LABELS.escolas,
        status,
        priority: rev.mastered ? 'manutencao' : isDue ? 'media' : 'manutencao',
        reason: rev.mastered
          ? 'Estudo revisado e consolidado.'
          : isDue
          ? 'Estudo concluído pronto para revisão de retenção.'
          : 'Revisão espaçada agendada após conclusão.',
        lastContactIso: rev.lastReviewedAt,
        daysSinceContact: daysSince,
        moduleId: rev.refId.startsWith('nt-') ? 'escola_nt' : 'escola',
        targetId: rev.refId,
      });
    }
  }

  // 1b. Direct attempts with wrong/"Não sei" not yet in state.reviews (defensive coverage)
  const latestOutcomeByQuestion = new Map<string, { outcome: string; timestamp: string; category: string }>();
  for (const att of state.attempts ?? []) {
    const prev = latestOutcomeByQuestion.get(att.questionId);
    if (!prev || att.timestamp >= prev.timestamp) {
      latestOutcomeByQuestion.set(att.questionId, {
        outcome: att.outcome,
        timestamp: att.timestamp,
        category: att.category,
      });
    }
  }
  for (const [qId, info] of latestOutcomeByQuestion.entries()) {
    if (seenIds.has(`rev-q:${qId}`)) continue;
    if (info.outcome === 'wrong' || info.outcome === 'idk') {
      const q = questionById.get(qId);
      if (info.outcome === 'idk') idkPendingCount += 1;
      else wrongPendingCount += 1;
      pushUnique({
        id: `rev-q:${qId}`,
        title: q ? q.prompt : `Questão de ${info.category}`,
        subtitle: `${info.category}${q?.reference ? ` · ${q.reference}` : ''}`,
        domain: 'quizzes',
        domainLabel: DOMAIN_LABELS.quizzes,
        status: 'recomendados',
        priority: 'alta',
        reason:
          info.outcome === 'idk'
            ? 'Marcada como “Não sei” na última tentativa.'
            : 'Última resposta incorreta — vale revisar agora.',
        lastContactIso: info.timestamp,
        daysSinceContact: daysBetween(info.timestamp, nowMs),
        tab: 'desafios',
        moduleId: 'quizzes',
        targetId: 'review',
        inlineQuizQuestionId: q ? q.id : undefined,
      });
    }
  }

  // 2. Christian Formation studied / in-progress topics
  const formation = state.christianFormationProgress;
  if (formation) {
    const topicStates = formation.topicStates ?? {};
    for (const [topicId, entry] of Object.entries(topicStates)) {
      const topic = formationById.get(topicId);
      if (!topic) continue;
      if (entry.status === 'in_progress' || entry.status === 'paused') {
        pushUnique({
          id: `form-active:${topicId}`,
          title: topic.title,
          subtitle: `Formação Cristã · Etapa ${(entry.currentStep ?? 0) + 1} de ${entry.totalSteps ?? 5}`,
          domain: 'formacao_crista',
          domainLabel: DOMAIN_LABELS.formacao_crista,
          status: 'recomendados',
          priority: 'alta',
          reason:
            entry.status === 'paused'
              ? 'Estudo pausado antes da conclusão — retome de onde parou.'
              : 'Estudo em andamento na Formação Cristã.',
          lastContactIso: entry.updatedAtIso,
          daysSinceContact: daysBetween(entry.updatedAtIso, nowMs),
          moduleId: 'formacao_crista',
          targetId: topicId,
        });
      }
    }
    for (const topicId of formation.completedTopicIds ?? []) {
      const topic = formationById.get(topicId);
      if (!topic) continue;
      const entry = topicStates[topicId];
      const days = daysBetween(entry?.completedAtIso ?? entry?.updatedAtIso, nowMs);
      const needsRefresh = typeof days === 'number' && days >= 7;
      const primaryRef = topic.biblicalFoundation.references[0]?.reference ?? 'Escrituras';
      pushUnique({
        id: `form-done:${topicId}`,
        title: topic.title,
        subtitle: `Formação Cristã · ${primaryRef}`,
        domain: 'formacao_crista',
        domainLabel: DOMAIN_LABELS.formacao_crista,
        status: needsRefresh ? 'pendentes' : 'revisados',
        priority: needsRefresh ? 'media' : 'manutencao',
        reason: needsRefresh
          ? `Concluído há ${days} dias — revisite a aplicação prática.`
          : 'Tema concluído na Formação Cristã.',
        lastContactIso: entry?.completedAtIso ?? entry?.updatedAtIso,
        daysSinceContact: days,
        moduleId: 'formacao_crista',
        targetId: topicId,
        inlineFlashcard: {
          front: `Qual é o foco bíblico de "${topic.title}" na Formação Cristã?`,
          back: topic.shortSummary,
          reference: primaryRef,
        },
      });
    }
  }

  // 3. Studied Bible Chapters (from readChapterIds + readingHistory timestamps)
  const historyDateByChapter = new Map<string, string>();
  for (const h of state.readingHistory ?? []) {
    if (!historyDateByChapter.has(h.chapterId)) {
      historyDateByChapter.set(h.chapterId, h.visitedAt);
    }
  }
  const readChaptersSlice = [...(state.readChapterIds ?? [])].slice(-12).reverse();
  for (const chId of readChaptersSlice) {
    const parsed = parseChapterId(chId);
    const visitedAt = historyDateByChapter.get(chId);
    const days = daysBetween(visitedAt, nowMs);
    const needsRefresh = typeof days === 'number' && days >= 5;
    pushUnique({
      id: `bible:${chId}`,
      title: `${parsed.book.name} ${parsed.chapter}`,
      subtitle: `${parsed.book.testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento'} · ${parsed.book.group}`,
      domain: 'biblia',
      domainLabel: DOMAIN_LABELS.biblia,
      status: needsRefresh ? 'pendentes' : 'revisados',
      priority: needsRefresh ? 'media' : 'manutencao',
      reason: needsRefresh
        ? `Capítulo lido há ${days} dias — vale reler para fixar o contexto.`
        : 'Capítulo já lido — disponível para releitura rápida.',
      lastContactIso: visitedAt,
      daysSinceContact: days,
      tab: 'biblia',
      moduleId: 'biblia',
      targetId: chId,
    });
  }

  // 4. Completed Bible School lessons (not already in spaced reviews)
  for (const unitId of [...(state.completedUnitIds ?? [])].slice(-10).reverse()) {
    if (seenIds.has(`rev-u:${unitId}`)) continue;
    const nt = ntLessonById.get(unitId);
    if (!nt) continue;
    pushUnique({
      id: `school:${unitId}`,
      title: `${nt.bookName} — ${nt.title}`,
      subtitle: `Escola Bíblica NT · ${nt.chapterId}`,
      domain: 'escolas',
      domainLabel: DOMAIN_LABELS.escolas,
      status: 'revisados',
      priority: 'manutencao',
      reason: 'Lição concluída na Escola Bíblica — pronta para revisão quando desejar.',
      moduleId: 'escola_nt',
      targetId: unitId,
    });
  }

  // 5. Mastered Terms (studied terms only!)
  for (const rawTerm of [...(state.masteredTermIds ?? [])].slice(-10).reverse()) {
    const entry = termByNorm.get(rawTerm.toLowerCase()) ?? GLOSSARY_TERMS.find((g) => g.term === rawTerm);
    if (!entry) continue;
    pushUnique({
      id: `term:${entry.term}`,
      title: entry.term,
      subtitle: entry.category ?? 'Termo Bíblico',
      domain: 'termos',
      domainLabel: DOMAIN_LABELS.termos,
      status: 'revisados',
      priority: 'manutencao',
      reason: 'Termo já estudado no Glossário — revise a definição com flashcard.',
      moduleId: 'termos',
      targetId: entry.term,
      inlineFlashcard: {
        front: `O que significa "${entry.term}" nas Escrituras?`,
        back: entry.shortDef,
        reference: entry.biblicalExample,
      },
    });
  }

  // 6. Studied Characters (studied characters only!)
  for (const charId of [...(state.studiedCharacterIds ?? [])].slice(-8).reverse()) {
    const ch = charById.get(charId);
    if (!ch) continue;
    pushUnique({
      id: `char:${ch.id}`,
      title: ch.name,
      subtitle: `${ch.testament} · ${ch.epithet}`,
      domain: 'personagens',
      domainLabel: DOMAIN_LABELS.personagens,
      status: 'revisados',
      priority: 'manutencao',
      reason: 'Personagem estudado — revisite sua trajetória e lições bíblicas.',
      moduleId: 'personagens',
      targetId: ch.id,
      inlineFlashcard: {
        front: `Qual é o papel bíblico principal de ${ch.name}?`,
        back: `${ch.epithet}. ${ch.summary}`,
        reference: ch.keyRefs,
      },
    });
  }

  // 7. Studied Original Languages words (from rewardedActionIds)
  const rewardedSet = new Set(state.rewardedActionIds ?? []);
  for (const w of ORIGINAL_WORDS) {
    const key = makeStudyActionKey('original_word', w.id);
    if (!rewardedSet.has(key)) continue;
    pushUnique({
      id: `lang-word:${w.id}`,
      title: `${w.original} (${w.transliteration})`,
      subtitle: `${w.language} · ${w.occurrences}`,
      domain: 'idiomas',
      domainLabel: DOMAIN_LABELS.idiomas,
      status: 'pendentes',
      priority: 'media',
      reason: 'Termo em idioma original já estudado — ótimo para reforçar transliteração e sentido.',
      moduleId: 'idiomas',
      targetId: w.id,
      inlineFlashcard: {
        front: `Qual o idioma e sentido de ${w.original} (${w.transliteration})?`,
        back: `${w.language}: ${w.meaning}`,
        reference: w.example,
      },
    });
  }

  // 8. Unlocked Collectibles (strictly unlocked items — NEVER locked items!)
  const collectibles = normalizeCollectiblesState(state.collectiblesData);
  const reviewedCollectibles = new Set(collectibles.reviewedIds);
  for (const cId of collectibles.unlockedIds.slice(-12).reverse()) {
    const item = collectibleById.get(cId);
    if (!item) continue;
    const isReviewed = reviewedCollectibles.has(cId);
    pushUnique({
      id: `col:${cId}`,
      title: item.title,
      subtitle: `${item.subCategory} · Colecionável desbloqueado`,
      domain: 'colecionaveis',
      domainLabel: DOMAIN_LABELS.colecionaveis,
      status: isReviewed ? 'revisados' : 'pendentes',
      priority: isReviewed ? 'manutencao' : 'media',
      reason: isReviewed
        ? 'Colecionável revisado — disponível para reforço rápido.'
        : 'Desbloqueado recentemente e ainda não revisado.',
      moduleId: 'colecionaveis',
      targetId: cId,
      inlineFlashcard: {
        front: item.front,
        back: item.back,
        reference: item.reference,
        collectibleId: item.id,
      },
    });
  }

  // 9. Studied & In-Progress Spiritual Gifts (strictly from real user study history!)
  const giftsProg = normalizeGiftsProgress(state.giftsProgress, state.rewardedActionIds);
  const studiedGiftEntries = Object.entries(giftsProg.byGiftId);
  for (const [giftId, entry] of studiedGiftEntries) {
    const gift = GIFT_STUDY_BY_ID.get(giftId);
    if (!gift) continue;
    const theme = GIFT_THEME_BY_ID.get(gift.themeId);
    const days = daysBetween(entry.completedAtIso ?? entry.updatedAtIso, nowMs);
    if (entry.status === 'in_progress') {
      pushUnique({
        id: `gift-active:${giftId}`,
        title: gift.name,
        subtitle: `${theme?.shortTitle ?? 'Dons Espirituais'} · Etapa ${entry.currentStep + 1} de 7`,
        domain: 'dons',
        domainLabel: DOMAIN_LABELS.dons,
        status: 'recomendados',
        priority: 'alta',
        reason: 'Estudo de dom espiritual em andamento — retome exatamente de onde parou.',
        lastContactIso: entry.updatedAtIso,
        daysSinceContact: days,
        moduleId: 'dons',
        targetId: gift.id,
      });
    } else if (entry.status === 'completed') {
      const needsRefresh = typeof days === 'number' && days >= 7;
      pushUnique({
        id: `gift-done:${giftId}`,
        title: gift.name,
        subtitle: `${theme?.shortTitle ?? 'Dons Espirituais'} · ${gift.shortReference}`,
        domain: 'dons',
        domainLabel: DOMAIN_LABELS.dons,
        status: needsRefresh ? 'pendentes' : 'revisados',
        priority: needsRefresh ? 'media' : 'manutencao',
        reason: needsRefresh
          ? `Concluído há ${days} dias — revisite a fundamentação bíblica e o discernimento.`
          : 'Dom espiritual concluído — disponível para revisão rápida com flashcard.',
        lastContactIso: entry.completedAtIso ?? entry.updatedAtIso,
        daysSinceContact: days,
        moduleId: 'dons',
        targetId: gift.id,
        inlineFlashcard: {
          front: `Qual é o propósito bíblico de "${gift.name}" (${gift.shortReference})?`,
          back: `${gift.step1Knowing.whatIs} ${gift.step1Knowing.purpose}`,
          reference: gift.shortReference,
        },
      });
    }
  }

  // Sort items: priority (alta -> media -> manutencao), then daysSinceContact desc
  items.sort((a, b) => {
    if (PRIORITY_WEIGHT[a.priority] !== PRIORITY_WEIGHT[b.priority]) {
      return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    }
    return (b.daysSinceContact ?? 0) - (a.daysSinceContact ?? 0);
  });

  const byStatus: Record<ReviewStatusBucket, AdaptiveReviewItem[]> = {
    recomendados: items.filter((i) => i.status === 'recomendados'),
    pendentes: items.filter((i) => i.status === 'pendentes'),
    revisados: items.filter((i) => i.status === 'revisados'),
  };

  // Build separate "Sugestões de aprendizado" strictly from UNSTUDIED content
  const learningSuggestions: LearningSuggestionItem[] = [];
  const readSet = new Set(state.readChapterIds ?? []);
  const doneFormationSet = new Set(formation?.completedTopicIds ?? []);

  if (!readSet.has('jhn-1')) {
    learningSuggestions.push({
      id: 'sug-jhn-1',
      title: 'Ler João 1 — O Verbo que se fez carne',
      subtitle: 'Novo Testamento · Ponto de partida recomendado',
      reason: 'Você ainda não estudou este capítulo — excelente primeiro passo antes de revisar.',
      domainLabel: 'Bíblia',
      tab: 'biblia',
      moduleId: 'biblia',
      targetId: 'jhn-1',
    });
  }
  if (!doneFormationSet.has('amor')) {
    learningSuggestions.push({
      id: 'sug-form-amor',
      title: 'Iniciar Formação Cristã: Amor',
      subtitle: 'Caráter Cristão · 5 etapas guiadas',
      reason: 'Conteúdo novo para construir base prática que depois entrará no seu ciclo de revisão.',
      domainLabel: 'Formação Cristã',
      moduleId: 'formacao_crista',
      targetId: 'amor',
    });
  }
  if ((state.attempts ?? []).length === 0) {
    learningSuggestions.push({
      id: 'sug-quiz-hub',
      title: 'Fazer um primeiro Quiz bíblico',
      subtitle: 'Desafios · Mapeamento de retenção',
      reason: 'Responder algumas questões permite ao algoritmo identificar dúvidas e erros reais.',
      domainLabel: 'Quizzes',
      tab: 'desafios',
      moduleId: 'quizzes',
    });
  }
  if (!Array.from(rewardedSet).some((k) => k.startsWith('study:language_stage:'))) {
    learningSuggestions.push({
      id: 'sug-idiomas',
      title: 'Explorar Idiomas Originais (Hebraico, Aramaico e Grego)',
      subtitle: 'Trilha Iniciante · Alfabetos e vocabulário',
      reason: 'Novo conteúdo formativo para aprofundar a leitura fiel do texto bíblico.',
      domainLabel: 'Idiomas Originais',
      moduleId: 'idiomas',
    });
  }
  if (!Array.from(rewardedSet).some((k) => k.startsWith('study:preacher_stage:'))) {
    learningSuggestions.push({
      id: 'sug-pregador',
      title: 'Conhecer o Curso do Pregador (10 etapas)',
      subtitle: 'Formação Bíblica e Homilética',
      reason: 'Conteúdo ainda não iniciado para estruturar mensagens fiéis às Escrituras.',
      domainLabel: 'Escola do Pregador',
      moduleId: 'pregador',
    });
  }

  // Build Quick Inline Review Session Deck (only from real studied/errored items!)
  const quickSessionDeck: InlineReviewCard[] = [];
  const deckCandidates = [...byStatus.recomendados, ...byStatus.pendentes, ...byStatus.revisados];
  for (const item of deckCandidates) {
    if (quickSessionDeck.length >= 8) break;
    if (item.inlineQuizQuestionId) {
      const q = questionById.get(item.inlineQuizQuestionId);
      if (q) {
        quickSessionDeck.push({
          id: `deck-${item.id}`,
          kind: 'quiz',
          domainLabel: item.domainLabel,
          priority: item.priority,
          reason: item.reason,
          title: item.title,
          question: q,
          sourceModuleId: item.moduleId,
          sourceTargetId: item.targetId,
        });
      }
    } else if (item.inlineFlashcard) {
      quickSessionDeck.push({
        id: `deck-${item.id}`,
        kind: 'flashcard',
        domainLabel: item.domainLabel,
        priority: item.priority,
        reason: item.reason,
        title: item.title,
        front: item.inlineFlashcard.front,
        back: item.inlineFlashcard.back,
        reference: item.inlineFlashcard.reference,
        sourceModuleId: item.moduleId,
        sourceTargetId: item.targetId,
        collectibleId: item.inlineFlashcard.collectibleId,
      });
    }
  }

  const totalStudiedPool =
    (state.readChapterIds?.length ?? 0) +
    (state.completedUnitIds?.length ?? 0) +
    (state.attempts?.length ?? 0) +
    (state.studiedCharacterIds?.length ?? 0) +
    (state.masteredTermIds?.length ?? 0) +
    (formation?.completedTopicIds?.length ?? 0) +
    studiedGiftEntries.length +
    collectibles.unlockedIds.length;

  return {
    items,
    byStatus,
    learningSuggestions: learningSuggestions.slice(0, 4),
    summary: {
      recomendadosCount: byStatus.recomendados.length,
      pendentesCount: byStatus.pendentes.length,
      revisadosCount: byStatus.revisados.length,
      altaPrioridadeCount: items.filter((i) => i.priority === 'alta').length,
      idkPendingCount,
      wrongPendingCount,
      totalStudiedPool,
      hasRealHistory: items.length > 0,
    },
    quickSessionDeck,
  };
}
