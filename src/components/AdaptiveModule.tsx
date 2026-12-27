import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  EyeOff,
  Flame,
  History,
  Info,
  Lock,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import {
  buildAdaptiveRecommendations,
  COMPETENCY_LABELS,
  computeCompetencyScores,
  EIGHT_RANKS,
  evaluateDomainMastery,
  evaluateRankProgress,
  getRankGatesForEntry,
  SPACED_INTERVAL_DAYS,
  summarizeOutcomes,
} from '../engine/adaptiveEngine';
import { evaluateStudentProgression } from '../data/learningProgression';
import { getAdaptedLearningTrails } from '../data/learningTrailsV040';
import { LearningTimelinePanel } from './LearningTimelinePanel';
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
import { CompetencyKey, TeolearnState } from '../types/teolearn';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { LeaderboardSection } from './LeaderboardSection';
import { RankingMedalBadge } from './RankingMedalBadge';

interface AdaptiveModuleProps {
  mode: 'trilha' | 'gamificacao';
  state: TeolearnState;
  uid?: string | null;
  profileSlot?: string | null;
  onBack: () => void;
  onOpenConquistas?: () => void;
  onNavigateTarget?: (target: RankGateNavigationTarget) => void;
  onBestPositionDiscovered?: (position: number, medalId: string) => void;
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

  const summary = useMemo(
    () => buildRankOverviewSummary(state, leaderboardResult),
    [state, leaderboardResult],
  );
  const medalGuide = useMemo(() => buildRankingMedalsGuide(), []);
  const progression = useMemo(() => evaluateStudentProgression(state), [state]);
  const domainMastery = useMemo(() => evaluateDomainMastery(state), [state]);
  const adaptiveRecs = useMemo(() => buildAdaptiveRecommendations(state), [state]);
  const structuredTrails = useMemo(() => getAdaptedLearningTrails(state), [state]);

  const toggleDisclosure = (key: RankDisclosureKey) => {
    setDisclosures((prev) => toggleRankDisclosureSection(prev, key));
  };

  const handleGateClick = (gateKey: string) => {
    if (!onNavigateTarget) return;
    const target = getRankGateNavigationTarget(gateKey);
    onNavigateTarget(target);
  };

  const metGatesCount = level.nextRankGates.filter((g) => g.met).length;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            {mode === 'trilha' ? 'Trilha Adaptativa' : 'Ranking e Progressão'}
          </h1>
          <InfoPopover
            title={mode === 'trilha' ? 'Indicadores locais' : 'Sistema de Ranking e 8 Patentes'}
            body={
              mode === 'trilha'
                ? 'Cinco indicadores educacionais calculados localmente a partir do seu histórico real — nunca avaliam vida espiritual.'
                : 'O Top 100 compara sua experiência total (XP). Já os 8 Ranks educacionais combinam XP e metas práticas reais.'
            }
            align="left"
          />
        </div>
        <span className="text-xs font-mono font-semibold tabular-nums text-gold-700 dark:text-gold-300 shrink-0 whitespace-nowrap">
          {level.badgeLabel}
        </span>
      </div>

