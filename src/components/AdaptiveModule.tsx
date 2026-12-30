import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  EyeOff,
  Flame,
  HelpCircle,
  History,
  Info,
  Lock,
  Play,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import {
  COMPETENCY_LABELS,
  computeCompetencyScores,
  EIGHT_RANKS,
  evaluateDomainMastery,
  evaluateRankProgress,
  getRankGatesForEntry,
  SPACED_INTERVAL_DAYS,
  summarizeOutcomes,
} from '../engine/adaptiveEngine';
import {
  buildAdaptiveReviewPlan,
  type AdaptiveReviewItem,
  type InlineReviewCard,
  type ReviewDomain,
  type ReviewStatusBucket,
} from '../engine/adaptiveReviewEngine';
import { evaluateStudentProgression } from '../data/learningProgression';
import { getAdaptedLearningTrails } from '../data/learningTrailsV040';
import { LearningTimelinePanel } from './LearningTimelinePanel';
import { RankEmblem, RankPill } from './RankEmblem';
import type { LeaderboardLoadResult } from '../services/leaderboardService';
import { extractPublicStatsFromState } from '../utils/leaderboard';
import {
  getRankGateNavigationTarget,
  RankGateNavigationTarget,
} from '../utils/profileStats';
import {
  buildRankOverviewSummary,
  buildRankingMedalsGuide,
  createInitialRankDisclosureState,
  toggleRankDisclosureSection,
  type RankDisclosureKey,
} from '../utils/rankOverview';
import {
  formatCategoryRangeLabel,
  formatCategoryXpSpanLabel,
  getDivisionsForCategory,
} from '../utils/rankSystem';
import type { StudyRewardRequest } from '../utils/studyXp';
import {
  AnswerOutcome,
  CompetencyKey,
  MainTab,
  ModuleId,
  QuizAttempt,
  QuizQuestion,
  TeolearnState,
} from '../types/teolearn';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { LeaderboardSection } from './LeaderboardSection';
import { RankingMedalBadge } from './RankingMedalBadge';

export interface AdaptiveNavigationTarget extends RankGateNavigationTarget {
  targetId?: string;
}

interface AdaptiveModuleProps {
  mode: 'trilha' | 'gamificacao';
  state: TeolearnState;
  uid?: string | null;
  profileSlot?: string | null;
  onBack: () => void;
  onOpenConquistas?: () => void;
  onNavigateTarget?: (target: AdaptiveNavigationTarget) => void;
  onBestPositionDiscovered?: (position: number, medalId: string) => void;
  onRecordAttempt?: (
    attemptInput: Omit<QuizAttempt, 'id' | 'timestamp'>,
    question: QuizQuestion,
  ) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onMarkCollectibleReviewed?: (collectibleId: string) => void;
}

