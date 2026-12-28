import { BIBLIOMANCY_LIBRARY } from '../data/bibliomancyData';
import { FORMATION_TOPIC_BY_ID, normalizeFormationProgress } from '../data/christianFormationData';
import { COLLECTIBLES_BY_ID } from '../data/collectiblesRegistry';
import { QUICK_STUDIES_BY_ID } from '../data/quickStudies';
import type {
  LearningEventKind,
  LearningEventStatus,
  LearningTimelineEvent,
  TeolearnState,
} from '../types/teolearn';
import { canonicalizeStudiedCharacterIds, resolveCanonicalCharacter, STANDARD_CHARACTER_XP } from './characterProgress';

export const MAX_LEARNING_EVENTS = 120;

export function inferStatusFromKind(kind: LearningEventKind): LearningEventStatus {
  switch (kind) {
    case 'activity_started':
      return 'iniciado';
    case 'activity_resumed':
      return 'retomado';
    case 'activity_paused':
      return 'interrompido';
    case 'collectible_unlocked':
      return 'colecionavel';
    case 'achievement_unlocked':
    case 'rank_up':
      return 'recompensa';
    default:
      return 'concluido';
  }
}

/**
 * Appends a compact, deduplicated learning milestone event while keeping the array
 * strictly bounded (`<= 120`) to respect Firestore document size and quota limits.
 */
export function appendLearningEvent(
  prev: ReadonlyArray<LearningTimelineEvent> | undefined,
  event: Omit<LearningTimelineEvent, 'id' | 'date'> & { id?: string; date?: string },
): LearningTimelineEvent[] {
  const existing = Array.isArray(prev) ? prev : [];
  const date = event.date ?? new Date().toISOString();
  const id = event.id ?? `ev:${event.kind}:${event.refId}`;
  if (existing.some((e) => e.id === id)) {
    return [...existing];
  }
  const entry: LearningTimelineEvent = {
    id,
    kind: event.kind,
    title: event.title.slice(0, 120),
    origin: event.origin,
    refId: event.refId.slice(0, 80),
    date,
    ...(typeof event.xp === 'number' && event.xp > 0 ? { xp: event.xp } : {}),
    status: event.status ?? inferStatusFromKind(event.kind),
    ...(event.meta ? { meta: event.meta } : {}),
  };
  return [entry, ...existing].slice(0, MAX_LEARNING_EVENTS);
}

/**
 * Builds a unified, read-only chronological view of the student's real learning trajectory
 * without overwriting or duplicating legacy history arrays (`readingHistory`, `xpHistory`, `rankHistory`).
 */