      {mode === 'trilha' ? (
        <>
          <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {keys.map((k) => {
              const info = COMPETENCY_LABELS[k];
              const sc = scores[k];
              return (
                <div
                  key={k}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-editorial text-lg font-semibold">{info.label}</h2>
                    <span className="font-mono text-base font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                      {sc.score}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{info.question}</p>
                  <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold-500 transition-transform duration-300 origin-left"
                      style={{ transform: `scaleX(${sc.score / 100})` }}
                    />
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    Acertos: {sc.correct} · Erros: {sc.wrong} · Não sei: {sc.idk}
                  </div>
                </div>
              );
            })}
          </section>

          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="font-editorial text-xl font-semibold">Ciclo de revisão espaçada</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Intervalos sugeridos pelo motor local:{' '}
              {SPACED_INTERVAL_DAYS.map((d) => `dia ${d}`).join(', ')}. O domínio só é confirmado
              após acertos consecutivos em revisão.
            </p>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4 text-sm">
              <div>
                <div className="font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {outcomes.correct}
                </div>
                <div className="text-xs text-slate-500">Total de acertos</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-semibold tabular-nums text-rose-700 dark:text-rose-400">
                  {outcomes.wrong}
                </div>
                <div className="text-xs text-slate-500">Erros registrados</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-semibold tabular-nums text-gold-700 dark:text-gold-300">
                  {outcomes.idk}
                </div>
                <div className="text-xs text-slate-500">Declarações “Não sei”</div>
              </div>
            </div>
          </section>

          {/* 8-Stage Verifiable Competency Progression */}
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
                  Etapas de Formação (Etapa {progression.currentStage} de 8)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {progression.whereStartedLabel} · {progression.completedStagesCount}/8 etapas concluídas com critérios verificáveis.
                </p>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-gold-500/15 text-gold-700 dark:text-gold-300 font-semibold">
                {progression.completedStagesCount}/8
              </span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {progression.stages.map((st) => {
                const isCurrent = st.stage === progression.currentStage && !st.completed;
                return (
                  <div
                    key={st.code}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      st.completed
                        ? 'border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20'
                        : isCurrent
                        ? 'border-gold-400 bg-gold-50/40 dark:bg-gold-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-navy-950/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-gold-700 dark:text-gold-300">
                        {st.code}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-slate-500">
                        {st.progressPercent}%
                      </span>
                    </div>
                    <div className="font-semibold text-navy-900 dark:text-white leading-snug">
                      {st.title}
                    </div>
                    <div className="h-1 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${st.completed ? 'bg-emerald-500' : 'bg-gold-400'}`}
                        style={{ width: `${Math.max(4, st.progressPercent)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6-Domain Mastery + Contextual Recommendations */}
          <section className="grid lg:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
                Domínio por Dimensão Pedagógica
              </h2>
              <div className="space-y-2.5">
                {domainMastery.map((d) => (
                  <div key={d.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-navy-900 dark:text-slate-100">{d.label}</span>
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

            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
                Recomendações Adaptativas
              </h2>
              <div className="space-y-2">
                {adaptiveRecs.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/50 space-y-1"
                  >
                    <div className="text-xs font-semibold text-navy-900 dark:text-gold-200">
                      {rec.title}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {rec.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 10 Structured Learning Trails (v0.4.0) */}
          <section
            data-testid="learning-trails-v040"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
                  10 Trilhas de Formação Estruturada
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Percursos progressivos integrados aos seus registros reais de estudo e revisão.
                </p>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-gold-500/15 text-gold-700 dark:text-gold-300 font-semibold tabular-nums">
                {structuredTrails.filter((t) => t.progress.percent >= 100).length}/{structuredTrails.length} concluídas
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {structuredTrails.map((trail) => {
                const { percent, completed, target } = trail.progress;
                const isDone = percent >= 100;
                const isInProgress = completed > 0 && !isDone;
                return (
                <div
                  key={trail.id}
                  className={`p-4 rounded-xl border space-y-2.5 ${
                    isDone
                      ? 'border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : isInProgress
                      ? 'border-gold-400/70 bg-gold-50/30 dark:bg-gold-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-navy-950/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono font-semibold text-gold-700 dark:text-gold-300">
                        <span>{trail.level} · {trail.steps.length} etapas</span>
                        {trail.matchedByInterest && (
                          <span className="font-sans px-1.5 py-0.5 rounded bg-gold-500/15 text-gold-800 dark:text-gold-200 text-[10px]">
                            Alinhada ao seu interesse
                          </span>
                        )}
                      </div>
                      <h3 className="font-editorial text-sm font-semibold text-navy-900 dark:text-white leading-snug">
                        {trail.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-navy-900 dark:text-gold-300 shrink-0">
                      {percent}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {trail.interestNote ?? trail.objective}
                  </p>
                  <div className="h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isDone ? 'bg-emerald-500' : 'bg-gold-500'
                      }`}
                      style={{ width: `${Math.max(4, percent)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums line-clamp-1">
                      {completed}/{target} · {trail.deepeningPath}
                    </span>
                    {onNavigateTarget && trail.steps[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTarget({
                            moduleId: trail.steps[0].targetModule,
                            actionLabel: trail.steps[0].label,
                          })
                        }
                        className="shrink-0 inline-flex items-center gap-1 font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                      >
                        Abrir
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          </section>

          {/* Bounded Unified Learning Timeline */}
          <LearningTimelinePanel state={state} />
        </>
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

              <div className="sm:text-right space-y-1 shrink-0">
                <div className="text-[11px] text-slate-400">Patente educacional</div>
                <div className="text-sm sm:text-base font-semibold text-[#E5C66B]">
                  {summary.rankBadgeLabel} · {summary.rankFullTitle}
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

                {summary.nextSubLevelLabel !== 'Patamar máximo' ? (
                  <span className="font-mono text-xs text-[#DFB858] tabular-nums">
                    Faltam {summary.xpRemainingToNext.toLocaleString('pt-BR')} XP para{' '}
                    {summary.nextSubLevelLabel}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-emerald-300">
                    Patamar máximo de XP educacional alcançado
                  </span>
                )}
              </div>

              <div className="h-2.5 bg-white/12 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(4, summary.progressPercent)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 tabular-nums">
                <span>
                  Próxima patente: <strong className="text-white">{summary.nextTitle}</strong>
                </span>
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
                      Você alcançou o patamar máximo (Rank 1 · Mestre). Continue revisando e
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
                              {item.badgeLabel} · {item.rankTitle}
                            </span>
                            <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                              {item.xp.toLocaleString('pt-BR')} XP · {item.date}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Você está em <strong>{level.badgeLabel} · {level.fullTitle}</strong>. Novas
                        mudanças de patente aparecerão aqui com data e XP.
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
                      Mais informações · Todos os 8 Ranks
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Explore as 8 patentes (Rank 8 ao Rank 1) e seus requisitos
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
                    ariaLabel="Os 8 ranks do Tevok"
                    title="Todos os 8 Ranks (Rank 8 → Rank 1)"
                    subtitle="Explore descrições, profundidade sugerida e requisitos clicáveis de cada patente"
                    renderItem={(rk) => {
                      const gates = getRankGatesForEntry(rk, level.snapshot);
                      const unlocked = gates.every((g) => g.met) || rk.rank >= level.level;
                      const current = level.level === rk.rank;
                      const unmetCount = gates.filter((g) => !g.met).length;

                      return (
                        <div
                          className={`rounded-2xl border p-4 sm:p-5 space-y-3.5 ${
                            current
                              ? 'bg-[#0C1829] text-white border-gold-400'
                              : unlocked
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                              : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div
                                className={`text-xs font-mono ${
                                  current ? 'text-[#DFB858]' : 'text-gold-700 dark:text-gold-300'
                                }`}
                              >
                                {rk.badgeLabel} · A partir de {rk.min.toLocaleString('pt-BR')} XP ·
                                Profundidade {rk.suggestedDepth}
                              </div>
                              <h3 className="font-editorial text-xl font-semibold">
                                {current ? level.fullTitle : rk.title}
                              </h3>
                              <p
                                className={`text-xs leading-relaxed ${
                                  current ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {rk.description}
                              </p>
                            </div>

                            <div className="shrink-0">
                              {current ? (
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

                          {rk.rank < 8 && (
                            <div className="space-y-1.5 pt-1">
                              <div
                                className={`text-[11px] font-medium ${
                                  current ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                Requisitos (clique para praticar):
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
                                      {g.label}: {g.current}/{g.required}
                                      {g.suffix ?? ''}
                                    </span>
                                    <ArrowRight className="w-3 h-3 opacity-70" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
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
