import {
  ALL_ACHIEVEMENTS,
  getAchievementProgress,
} from '../data/achievementsData';
import { ATLAS_LOCATIONS } from '../data/atlasData';
import { BOOKS_INFO } from '../data/booksData';
import {
  FORMATION_JOURNEY_BY_ID,
  FORMATION_JOURNEYS,
  FORMATION_TOPIC_BY_ID,
  getJourneyProgress,
  getRecommendedFormationStep,
  normalizeFormationProgress,
} from '../data/christianFormationData';
import {
  COLLECTIBLES_BY_ID,
  getCollectiblesStats,
  normalizeCollectiblesState,
} from '../data/collectiblesRegistry';
import { MESSAGE_PERSPECTIVES } from '../data/messagePerspectivesData';
import { getNextNTLesson, NT_CURRICULUM } from '../data/ntCurriculumData';
import { shouldShowReligiousUpdateInvite } from '../data/religiousTraditionsData';
import { evaluateRankProgress } from './adaptiveEngine';
import { evaluateDailyGoalsProgress } from './dailyGoals';
import {
  isWithinQuietHours,
  NOTIFICATION_CATEGORY_META,
  sanitizeNotificationPreferences,
} from './notificationPrefs';
import { getTodayDateStr } from './storage';
import { getCachedPublicAppConfig } from '../services/adminConfigService';
import {
  MainTab,
  ModuleId,
  NotificationPreferences,
  SmartNotificationGroupCategory,
  TeolearnState,
} from '../types/teolearn';

export type SmartNotificationCategory =
  | 'evolution'
  | 'next_lesson'
  | 'incomplete'
  | 'review'
  | 'daily'
  | 'prayer'
  | 'achievement'
  | 'perspectives'
  | 'books'
  | 'atlas'
  | 'ministry'
  | 'formation'
  | 'collectible'
  | 'release';

export type SmartNotificationPriority = 'high' | 'medium' | 'low';

export interface SmartNotification {
  id: string;
  category: SmartNotificationCategory;
  groupCategory: SmartNotificationGroupCategory;
  groupLabel: string;
  priority: SmartNotificationPriority;
  title: string;
  message: string;
  actionLabel: string;
  targetTab?: MainTab;
  targetModule?: ModuleId;
  targetId?: string;
  read: boolean;
}

const GROUP_LABEL_MAP: Record<SmartNotificationGroupCategory, string> = Object.fromEntries(
  NOTIFICATION_CATEGORY_META.map((m) => [m.id, m.label]),
) as Record<SmartNotificationGroupCategory, string>;

const PRIORITY_WEIGHT: Record<SmartNotificationPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export interface BuildNotificationsOptions {
  todayStr?: string;
  now?: Date;
  disabledCategories?: string[];
  profileLoaded?: boolean;
}

