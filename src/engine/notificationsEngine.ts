import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { ATLAS_LOCATIONS } from '../data/atlasData';
import { BOOKS_INFO } from '../data/booksData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { MESSAGE_PERSPECTIVES } from '../data/messagePerspectivesData';
import { getNextNTLesson, NT_CURRICULUM } from '../data/ntCurriculumData';
import { NT_MISSIONS } from '../data/ntMissionsData';
import { PRAYERS_LIBRARY } from '../data/prayersData';
import { evaluateRankProgress } from './adaptiveEngine';
import { getTodayDateStr } from './storage';
import { MainTab, ModuleId, TeolearnState } from '../types/teolearn';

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
  | 'ministry';

export interface SmartNotification {
  id: string;
  category: SmartNotificationCategory;
  title: string;
  message: string;
  actionLabel: string;
  targetTab?: MainTab;
  targetModule?: ModuleId;
  targetId?: string;
  read: boolean;
}

export function buildSmartNotifications(state: TeolearnState): SmartNotification[] {
  const readSet = new Set(state.readNotificationIds ?? []);
  const items: SmartNotification[] = [];
  const today = getTodayDateStr();
  const level = evaluateRankProgress(state);
  const firstName = state.profile.name ? state.profile.name.split(' ')[0] : 'Estudante';

  const push = (n: Omit<SmartNotification, 'read'>) => {
    items.push({ ...n, read: readSet.has(n.id) });
  };

  // 1. Evolution & Mastery Gate blockers
  const xpLeft = Math.max(0, level.nextMin - state.xp);
  if (level.blockedByMastery && level.unmetNextRankGates.length > 0) {
    push({
      id: `notif-gate-${level.fullTitle}-${level.unmetNextRankGates.length}`,
      category: 'evolution',
      title: `Meta para avançar de rank`,
      message: `${firstName}, falta cumprir: ${level.unmetNextRankGates[0].label}.`,
      actionLabel: 'Ver diagnóstico',
      targetTab: 'perfil',
    });
  } else if (level.progressPercent >= 55 && level.nextSubLevelLabel !== 'Patamar máximo') {
    push({
      id: `notif-evo-${level.fullTitle}`,
      category: 'evolution',
      title: `Quase em ${level.nextSubLevelLabel}!`,
      message: `${firstName}, faltam ${xpLeft} XP para avançar no seu rank atual (${level.fullTitle}).`,
      actionLabel: 'Ver evolução',
      targetTab: 'perfil',
    });
  } else {
    push({
      id: `notif-welcome-${level.fullTitle}`,
      category: 'evolution',
      title: `Você está no caminho certo`,
      message: `Rank atual: ${level.fullTitle} (${state.xp} XP). Constância vale mais que pressa.`,
      actionLabel: 'Abrir perfil',
      targetTab: 'perfil',
    });
  }

  // 2. Daily question
  if (state.dailyQuestionDate !== today) {
    push({
      id: `notif-daily-${today}`,
      category: 'daily',
      title: 'Pergunta do dia pronta',
      message: 'Um desafio adaptativo de 1 minuto para fortalecer sua retenção (+10 XP).',
      actionLabel: 'Responder agora',
      targetModule: 'quizzes',
      targetId: 'daily',
    });
  }

  // 2b. Prayer Center (decoupled from forced daily Psalm)
  const prayedCount = (state.prayedPrayerIds ?? []).length;
  if (!(state.dailyPsalmPrayedDates ?? []).includes(today) && prayedCount < PRAYERS_LIBRARY.length) {
    push({
      id: `notif-prayer-daily-${today}`,
      category: 'prayer',
      title: 'Momento de Oração disponível',
      message: `${PRAYERS_LIBRARY.length} orações por tema ou aleatórias (${prayedCount} registradas), uma por vez.`,
      actionLabel: 'Orar agora',
      targetModule: 'oracao',
    });
  }

  // 3. Pending weak points review & learned "Não sei" celebration
  const pendingReviews = state.reviews.filter((r) => !r.mastered).length;
  const learnedIdkCount = state.learnedIdkQuestionIds?.length ?? 0;
  if (pendingReviews > 0) {
    push({
      id: `notif-review-${pendingReviews}`,
      category: 'review',
      title: `${pendingReviews} ${pendingReviews === 1 ? 'ponto' : 'pontos'} para revisar`,
      message:
        learnedIdkCount > 0
          ? `Você já venceu ${learnedIdkCount} dúvidas “Não sei”. Continue com um Teste de Fixação curto.`
          : 'Retome suas dúvidas com um Teste de Fixação curto.',
      actionLabel: 'Revisar agora',
      targetModule: 'revisao',
    });
  }

  // 4. Next NT Lesson
  const nextNT = getNextNTLesson(state.completedUnitIds);
  const completedNT = NT_CURRICULUM.filter((l) => state.completedUnitIds.includes(l.id)).length;
  if (completedNT < NT_CURRICULUM.length) {
    push({
      id: `notif-nt-${nextNT.id}`,
      category: 'next_lesson',
      title: `Próxima aula: ${nextNT.bookName}`,
      message: `${nextNT.title} está pronta. Você já concluiu ${completedNT} de ${NT_CURRICULUM.length} lições do NT.`,
      actionLabel: `Estudar ${nextNT.bookName}`,
      targetModule: 'escola',
      targetId: nextNT.id,
    });
  }

  // 5. Atlas & Geografia
  const atlasVisited = state.atlasVisitedPlaceIds?.length ?? 0;
  if (atlasVisited < 5) {
    push({
      id: `notif-atlas-${atlasVisited}`,
      category: 'atlas',
      title: 'Explore o Atlas Bíblico',
      message: `${ATLAS_LOCATIONS.length} locais e 23+ rotas históricas (AT e NT) com cartografia aprimorada. Visitados: ${atlasVisited}.`,
      actionLabel: 'Abrir Atlas',
      targetModule: 'atlas',
    });
  }

  // 6. Ministry training: Pregação / Oratória / Dons
  if ((state.preachingQuizzesCompleted ?? 0) === 0) {
    push({
      id: 'notif-ministry-pregador',
      category: 'ministry',
      title: 'Escola do Pregador atualizada',
      message: 'Pratique homilética em carrossel, exemplos reais e teste o Quiz de Pregação.',
      actionLabel: 'Ir ao Pregador',
      targetModule: 'pregador',
    });
  } else if ((state.oratoryDrillsCompleted ?? 0) === 0) {
    push({
      id: 'notif-ministry-oratoria',
      category: 'ministry',
      title: 'Treine voz e pausas na Oratória',
      message: 'Conclua 1 exercício cronometrado com rubrica e o Quiz de Oratória (+10 XP).',
      actionLabel: 'Ir à Oratória',
      targetModule: 'oratoria',
    });
  } else if ((state.giftsQuizzesCompleted ?? 0) === 0) {
    push({
      id: 'notif-ministry-dons',
      category: 'ministry',
      title: 'Dons e Discernimento',
      message: 'Estude como discernir a voz do Espírito Santo vs. emoção/carne e faça o quiz.',
      actionLabel: 'Ir aos Dons',
      targetModule: 'dons',
    });
  }

  // 7. Perspectivas da Mensagem (2,000+ NT + AT)
  const exploredPersp = new Set(state.exploredPerspectiveIds ?? []);
  if (!exploredPersp.has('persp-jhn-13-lava-pes')) {
    push({
      id: 'notif-persp-jhn13',
      category: 'perspectives',
      title: 'Perspectivas: Jesus lava os pés',
      message: `Agora são ${MESSAGE_PERSPECTIVES.length.toLocaleString('pt-BR')} perspectivas (AT + NT) com filtros por tema e livro.`,
      actionLabel: 'Explorar ângulos',
      targetModule: 'teologia',
    });
  } else if (exploredPersp.size < MESSAGE_PERSPECTIVES.length) {
    push({
      id: `notif-persp-${exploredPersp.size}`,
      category: 'perspectives',
      title: `${(MESSAGE_PERSPECTIVES.length - exploredPersp.size).toLocaleString('pt-BR')} perspectivas disponíveis`,
      message: 'Filtre por Testamento, Tema ou Livro para encontrar ângulos que edificam.',
      actionLabel: 'Abrir Perspectivas',
      targetModule: 'teologia',
    });
  }

  // 8. Books module
  const studiedBooks = state.studiedBookIds?.length ?? 0;
  if (studiedBooks < 27) {
    const ntBooks = BOOKS_INFO.filter((b) => b.testament === 'NT').length;
    push({
      id: `notif-books-${studiedBooks}`,
      category: 'books',
      title: 'Panorama dos livros',
      message: `Você mapeou ${studiedBooks} de ${ntBooks} livros do Novo Testamento (autor, data e tema).`,
      actionLabel: 'Abrir Livros',
      targetModule: 'livros',
    });
  }

  // 9. Characters
  const studiedChars = state.studiedCharacterIds?.length ?? 0;
  if (studiedChars < BIBLICAL_CHARACTERS.length) {
    push({
      id: `notif-chars-${studiedChars}`,
      category: 'incomplete',
      title: 'Personagens (genealogia e mapas)',
      message: `${studiedChars} de ${BIBLICAL_CHARACTERS.length} perfis estudados com família, lugares e intenções.`,
      actionLabel: 'Abrir Personagens',
      targetModule: 'personagens',
    });
  }

  // 10. Missions
  const doneMissions = state.completedMissionIds?.length ?? 0;
  if (doneMissions < NT_MISSIONS.length) {
    push({
      id: `notif-missions-${doneMissions}`,
      category: 'incomplete',
      title: `Missões NT: ${doneMissions}/${NT_MISSIONS.length}`,
      message: 'Conclua missões curtas para praticar o que lê nos Evangelhos e cartas.',
      actionLabel: 'Ver missões',
      targetModule: 'escola',
    });
  }

  // 11. Achievements progress
  const unlockedAch = state.unlockedAchievementIds.length;
  push({
    id: `notif-ach-${unlockedAch}`,
    category: 'achievement',
    title: `${unlockedAch} de ${ALL_ACHIEVEMENTS.length} conquistas`,
    message: 'Escolha sua próxima meta entre mais de 240 medalhas em 13 categorias.',
    actionLabel: 'Abrir Conquistas',
    targetModule: 'conquistas',
  });

  return items;
}
