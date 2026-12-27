import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  GraduationCap,
  Heart,
  Play,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { getNextNTLesson, NT_CURRICULUM } from '../data/ntCurriculumData';
import { normalizeCompletedUnitIds } from '../data/ntLessonMigration';
import { PRAYERS_LIBRARY } from '../data/prayersData';
import {
  computeRetentionProfile,
  evaluateRankProgress,
  summarizeOutcomes,
} from '../engine/adaptiveEngine';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { getDailyReadingPlan } from '../engine/dailyReadingPlan';
import { getMegaQuizStats } from '../engine/megaQuizBank';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { MainTab, ModuleId, TeolearnState } from '../types/teolearn';
import { useUiPref } from '../engine/uiPrefs';
import { computeAccumulatedStudyDays } from '../utils/profileStats';
import { InfoPopover } from './InfoPopover';

interface DashboardProps {
  state: TeolearnState;
  onNavigateTab: (tab: MainTab) => void;
  onOpenModule: (mod: ModuleId, targetId?: string) => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onStartDailyQuestion: () => void;
  onStartFixationTest: (category?: string) => void;
  onCompleteMission?: (missionId: string, xpReward: number) => void;
  onToggleATInterest?: (groupId: string) => void;
  onMarkDailyPsalmPrayed?: (psalmNumber: number, chapterId: string) => void;
  onOpenTutorial?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  state,
  onNavigateTab,
  onOpenModule,
  onOpenBibleChapter,
  onStartDailyQuestion,
}) => {
  const [showIdentityDetails, setShowIdentityDetails] = useUiPref('dash:identity', false);
  const [showEssential, setShowEssential] = useUiPref('dash:essential', true);
  const [showDailyTasks, setShowDailyTasks] = useUiPref('dash:daily', true);
  const [showShortcuts, setShowShortcuts] = useUiPref('dash:shortcuts', true);
  const [showStatsStrip, setShowStatsStrip] = useUiPref('dash:stats', false);
  const levelInfo = evaluateRankProgress(state);
  const outcomes = summarizeOutcomes(state.attempts);
  const quizStats = useMemo(() => getMegaQuizStats(), []);
  const retention = computeRetentionProfile(
    state.attempts,
    state.reviews,
    state.preferences.lessonPace
  );
  const normalizedUnits = useMemo(
    () => normalizeCompletedUnitIds(state.completedUnitIds),
    [state.completedUnitIds],
  );
  const nextNT = getNextNTLesson(normalizedUnits);
  const completedNTCount = NT_CURRICULUM.filter((l) =>
    normalizedUnits.includes(l.id)
  ).length;
  const ntPct = Math.round((completedNTCount / NT_CURRICULUM.length) * 100);
  const pendingWeak = state.reviews.filter((r) => !r.mastered).length;
  const transMeta =
    ALL_TRANSLATIONS.find((t) => t.id === state.preferences.defaultTranslation) ??
    ALL_TRANSLATIONS[0];

  const greetingName = state.profile.name?.trim() || 'Estudante';
  const displayRank = levelInfo.fullTitle;
  const displayRankBadge = levelInfo.badgeLabel;
  const todayStr = useLocalDateKey();
  const dailyPlan = useMemo(() => getDailyReadingPlan(state, todayStr), [state, todayStr]);
  const psalmItem = dailyPlan.items.find((i) => i.kind === 'psalm');
  const psalmPrayedToday = (state.dailyPsalmPrayedDates ?? []).includes(todayStr);

  // Single Recommended Action (Essencial Agora)
  const singleRecommendation = useMemo(() => {
    return {
      eyebrow: `Próximo passo recomendado · ${displayRankBadge}`,
      title: `${nextNT.bookName} — ${nextNT.title}`,
      subtitle: `Lição do Novo Testamento (${retention.lessonMode === 'micro' ? 'curta · 2 min' : `${nextNT.estimatedFullMin} min`}) para avançar com segurança na Palavra.`,
      ctaLabel: `Estudar ${nextNT.bookName}`,
      onPrimary: () => onOpenModule('escola', nextNT.id),
    };
  }, [displayRankBadge, nextNT, retention.lessonMode, onOpenModule]);

  // Tier 2: 4 Primary Essential Shortcuts (Bíblia, Quizzes, Oração, Escola Bíblica)
  const primaryActions: Array<{
    label: string;
    detail: string;
    icon: React.FC<{ className?: string }>;
    action: () => void;
  }> = [
    {
      label: 'Bíblia',
      detail: `Continuar leitura · ${transMeta.short}`,
      icon: BookOpen,
      action: () => onOpenBibleChapter(state.lastBibleChapterId || nextNT.chapterId),
    },
    {
      label: 'Quizzes',
      detail: `${quizStats.total.toLocaleString('pt-BR')} questões`,
      icon: Zap,
      action: () => onNavigateTab('desafios'),
    },
    {
      label: 'Oração',
      detail: psalmPrayedToday
        ? 'Salmo orado hoje'
        : `${PRAYERS_LIBRARY.length} orações · ${psalmItem?.reference ?? 'Salmo'}`,
      icon: Heart,
      action: () => onOpenModule('oracao'),
    },
    {
      label: 'Escola Bíblica',
      detail: `${completedNTCount}/${NT_CURRICULUM.length} lições NT`,
      icon: GraduationCap,
      action: () => onOpenModule('escola'),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-3 sm:space-y-3.5">
      {/* NÍVEL 0: Card do Usuário — Nome, Rank, Dias de Estudo e XP */}
      <header
        data-testid="dashboard-user-card"
        className="bg-[#0C1829] text-white border border-white/10 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight text-white break-words">
              Paz, {greetingName}
            </h1>
            <button
              type="button"
              onClick={() => onOpenModule('gamificacao')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#DFB858] hover:text-[#F0CF77] transition-colors cursor-pointer text-left"
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>
                {displayRankBadge} · {displayRank}
              </span>
              <ArrowRight className="w-3.5 h-3.5 opacity-80 shrink-0" />
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0 pt-0.5">
            <InfoPopover
              title="Como funciona seu rank?"
              body={`${state.profile.algorithmRankReason} Os 8 ranks evoluem de Rank 8 (Novo Convertido) até Rank 1 (Mestre), com 5 níveis cada, acompanhando suas leituras, lições e desafios reais.`}
              footer={`Ritmo: ${retention.label} · Tradução padrão: ${transMeta.short}`}
              align="right"
            />
            <button
              type="button"
              onClick={() => setShowIdentityDetails((v) => !v)}
              aria-expanded={showIdentityDetails}
              aria-label="Alternar detalhes da jornada"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {showIdentityDetails ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Highlight Metrics: Dias acumulados de estudo + XP acumulada */}
        <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-white/10">
          <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
              <span>Dias de estudo</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-lg sm:text-xl font-bold tabular-nums text-white leading-tight">
                {computeAccumulatedStudyDays(state)}
              </span>
              <span className="text-[11px] text-slate-300">
                {computeAccumulatedStudyDays(state) === 1 ? 'dia acumulado' : 'dias acumulados'}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
              <span>XP acumulada</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-lg sm:text-xl font-bold tabular-nums text-[#DFB858] leading-tight">
                {state.xp.toLocaleString('pt-BR')}
              </span>
              <span className="text-[11px] text-slate-300">XP</span>
            </div>
          </div>
        </div>

        {/* Slim Progress to Next Level */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
            <span className="truncate">
              {levelInfo.nextSubLevelLabel !== 'Patamar máximo'
                ? `Próximo nível: ${levelInfo.nextSubLevelLabel}`
                : 'Rank máximo educacional alcançado'}
            </span>
            <span className="font-mono tabular-nums text-[#DFB858] shrink-0">
              {levelInfo.progressPercent}%
            </span>
          </div>
          <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
              style={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
            />
          </div>
        </div>

        {showIdentityDetails && (
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 animate-teolearn-fade">
            <span>
              Sequência atual: <strong className="text-white tabular-nums">{state.streakDays}d</strong> · Tradução:{' '}
              <strong className="font-mono text-white">{transMeta.short}</strong>
            </span>
            <button
              type="button"
              onClick={() => onOpenModule('gamificacao')}
              className="text-[#DFB858] font-semibold hover:underline cursor-pointer"
            >
              Ver todos os ranks →
            </button>
          </div>
        )}
      </header>

      {/* NÍVEL 1: Essencial Agora (1 Recomendação Única e Direta) */}
      <section aria-label="Ação principal de estudo" className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowEssential((v) => !v)}
          aria-expanded={showEssential}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-semibold flex items-center gap-2 min-w-0">
            <Play className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 shrink-0" />
            <span className="truncate">Essencial agora</span>
            <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
              · {nextNT.bookName} ({ntPct}% NT concluído)
            </span>
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
            <span>{ntPct}% NT</span>
            {showEssential ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showEssential && (
          <div className="px-3 pb-3 pt-0.5 animate-teolearn-fade">
            <div className="bg-[#0C1829] text-white rounded-xl p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
              <div className="space-y-1.5 min-w-0">
                <div className="text-[11px] font-medium text-gold-300 leading-snug">
                  {singleRecommendation.eyebrow}
                </div>
                <h1 className="font-editorial text-xl sm:text-2xl font-semibold leading-tight">
                  {singleRecommendation.title}
                </h1>
                <p className="text-xs text-slate-300 leading-snug max-w-xl">
                  {singleRecommendation.subtitle}
                </p>
                <div className="pt-0.5 flex items-center gap-2 max-w-[240px]">
                  <div className="h-1.5 flex-1 bg-white/15 rounded-full overflow-hidden">
                    <div className="h-full bg-gold-400 rounded-full" style={{ width: `${Math.max(4, ntPct)}%` }} />
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-300">{ntPct}% NT</span>
                </div>
              </div>

              <div className="flex shrink-0 sm:min-w-[150px]">
                <button
                  type="button"
                  onClick={singleRecommendation.onPrimary}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 font-semibold text-xs transition-colors cursor-pointer shadow"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {singleRecommendation.ctaLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* NÍVEL 2: Tarefas Diárias logo abaixo do Essencial Agora (com expansor) */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDailyTasks((v) => !v)}
          aria-expanded={showDailyTasks}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
            <h2 className="text-xs sm:text-sm font-semibold truncate">
              Tarefas Diárias · Dia {dailyPlan.dayOfMonth}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-mono font-semibold tabular-nums text-navy-900 dark:text-gold-300">
              {dailyPlan.completedCount}/{dailyPlan.totalCount}
            </span>
            <div className="w-16 sm:w-20 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${Math.max(dailyPlan.completedCount > 0 ? 12 : 0, dailyPlan.progressPercent)}%` }}
              />
            </div>
            {showDailyTasks ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>
        </button>

        {showDailyTasks && (
          <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-2.5 animate-teolearn-fade">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
              {dailyPlan.encouragement}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {dailyPlan.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-daily-kind={item.kind}
                  data-daily-completed={item.completed ? 'true' : 'false'}
                  onClick={() => {
                    if (item.kind === 'proverb') onOpenModule('proverbios');
                    else if (item.kind === 'question') onStartDailyQuestion();
                    else if (item.kind === 'psalm_prayer') onOpenModule('oracao', 'daily-psalm');
                    else onOpenBibleChapter(item.chapterId);
                  }}
                  className={`text-left p-3 rounded-xl border transition-colors flex flex-col justify-between gap-1.5 cursor-pointer ${
                    item.completed
                      ? 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-400 dark:border-emerald-700'
                      : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`font-semibold ${
                        item.completed
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-gold-700 dark:text-gold-300'
                      }`}
                    >
                      {item.label}
                    </span>
                    {item.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">+{item.xpReward} XP</span>
                    )}
                  </div>
                  <div className="font-editorial text-base font-semibold leading-tight">
                    {item.reference}
                  </div>
                  <p
                    className={`text-[11px] leading-snug ${
                      item.completed
                        ? 'text-emerald-700/90 dark:text-emerald-300/90 font-medium'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {item.reason}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* NÍVEL 3: 4 Atalhos Diretos (Bíblia, Quizzes, Oração, Escola Bíblica) com expansor */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowShortcuts((v) => !v)}
          aria-expanded={showShortcuts}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
            Atalhos principais
          </span>
          <span className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="text-[11px]">Bíblia · Quizzes · Oração · Escola</span>
            {showShortcuts ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showShortcuts && (
          <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-2 animate-teolearn-fade">
            {primaryActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="text-left bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 hover:border-gold-400 rounded-xl p-3 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200/70 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-navy-900 dark:text-gold-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold leading-snug">{item.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug truncate">
                      {item.detail}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* NÍVEL 4: Resumo Rápido de Progresso (expansor) */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowStatsStrip((v) => !v)}
          aria-expanded={showStatsStrip}
          className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Target className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
            <span>Resumo rápido de progresso</span>
          </span>
          <span className="inline-flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>{outcomes.correct} acertos · {state.minutesStudiedToday}m hoje</span>
            {showStatsStrip ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showStatsStrip && (
          <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 animate-teolearn-fade">
            <button
              type="button"
              onClick={() => onOpenModule('escola')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Lições NT</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums">
                {completedNTCount}/{NT_CURRICULUM.length}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('revisao')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Revisar</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums text-gold-700 dark:text-gold-300">
                {pendingWeak}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('desafios')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Acertos</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {outcomes.correct}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('gamificacao')}
              className="text-left bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 hover:border-gold-400 transition-colors cursor-pointer"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Meta hoje</div>
              <div className="text-base sm:text-lg font-semibold tabular-nums">
                {state.minutesStudiedToday}/{state.profile.dailyMinutes}m
              </div>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