export function buildSmartNotifications(
  state: TeolearnState,
  options?: BuildNotificationsOptions,
): SmartNotification[] {
  const prefs: NotificationPreferences = sanitizeNotificationPreferences(
    state.preferences?.notificationSettings,
  );

  if (!prefs.enabled) {
    return [];
  }

  const globalDisabledSet = new Set(
    options?.disabledCategories ?? getCachedPublicAppConfig().disabledNotificationCategories ?? [],
  );

  const readSet = new Set(state.readNotificationIds ?? []);
  const items: SmartNotification[] = [];
  const seenIds = new Set<string>();
  const today = options?.todayStr ?? getTodayDateStr(options?.now);
  const level = evaluateRankProgress(state);

  const push = (
    n: Omit<SmartNotification, 'read' | 'groupLabel'>,
  ) => {
    if (seenIds.has(n.id)) return;
    if (globalDisabledSet.has(n.groupCategory)) return;
    if (!prefs.categories[n.groupCategory]) return;
    if (prefs.frequency === 'essencial' && n.priority === 'low') return;
    seenIds.add(n.id);
    items.push({
      ...n,
      groupLabel: GROUP_LABEL_MAP[n.groupCategory] ?? 'Geral',
      read: readSet.has(n.id),
    });
  };

  // =========================================================================
  // 1. TAREFAS DIÁRIAS (sem notificar itens já concluídos ou gerar ruído)
  // =========================================================================
  const dailyEval = evaluateDailyGoalsProgress(state, today);
  const pendingTasks = dailyEval.enabledItems.filter((item) => !item.completed);
  if (pendingTasks.length > 0) {
    const nextTask = pendingTasks[0];
    const targetModule: ModuleId | undefined =
      nextTask.actionTarget.type === 'module'
        ? nextTask.actionTarget.moduleId
        : nextTask.actionTarget.type === 'bible'
        ? 'biblia'
        : 'quizzes';
    const targetTab: MainTab | undefined =
      nextTask.actionTarget.type === 'tab' ? nextTask.actionTarget.tab : undefined;
    const targetId = nextTask.id === 'quizzes' ? 'daily' : undefined;

    push({
      id: `notif-daily-tasks-${today}-${dailyEval.completedCount}-${dailyEval.totalCount}`,
      category: nextTask.id === 'oracao' ? 'prayer' : 'daily',
      groupCategory: 'tarefas_diarias',
      priority: 'high',
      title: `Tarefas de hoje: ${dailyEval.completedCount} de ${dailyEval.totalCount}`,
      message: `Próxima atividade sugerida: ${nextTask.label}.`,
      actionLabel: `Ir para ${nextTask.shortLabel}`,
      targetTab,
      targetModule,
      targetId,
    });
  } else if (dailyEval.totalCount > 0) {
    push({
      id: `notif-daily-done-${today}`,
      category: 'daily',
      groupCategory: 'tarefas_diarias',
      priority: 'low',
      title: 'Rotina diária concluída!',
      message: `Você completou todas as ${dailyEval.totalCount} metas configuradas para hoje.`,
      actionLabel: 'Ver no Início',
      targetTab: 'inicio',
    });
  }

  // =========================================================================
  // 2. FORMAÇÃO CRISTÃ (jornadas em andamento, desafios práticos, novos temas)
  // =========================================================================
  const fcProgress = normalizeFormationProgress(state.christianFormationProgress);
  const completedTopicSet = new Set(fcProgress.completedTopicIds);
  const completedChallengeSet = new Set(fcProgress.completedChallengeIds);

  // 2a. Jornada iniciada e ainda em andamento (interrompida / aberta)
  const pausedJourneySummary = fcProgress.startedJourneyIds
    .filter((jid) => !fcProgress.completedJourneyIds.includes(jid))
    .map((jid) => {
      const journey = FORMATION_JOURNEY_BY_ID.get(jid);
      return journey ? getJourneyProgress(journey, fcProgress) : null;
    })
    .find((summary) => summary && !summary.isCompleted && summary.nextTopic);

  if (pausedJourneySummary && pausedJourneySummary.nextTopic) {
    push({
      id: `notif-fc-journey-${pausedJourneySummary.journey.id}-${pausedJourneySummary.completedCount}`,
      category: 'formation',
      groupCategory: 'formacao',
      priority: 'high',
      title: `Retomar: ${pausedJourneySummary.journey.title}`,
      message: `${pausedJourneySummary.completedCount}/${pausedJourneySummary.totalCount} temas concluídos · Próximo: ${pausedJourneySummary.nextTopic.title}.`,
      actionLabel: 'Continuar jornada',
      targetModule: 'formacao_crista',
      targetId: pausedJourneySummary.nextTopic.id,
    });
  } else if (fcProgress.completedTopicIds.length === 0) {
    const rec = getRecommendedFormationStep(fcProgress);
    push({
      id: 'notif-fc-welcome-start',
      category: 'formation',
      groupCategory: 'formacao',
      priority: 'medium',
      title: 'Formação Cristã disponível',
      message: `${FORMATION_JOURNEYS.length} jornadas bíblicas práticas para caráter, relacionamentos e maturidade.`,
      actionLabel: 'Explorar Formação',
      targetModule: 'formacao_crista',
      targetId: rec.topic.id,
    });
  }

  // 2b. Desafio prático pendente em tópico já estudado
  const topicWithPendingChallenge = fcProgress.completedTopicIds
    .map((tid) => FORMATION_TOPIC_BY_ID.get(tid))
    .find(
      (topic) =>
        topic && !completedChallengeSet.has(topic.practicalExercise.challengeId),
    );

  if (topicWithPendingChallenge) {
    push({
      id: `notif-fc-challenge-${topicWithPendingChallenge.id}`,
      category: 'formation',
      groupCategory: 'formacao',
      priority: 'medium',
      title: 'Exercício prático pendente',
      message: `Conclua a prática de “${topicWithPendingChallenge.title}” para consolidar seu aprendizado.`,
      actionLabel: 'Registrar prática',
      targetModule: 'formacao_crista',
      targetId: topicWithPendingChallenge.id,
    });
  }

  // 2c. Afinidades de Serviço disponíveis se usuário ainda não respondeu
  const answeredGiftsCount = Object.keys(state.giftAssessmentAnswers ?? {}).length;
  if (answeredGiftsCount === 0 && fcProgress.completedTopicIds.length >= 1) {
    push({
      id: 'notif-fc-service-affinity-intro',
      category: 'formation',
      groupCategory: 'formacao',
      priority: 'low',
      title: 'Mapeie suas afinidades de serviço',
      message: 'Descubra áreas em que você gosta de servir dentro da Formação Cristã (sem rótulos diagnósticos).',
      actionLabel: 'Abrir Afinidades',
      targetModule: 'formacao_crista',
      targetId: 'tab:afinidades',
    });
  }

  // =========================================================================
  // 3. COLECIONÁVEIS (itens recém-desbloqueados e revisão leve)
  // =========================================================================
  const colState = normalizeCollectiblesState(state.collectiblesData);
  const colStats = getCollectiblesStats(colState);
  const recentUnreviewedToday = colState.recentUnlocks.find(
    (u) =>
      u.unlockedAt?.slice(0, 10) === today &&
      !colState.reviewedIds.includes(u.id) &&
      COLLECTIBLES_BY_ID.has(u.id),
  );

  if (recentUnreviewedToday) {
    const colItem = COLLECTIBLES_BY_ID.get(recentUnreviewedToday.id);
    if (colItem) {
      push({
        id: `notif-col-unlock-${colItem.id}-${today}`,
        category: 'collectible',
        groupCategory: 'colecionaveis',
        priority: 'medium',
        title: `Novo colecionável: ${colItem.title}`,
        message: 'Desbloqueado na sua leitura hoje. Abra para revisar quando quiser.',
        actionLabel: 'Ver em Colecionáveis',
        targetModule: 'colecionaveis',
        targetId: colItem.id,
      });
    }
  } else if (colStats.unlockedCount > colStats.reviewedCount) {
    const toReview = colStats.unlockedCount - colStats.reviewedCount;
    push({
      id: `notif-col-review-${toReview}`,
      category: 'collectible',
      groupCategory: 'colecionaveis',
      priority: 'low',
      title: `${toReview} ${toReview === 1 ? 'colecionável aguarda' : 'colecionáveis aguardam'} revisão`,
      message: `Seu acervo tem ${colStats.unlockedCount} itens desbloqueados (${colStats.reviewedCount} revisados).`,
      actionLabel: 'Abrir Colecionáveis',
      targetModule: 'colecionaveis',
    });
  }

  // =========================================================================
  // 4. CONQUISTAS (desbloqueios de hoje + próxima meta próxima de completar)
  // =========================================================================
  const unlockedDates = state.achievementUnlockDates ?? {};
  const unlockedTodayIds = state.unlockedAchievementIds.filter(
    (id) => unlockedDates[id] === today,
  );
  if (unlockedTodayIds.length > 0) {
    const latestId = unlockedTodayIds[unlockedTodayIds.length - 1];
    const def = ALL_ACHIEVEMENTS.find((a) => a.id === latestId);
    if (def) {
      push({
        id: `notif-ach-unlocked-${def.id}-${today}`,
        category: 'achievement',
        groupCategory: 'conquistas',
        priority: 'medium',
        title: `Conquista desbloqueada: ${def.title}`,
        message: `${def.description} (+${def.xpReward} XP)`,
        actionLabel: 'Ver detalhes',
        targetModule: 'conquistas',
        targetId: def.id,
      });
    }
  } else {
    const unlockedSet = new Set(state.unlockedAchievementIds);
    const nearGoal = ALL_ACHIEVEMENTS.filter(
      (a) => !unlockedSet.has(a.id) && a.category !== 'Comunidade & Evolução',
    )
      .map((a) => ({ def: a, prog: getAchievementProgress(a.id, state) }))
      .filter((x) => x.prog && x.prog.percent >= 65 && x.prog.percent < 100)
      .sort((a, b) => (b.prog?.percent ?? 0) - (a.prog?.percent ?? 0))[0];

    if (nearGoal && nearGoal.prog) {
      push({
        id: `notif-ach-near-${nearGoal.def.id}-${nearGoal.prog.current}`,
        category: 'achievement',
        groupCategory: 'conquistas',
        priority: 'low',
        title: `Perto da medalha: ${nearGoal.def.title}`,
        message: `${nearGoal.prog.current} de ${nearGoal.prog.target} (${nearGoal.prog.percent}%) — ${nearGoal.def.criteriaLabel}.`,
        actionLabel: 'Abrir Conquistas',
        targetModule: 'conquistas',
        targetId: nearGoal.def.id,
      });
    }
  }

  // =========================================================================
  // 5. REVISÃO E PONTOS FRACOS
  // =========================================================================
  const pendingReviews = state.reviews.filter((r) => !r.mastered).length;
  if (pendingReviews > 0) {
    push({
      id: `notif-review-${pendingReviews}`,
      category: 'review',
      groupCategory: 'revisao',
      priority: pendingReviews >= 5 ? 'high' : 'medium',
      title: `${pendingReviews} ${pendingReviews === 1 ? 'ponto' : 'pontos'} para revisar`,
      message: 'Retome suas dúvidas em um Teste de Fixação curto para fortalecer a memória.',
      actionLabel: 'Revisar agora',
      targetModule: 'revisao',
    });
  }

  // =========================================================================
  // 6. ESTUDOS RECOMENDADOS (sem repetir itens já concluídos)
  // =========================================================================
  const nextNT = getNextNTLesson(state.completedUnitIds);
  const completedNT = NT_CURRICULUM.filter((l) => state.completedUnitIds.includes(l.id)).length;
  if (completedNT < NT_CURRICULUM.length) {
    push({
      id: `notif-nt-${nextNT.id}`,
      category: 'next_lesson',
      groupCategory: 'estudos',
      priority: 'medium',
      title: `Próxima aula: ${nextNT.bookName}`,
      message: `${nextNT.title} está pronta para estudo (${completedNT}/${NT_CURRICULUM.length} do NT).`,
      actionLabel: `Estudar ${nextNT.bookName}`,
      targetModule: 'escola',
      targetId: nextNT.id,
    });
  }

  if (level.blockedByMastery && level.unmetNextRankGates.length > 0) {
    push({
      id: `notif-gate-${level.fullTitle}-${level.unmetNextRankGates.length}`,
      category: 'evolution',
      groupCategory: 'estudos',
      priority: 'low',
      title: 'Meta para o próximo rank',
      message: `Falta cumprir: ${level.unmetNextRankGates[0].label}.`,
      actionLabel: 'Ver trilha',
      targetModule: 'trilha',
    });
  }

  const atlasVisited = state.atlasVisitedPlaceIds?.length ?? 0;
  if (atlasVisited < 3) {
    push({
      id: `notif-atlas-${atlasVisited}`,
      category: 'atlas',
      groupCategory: 'estudos',
      priority: 'low',
      title: 'Explore o Atlas Bíblico',
      message: `${ATLAS_LOCATIONS.length} locais históricos com rotas e contexto bíblico.`,
      actionLabel: 'Abrir Atlas',
      targetModule: 'atlas',
    });
  }

  const studiedBooks = state.studiedBookIds?.length ?? 0;
  if (studiedBooks < 5 && BOOKS_INFO.length > 0) {
    push({
      id: `notif-books-${studiedBooks}`,
      category: 'books',
      groupCategory: 'estudos',
      priority: 'low',
      title: 'Panorama dos 66 livros',
      message: 'Conheça autor, época e mensagem central antes de estudar um novo livro.',
      actionLabel: 'Abrir Livros',
      targetModule: 'livros',
    });
  }

  const exploredPersp = state.exploredPerspectiveIds?.length ?? 0;
  if (exploredPersp === 0 && MESSAGE_PERSPECTIVES.length > 0) {
    push({
      id: 'notif-persp-start',
      category: 'perspectives',
      groupCategory: 'estudos',
      priority: 'low',
      title: 'Perspectivas da Mensagem',
      message: `${MESSAGE_PERSPECTIVES.length.toLocaleString('pt-BR')} ângulos de leitura bíblica organizados por tema e livro.`,
      actionLabel: 'Explorar ângulos',
      targetModule: 'teologia',
    });
  }

  // =========================================================================
  // 7. NOVIDADES DO APLICATIVO (oculta após usuário explorar ou marcar lida)
  // =========================================================================
  const hasUsedNewPersonalization = Boolean(state.dailyGoalConfig?.personalizedByUser);
  if (!hasUsedNewPersonalization && !readSet.has('notif-release-v048-rotina')) {
    push({
      id: 'notif-release-v048-rotina',
      category: 'release',
      groupCategory: 'novidades',
      priority: 'low',
      title: 'Novidade: Rotina e Estudos adaptados',
      message: 'Personalize seus interesses no Início para adaptar as sugestões de estudo à sua jornada.',
      actionLabel: 'Personalizar no Início',
      targetTab: 'inicio',
    });
  }

  // Convite discreto e opcional para usuários existentes atualizarem tradição cristã no perfil
  // Somente avaliado após o carregamento real do perfil (nunca durante loading/erro)
  if (
    options?.profileLoaded !== false &&
    shouldShowReligiousUpdateInvite(
      state.religiousPreference,
      state.religiousPromptState,
      options?.now,
    ) &&
    !readSet.has('notif-profile-religious-tradition-v056')
  ) {
    push({
      id: 'notif-profile-religious-tradition-v056',
      category: 'evolution',
      groupCategory: 'novidades',
      priority: 'low',
      title: 'Atualize sua tradição cristã no perfil (opcional)',
      message:
        'Se desejar, informe sua tradição cristã no perfil para ver contextualizações respeitosas em temas de estudo. Este dado é privado e opcional.',
      actionLabel: 'Configurar no perfil',
      targetTab: 'perfil',
      targetId: 'edit-tradition',
    });
  }

  return items.sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
  });
}

export function shouldTriggerPeriodicNudge(
  state: TeolearnState,
  notifications: SmartNotification[],
  now: Date = new Date(),
): boolean {
  const prefs = sanitizeNotificationPreferences(state.preferences?.notificationSettings);
  if (!prefs.enabled || prefs.frequency === 'silenciosa') return false;
  if (!(state.preferences?.periodicReminders ?? true)) return false;
  if ((state.preferences?.reminderIntervalMinutes ?? 20) === 0) return false;
  if (isWithinQuietHours(prefs, now)) return false;
  return notifications.some((n) => !n.read);
}
