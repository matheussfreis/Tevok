import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  Flame,
  Moon,
  NotebookPen,
  Settings2,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  Zap,
} from 'lucide-react';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { SCHOOL_UNITS } from '../data/schoolData';
import {
  analyzeWeakPoints,
  COMPETENCY_LABELS,
  computeCompetencyScores,
  evaluateRankProgress,
} from '../engine/adaptiveEngine';
import { buildRealProfileStats } from '../utils/profileStats';
import { AcademicDepth, CompetencyKey, JournalEntry, MainTab, ModuleId, TeolearnState } from '../types/teolearn';
import { APP_COPYRIGHT, APP_VERSION_LABEL } from '../config/appMeta';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';

interface ProfileModuleProps {
  state: TeolearnState;
  onUpdateProfile: (partial: Partial<TeolearnState['profile']>) => void;
  onToggleTheme: () => void;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  onDeleteJournal: (id: string) => void;
  onImportState: (newState: TeolearnState) => void;
  onResetAll: () => void;
  onOpenConquistas?: () => void;
  onOpenRanks?: () => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onNavigateTarget?: (target: { tab?: MainTab; module?: ModuleId; action?: 'daily_question' | 'fixation' }) => void;
}

type ProfileTab = 'estatisticas' | 'diario' | 'conta';

