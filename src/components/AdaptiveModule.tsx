import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import {
  COMPETENCY_LABELS,
  computeCompetencyScores,
  EIGHT_RANKS,
  evaluateRankProgress,
  getRankGatesForEntry,
  SPACED_INTERVAL_DAYS,
  summarizeOutcomes,
} from '../engine/adaptiveEngine';
import {
  computeAccumulatedStudyDays,
  getRankGateNavigationTarget,
  RankGateNavigationTarget,
} from '../utils/profileStats';
import { CompetencyKey, TeolearnState } from '../types/teolearn';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { LeaderboardSection } from './LeaderboardSection';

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
    state.classSimulations.length
  );
  const outcomes = summarizeOutcomes(state.attempts);
  const level = evaluateRankProgress(state);
  const studyDays = computeAccumulatedStudyDays(state);
  const keys = Object.keys(COMPETENCY_LABELS) as CompetencyKey[];
  const rankHistory = state.rankHistory ?? [];

  const handleGateClick = (gateKey: string) => {
    if (!onNavigateTarget) return;
    const target = getRankGateNavigationTarget(gateKey);
    onNavigateTarget(target);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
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
            {mode === 'trilha' ? 'Trilha Adaptativa' : 'Ranks e Progressão'}
          </h1>
          <InfoPopover
            title={mode === 'trilha' ? 'Indicadores locais' : 'Sistema de 8 Ranks × 5 Níveis'}
            body={
              mode === 'trilha'
                ? 'Cinco indicadores educacionais calculados localmente a partir do seu histórico real — nunca avaliam vida espiritual.'
                : 'São 8 ranks (de Rank 8 Novo Convertido até Rank 1 Mestre), cada um dividido em 5 níveis (5 → 1). A evolução combina XP e metas práticas reais.'
            }
            align="left"
          />
        </div>
        <span className="text-xs font-mono font-semibold tabular-nums text-gold-700 dark:text-gold-300 shrink-0">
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
        </>
      ) : (
        <>
          {/* 1. Current Rank Hero & Benefits */}
          <section className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-6 space-y-4 border border-white/10">
            <div className="grid md:grid-cols-3 gap-5 items-center">
              <div className="md:col-span-2 space-y-2.5">
                <div className="text-xs font-semibold text-[#DFB858]">
                  {level.badgeLabel} · {level.fullTitle}
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-editorial text-3xl sm:text-4xl font-semibold tabular-nums">
                    {state.xp.toLocaleString('pt-BR')} XP
                  </span>
                  <span className="text-xs text-slate-300">
                    Profundidade sugerida: <strong className="text-white">{level.suggestedDepth}</strong>
                  </span>
                </div>
                <div className="space-y-1 max-w-md">
                  <div className="h-2 bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, level.progressPercent)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300 tabular-nums">
                    <span>
                      {level.nextSubLevelLabel !== 'Patamar máximo'
                        ? `Próximo nível: ${level.nextSubLevelLabel}`
                        : 'Rank máximo educacional alcançado!'}
                    </span>
                    {level.nextSubLevelLabel !== 'Patamar máximo' && (
                      <span className="font-mono text-[#DFB858]">
                        Faltam {Math.max(0, level.nextMin - state.xp).toLocaleString('pt-BR')} XP
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  {state.profile.algorithmRankReason}
                </p>
              </div>

              <div className="bg-white/[0.06] border border-white/10 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#DFB858] font-semibold text-lg tabular-nums">
                  <Flame className="w-5 h-5 shrink-0" />
                  <span>
                    {studyDays} {studyDays === 1 ? 'dia de estudo' : 'dias de estudo'}
                  </span>
                </div>
                <div className="text-xs text-slate-300">
                  Sequência ativa: <strong className="text-white tabular-nums">{state.streakDays}d</strong>
                </div>
                <div className="text-xs text-slate-300 tabular-nums">
                  Conquistas: {state.unlockedAchievementIds.length} / {ALL_ACHIEVEMENTS.length}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Interactive Clickable Requirements for Next Rank */}
          <section
            data-testid="next-rank-requirements"
            className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-lg sm:text-xl font-semibold flex items-center gap-2">
                  <Target className="w-4 h-4 text-gold-600 dark:text-gold-400" />
                  Requisitos para {level.nextTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toque em qualquer requisito abaixo para ir direto à atividade correspondente.
                </p>
              </div>
              {level.nextRankGates.length > 0 && (
                <span className="font-mono text-xs font-semibold tabular-nums text-navy-900 dark:text-gold-300">
                  {level.nextRankGates.filter((g) => g.met).length}/{level.nextRankGates.length} concluídos
                </span>
              )}
            </div>

            {level.nextRankGates.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-xs text-emerald-800 dark:text-emerald-200">
                Você alcançou o patamar máximo (Rank 1 · Mestre). Continue revisando e aprofundando
                seu estudo diário!
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-2.5">
                {level.nextRankGates.map((g) => {
                  const pct =
                    g.required > 0 ? Math.min(100, Math.round((g.current / g.required) * 100)) : 100;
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
                          {g.met ? 'Meta atingida' : `Faltam ${Math.max(0, g.required - g.current)}${g.suffix ?? ''}`}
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
            )}
          </section>

          {/* 3. Full 8-Rank Progression Carousel (with clickable requirements on every rank) */}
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

          {/* 4. Real Rank Evolution History */}
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <h2 className="font-editorial text-lg font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold-600 dark:text-gold-400" />
              Histórico de evolução de ranks
            </h2>

            {rankHistory.length > 0 ? (
              <div className="space-y-2">
                {[...rankHistory].reverse().map((item, idx) => (
                  <div
                    key={`${item.rankTitle}-${item.date}-${idx}`}
                    className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-navy-950 dark:text-white">
                        {item.badgeLabel} · {item.rankTitle}
                      </span>
                    </div>
                    <div className="font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      {item.xp.toLocaleString('pt-BR')} XP · {item.date}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Você está em <strong>{level.badgeLabel} · {level.fullTitle}</strong>. Assim que
                alcançar novos níveis e patentes, cada mudança real ficará registrada aqui com data
                e XP.
              </p>
            )}
          </section>

          {/* 5. Global Top 100 Leaderboard ("Os 100 melhores perfis") */}
          <LeaderboardSection
            uid={uid}
            profileSlot={profileSlot}
            onBestPositionDiscovered={onBestPositionDiscovered}
          />

          {/* 6. Direct Link to Achievements / Rewards */}
          {onOpenConquistas && (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300">
                  <Award className="w-4 h-4" />
                  Recompensas e Conquistas
                </div>
                <div className="font-editorial text-lg font-semibold">
                  {state.unlockedAchievementIds.length} de {ALL_ACHIEVEMENTS.length} medalhas
                  conquistadas
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenConquistas}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Ver Recompensas
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