export function buildUnifiedLearningTimeline(
  state: TeolearnState,
  maxItems = 100,
): LearningTimelineEvent[] {
  const combined: LearningTimelineEvent[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (item: LearningTimelineEvent) => {
    if (!item.id || seenIds.has(item.id)) return;
    seenIds.add(item.id);
    combined.push({
      ...item,
      status: item.status ?? inferStatusFromKind(item.kind),
    });
  };

  for (const ev of state.learningEvents ?? []) {
    pushUnique(ev);
  }

  // Derive active / paused / completed Formação Cristã topic progress if not already represented by explicit event
  const cf = normalizeFormationProgress(state.christianFormationProgress);
  const completedSet = new Set(cf.completedTopicIds);
  for (const [tid, ts] of Object.entries(cf.topicStates ?? {})) {
    const topic = FORMATION_TOPIC_BY_ID.get(tid);
    if (!topic) continue;
    const isDone = completedSet.has(tid) && ts.status === 'completed';
    if (isDone) {
      const hasDoneEv = combined.some(
        (e) => e.origin === 'formacao_crista' && e.kind === 'lesson_completed' && e.refId === tid,
      );
      if (!hasDoneEv) {
        pushUnique({
          id: `ev:lesson_completed:${tid}`,
          kind: 'lesson_completed',
          title: `Formação Cristã: ${topic.title}`,
          origin: 'formacao_crista',
          refId: tid,
          date: ts.completedAtIso ?? ts.updatedAtIso,
          status: 'concluido',
          xp: topic.xpReward,
          meta: {
            step: ts.totalSteps,
            totalSteps: ts.totalSteps,
            progressPercent: 100,
            journeyId: ts.journeyId,
          },
        });
      }
    } else if (ts.status === 'in_progress' || ts.status === 'paused') {
      pushUnique({
        id: `fc-active:${tid}`,
        kind: ts.status === 'paused' ? 'activity_paused' : 'activity_started',
        title: `Formação Cristã: ${topic.title} (Etapa ${ts.currentStep + 1} de ${ts.totalSteps})`,
        origin: 'formacao_crista',
        refId: tid,
        date: ts.updatedAtIso,
        status: ts.status === 'paused' ? 'interrompido' : 'em_andamento',
        meta: {
          step: ts.currentStep + 1,
          totalSteps: ts.totalSteps,
          progressPercent: ts.progressPercent,
          journeyId: ts.journeyId,
        },
      });
    }
  }

  // Derive recent Collectible unlocks if not yet in learningEvents
  for (const col of (state.collectiblesData?.recentUnlocks ?? []).slice(0, 15)) {
    const item = COLLECTIBLES_BY_ID.get(col.id);
    if (!item) continue;
    pushUnique({
      id: `ev:collectible_unlocked:${col.id}`,
      kind: 'collectible_unlocked',
      title: `Colecionável desbloqueado: ${item.title}`,
      origin: 'colecionaveis',
      refId: col.id,
      date: col.unlockedAt,
      status: 'colecionavel',
    });
  }

  // Synthesize completed Biblical Characters not yet explicitly logged in learningEvents
  const fallbackDate = state.lastActiveDate || state.profile.joinedAt || new Date().toISOString();
  const canonicalChars = canonicalizeStudiedCharacterIds(state.studiedCharacterIds).ids;
  for (const cid of canonicalChars.slice(-15)) {
    const ch = resolveCanonicalCharacter(cid);
    if (!ch) continue;
    const alreadyLogged = combined.some(
      (e) => e.origin === 'personagens' && e.kind === 'lesson_completed' && e.refId === ch.id,
    );
    if (!alreadyLogged) {
      pushUnique({
        id: `ev:lesson_completed:${ch.id}`,
        kind: 'lesson_completed',
        title: `Personagem estudado: ${ch.name}`,
        origin: 'personagens',
        refId: ch.id,
        date: fallbackDate,
        xp: STANDARD_CHARACTER_XP,
        status: 'concluido',
      });
    }
  }

  // Synthesize completed Quick Studies not yet explicitly logged
  for (const mid of (state.completedMissionIds ?? []).slice(-15)) {
    const qs = QUICK_STUDIES_BY_ID.get(mid);
    if (!qs) continue;
    const alreadyLogged = combined.some(
      (e) => e.origin === 'estudos_rapidos' && e.refId === qs.id,
    );
    if (!alreadyLogged) {
      pushUnique({
        id: `ev:lesson_completed:${qs.id}`,
        kind: 'lesson_completed',
        title: `Estudo rápido ${qs.testament}: ${qs.title}`,
        origin: 'estudos_rapidos',
        refId: qs.id,
        date: fallbackDate,
        xp: Math.min(Math.max(1, qs.xpReward || 10), 12),
        status: 'concluido',
      });
    }
  }

  // Synthesize completed Proverbs days not yet explicitly logged
  for (const day of (state.proverbsCompletedDays ?? []).slice(-10)) {
    const refId = `proverb-${day}`;
    const alreadyLogged = combined.some(
      (e) => e.origin === 'proverbios' && e.refId === refId,
    );
    if (!alreadyLogged) {
      pushUnique({
        id: `ev:lesson_completed:${refId}`,
        kind: 'lesson_completed',
        title: `Provérbios ${day} concluído`,
        origin: 'proverbios',
        refId,
        date: fallbackDate,
        xp: 8,
        status: 'concluido',
      });
    }
  }

  // Synthesize applied Bibliomancy passages not yet explicitly logged
  for (const bid of (state.bibliomancyAppliedIds ?? []).slice(0, 10)) {
    const entry = BIBLIOMANCY_LIBRARY.find((b) => b.id === bid);
    const alreadyLogged = combined.some(
      (e) => e.origin === 'bibliomancy' && e.refId === bid,
    );
    if (!alreadyLogged) {
      pushUnique({
        id: `ev:lesson_completed:biblio-${bid}`,
        kind: 'lesson_completed',
        title: entry ? `Bibliomancia aplicada: ${entry.reference}` : 'Palavra aplicada na Bibliomancia',
        origin: 'bibliomancy',
        refId: bid,
        date: fallbackDate,
        xp: 6,
        status: 'concluido',
      });
    }
  }

  for (const rh of state.rankHistory ?? []) {
    pushUnique({
      id: `rank:${rh.badgeLabel}:${rh.date}`,
      kind: 'rank_up',
      title: `Alcançou ${rh.rankTitle} (${rh.badgeLabel})`,
      origin: 'rank',
      refId: rh.badgeLabel,
      date: rh.date,
      xp: rh.xp,
      status: 'recompensa',
    });
  }

  const readChapterSet = new Set(state.readChapterIds ?? []);
  for (const read of (state.readingHistory ?? []).slice(0, 20)) {
    const visitedAt = typeof read?.visitedAt === 'string' ? read.visitedAt : '';
    if (!read?.chapterId) continue;
    const actuallyRead = readChapterSet.has(read.chapterId);
    pushUnique({
      id: `read:${read.chapterId}:${visitedAt.slice(0, 10)}`,
      kind: actuallyRead ? 'milestone' : 'activity_started',
      title: actuallyRead
        ? `Leitura concluída: ${read.reference ?? read.chapterId}`
        : `Leitura em andamento: ${read.reference ?? read.chapterId}`,
      origin: 'biblia',
      refId: read.chapterId,
      date: visitedAt || state.lastActiveDate || new Date().toISOString(),
      status: actuallyRead ? 'concluido' : 'em_andamento',
    });
  }

  for (const xh of (state.xpHistory ?? []).slice(0, 20)) {
    const label = String(xh?.label ?? '').trim();
    if (!label) continue;
    const isQuiz = label.toLowerCase().includes('quiz');
    const date = typeof xh?.date === 'string' ? xh.date : (state.lastActiveDate || new Date().toISOString());
    pushUnique({
      id: `xph:${date}:${label}`,
      kind: isQuiz ? 'quiz_completed' : 'lesson_completed',
      title: label,
      origin: isQuiz ? 'quiz' : 'sistema',
      refId: date,
      date,
      xp: typeof xh?.xp === 'number' ? xh.xp : undefined,
      status: 'concluido',
    });
  }

  const labelByKind: Partial<Record<LearningEventKind, string>> = {
    first_lesson: 'Primeira aula concluída',
    first_book: 'Primeiro livro estudado',
  };
  if (
    state.completedUnitIds.length > 0 &&
    !combined.some((e) => e.kind === 'first_lesson')
  ) {
    const firstId = state.completedUnitIds[0];
    pushUnique({
      id: 'derived:first_lesson',
      kind: 'first_lesson',
      title: labelByKind.first_lesson ?? 'Primeira aula concluída',
      origin: firstId.startsWith('ot-') ? 'escola_at' : 'escola_nt',
      refId: firstId,
      date: state.profile.joinedAt || state.lastActiveDate || new Date().toISOString(),
      status: 'concluido',
    });
  }

  combined.sort((a, b) => {
    const ta = new Date(a.date).getTime();
    const tb = new Date(b.date).getTime();
    return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
  });

  return combined.slice(0, maxItems);
}