export const ProfileModule: React.FC<ProfileModuleProps> = ({
  state,
  onUpdateProfile,
  onToggleTheme,
  onAddJournal,
  onDeleteJournal,
  onImportState,
  onResetAll,
  onOpenConquistas,
  onOpenRanks,
  onOpenBibleChapter,
}) => {
  const [tab, setTab] = useState<ProfileTab>('estatisticas');
  const [jTitle, setJTitle] = useState('');
  const [jRef, setJRef] = useState('');
  const [jKind, setJKind] = useState<JournalEntry['kind']>('Reflexão');
  const [jContent, setJContent] = useState('');
  const [backupMsg, setBackupMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [showStrengths, setShowStrengths] = useState(false);

  const level = useMemo(() => evaluateRankProgress(state), [state]);
  const stats = useMemo(() => buildRealProfileStats(state), [state]);
  const learnedIdkCount = state.learnedIdkQuestionIds?.length ?? 0;
  const pendingIdkCount = state.reviews.filter((r) => !r.mastered && r.reason === 'idk').length;

  const competencies = useMemo(
    () =>
      computeCompetencyScores(
        state.attempts,
        state.completedUnitIds.length,
        state.sermons.filter((s) => !s.isSample).length,
        state.classSimulations.length
      ),
    [state.attempts, state.completedUnitIds.length, state.sermons, state.classSimulations.length]
  );

  const weakTopics = useMemo(() => analyzeWeakPoints(state, SCHOOL_UNITS), [state]);

  const strengthRows = useMemo(() => {
    const keys = Object.keys(COMPETENCY_LABELS) as CompetencyKey[];
    return keys
      .map((k) => ({
        id: k,
        label: COMPETENCY_LABELS[k].label,
        score: competencies[k].score,
        total: competencies[k].correct + competencies[k].wrong + competencies[k].idk,
        detail: `${competencies[k].correct} acertos · ${competencies[k].wrong} erros · ${competencies[k].idk} não sei`,
      }))
      .sort((a, b) => b.score - a.score);
  }, [competencies]);

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tevok-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Backup exportado com sucesso.');
    setTimeout(() => setBackupMsg(''), 3500);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as TeolearnState;
        if (!parsed.profile || !parsed.preferences) throw new Error('inválido');
        onImportState(parsed);
        setBackupMsg('Dados restaurados com sucesso.');
      } catch {
        setBackupMsg('Arquivo de backup inválido.');
      }
      setTimeout(() => setBackupMsg(''), 4000);
    };
    reader.readAsText(file);
  };

  const handleAddJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jContent.trim()) return;
    onAddJournal({
      title: jTitle.trim(),
      reference: jRef.trim() || undefined,
      kind: jKind,
      content: jContent.trim(),
    });
    setJTitle('');
    setJRef('');
    setJContent('');
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Compact Profile Identity Header */}
      <section className="bg-[#0C1829] text-white rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold break-words leading-tight">
              {state.profile.name || 'Estudante Tevok'}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#DFB858]">
                <Award className="w-3.5 h-3.5" />
                {level.badgeLabel} · {level.fullTitle}
              </span>
              <span>·</span>
              <span>Desde {state.profile.joinedAt.slice(0, 10)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenRanks && (
              <button
                type="button"
                onClick={onOpenRanks}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C89E3C] text-[#0C1829] hover:brightness-105 text-xs font-bold cursor-pointer transition"
              >
                <Award className="w-3.5 h-3.5" />
                Ver Ranks
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer transition"
            >
              {state.preferences.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4" /> Modo claro
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" /> Modo escuro
                </>
              )}
            </button>
          </div>
        </div>

        {/* Core 4 Real Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
          <div className="rounded-xl bg-white/[0.06] px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#DFB858]" />
              Dias de estudo
            </div>
            <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
              {stats.accumulatedStudyDays}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.06] px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#DFB858]" />
              Sequência atual / maior
            </div>
            <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
              {stats.currentStreakDays}d{' '}
              <span className="text-xs font-normal text-slate-300">/ {stats.bestStreakDays}d</span>
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.06] px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#DFB858]" />
              XP acumulada
            </div>
            <div className="font-mono text-lg font-bold tabular-nums text-[#DFB858] mt-0.5">
              {stats.totalXp.toLocaleString('pt-BR')}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.06] px-3 py-2.5">
            <div className="text-[11px] text-slate-300 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[#DFB858]" />
              Conquistas
            </div>
            <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
              {stats.achievementsUnlocked}
              <span className="text-xs font-normal text-slate-300">/{ALL_ACHIEVEMENTS.length}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Tab Switcher */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'estatisticas', label: 'Estatísticas Reais', icon: BarChart3 },
            { id: 'diario', label: `Diário (${state.journal.length})`, icon: NotebookPen },
            { id: 'conta', label: 'Dados e Backup', icon: Settings2 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
                  : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'estatisticas' && (
        <div className="space-y-4">
          {/* Real Study Activity Grid */}
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-lg sm:text-xl font-semibold">
                Resumo da sua atividade
              </h2>
              <InfoPopover
                title="Dados reais do seu aparelho"
                body="Todas as métricas exibidas nesta página são calculadas exclusivamente com base no que você já leu, estudou e respondeu neste dispositivo."
                align="right"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {[
                { label: 'Capítulos estudados', value: stats.chaptersRead },
                { label: 'Livros explorados', value: stats.booksExplored },
                { label: 'Lições concluídas', value: stats.lessonsCompleted },
                { label: 'Missões concluídas', value: stats.missionsCompleted },
                { label: 'Desafios concluídos', value: stats.challengesCompleted },
                { label: 'Termos e perfis', value: (state.masteredTermIds ?? []).length + (state.studiedCharacterIds ?? []).length },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-3"
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    {kpi.label}
                  </div>
                  <div className="font-mono text-lg font-bold tabular-nums text-navy-950 dark:text-white mt-1">
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Quiz Performance + Real Accuracy Evolution */}
          <div className="grid lg:grid-cols-2 gap-4">
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-lg font-semibold flex items-center gap-2">
                  <Target className="w-4 h-4 text-gold-600 dark:text-gold-400" />
                  Desempenho em quizzes
                </h2>
                <span className="font-mono text-xs font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                  {stats.quiz.answered > 0
                    ? `Precisão: ${stats.quiz.accuracyPercent}%`
                    : 'Sem respostas ainda'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 p-3 text-center">
                  <div className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {stats.quiz.correct}
                  </div>
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-200">Acertos</div>
                </div>
                <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 p-3 text-center">
                  <div className="font-mono text-lg font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                    {stats.quiz.wrong}
                  </div>
                  <div className="text-[11px] text-rose-800 dark:text-rose-200">Erros</div>
                </div>
                <div className="rounded-xl bg-gold-50/80 dark:bg-gold-500/10 border border-gold-200/80 dark:border-gold-500/30 p-3 text-center">
                  <div className="font-mono text-lg font-bold text-gold-700 dark:text-gold-300 tabular-nums">
                    {stats.quiz.idk}
                  </div>
                  <div className="text-[11px] text-gold-800 dark:text-gold-200">Não sei</div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                A opção <strong>“Não sei”</strong> é contabilizada separadamente dos erros e ajuda o
                app a agendar revisões guiadas ({learnedIdkCount} dúvidas já aprendidas ·{' '}
                {pendingIdkCount} em revisão).
              </p>
            </section>

            {/* Real Accuracy Evolution (Strictly verified history only) */}
            <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-gold-600 dark:text-gold-400" />
                  Evolução da taxa de acertos
                </h2>
                {stats.accuracyEvolution.hasEnoughHistory &&
                  stats.accuracyEvolution.deltaPercent !== null && (
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        stats.accuracyEvolution.deltaPercent > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : stats.accuracyEvolution.deltaPercent < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {stats.accuracyEvolution.deltaPercent > 0
                        ? `+${stats.accuracyEvolution.deltaPercent} p.p.`
                        : stats.accuracyEvolution.deltaPercent < 0
                        ? `${stats.accuracyEvolution.deltaPercent} p.p.`
                        : 'Estável'}
                    </span>
                  )}
              </div>

              {stats.accuracyEvolution.hasEnoughHistory ? (
                <div className="space-y-3">
                  <div className="space-y-2">
                    {stats.accuracyEvolution.buckets.map((bucket) => (
                      <div key={bucket.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {bucket.label}{' '}
                            <span className="text-[11px] text-slate-400">
                              ({bucket.total} resp.)
                            </span>
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                            {bucket.accuracy}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0C1829] to-[#C89E3C] dark:from-[#C89E3C] dark:to-[#E5C66B]"
                            style={{ width: `${Math.max(4, bucket.accuracy)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Comparação baseada em {stats.accuracyEvolution.answeredCount} respostas reais
                    registradas (excluindo “Não sei”).
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-slate-700 p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Histórico ainda em construção
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Responda pelo menos{' '}
                    <strong>{stats.accuracyEvolution.minRequiredAnswers} questões</strong> em
                    quizzes (atual: {stats.accuracyEvolution.answeredCount}) para comparar sua
                    evolução real de acertos ao longo do tempo.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Direct Shortcuts to Dedicated Pages (Ranks & Conquistas) — No bloated Rank Trail inside Profile */}
          <div className="grid sm:grid-cols-2 gap-3">
            {onOpenRanks && (
              <button
                type="button"
                onClick={onOpenRanks}
                className="text-left bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400 rounded-2xl p-4 flex items-center justify-between gap-3 transition cursor-pointer"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    Página exclusiva de Ranks
                  </div>
                  <div className="text-sm font-semibold text-navy-950 dark:text-white truncate">
                    {level.badgeLabel} · {level.fullTitle}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Requisitos clicáveis, trilha completa e evolução.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            )}

            {onOpenConquistas && (
              <button
                type="button"
                onClick={onOpenConquistas}
                className="text-left bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400 rounded-2xl p-4 flex items-center justify-between gap-3 transition cursor-pointer"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    Recompensas e Medalhas
                  </div>
                  <div className="text-sm font-semibold text-navy-950 dark:text-white truncate">
                    {stats.achievementsUnlocked} de {ALL_ACHIEVEMENTS.length} conquistas
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Veja suas medalhas conquistadas e próximas metas.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            )}
          </div>

          {/* Collapsible Educational Competencies */}
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowStrengths((v) => !v)}
              aria-expanded={showStrengths}
              className="w-full p-4 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
            >
              <div>
                <h2 className="font-editorial text-base sm:text-lg font-semibold flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-navy-800 dark:text-gold-400" />
                  Competências de estudo (5 áreas)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Leitura, retenção, interpretação, aplicação e comunicação.
                </p>
              </div>
              {showStrengths ? (
                <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
              )}
            </button>

            {showStrengths && (
              <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3 animate-teolearn-fade">
                {strengthRows.map((row) => {
                  const hasData = row.total > 0 || row.score > 0;
                  const tag = !hasData
                    ? 'Sem dados'
                    : row.score >= 70
                    ? 'Forte'
                    : row.score >= 40
                    ? 'Em evolução'
                    : 'Reforçar';
                  return (
                    <div key={row.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-navy-900 dark:text-slate-100">
                          {row.label}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                          {row.score}% · {tag}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        {row.score > 0 && (
                          <div
                            className={`h-full rounded-full ${
                              row.score >= 70
                                ? 'bg-emerald-500'
                                : row.score >= 40
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${Math.max(4, row.score)}%` }}
                          />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">{row.detail}</div>
                    </div>
                  );
                })}

                {weakTopics.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Temas para reforçar:
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {weakTopics
                        .slice(0, 4)
                        .map((w) => `${w.category} (${w.masteryPercent}%)`)
                        .join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'diario' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleAddJournalSubmit}
            className="lg:col-span-6 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
          >
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gold-600" />
              Novo registro no diário
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dúvidas, reflexões e aplicações salvas apenas neste dispositivo.
            </p>
            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={jTitle}
                onChange={(e) => setJTitle(e.target.value)}
                placeholder="Título *"
                aria-label="Título do registro no diário"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
              />
              <select
                value={jKind}
                onChange={(e) => setJKind(e.target.value as JournalEntry['kind'])}
                aria-label="Tipo de registro"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
              >
                <option value="Reflexão">Reflexão</option>
                <option value="Dúvida">Dúvida</option>
                <option value="Descoberta">Descoberta</option>
                <option value="Aplicação">Aplicação</option>
              </select>
            </div>
            <input
              type="text"
              value={jRef}
              onChange={(e) => setJRef(e.target.value)}
              placeholder="Referência bíblica opcional (ex.: João 4:24)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
            />
            <textarea
              rows={3}
              value={jContent}
              onChange={(e) => setJContent(e.target.value)}
              placeholder="Escreva sua reflexão..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
            />
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
            >
              Registrar no diário
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            {state.journal.length === 0 ? (
              <div className="bg-white dark:bg-[#111C30] border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 text-center text-xs text-slate-500">
                Nenhum registro ainda. Anote seu primeiro aprendizado!
              </div>
            ) : (
              state.journal.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {entry.kind}
                      {entry.reference ? (
                        <>
                          {' · '}
                          <RichBibleText
                            text={entry.reference}
                            translation={state.preferences.defaultTranslation}
                            enableGlossary={false}
                            enableScripture={state.preferences.scripturePopovers}
                            onOpenBibleChapter={onOpenBibleChapter}
                          />
                        </>
                      ) : null}{' '}
                      · {entry.createdAt.slice(0, 10)}
                    </div>
                    <h3 className="font-semibold text-sm">{entry.title}</h3>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <RichBibleText
                        text={entry.content}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary={state.preferences.glossaryPopovers}
                        enableScripture={state.preferences.scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteJournal(entry.id)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                    aria-label={`Excluir registro ${entry.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'conta' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="font-editorial text-xl font-semibold">Preferências da jornada</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Seu rank ({level.badgeLabel} · {level.fullTitle}) é calculado automaticamente conforme
              seu progresso real.
            </p>
            <div className="space-y-3 text-sm">
              <div>
                <label htmlFor="pf-name" className="block text-xs font-medium mb-1">
                  Nome
                </label>
                <input
                  id="pf-name"
                  type="text"
                  value={state.profile.name}
                  onChange={(e) => onUpdateProfile({ name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                />
              </div>
              <div>
                <label htmlFor="pf-depth" className="block text-xs font-medium mb-1">
                  Profundidade de estudo preferida
                </label>
                <select
                  id="pf-depth"
                  value={state.profile.preferredDepth}
                  onChange={(e) => onUpdateProfile({ preferredDepth: e.target.value as AcademicDepth })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  {(['Essencial', 'Contextual', 'Analítico', 'Acadêmico'] as const).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pf-min" className="block text-xs font-medium mb-1">
                  Meta diária (minutos)
                </label>
                <select
                  id="pf-min"
                  value={state.profile.dailyMinutes}
                  onChange={(e) => onUpdateProfile({ dailyMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  {[5, 10, 15, 25, 30, 40].map((m) => (
                    <option key={m} value={m}>
                      {m} minutos
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="font-editorial text-xl font-semibold">Privacidade e exportação de dados</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Seu perfil, progresso e anotações ficam sincronizados com segurança no Cloud Firestore. Você pode exportar uma cópia em JSON a qualquer momento para backup pessoal.
            </p>
            {backupMsg && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{backupMsg}</p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar backup JSON
              </button>
              <label className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5">
                <Upload className="w-3.5 h-3.5" />
                Restaurar backup
                <input type="file" accept="application/json" onChange={handleImportBackup} className="sr-only" />
              </label>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs text-rose-600 hover:underline cursor-pointer"
                >
                  Gerenciar ou excluir este perfil
                </button>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-rose-700 dark:text-rose-300">
                    Para proteger seu histórico na nuvem, a exclusão permanente de perfil é feita na tela de Gerenciamento de Perfis com confirmação dupla.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Abrir gerenciamento de perfis
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 text-center text-xs text-slate-400 dark:text-slate-500 pt-1">
            Tevok · Versão {APP_VERSION_LABEL} · {APP_COPYRIGHT}
          </div>
        </div>
      )}
    </div>
  );
};
