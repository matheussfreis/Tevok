import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  Trophy,
} from 'lucide-react';
import { buildUnifiedLearningTimeline } from '../utils/learningTimeline';
import { filterByTimeWindow, TimeWindowKey, TimeWindowSelector } from './ui/TimeWindowSelector';
import type { LearningTimelineEvent, TeolearnState } from '../types/teolearn';

const ORIGIN_LABEL: Record<LearningTimelineEvent['origin'], string> = {
  escola_at: 'Escola AT',
  escola_nt: 'Escola NT',
  biblia: 'Bíblia',
  quiz: 'Quiz',
  revisao: 'Revisão',
  conquista: 'Conquista',
  rank: 'Rank',
  formacao_crista: 'Formação Cristã',
  colecionaveis: 'Colecionáveis',
  sistema: 'Jornada',
};

function getEventIcon(kind: LearningTimelineEvent['kind']) {
  switch (kind) {
    case 'rank_up':
      return Award;
    case 'achievement_unlocked':
      return Trophy;
    case 'quiz_completed':
      return HelpCircle;
    case 'first_lesson':
    case 'lesson_completed':
    case 'book_completed':
      return GraduationCap;
    case 'review_completed':
      return CheckCircle2;
    default:
      return BookOpen;
  }
}

export const LearningTimelinePanel: React.FC<{ state: TeolearnState }> = ({ state }) => {
  const [windowKey, setWindowKey] = useState<TimeWindowKey>('todos');
  const allEvents = useMemo(() => buildUnifiedLearningTimeline(state, 60), [state]);
  const visibleEvents = useMemo(
    () => filterByTimeWindow(allEvents, windowKey, (ev) => ev.date),
    [allEvents, windowKey],
  );

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1D33] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#C89E3C] dark:text-[#DFB858]" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Linha do tempo do estudante
          </h3>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
          {visibleEvents.length} evento(s)
        </span>
      </div>

      <TimeWindowSelector value={windowKey} onChange={setWindowKey} />

      {visibleEvents.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
          Nenhum marco registrado neste período. Conclua leituras, aulas ou revisões para acompanhar sua trajetória real.
        </p>
      ) : (
        <ol className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
          {visibleEvents.map((ev) => {
            const Icon = getEventIcon(ev.kind);
            const dateLabel = ev.date ? ev.date.slice(0, 10) : '';
            return (
              <li
                key={ev.id}
                className="flex items-start gap-3 rounded-xl border border-slate-100 dark:border-white/5 bg-slate-50/80 dark:bg-[#091220]/70 p-3"
              >
                <div className="w-8 h-8 rounded-lg bg-[#C89E3C]/15 text-[#A77D20] dark:text-[#DFB858] flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                    {ev.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{ORIGIN_LABEL[ev.origin]}</span>
                    {dateLabel && (
                      <>
                        <span>·</span>
                        <span className="font-mono tabular-nums">{dateLabel}</span>
                      </>
                    )}
                    {typeof ev.xp === 'number' && ev.xp > 0 && (
                      <>
                        <span>·</span>
                        <span className="font-mono font-semibold text-[#A77D20] dark:text-[#DFB858]">
                          +{ev.xp} XP
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
