import React, { useMemo, useState } from 'react';
import { ArrowLeft, Award, CheckCircle2, Lock, Target, Trophy } from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_RARITIES,
  AchievementCategory,
  AchievementRarity,
  ALL_ACHIEVEMENTS,
  getAchievementProgress,
} from '../data/achievementsData';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { evaluateRankProgress } from '../engine/adaptiveEngine';
import { TeolearnState } from '../types/teolearn';

interface AchievementsModuleProps {
  state: TeolearnState;
  onBack: () => void;
}

const RARITY_STYLES: Record<AchievementRarity, string> = {
  Comum: 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300',
  Rara: 'bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300',
  Épica: 'bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300',
  Lendária: 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300',
};

export const AchievementsModule: React.FC<AchievementsModuleProps> = ({ state, onBack }) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | AchievementCategory>('Todas');
  const [rarityFilter, setRarityFilter] = useState<'Todas' | AchievementRarity>('Todas');
  const [statusFilter, setStatusFilter] = useState<'todas' | 'desbloqueadas' | 'pendentes'>('todas');
  const [carouselIdx, setCarouselIdx] = useState(0);

  const unlockedSet = useMemo(
    () => new Set(state.unlockedAchievementIds),
    [state.unlockedAchievementIds]
  );
  const levelInfo = useMemo(() => evaluateRankProgress(state), [state]);

  const unlockedCount = useMemo(
    () => ALL_ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).length,
    [unlockedSet]
  );
  const totalCount = ALL_ACHIEVEMENTS.length;
  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const filtered = useMemo(() => {
    return ALL_ACHIEVEMENTS.filter((ach) => {
      if (selectedCategory !== 'Todas' && ach.category !== selectedCategory) return false;
      if (rarityFilter !== 'Todas' && (ach.rarity ?? 'Comum') !== rarityFilter) return false;
      const unlocked = unlockedSet.has(ach.id);
      if (statusFilter === 'desbloqueadas' && !unlocked) return false;
      if (statusFilter === 'pendentes' && unlocked) return false;
      return true;
    }).sort((a, b) => {
      const aDone = unlockedSet.has(a.id) ? 0 : 1;
      const bDone = unlockedSet.has(b.id) ? 0 : 1;
      if (aDone !== bDone) return aDone - bDone;
      return a.xpReward - b.xpReward;
    });
  }, [selectedCategory, rarityFilter, statusFilter, unlockedSet]);

  // First pending goal to highlight clearly so users always know their next achievable reward
  const nextGoal = useMemo(() => {
    const inView = filtered.find((a) => !unlockedSet.has(a.id));
    if (inView) return inView;
    return ALL_ACHIEVEMENTS.find((a) => !unlockedSet.has(a.id)) ?? null;
  }, [filtered, unlockedSet]);

  // Compact pages of 9 items (3x3 desktop / 1-2 cols mobile) to reduce scrolling
  const slides = useMemo(() => {
    const chunkSize = 9;
    const result: (typeof ALL_ACHIEVEMENTS)[] = [];
    for (let i = 0; i < filtered.length; i += chunkSize) {
      result.push(filtered.slice(i, i + chunkSize));
    }
    return result;
  }, [filtered]);

  return (
    <div className="max-w-4xl mx-auto space-y-3">
      {/* Compact Header + Integrated Progress Strip */}
      <section className="rounded-2xl bg-[#0C1829] text-white p-3.5 sm:p-4 space-y-3 border border-white/10">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar"
              className="w-9 h-9 rounded-xl border border-white/15 bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-white" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-editorial text-base sm:text-lg font-semibold leading-tight truncate">
                  Recompensas e Conquistas
                </h1>
                <InfoPopover
                  title="Como funcionam as recompensas"
                  body="Cada capítulo lido, lição concluída, oração e revisão desbloqueia medalhas e soma XP real ao seu progresso."
                  align="left"
                />
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                {levelInfo.fullTitle} · {state.xp.toLocaleString('pt-BR')} XP acumulados
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="font-mono text-sm sm:text-base font-bold text-[#DFB858] tabular-nums leading-none">
              {unlockedCount}/{totalCount}
            </div>
            <div className="text-[10px] text-slate-300 tabular-nums mt-0.5">{pct}% concluído</div>
          </div>
        </div>

        {/* Repositioned Slim Progress Bar directly inside header card */}
        <div className="space-y-1.5">
          <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          {nextGoal && (
            <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-200">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Target className="w-3.5 h-3.5 text-[#DFB858] shrink-0" />
                <span className="truncate">
                  <strong className="text-white">Próxima meta:</strong> {nextGoal.title} —{' '}
                  {nextGoal.criteriaLabel}
                </span>
              </span>
              <span className="font-mono font-semibold text-[#DFB858] shrink-0 tabular-nums">
                +{nextGoal.xpReward} XP
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Compact Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['todas', 'desbloqueadas', 'pendentes'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setCarouselIdx(0);
              }}
              className={`shrink-0 min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-900 dark:border-gold-400'
                  : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {status === 'todas'
                ? `Todas (${totalCount})`
                : status === 'desbloqueadas'
                ? `Conquistadas (${unlockedCount})`
                : `Próximas (${totalCount - unlockedCount})`}
            </button>
          ))}
        </div>

        <div className="flex gap-1 overflow-x-auto pb-0.5 no-scrollbar">
          {(['Todas', ...ACHIEVEMENT_RARITIES] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRarityFilter(r);
                setCarouselIdx(0);
              }}
              className={`shrink-0 min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                rarityFilter === r
                  ? 'border-navy-900 bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] text-slate-600 dark:text-slate-400'
              }`}
            >
              {r === 'Todas' ? 'Raridade: Todas' : r}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-0.5 no-scrollbar">
        {(['Todas', ...ACHIEVEMENT_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCategory(cat);
              setCarouselIdx(0);
            }}
            className={`shrink-0 min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'border-gold-500 bg-gold-50 dark:bg-gold-500/15 text-navy-900 dark:text-gold-200'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] text-slate-600 dark:text-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Compact Achievement Grid Carousel */}
      {slides.length === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-1.5">
          <Trophy className="w-6 h-6 mx-auto text-slate-400" />
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Nenhuma recompensa encontrada neste filtro ainda. Continue estudando e ela aparecerá aqui.
          </p>
        </div>
      ) : (
        <ArrowCarousel
          items={slides}
          controlledIndex={carouselIdx}
          onIndexChange={setCarouselIdx}
          ariaLabel="Recompensas em carrossel"
          title={selectedCategory === 'Todas' ? 'Catálogo de recompensas' : selectedCategory}
          subtitle={`${filtered.length} itens`}
          renderItem={(pageItems) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {pageItems.map((ach) => {
                const unlocked = unlockedSet.has(ach.id);
                const rarity: AchievementRarity = ach.rarity ?? 'Comum';
                const prog = !unlocked ? getAchievementProgress(ach.id, state) : null;
                return (
                  <article
                    key={ach.id}
                    className={`rounded-xl p-3 border transition-colors flex flex-col justify-between gap-1.5 ${
                      unlocked
                        ? 'bg-white dark:bg-[#111C30] border-gold-400/80 shadow-xs'
                        : 'bg-slate-50/80 dark:bg-[#0D1626] border-slate-200/90 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          unlocked
                            ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300'
                            : 'bg-slate-200/80 dark:bg-white/5 text-slate-400'
                        }`}
                      >
                        {unlocked ? <Award className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold shrink-0 ${RARITY_STYLES[rarity]}`}>
                            {rarity}
                          </span>
                          <span
                            className={`font-mono text-[10px] font-semibold shrink-0 tabular-nums ${
                              unlocked
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-gold-700 dark:text-gold-300'
                            }`}
                          >
                            +{ach.xpReward} XP
                          </span>
                        </div>
                        <h3 className="text-xs font-semibold leading-snug text-navy-950 dark:text-white flex items-center gap-1 mt-0.5">
                          <span className="truncate">{ach.title}</span>
                          {unlocked && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          )}
                        </h3>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug line-clamp-2 mt-0.5">
                          {ach.description}
                        </p>
                      </div>
                    </div>

                    {prog && (
                      <div className="space-y-0.5 pt-0.5">
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gold-500 rounded-full transition-all"
                            style={{ width: `${prog.percent}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          <span>{prog.current}/{prog.target}</span>
                          <span>{prog.percent}%</span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 text-[10px]">
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        {unlocked ? 'Conquistada' : `Meta: ${ach.criteriaLabel}`}
                      </span>
                      <span
                        className={`font-semibold shrink-0 ${
                          unlocked
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {unlocked ? 'Concluída' : 'Pendente'}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        />
      )}
    </div>
  );
};