export const AdaptiveModule: React.FC<AdaptiveModuleProps> = ({
  mode,
  state,
  uid = null,
  profileSlot = null,
  onBack,
  onOpenConquistas,
  onNavigateTarget,
  onBestPositionDiscovered,
  onRecordAttempt,
  onCompleteStudyReward,
  onMarkCollectibleReviewed,
}) => {
  const scores = computeCompetencyScores(
    state.attempts,
    state.completedUnitIds.length,
    state.sermons.filter((s) => !s.isSample).length,
    state.classSimulations.length,
  );
  const outcomes = summarizeOutcomes(state.attempts);
  const level = evaluateRankProgress(state);
  const keys = Object.keys(COMPETENCY_LABELS) as CompetencyKey[];
  const rankHistory = state.rankHistory ?? [];

  const [leaderboardResult, setLeaderboardResult] = useState<LeaderboardLoadResult | null>(null);
  const [disclosures, setDisclosures] = useState(createInitialRankDisclosureState);

  // Adaptive Review Center local state
  const [reviewBucket, setReviewBucket] = useState<ReviewStatusBucket>('recomendados');
  const [domainFilter, setDomainFilter] = useState<ReviewDomain | 'all'>('all');
  const [showDomainFilters, setShowDomainFilters] = useState(false);
  const [showInsightsPanel, setShowInsightsPanel] = useState(false);
  const [showTrailsPanel, setShowTrailsPanel] = useState(false);
  const [showTimelinePanel, setShowTimelinePanel] = useState(false);

  // Inline Review Session state
  const [sessionDeck, setSessionDeck] = useState<InlineReviewCard[] | null>(null);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [sessionFlipped, setSessionFlipped] = useState(false);
  const [sessionAnswer, setSessionAnswer] = useState<number | 'idk' | null>(null);
  const [sessionStats, setSessionStats] = useState({ remembered: 0, reinforce: 0, finished: false });

  const summary = useMemo(
    () => buildRankOverviewSummary(state, leaderboardResult),
    [state, leaderboardResult],
  );
  const medalGuide = useMemo(() => buildRankingMedalsGuide(), []);
  const progression = useMemo(() => evaluateStudentProgression(state), [state]);
  const domainMastery = useMemo(() => evaluateDomainMastery(state), [state]);
  const structuredTrails = useMemo(() => getAdaptedLearningTrails(state), [state]);
  const reviewPlan = useMemo(() => buildAdaptiveReviewPlan(state), [state]);

  const activeBucketItems = useMemo(() => {
    const base = reviewPlan.byStatus[reviewBucket];
    if (domainFilter === 'all') return base;
    return base.filter((i) => i.domain === domainFilter);
  }, [reviewPlan, reviewBucket, domainFilter]);

  const availableDomains = useMemo(() => {
    const map = new Map<ReviewDomain, { label: string; count: number }>();
    for (const item of reviewPlan.items) {
      const prev = map.get(item.domain);
      map.set(item.domain, { label: item.domainLabel, count: (prev?.count ?? 0) + 1 });
    }
    return Array.from(map.entries());
  }, [reviewPlan.items]);

  const startInlineSession = (cards: InlineReviewCard[]) => {
    if (cards.length === 0) return;
    setSessionDeck(cards);
    setSessionIdx(0);
    setSessionFlipped(false);
    setSessionAnswer(null);
    setSessionStats({ remembered: 0, reinforce: 0, finished: false });
  };

  const launchItemReview = (item: AdaptiveReviewItem) => {
    if (item.inlineQuizQuestionId || item.inlineFlashcard) {
      const match = reviewPlan.quickSessionDeck.find((c) => c.id === `deck-${item.id}`);
      if (match) {
        startInlineSession([match]);
        return;
      }
      if (item.inlineFlashcard) {
        startInlineSession([
          {
            id: `single-${item.id}`,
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
          },
        ]);
        return;
      }
    }
    if (onNavigateTarget) {
      onNavigateTarget({
        moduleId: item.moduleId,
        tab: item.tab,
        targetId: item.targetId,
        actionLabel: `Revisar ${item.title}`,
      });
    }
  };

  const advanceSession = (wasRemembered: boolean) => {
    if (!sessionDeck) return;
    const nextStats = {
      remembered: sessionStats.remembered + (wasRemembered ? 1 : 0),
      reinforce: sessionStats.reinforce + (wasRemembered ? 0 : 1),
      finished: sessionIdx + 1 >= sessionDeck.length,
    };
    setSessionStats(nextStats);
    if (nextStats.finished) {
      const todayKey = new Date().toISOString().slice(0, 10);
      if (onCompleteStudyReward && nextStats.remembered > 0) {
        onCompleteStudyReward({
          category: 'adaptive_review',
          itemId: `session-${todayKey}`,
          title: 'Sessão de Revisão Adaptativa concluída!',
          subtitle: `${nextStats.remembered}/${sessionDeck.length} consolidados hoje`,
          verified: true,
        });
      }
    } else {
      setSessionIdx((i) => i + 1);
      setSessionFlipped(false);
      setSessionAnswer(null);
    }
  };

  const toggleDisclosure = (key: RankDisclosureKey) => {
    setDisclosures((prev) => toggleRankDisclosureSection(prev, key));
  };

  const handleGateClick = (gateKey: string) => {
    if (!onNavigateTarget) return;
    const target = getRankGateNavigationTarget(gateKey);
    onNavigateTarget(target);
  };

  const metGatesCount = level.nextRankGates.filter((g) => g.met).length;

  const openModuleDirect = (moduleId?: ModuleId, tab?: MainTab, targetId?: string, label = 'Abrir') => {
    if (!onNavigateTarget) return;
    onNavigateTarget({ moduleId, tab, targetId, actionLabel: label });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white truncate">
            {mode === 'trilha' ? 'Revisão Adaptativa' : 'Ranking e Progressão'}
          </h1>
          <InfoPopover
            title={mode === 'trilha' ? 'Central de Revisão Adaptativa' : 'Sistema de Ranking e 8 Patentes'}
            body={
              mode === 'trilha'
                ? 'Organiza revisões somente a partir do que você realmente já estudou, errou ou marcou como “Não sei”. Conteúdos inéditos aparecem separados em Sugestões de aprendizado.'
                : 'O Top 100 compara sua experiência total (XP). Já os 8 Ranks educacionais combinam XP e metas práticas reais.'
            }
            align="left"
          />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {mode === 'trilha' && reviewPlan.items.length > 0 && (
            <button
              type="button"
              data-testid="review-filter-toggle"
              onClick={() => setShowDomainFilters((v) => !v)}
              aria-label="Filtrar revisões por módulo"
              title="Filtrar por módulo"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                showDomainFilters || domainFilter !== 'all'
                  ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          )}
          <span className="text-xs font-mono font-semibold tabular-nums text-gold-700 dark:text-gold-300 shrink-0 whitespace-nowrap">
            {level.badgeLabel}
          </span>
        </div>
      </div>

      {mode === 'trilha' ? (
        <div className="space-y-5" data-testid="adaptive-review-center">
          {/* Primary Focus: Adaptive Review Command Banner */}
          <section className="rounded-2xl bg-[#0D192B] border border-white/10 text-white p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C56E]">
                  Central baseada no seu histórico real
                </div>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-white">
                  {reviewPlan.summary.recomendadosCount > 0
                    ? `${reviewPlan.summary.recomendadosCount} item(ns) prioritário(s) para revisar hoje`
                    : reviewPlan.summary.hasRealHistory
                    ? 'Suas revisões urgentes estão em dia'
                    : 'Seu centro de revisão começa assim que você estudar'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {reviewPlan.summary.hasRealHistory
                    ? 'Priorizamos erros, respostas “Não sei”, ciclos espaçados e conteúdos estudados recentemente para fortalecer sua retenção.'
                    : 'Nenhum conteúdo inédito é tratado como revisão. Comece por uma sugestão de aprendizado abaixo e seus ciclos adaptativos aparecerão automaticamente aqui.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {reviewPlan.quickSessionDeck.length > 0 && !sessionDeck && (
                  <button
                    type="button"
                    data-testid="start-adaptive-review-btn"
                    onClick={() => startInlineSession(reviewPlan.quickSessionDeck)}
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#C89E3C] text-[#0B1628] text-xs sm:text-sm font-semibold hover:brightness-105 cursor-pointer shadow-sm"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Iniciar revisão ({reviewPlan.quickSessionDeck.length})
                  </button>
                )}
                {reviewPlan.summary.idkPendingCount + reviewPlan.summary.wrongPendingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => openModuleDirect('quizzes', 'desafios', 'review', 'Revisão de Quizzes')}
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#E6C56E]" />
                    Revisão completa de Quizzes
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="text-[11px] text-slate-400">Recomendados</div>
                <div className="font-mono text-xl font-bold tabular-nums text-[#E6C56E]">
                  {reviewPlan.summary.recomendadosCount}
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="text-[11px] text-slate-400">Pendentes</div>
                <div className="font-mono text-xl font-bold tabular-nums text-white">
                  {reviewPlan.summary.pendentesCount}
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="text-[11px] text-slate-400">Revisados</div>
                <div className="font-mono text-xl font-bold tabular-nums text-emerald-400">
                  {reviewPlan.summary.revisadosCount}
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="text-[11px] text-slate-400">Erros / “Não sei”</div>
                <div className="font-mono text-xl font-bold tabular-nums text-amber-300">
                  {reviewPlan.summary.wrongPendingCount + reviewPlan.summary.idkPendingCount}
                </div>
              </div>
            </div>
          </section>

          {/* Inline Interactive Review Session */}
          {sessionDeck && (
            <section
              data-testid="inline-review-session"
              className="bg-white dark:bg-[#111C30] border-2 border-gold-400/70 rounded-2xl p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                    Sessão de Revisão Adaptativa
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {sessionStats.finished
                      ? `Sessão encerrada · ${sessionStats.remembered}/${sessionDeck.length} consolidados`
                      : `Item ${sessionIdx + 1} de ${sessionDeck.length} · ${sessionDeck[sessionIdx]?.domainLabel}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSessionDeck(null)}
                  aria-label="Fechar sessão de revisão"
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {sessionStats.finished ? (
                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 p-5 text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h3 className="font-editorial text-lg font-semibold text-navy-950 dark:text-white">
                    Revisão concluída!
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Você consolidou <strong>{sessionStats.remembered}</strong> de{' '}
                    <strong>{sessionDeck.length}</strong> itens
                    {sessionStats.reinforce > 0
                      ? ` e marcou ${sessionStats.reinforce} para novo reforço em breve.`
                      : ' com excelente retenção.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSessionDeck(null)}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                  >
                    Voltar para a Central de Revisão
                  </button>
                </div>
              ) : (() => {
                const card = sessionDeck[sessionIdx];
                if (!card) return null;
                if (card.kind === 'quiz' && card.question) {
                  const q = card.question;
                  const answered = sessionAnswer !== null;
                  const isCorrect = sessionAnswer === q.correctIndex;
                  return (
                    <div className="space-y-3">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Motivo: {card.reason}
                      </div>
                      <h3 className="font-editorial text-base sm:text-lg font-semibold text-navy-950 dark:text-white leading-snug">
                        {q.prompt}
                      </h3>
                      <div className="space-y-2">
                        {q.options.map((opt, idx) => {
                          const selected = sessionAnswer === idx;
                          const rightOpt = idx === q.correctIndex;
                          let cls =
                            'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D1626] hover:border-gold-400';
                          if (answered) {
                            if (rightOpt) {
                              cls =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';
                            } else if (selected) {
                              cls =
                                'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                            }
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={answered}
                              onClick={() => {
                                setSessionAnswer(idx);
                                const outcome: AnswerOutcome =
                                  idx === q.correctIndex ? 'correct' : 'wrong';
                                onRecordAttempt?.(
                                  {
                                    questionId: q.id,
                                    category: q.category,
                                    competency: q.competency,
                                    outcome,
                                    selectedIndex: idx,
                                    source: 'review',
                                  },
                                  q,
                                );
                              }}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {!answered ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSessionAnswer('idk');
                            onRecordAttempt?.(
                              {
                                questionId: q.id,
                                category: q.category,
                                competency: q.competency,
                                outcome: 'idk',
                                selectedIndex: null,
                                source: 'review',
                              },
                              q,
                            );
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-gold-400 cursor-pointer"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          Ainda não sei — quero revisar a explicação
                        </button>
                      ) : (
                        <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                          <div className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                            {isCorrect
                              ? 'Resposta confirmada!'
                              : sessionAnswer === 'idk'
                              ? 'Honestidade registrada — veja a explicação:'
                              : 'Veja o fundamento bíblico:'}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {q.explanation}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] font-mono text-slate-500">
                              {q.reference}
                            </span>
                            <button
                              type="button"
                              onClick={() => advanceSession(isCorrect)}
                              className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                            >
                              {sessionIdx + 1 >= sessionDeck.length ? 'Finalizar revisão' : 'Próximo item'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                // Flashcard inline review
                return (
                  <div className="space-y-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Motivo: {card.reason}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSessionFlipped((f) => !f)}
                      className="w-full min-h-[170px] rounded-2xl bg-gradient-to-br from-navy-950 to-navy-900 text-white p-5 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer border border-white/10 hover:border-gold-400/60"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-300">
                        {sessionFlipped ? 'Resposta · Toque para voltar' : 'Pergunta de retenção · Toque para revelar'}
                      </span>
                      <p className="font-editorial text-lg font-semibold leading-snug max-w-xl">
                        {sessionFlipped ? card.back : card.front}
                      </p>
                      {sessionFlipped && card.reference && (
                        <span className="text-xs font-mono text-gold-200">{card.reference}</span>
                      )}
                      {!sessionFlipped && (
                        <span className="inline-flex items-center gap-1 text-xs text-gold-300">
                          <RotateCw className="w-3.5 h-3.5" />
                          Revelar explicação
                        </span>
                      )}
                    </button>

                    {sessionFlipped && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => advanceSession(false)}
                          className="px-3.5 min-h-[40px] rounded-xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-200 text-xs font-semibold cursor-pointer"
                        >
                          Preciso reforçar depois
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (card.collectibleId) {
                              onMarkCollectibleReviewed?.(card.collectibleId);
                            }
                            advanceSession(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Lembrei bem · Próximo
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </section>
          )}

          {/* Collapsible Domain Filters */}
          {showDomainFilters && availableDomains.length > 0 && (
            <section
              data-testid="review-domain-filters"
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-2 animate-pop-in"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Filtrar fila de revisão por módulo</span>
                {domainFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setDomainFilter('all')}
                    className="text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                  >
                    Mostrar todos
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDomainFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    domainFilter === 'all'
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Todos ({reviewPlan.items.length})
                </button>
                {availableDomains.map(([dom, meta]) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setDomainFilter(dom)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      domainFilter === dom
                        ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {meta.label} ({meta.count})
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Review Queue Tabs: Recomendados | Pendentes | Revisados */}
          <section className="space-y-3" data-testid="review-queue-section">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 bg-slate-200/70 dark:bg-white/10 rounded-xl p-1">
                {(
                  [
                    {
                      id: 'recomendados',
                      label: 'Recomendados',
                      count: reviewPlan.summary.recomendadosCount,
                    },
                    {
                      id: 'pendentes',
                      label: 'Pendentes',
                      count: reviewPlan.summary.pendentesCount,
                    },
                    {
                      id: 'revisados',
                      label: 'Revisados',
                      count: reviewPlan.summary.revisadosCount,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`review-tab-${tab.id}`}
                    onClick={() => setReviewBucket(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      reviewBucket === tab.id
                        ? 'bg-white dark:bg-navy-900 text-navy-950 dark:text-gold-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Ciclo espaçado: {SPACED_INTERVAL_DAYS.map((d) => `${d}d`).join(' · ')}
              </span>
            </div>

            {activeBucketItems.length === 0 ? (
              <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-navy-950 dark:text-white">
                  {reviewBucket === 'recomendados'
                    ? 'Nenhuma revisão urgente pendente nesta visão.'
                    : reviewBucket === 'pendentes'
                    ? 'Nenhum item pendente de reforço neste filtro.'
                    : 'Seus itens revisados aparecerão aqui conforme você consolida o aprendizado.'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  {reviewPlan.summary.hasRealHistory
                    ? 'Alterne entre as abas acima ou limpe o filtro de módulo para ver outros conteúdos já estudados.'
                    : 'Estude um capítulo, responda um quiz ou explore a Formação Cristã abaixo — o sistema nunca cria revisões artificiais de conteúdos não estudados.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeBucketItems.slice(0, 20).map((item) => (
                  <article
                    key={item.id}
                    data-testid={`review-item-${item.priority}`}
                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-[#111C30] ${
                      item.priority === 'alta'
                        ? 'border-amber-400/70 dark:border-amber-500/40'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className={`font-semibold ${
                            item.priority === 'alta'
                              ? 'text-amber-700 dark:text-amber-300'
                              : item.priority === 'media'
                              ? 'text-gold-700 dark:text-gold-300'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {item.priority === 'alta'
                            ? 'Alta prioridade'
                            : item.priority === 'media'
                            ? 'Reforço recomendado'
                            : 'Manutenção'}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {item.domainLabel}
                        </span>
                        {typeof item.daysSinceContact === 'number' && (
                          <>
                            <span className="text-slate-400">·</span>
                            <span className="font-mono text-slate-500 dark:text-slate-400">
                              {item.daysSinceContact === 0
                                ? 'hoje'
                                : `há ${item.daysSinceContact}d`}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="font-editorial text-base font-semibold text-navy-950 dark:text-white leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.reason}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => launchItemReview(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold hover:opacity-95 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        Revisar
                      </button>
                      {item.moduleId && (item.inlineQuizQuestionId || item.inlineFlashcard) && (
                        <button
                          type="button"
                          onClick={() =>
                            openModuleDirect(item.moduleId, item.tab, item.targetId, item.title)
                          }
                          aria-label={`Abrir ${item.domainLabel}`}
                          title={`Abrir no módulo ${item.domainLabel}`}
                          className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-gold-400 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Clearly Separated "Sugestões de aprendizado" (strictly UNSTUDIED content) */}
          {reviewPlan.learningSuggestions.length > 0 && (
            <section
              data-testid="learning-suggestions-section"
              className="bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                  <div>
                    <h2 className="font-editorial text-base sm:text-lg font-semibold text-navy-950 dark:text-white">
                      Sugestões de aprendizado
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Conteúdos novos ainda não estudados — separados da sua fila de revisão.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {reviewPlan.learningSuggestions.map((sug) => (
                  <button
                    key={sug.id}
                    type="button"
                    onClick={() =>
                      openModuleDirect(sug.moduleId, sug.tab, sug.targetId, sug.title)
                    }
                    className="text-left rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400 p-3.5 space-y-1.5 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                      <span>{sug.domainLabel} · Novo estudo</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="text-sm font-semibold text-navy-950 dark:text-white leading-snug">
                      {sug.title}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {sug.reason}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Collapsible Secondary Panels (Competencies, Trails, Timeline) */}
          <section className="space-y-2.5" aria-label="Painéis complementares de análise">
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                aria-expanded={showInsightsPanel}
                onClick={() => setShowInsightsPanel((v) => !v)}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <BarChart3 className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-navy-950 dark:text-white">
                      Competências e Domínio por Dimensão
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {outcomes.correct} acertos · {outcomes.wrong} erros · {outcomes.idk} “Não sei” · Etapa {progression.currentStage}/8
                    </div>
                  </div>
                </div>
                {showInsightsPanel ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {showInsightsPanel && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {keys.map((k) => {
                      const info = COMPETENCY_LABELS[k];
                      const sc = scores[k];
                      return (
                        <div
                          key={k}
                          className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-navy-950 dark:text-white">
                              {info.label}
                            </span>
                            <span className="font-mono font-semibold tabular-nums text-gold-700 dark:text-gold-300">
                              {sc.score}%
                            </span>
                          </div>
                          <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gold-500"
                              style={{ width: `${Math.max(3, sc.score)}%` }}
                            />
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {sc.correct} acertos · {sc.wrong} erros · {sc.idk} “Não sei”
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {domainMastery.map((d) => (
                      <div key={d.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-navy-900 dark:text-slate-100">
                            {d.label}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-500">
                            {d.score}% · {d.evidenceLabel}
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              d.status === 'solido'
                                ? 'bg-emerald-500'
                                : d.status === 'em_evolucao'
                                ? 'bg-gold-400'
                                : 'bg-sky-400'
                            }`}
                            style={{ width: `${Math.max(3, d.score)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                aria-expanded={showTrailsPanel}
                onClick={() => setShowTrailsPanel((v) => !v)}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Target className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-navy-950 dark:text-white">
                      Trilhas Complementares de Formação
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {structuredTrails.filter((t) => t.progress.percent >= 100).length}/
                      {structuredTrails.length} percursos estruturados concluídos
                    </div>
                  </div>
                </div>
                {showTrailsPanel ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {showTrailsPanel && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 grid sm:grid-cols-2 gap-2.5">
                  {structuredTrails.map((trail) => {
                    const { percent, completed, target } = trail.progress;
                    return (
                      <div
                        key={trail.id}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1626] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono text-gold-700 dark:text-gold-300">
                              {trail.level} · {completed}/{target}
                            </div>
                            <div className="text-xs font-semibold text-navy-950 dark:text-white leading-snug">
                              {trail.title}
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                            {percent}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${percent >= 100 ? 'bg-emerald-500' : 'bg-gold-500'}`}
                            style={{ width: `${Math.max(4, percent)}%` }}
                          />
                        </div>
                        {onNavigateTarget && trail.steps[0] && (
                          <button
                            type="button"
                            onClick={() =>
                              openModuleDirect(
                                trail.steps[0].targetModule,
                                undefined,
                                undefined,
                                trail.steps[0].label,
                              )
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                          >
                            Abrir percurso <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                aria-expanded={showTimelinePanel}
                onClick={() => setShowTimelinePanel((v) => !v)}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <History className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-navy-950 dark:text-white">
                      Histórico recente de estudos
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Linha do tempo unificada de atividades concluídas e pausadas
                    </div>
                  </div>
                </div>
                {showTimelinePanel ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {showTimelinePanel && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <LearningTimelinePanel state={state} />
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <>
          {/* PRIORIDADE 1 + 2 + 3: Posição atual, XP & Progresso e Medalhas/Conquistas em destaque */}
          <section
            data-testid="rank-priority-hero"
            className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-6 space-y-5 border border-white/10"
          >
            {/* Row 1: Posição atual no Ranking Global + Patente atual */}
            <div className="grid sm:grid-cols-[minmax(0,1fr)_auto] gap-4 items-start pb-4 border-b border-white/10">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-semibold text-[#DFB858]">Posição atual no Top 100</span>
                  {summary.isAnonymousInRanking && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <EyeOff className="w-3 h-3" />
                      Modo anônimo ativo
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    data-testid="rank-current-position"
                    className={`font-editorial text-2xl sm:text-3xl font-semibold tabular-nums ${
                      summary.isInTop100 ? 'text-white' : 'text-slate-200'
                    }`}
                  >
                    {summary.positionHeadline}
                  </span>
                  {summary.currentRankingMedal && (
                    <RankingMedalBadge medal={summary.currentRankingMedal} size="md" />
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{summary.positionSubtitle}</p>
              </div>

              <div className="sm:text-right space-y-1.5 shrink-0">
                <div className="text-[11px] text-slate-400">Rank individual</div>
                <div className="flex sm:justify-end">
                  <RankPill rankTitle={summary.rankFullTitle} />
                </div>
              </div>
            </div>

            {/* Row 2: XP Total e Progresso para o próximo rank */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span
                    data-testid="rank-total-xp"
                    className="font-editorial text-3xl sm:text-4xl font-semibold tabular-nums text-white"
                  >
                    {summary.xp.toLocaleString('pt-BR')} XP
                  </span>
                  <span className="text-xs text-slate-400">acumulados neste perfil</span>
                </div>

                {!summary.isMaxed && summary.nextSubLevelLabel !== 'Patamar máximo' ? (
                  <span className="font-mono text-xs text-[#DFB858] tabular-nums">
                    Faltam {summary.xpRemainingToNext.toLocaleString('pt-BR')} XP para{' '}
                    {summary.nextSubLevelLabel}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-emerald-300">
                    Rank máximo alcançado · Mestre I
                  </span>
                )}
              </div>

              <div className="h-2.5 bg-white/12 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(summary.isMaxed ? 100 : 4, summary.progressPercent)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 tabular-nums">
                {summary.isMaxed ? (
                  <span className="text-emerald-300 font-medium">
                    Mestre I é o rank máximo do Tevok (sem próxima divisão)
                  </span>
                ) : (
                  <span>
                    Próxima patente: <strong className="text-white">{summary.nextTitle}</strong>
                  </span>
                )}
                <span className="text-slate-400">
                  {level.nextRankGates.length > 0
                    ? `${metGatesCount}/${level.nextRankGates.length} requisitos cumpridos`
                    : 'Rank máximo concluído'}
                </span>
              </div>
            </div>

            {/* Row 3: Medalhas & Conquistas relevantes em destaque (sem poluição) */}
            <div className="pt-4 border-t border-white/10 grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] text-slate-400">Medalha atual no ranking</div>
                  <div className="text-xs sm:text-sm font-semibold text-white truncate">
                    {summary.currentRankingMedal
                      ? summary.currentRankingMedal.label
                      : 'Sem medalha ativa no Top 100'}
                  </div>
                </div>
                {summary.currentRankingMedal ? (
                  <RankingMedalBadge medal={summary.currentRankingMedal} size="sm" />
                ) : (
                  <Trophy className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                )}
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] text-slate-400">Conquistas desbloqueadas</div>
                  <div className="text-xs sm:text-sm font-semibold text-white tabular-nums">
                    {summary.unlockedAchievementsCount} de {summary.totalAchievementsCount} medalhas
                  </div>
                </div>
                {onOpenConquistas && (
                  <button
                    type="button"
                    onClick={onOpenConquistas}
                    className="min-h-[36px] inline-flex items-center gap-1 px-3 rounded-lg bg-[#C89E3C] text-[#0B1628] text-xs font-semibold hover:brightness-105 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <span>Ver Conquistas</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* PRIORIDADE 4: Ranking global — Os 100 melhores perfis */}
          <LeaderboardSection
            uid={uid}
            profileSlot={profileSlot}
            currentUserMeta={{
              joinedAt: state.profile.joinedAt,
              createdLocalDate: state.profile.createdLocalDate,
              publicStats: extractPublicStatsFromState(state),
              featuredAchievementIds: state.featuredAchievementIds ?? [],
            }}
            onBestPositionDiscovered={onBestPositionDiscovered}
            onLoadedResult={setLeaderboardResult}
          />

          {/* PRIORIDADE 5: Estatísticas e detalhes complementares (Progressive Disclosure — 0 leituras extras) */}
          <section
            aria-label="Detalhes complementares do ranking"
            data-testid="rank-progressive-disclosure"
            className="space-y-2.5"
          >
            {/* 5a. Ver requisitos do próximo rank */}
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                data-testid="toggle-rank-requirements"
                aria-expanded={disclosures.requirements}
                onClick={() => toggleDisclosure('requirements')}
                className="w-full min-h-[48px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Target className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Ver requisitos do próximo rank
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {level.nextTitle} · {metGatesCount}/{level.nextRankGates.length} concluídos
                    </div>
                  </div>
                </div>
                {disclosures.requirements ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {disclosures.requirements && (
                <div
                  data-testid="next-rank-requirements"
                  className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3"
                >
                  {level.nextRankGates.length === 0 ? (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-xs text-emerald-800 dark:text-emerald-200">
                      Você alcançou a categoria máxima (Mestre I). Continue revisando e
                      aprofundando seu estudo diário!
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Toque em qualquer meta abaixo para abrir a atividade correspondente.
                      </p>
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {level.nextRankGates.map((g) => {
                          const pct =
                            g.required > 0
                              ? Math.min(100, Math.round((g.current / g.required) * 100))
                              : 100;
                          const target = getRankGateNavigationTarget(g.key);
                          return (
                            <button
                              key={g.key}
                              type="button"
                              data-testid={`rank-gate-${g.key}`}
                              onClick={() => handleGateClick(g.key)}
                              className={`w-full text-left rounded-xl border p-3.5 space-y-2 transition cursor-pointer group ${
                                g.met
                                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60 hover:border-emerald-400'
                                  : 'bg-slate-50/70 dark:bg-[#0D1626] border-slate-200 dark:border-slate-800 hover:border-gold-400 hover:bg-white dark:hover:bg-[#132036]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span
                                  className={`text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${
                                    g.met
                                      ? 'text-emerald-800 dark:text-emerald-300'
                                      : 'text-navy-950 dark:text-white'
                                  }`}
                                >
                                  {g.met ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  ) : (
                                    <Lock className="w-3.5 h-3.5 text-gold-600 dark:text-gold-400 shrink-0" />
                                  )}
                                  <span>{g.label}</span>
                                </span>
                                <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                                  {g.current}
                                  {g.suffix ?? ''} / {g.required}
                                  {g.suffix ?? ''}
                                </span>
                              </div>

                              <div className="h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    g.met ? 'bg-emerald-500' : 'bg-gold-500'
                                  }`}
                                  style={{ width: `${Math.max(4, pct)}%` }}
                                />
                              </div>

                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-slate-500 dark:text-slate-400">
                                  {g.met
                                    ? 'Meta atingida'
                                    : `Faltam ${Math.max(0, g.required - g.current)}${g.suffix ?? ''}`}
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold text-navy-800 dark:text-gold-300 group-hover:translate-x-0.5 transition-transform">
                                  {target.actionLabel}
                                  <ArrowRight className="w-3 h-3" />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* 5b. Ver estatísticas */}
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                data-testid="toggle-rank-stats"
                aria-expanded={disclosures.stats}
                onClick={() => toggleDisclosure('stats')}
                className="w-full min-h-[48px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <BarChart3 className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Ver estatísticas
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Dias de estudo, sequência, capítulos, lições e precisão
                    </div>
                  </div>
                </div>
                {disclosures.stats ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {disclosures.stats && (
                <div
                  data-testid="rank-stats-panel"
                  className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3 space-y-0.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Dias de estudo
                      </div>
                      <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                        {summary.studyDays}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3 space-y-0.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                        <Flame className="w-3 h-3 text-amber-500" />
                        <span>Sequência atual</span>
                      </div>
                      <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                        {summary.streakDays}d{' '}
                        <span className="text-[11px] font-normal text-slate-400">
                          (máx. {summary.bestStreakDays}d)
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3 space-y-0.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Capítulos / Lições
                      </div>
                      <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                        {summary.chaptersRead} / {summary.lessonsCompleted}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3 space-y-0.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Precisão em quizzes
                      </div>
                      <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                        {summary.accuracyPercent}%
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {state.profile.algorithmRankReason}
                  </p>
                </div>
              )}
            </div>

            {/* 5c. Histórico do ranking (mantém melhor marca histórica isolada da posição atual) */}
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                data-testid="toggle-rank-history"
                aria-expanded={disclosures.history}
                onClick={() => toggleDisclosure('history')}
                className="w-full min-h-[48px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <History className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Histórico do ranking
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Melhor marca histórica no Top 100 e evolução das patentes
                    </div>
                  </div>
                </div>
                {disclosures.history ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {disclosures.history && (
                <div
                  data-testid="rank-history-panel"
                  className="px-4 sm:px-5 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4"
                >
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0D1626] border border-slate-200 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Melhor marca histórica no Top 100
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Registro histórico máximo alcançado — não representa sua posição atual se
                        você saiu do Top 100.
                      </p>
                    </div>
                    {summary.historicalBestPosition !== null && summary.historicalBestMedal ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-sm font-bold text-navy-900 dark:text-white tabular-nums">
                          {summary.historicalBestPosition}º lugar
                        </span>
                        <RankingMedalBadge medal={summary.historicalBestMedal} size="sm" />
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Ainda sem marca registrada no Top 100
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gold-600 dark:text-gold-400" />
                      <span>Evolução de ranks educacionais</span>
                    </div>
                    {rankHistory.length > 0 ? (
                      <div className="space-y-1.5">
                        {[...rankHistory].reverse().map((item, idx) => (
                          <div
                            key={`${item.rankTitle}-${item.date}-${idx}`}
                            className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800 text-xs"
                          >
                            <span className="font-semibold text-navy-950 dark:text-white truncate">
                              {item.rankTitle}
                            </span>
                            <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                              {item.xp.toLocaleString('pt-BR')} XP · {item.date}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Você está em <strong>{level.fullTitle}</strong>. Novas
                        mudanças de categoria e divisão aparecerão aqui com data e XP.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 5d. Entender as medalhas */}
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                data-testid="toggle-rank-medals"
                aria-expanded={disclosures.medals}
                onClick={() => toggleDisclosure('medals')}
                className="w-full min-h-[48px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Award className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Entender as medalhas
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Critérios reais do Top 100 e diferença entre medalha atual e histórica
                    </div>
                  </div>
                </div>
                {disclosures.medals ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {disclosures.medals && (
                <div
                  data-testid="rank-medals-panel"
                  className="px-4 sm:px-5 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
                >
                  {medalGuide.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.description}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-gold-700 dark:text-gold-300 shrink-0">
                        {item.rangeLabel}
                      </span>
                    </div>
                  ))}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                    Medalhas e posições medem apenas experiência de estudo na plataforma — jamais
                    autoridade espiritual ou maturidade pessoal.
                  </p>
                </div>
              )}
            </div>

            {/* 5e. Todos os 8 Ranks e Mais informações */}
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                data-testid="toggle-all-ranks"
                aria-expanded={disclosures.allRanks}
                onClick={() => toggleDisclosure('allRanks')}
                className="w-full min-h-[48px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Info className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Mais informações · Todas as 8 Categorias
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Explore as 8 categorias (Ferro V até Mestre I) e metas recomendadas
                    </div>
                  </div>
                </div>
                {disclosures.allRanks ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {disclosures.allRanks && (
                <div
                  data-testid="rank-all-ranks-panel"
                  className="px-3 sm:px-5 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800"
                >
                  <ArrowCarousel
                    items={EIGHT_RANKS}
                    initialIndex={Math.max(0, level.orderIndex)}
                    ariaLabel="As 8 categorias de rank do Tevok"
                    title="Todas as 8 Categorias (Ferro → Mestre)"
                    subtitle="Ferro a Líder: 5 divisões (V → I) · Mestre: 3 divisões (III → II → I)"
                    renderItem={(rk) => {
                      const gates = getRankGatesForEntry(rk, level.snapshot);
                      const userXp = Math.max(0, Math.floor(level.snapshot.xp));
                      const divisions = getDivisionsForCategory(rk.title, userXp);
                      const rangeLabel = formatCategoryRangeLabel(rk);
                      const xpSpanLabel = formatCategoryXpSpanLabel({
                        minXp: rk.min,
                        maxXp: rk.maxXp,
                        divisionCount: rk.divisionCount,
                      });
                      const unlocked = userXp >= rk.min;
                      const current = level.level === rk.rank;
                      const isMestreCategory = rk.rank === 8;
                      const catSpan = Math.max(1, rk.maxXp - rk.min);
                      const catProgressPct =
                        userXp >= rk.maxXp
                          ? 100
                          : userXp <= rk.min
                            ? 0
                            : Math.min(100, Math.max(0, Math.round(((userXp - rk.min) / catSpan) * 100)));
                      const xpToUnlockCategory = Math.max(0, rk.min - userXp);
                      const unmetCount = gates.filter((g) => !g.met).length;

                      return (
                        <div
                          data-testid={`rank-category-card-${rk.title.toLowerCase()}`}
                          className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
                            current
                              ? 'bg-[#0C1829] text-white border-gold-400'
                              : unlocked
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                              : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <RankEmblem rankTitle={current ? level.fullTitle : rk.title} size="md" />
                              <div className="space-y-1 min-w-0">
                                <div
                                  className={`text-xs font-mono tabular-nums ${
                                    current ? 'text-[#DFB858]' : 'text-gold-700 dark:text-gold-300'
                                  }`}
                                >
                                  Categoria {rk.rank}/8 · {xpSpanLabel} · {rk.divisionCount} divisões · +
                                  {rk.divisionStepXp.toLocaleString('pt-BR')} XP/divisão
                                </div>
                                <h3 className="font-editorial text-xl font-semibold">
                                  {current ? level.fullTitle : `${rk.title} (${rangeLabel})`}
                                </h3>
                                <p
                                  className={`text-xs leading-relaxed ${
                                    current ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                                  }`}
                                >
                                  {rk.description}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0">
                              {current && level.isMaxed ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Rank máximo
                                </span>
                              ) : current ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#DFB858]">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Rank atual
                                </span>
                              ) : unlocked ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                  <CheckCircle2 className="w-4 h-4" />
                                  Conquistado
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                                  <Lock className="w-3.5 h-3.5" />
                                  {unmetCount} {unmetCount === 1 ? 'requisito' : 'requisitos'}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Resumo de XP da categoria */}
                          <div
                            className={`rounded-xl border p-3 space-y-2 ${
                              current
                                ? 'bg-white/[0.05] border-white/10'
                                : 'bg-slate-50/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                              <span className={current ? 'text-slate-200' : 'text-slate-700 dark:text-slate-200'}>
                                Seu XP: <strong className="font-mono">{userXp.toLocaleString('pt-BR')} XP</strong>
                              </span>
                              <span
                                className={`font-mono font-semibold ${
                                  current && level.isMaxed
                                    ? 'text-emerald-300'
                                    : current
                                    ? 'text-[#DFB858]'
                                    : unlocked
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {isMestreCategory && userXp >= rk.maxXp
                                  ? 'Rank máximo alcançado'
                                  : unlocked
                                    ? `${catProgressPct}% concluído`
                                    : `Faltam ${xpToUnlockCategory.toLocaleString('pt-BR')} XP para ${rk.title} ${divisions[0]?.divisionRoman ?? ''}`}
                              </span>
                            </div>
                            <div
                              className={`h-2 rounded-full overflow-hidden ${
                                current ? 'bg-white/12' : 'bg-slate-200 dark:bg-slate-800'
                              }`}
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  unlocked
                                    ? 'bg-gradient-to-r from-[#C89E3C] to-[#E5C66B]'
                                    : 'bg-gradient-to-r from-slate-400 to-slate-500 dark:from-slate-500 dark:to-slate-400'
                                }`}
                                style={{ width: `${Math.max(catProgressPct > 0 ? 3 : 0, catProgressPct)}%` }}
                              />
                            </div>
                          </div>

                          {/* Divisões da categoria (5 para Ferro–Líder, 3 para Mestre) */}
                          <div className="space-y-1.5">
                            <div
                              className={`text-[11px] font-semibold uppercase tracking-wide ${
                                current ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              Divisões e XP necessário ({rangeLabel})
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {divisions.map((div) => {
                                const requiredLabel =
                                  div.requiredXp === 0
                                    ? '0 XP (inicial)'
                                    : div.isMax
                                      ? `${div.requiredXp.toLocaleString('pt-BR')}+ XP`
                                      : `${div.requiredXp.toLocaleString('pt-BR')} XP`;

                                const statusLabel = div.isMax && div.isUnlocked
                                  ? 'Rank máximo'
                                  : div.isCurrent
                                    ? div.isMax
                                      ? 'Rank máximo'
                                      : `Atual · faltam ${Math.max(0, (div.nextXp ?? div.requiredXp) - userXp).toLocaleString('pt-BR')} XP`
                                    : div.isUnlocked
                                      ? 'Conquistado'
                                      : `Faltam ${div.xpRemaining.toLocaleString('pt-BR')} XP`;

                                return (
                                  <div
                                    key={div.fullTitle}
                                    data-testid={`rank-division-row-${div.fullTitle.toLowerCase().replace(/\s+/g, '-')}`}
                                    className={`rounded-xl border px-3 py-2.5 space-y-1.5 ${
                                      div.isCurrent
                                        ? current
                                          ? 'bg-[#C89E3C]/18 border-[#DFB858]/70 text-white'
                                          : 'bg-[#C89E3C]/10 border-[#C89E3C]/60 text-slate-900 dark:text-white'
                                        : div.isUnlocked
                                          ? current
                                            ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-100'
                                            : 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200'
                                          : current
                                            ? 'bg-white/[0.04] border-white/10 text-slate-200'
                                            : 'bg-slate-50/70 dark:bg-white/[0.02] border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                      <span className="font-semibold flex items-center gap-1.5 min-w-0">
                                        {div.isCurrent ? (
                                          <Sparkles className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
                                        ) : div.isUnlocked ? (
                                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                        ) : (
                                          <Lock className="w-3 h-3 opacity-60 shrink-0" />
                                        )}
                                        <span className="truncate">{div.fullTitle}</span>
                                      </span>
                                      <span className="font-mono text-[11px] font-semibold tabular-nums shrink-0">
                                        {requiredLabel}
                                      </span>
                                    </div>
                                    <div
                                      className={`h-1.5 rounded-full overflow-hidden ${
                                        current ? 'bg-white/12' : 'bg-slate-200/90 dark:bg-slate-800'
                                      }`}
                                    >
                                      <div
                                        className={`h-full rounded-full transition-all duration-300 ${
                                          div.isMax && div.isUnlocked
                                            ? 'bg-emerald-400'
                                            : div.isCurrent
                                              ? 'bg-[#DFB858]'
                                              : div.isUnlocked
                                                ? 'bg-emerald-500/80'
                                                : 'bg-slate-400/70'
                                        }`}
                                        style={{ width: `${Math.max(div.progressPercent > 0 ? 4 : 0, div.progressPercent)}%` }}
                                      />
                                    </div>
                                    <div
                                      className={`text-[11px] font-mono tabular-nums ${
                                        div.isMax && div.isUnlocked
                                          ? current
                                            ? 'text-emerald-300 font-semibold'
                                            : 'text-emerald-700 dark:text-emerald-300 font-semibold'
                                          : current
                                            ? 'text-slate-300'
                                            : 'text-slate-500 dark:text-slate-400'
                                      }`}
                                    >
                                      {statusLabel}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-1">
                            <div
                              className={`text-[11px] font-medium ${
                                current ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              Metas recomendadas (clique para praticar):
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {gates.map((g) => (
                                <button
                                  key={g.key}
                                  type="button"
                                  onClick={() => handleGateClick(g.key)}
                                  className={`min-h-[32px] inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg font-mono border transition cursor-pointer ${
                                    g.met
                                      ? current
                                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
                                        : 'bg-emerald-100/80 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:border-emerald-500'
                                      : current
                                      ? 'bg-white/10 border-white/15 text-slate-100 hover:bg-white/20'
                                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                                  }`}
                                >
                                  <span>
                                    {g.met ? '✓ ' : ''}
                                    {g.key === 'xp' && g.required === 0
                                      ? `${g.label}: ${g.current.toLocaleString('pt-BR')} (inicial)`
                                      : `${g.label}: ${g.current.toLocaleString('pt-BR')}/${g.required.toLocaleString('pt-BR')}${g.suffix ?? ''}`}
                                  </span>
                                  <ArrowRight className="w-3 h-3 opacity-70" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    }}
                  />
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
