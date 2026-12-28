import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  Layers,
  PauseCircle,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import { buildUnifiedLearningTimeline } from '../utils/learningTimeline';
import { filterByTimeWindow, TimeWindowKey, TimeWindowSelector } from './ui/TimeWindowSelector';
import type {
  LearningEventStatus,
  LearningTimelineEvent,
  LearningTimelineOrigin,
  TeolearnState,
} from '../types/teolearn';

const ORIGIN_LABEL: Record<LearningTimelineOrigin, string> = {
  escola_at: 'Escola AT',
  escola_nt: 'Escola NT',
  estudos_rapidos: 'Estudos Rápidos',
  estudo_essencial: 'Estudo Essencial',
  trilha_historia: 'Trilha e História',
  biblia: 'Bíblia',
  quiz: 'Quizzes',
  quizzes: 'Quizzes',
  revisao: 'Pontos Fracos',
  conquista: 'Conquistas',
  rank: 'Ranks',
  formacao_crista: 'Formação Cristã',
  jornadas: 'Jornadas',
  colecionaveis: 'Colecionáveis',
  flashcards: 'Flashcards',
  termos: 'Termos',
  personagens: 'Personagens',
  livros: 'Livros da Bíblia',
  mundo: 'Mundo Bíblico',
  atlas: 'Atlas Bíblico',
  laboratorio: 'Laboratório Bíblico',
  idiomas: 'Idiomas Originais',
  teologia: 'Perspectivas',
  dons: 'Escola dos Dons',
  pregador: 'Escola do Pregador',
  oratoria: 'Oratória e Aulas',
  proverbios: 'Provérbios',
  oracao: 'Central de Orações',
  bibliomancy: 'Bibliomancia',
  tarefas_diarias: 'Tarefas Diárias',
  sistema: 'Jornada',
};

