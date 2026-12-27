import type {
  LearningEventKind,
  LearningTimelineEvent,
  TeolearnState,
} from '../types/teolearn';

export const MAX_LEARNING_EVENTS = 120;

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
    xp: event.xp,
  };
  return [entry, ...existing].slice(0, MAX_LEARNING_EVENTS);
}

/**
 * Builds a unified, read-only chronological view of the student's real learning trajectory
 * without overwriting or duplicating legacy history arrays (`readingHistory`, `xpHistory`, `rankHistory`).
 */
export function buildUnifiedLearningTimeline(
  state: TeolearnState,
  maxItems = 80,
): LearningTimelineEvent[] {
  const combined: LearningTimelineEvent[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (item: LearningTimelineEvent) => {
    if (!item.id || seenIds.has(item.id)) return;
    seenIds.add(item.id);
    combined.push(item);
  };

  for (const ev of state.learningEvents ?? []) {
    pushUnique(ev);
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
    });
  }

  for (const read of (state.readingHistory ?? []).slice(0, 20)) {
    const visitedAt = typeof read?.visitedAt === 'string' ? read.visitedAt : '';
    if (!read?.chapterId) continue;
    pushUnique({
      id: `read:${read.chapterId}:${visitedAt.slice(0, 10)}`,
      kind: 'milestone',
      title: `Leitura de ${read.reference ?? read.chapterId}`,
      origin: 'biblia',
      refId: read.chapterId,
      date: visitedAt || state.lastActiveDate || new Date().toISOString(),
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
    });
  }

  combined.sort((a, b) => {
    const ta = new Date(a.date).getTime();
    const tb = new Date(b.date).getTime();
    return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
  });

  return combined.slice(0, maxItems);
}