const STATUS_BADGE: Record<LearningEventStatus, { label: string; cls: string }> = {
  concluido: {
    label: 'Concluído',
    cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  em_andamento: {
    label: 'Em andamento',
    cls: 'bg-amber-500/15 text-amber-800 dark:text-gold-300 border-amber-500/30',
  },
  retomado: {
    label: 'Retomado',
    cls: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30',
  },
  iniciado: {
    label: 'Iniciado',
    cls: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
  },
  interrompido: {
    label: 'Pausado',
    cls: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
  },
  colecionavel: {
    label: 'Colecionável',
    cls: 'bg-[#C89E3C]/15 text-[#A77D20] dark:text-[#DFB858] border-[#C89E3C]/35',
  },
  recompensa: {
    label: 'Recompensa',
    cls: 'bg-[#C89E3C]/15 text-[#A77D20] dark:text-[#DFB858] border-[#C89E3C]/35',
  },
};

function getEventIcon(kind: LearningTimelineEvent['kind']) {
  switch (kind) {
    case 'rank_up':
      return Award;
    case 'achievement_unlocked':
      return Trophy;
    case 'quiz_completed':
      return HelpCircle;
    case 'collectible_unlocked':
      return Layers;
    case 'activity_started':
    case 'activity_resumed':
      return PlayCircle;
    case 'activity_paused':
      return PauseCircle;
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

type StatusFilter = 'todos' | 'concluido' | 'ativos' | 'colecionavel' | 'recompensa';

export const LearningTimelinePanel: React.FC<{ state: TeolearnState }> = ({ state }) => {
  const [windowKey, setWindowKey] = useState<TimeWindowKey>('todos');
  const [originFilter, setOriginFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allEvents = useMemo(() => buildUnifiedLearningTimeline(state, 100), [state]);

  const availableOrigins = useMemo(() => {
    const seen = new Set<LearningTimelineOrigin>();
    for (const ev of allEvents) {
      seen.add(ev.origin);
    }
    return Array.from(seen).sort((a, b) =>
      (ORIGIN_LABEL[a] ?? a).localeCompare(ORIGIN_LABEL[b] ?? b, 'pt-BR'),
    );
  }, [allEvents]);

  const visibleEvents = useMemo(() => {
    const byWindow = filterByTimeWindow(allEvents, windowKey, (ev) => ev.date);
    return byWindow.filter((ev) => {
      if (originFilter !== 'todos' && ev.origin !== originFilter) return false;
      if (statusFilter === 'concluido' && ev.status !== 'concluido') return false;
      if (
        statusFilter === 'ativos' &&
        ev.status !== 'em_andamento' &&
        ev.status !== 'iniciado' &&
        ev.status !== 'retomado' &&
        ev.status !== 'interrompido'
      ) {
        return false;
      }
      if (statusFilter === 'colecionavel' && ev.status !== 'colecionavel') return false;
      if (statusFilter === 'recompensa' && ev.status !== 'recompensa') return false;
      return true;
    });
  }, [allEvents, windowKey, originFilter, statusFilter]);

  return (
    <section
      data-testid="learning-timeline-panel"
      className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1D33] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#C89E3C] dark:text-[#DFB858]" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Histórico de atividades e estudos
          </h3>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
          {visibleEvents.length} evento(s)
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <TimeWindowSelector value={windowKey} onChange={setWindowKey} />

        {availableOrigins.length > 0 && (
          <select
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            aria-label="Filtrar histórico por módulo"
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#091220] text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="todos">Todos os módulos</option>
            {availableOrigins.map((orig) => (
              <option key={orig} value={orig}>
                {ORIGIN_LABEL[orig] ?? orig}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {([
          ['todos', 'Todos'],
          ['concluido', 'Concluídos'],
          ['ativos', 'Em andamento'],
          ['colecionavel', 'Colecionáveis'],
          ['recompensa', 'Recompensas'],
        ] as const).map(([sid, label]) => (
          <button
            key={sid}
            type="button"
            onClick={() => setStatusFilter(sid)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
              statusFilter === sid
                ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {visibleEvents.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
          Nenhum registro encontrado para este filtro. Conclua leituras, formações, quizzes ou revisões para acompanhar sua trajetória real.
        </p>
      ) : (
        <ol className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {visibleEvents.map((ev) => {
            const Icon = getEventIcon(ev.kind);
            const dateLabel = ev.date ? ev.date.slice(0, 10) : '';
            const statusMeta = ev.status ? STATUS_BADGE[ev.status] : STATUS_BADGE.concluido;
            const hasMeta = Boolean(
              ev.meta &&
                (typeof ev.meta.step === 'number' ||
                  typeof ev.meta.progressPercent === 'number' ||
                  ev.meta.originLabel),
            );
            const isExpanded = expandedId === ev.id;
            return (
              <li
                key={ev.id}
                className="rounded-xl border border-slate-100 dark:border-white/5 bg-slate-50/80 dark:bg-[#091220]/70 p-3 space-y-2"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#C89E3C]/15 text-[#A77D20] dark:text-[#DFB858] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                        {ev.title}
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${statusMeta.cls}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{ORIGIN_LABEL[ev.origin] ?? ev.origin}</span>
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
                      {hasMeta && (
                        <>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                            className="text-navy-800 dark:text-gold-300 font-semibold hover:underline cursor-pointer"
                          >
                            {isExpanded ? 'Ocultar detalhes' : 'Detalhes'}
                          </button>
                        </>
                      )}
                    </div>
                    {isExpanded && ev.meta && (
                      <div className="pt-1.5 border-t border-slate-200/70 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap gap-x-3 gap-y-1 font-mono">
                        {typeof ev.meta.step === 'number' && typeof ev.meta.totalSteps === 'number' && (
                          <span>
                            Etapa {ev.meta.step}/{ev.meta.totalSteps}
                          </span>
                        )}
                        {typeof ev.meta.progressPercent === 'number' && (
                          <span>Progresso: {ev.meta.progressPercent}%</span>
                        )}
                        {ev.meta.originLabel && <span>Origem: {ev.meta.originLabel}</span>}
                      </div>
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
