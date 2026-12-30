import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_RARITIES,
  AchievementCategory,
  AchievementRarity,
  ALL_ACHIEVEMENTS,
  getAchievementProgress,
  MAX_FEATURED_ACHIEVEMENTS,
  resolveFeaturedAchievements,
} from '../data/achievementsData';
import { InfoPopover } from './InfoPopover';
import { ShareStudyModal } from './ShareStudyModal';
import { evaluateRankProgress } from '../engine/adaptiveEngine';
import { AchievementDef, TeolearnState } from '../types/teolearn';
import {
  buildAchievementCollectionShareInput,
  buildAchievementShareInput,
} from '../utils/shareBuilders';
import type { ShareCardInput } from '../utils/shareCardModel';
import { ModalShell } from './ui/ModalShell';
import { InteractiveIconButton } from './ui/InteractiveIconButton';
import { UnifiedAchievementIconSvg } from './PrestigeFrameGeometry';

interface AchievementsModuleProps {
  state: TeolearnState;
  onBack: () => void;
  onToggleFeaturedAchievement?: (achievementId: string) => void;
}

const RARITY_STYLES: Record<AchievementRarity, string> = {
  Comum: 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300',
  Rara: 'bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300',
  Épica: 'bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300',
  Lendária: 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300',
};

function formatUnlockDate(raw?: string): string {
  if (!raw || !/^\d{4}-\d{2}-\d{2}/.test(raw)) return 'Desbloqueada anteriormente';
  const [y, m, d] = raw.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export const AchievementsModule: React.FC<AchievementsModuleProps> = ({
  state,
  onBack,
  onToggleFeaturedAchievement,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | AchievementCategory>('Todas');
  const [rarityFilter, setRarityFilter] = useState<'Todas' | AchievementRarity>('Todas');
  const [statusFilter, setStatusFilter] = useState<'todas' | 'desbloqueadas' | 'pendentes'>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [showFeaturedPanel, setShowFeaturedPanel] = useState(false);
  const [featuredNotice, setFeaturedNotice] = useState<string | null>(null);
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementDef | null>(null);
  const [shareInput, setShareInput] = useState<ShareCardInput | null>(null);
  const [selectShareMode, setSelectShareMode] = useState(false);
  const [selectedForShareIds, setSelectedForShareIds] = useState<string[]>([]);

  // Organized collapsible category accordions (clean progressive disclosure)
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => ({
    'Formação Cristã': true,
    Constância: true,
  }));

  useEffect(() => {
    if (!selectedAchievement) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAchievement(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedAchievement]);

  const unlockedSet = useMemo(
    () => new Set(state.unlockedAchievementIds),
    [state.unlockedAchievementIds],
  );
  const levelInfo = useMemo(() => evaluateRankProgress(state), [state]);

  const featuredList = useMemo(
    () => resolveFeaturedAchievements(state.featuredAchievementIds, state.unlockedAchievementIds),
    [state.featuredAchievementIds, state.unlockedAchievementIds],
  );
  const featuredIdSet = useMemo(
    () => new Set(featuredList.map((a) => a.id)),
    [featuredList],
  );

  const unlockedCount = useMemo(
    () => ALL_ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).length,
    [unlockedSet],
  );
  const totalCount = ALL_ACHIEVEMENTS.length;
  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const categoryStats = useMemo(() => {
    return ACHIEVEMENT_CATEGORIES.map((category) => {
      const inCat = ALL_ACHIEVEMENTS.filter((a) => a.category === category);
      const done = inCat.filter((a) => unlockedSet.has(a.id)).length;
      const catPct = inCat.length > 0 ? Math.round((done / inCat.length) * 100) : 0;
      return { category, total: inCat.length, done, pct: catPct };
    });
  }, [unlockedSet]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_ACHIEVEMENTS.filter((ach) => {
      if (selectedCategory !== 'Todas' && ach.category !== selectedCategory) return false;
      if (rarityFilter !== 'Todas' && (ach.rarity ?? 'Comum') !== rarityFilter) return false;
      const unlocked = unlockedSet.has(ach.id);
      if (statusFilter === 'desbloqueadas' && !unlocked) return false;
      if (statusFilter === 'pendentes' && unlocked) return false;
      if (q) {
        const hay = `${ach.title} ${ach.description} ${ach.criteriaLabel} ${ach.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const aFeat = featuredIdSet.has(a.id) ? 0 : 1;
      const bFeat = featuredIdSet.has(b.id) ? 0 : 1;
      if (aFeat !== bFeat) return aFeat - bFeat;
      const aDone = unlockedSet.has(a.id) ? 0 : 1;
      const bDone = unlockedSet.has(b.id) ? 0 : 1;
      if (aDone !== bDone) return aDone - bDone;
      return a.xpReward - b.xpReward;
    });
  }, [selectedCategory, rarityFilter, statusFilter, searchQuery, unlockedSet, featuredIdSet]);

  const groupedCategories = useMemo(() => {
    const map = new Map<AchievementCategory, AchievementDef[]>();
    for (const cat of ACHIEVEMENT_CATEGORIES) {
      map.set(cat, []);
    }
    for (const ach of filtered) {
      if (!ach.category) continue;
      const list = map.get(ach.category as AchievementCategory);
      if (list) list.push(ach);
    }
    return ACHIEVEMENT_CATEGORIES.map((category) => {
      const items = map.get(category) ?? [];
      const stat = categoryStats.find((c) => c.category === category);
      return {
        category,
        items,
        doneCount: stat?.done ?? 0,
        totalInCategory: stat?.total ?? items.length,
        pct: stat?.pct ?? 0,
      };
    }).filter((g) => g.items.length > 0);
  }, [filtered, categoryStats]);

  const nextGoal = useMemo(() => {
    const inView = filtered.find(
      (a) => !unlockedSet.has(a.id) && a.category !== 'Comunidade & Evolução',
    );
    if (inView) return inView;
    return (
      ALL_ACHIEVEMENTS.find(
        (a) => !unlockedSet.has(a.id) && a.category !== 'Comunidade & Evolução',
      ) ?? null
    );
  }, [filtered, unlockedSet]);

  const handleToggleFeatured = (achievementId: string) => {
    if (!onToggleFeaturedAchievement) return;
    if (!unlockedSet.has(achievementId)) return;
    if (!featuredIdSet.has(achievementId) && featuredList.length >= MAX_FEATURED_ACHIEVEMENTS) {
      setFeaturedNotice(
        `Você já selecionou ${MAX_FEATURED_ACHIEVEMENTS} conquistas em destaque. Remova uma para adicionar outra.`,
      );
      return;
    }
    setFeaturedNotice(null);
    onToggleFeaturedAchievement(achievementId);
  };

  const toggleCategoryAccordion = (category: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleShareSingleAchievement = (ach: AchievementDef) => {
    const payload = buildAchievementShareInput(ach, state);
    if (!payload) return;
    setShareInput(payload);
  };

  const handleToggleSelectForShare = (achievementId: string) => {
    if (!unlockedSet.has(achievementId)) return;
    setSelectedForShareIds((prev) => {
      if (prev.includes(achievementId)) {
        return prev.filter((id) => id !== achievementId);
      }
      if (prev.length >= 6) return prev;
      return [...prev, achievementId];
    });
  };

  const handleOpenSelectedCollectionShare = () => {
    const payload = buildAchievementCollectionShareInput(selectedForShareIds, state);
    if (!payload) return;
    setShareInput(payload);
    setSelectShareMode(false);
  };

  const isFilteredNarrowly =
    selectedCategory !== 'Todas' ||
    rarityFilter !== 'Todas' ||
    statusFilter !== 'todas' ||
    searchQuery.trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Compact Hero Header */}
      <section className="rounded-2xl bg-[#0C1829] text-white p-4 space-y-3 border border-white/10">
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
                  title="Como funcionam as conquistas"
                  body="Cada capítulo lido, estudo, oração e tema de Formação Cristã desbloqueia medalhas e soma XP real. Clique em qualquer conquista para ver critérios, data de desbloqueio e progresso."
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

        <div className="space-y-1.5">
          <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
              style={{ width: `${Math.max(2, pct)}%` }}
            />
          </div>

          {nextGoal && (
            <button
              type="button"
              onClick={() => setSelectedAchievement(nextGoal)}
              className="w-full flex items-center justify-between gap-2 pt-0.5 text-[11px] text-slate-200 hover:text-white cursor-pointer text-left"
            >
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
            </button>
          )}
        </div>
      </section>

      {/* Discreet Utility Bar: Status Toggle + Collapsible Featured & Filter Icons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['todas', 'desbloqueadas', 'pendentes'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`shrink-0 min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-900 dark:border-gold-400'
                  : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {status === 'todas'
                ? `Todas (${totalCount})`
                : status === 'desbloqueadas'
                  ? `Conquistadas (${unlockedCount})`
                  : `Pendentes (${totalCount - unlockedCount})`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {unlockedCount >= 1 && (
            <button
              type="button"
              data-testid="achievements-toggle-share-select"
              onClick={() => {
                setSelectShareMode((prev) => {
                  const next = !prev;
                  if (next) {
                    setStatusFilter('desbloqueadas');
                    setSelectedForShareIds((cur) =>
                      cur.filter((id) => unlockedSet.has(id)).slice(0, 6),
                    );
                  } else {
                    setSelectedForShareIds([]);
                  }
                  return next;
                });
              }}
              aria-label="Selecionar conquistas desbloqueadas para compartilhar"
              title="Selecionar conquistas para compartilhar"
              className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                selectShareMode
                  ? 'border-[#C89E3C] bg-[#0C1829] text-[#F7E5AE] dark:bg-amber-400 dark:text-slate-950'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] text-slate-700 dark:text-slate-300 hover:border-gold-400'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {selectShareMode ? 'Selecionando' : 'Compartilhar'}
              </span>
            </button>
          )}

          <button
            type="button"
            data-testid="achievements-toggle-featured"
            onClick={() => setShowFeaturedPanel((v) => !v)}
            aria-label="Gerenciar conquistas em destaque no perfil"
            title="Destaques no perfil"
            className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
              showFeaturedPanel
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Star className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 fill-current" />
            <span className="font-mono tabular-nums">
              {featuredList.length}/{MAX_FEATURED_ACHIEVEMENTS}
            </span>
          </button>

          <button
            type="button"
            data-testid="achievements-toggle-filters"
            onClick={() => setShowFiltersPanel((v) => !v)}
            aria-label="Abrir busca e filtros de conquistas"
            title="Buscar e filtrar"
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
              showFiltersPanel || isFilteredNarrowly
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] text-slate-700 dark:text-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filtros</span>
          </button>
        </div>
      </div>

      {/* Multi-select Unlocked Achievements Showcase Toolbar */}
      {selectShareMode && (
        <section
          data-testid="achievements-share-select-bar"
          className="rounded-2xl bg-[#0C1829] text-white border border-[#C89E3C]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 animate-pop-in"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#F7E5AE]">
              Escolha de 1 a 6 conquistas desbloqueadas ({selectedForShareIds.length}/6)
            </p>
            <p className="text-[11px] text-slate-300">
              Apenas conquistas já obtidas entram no cartão visual. Toque nos cards abaixo para marcar.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="achievements-share-selected-confirm"
              disabled={selectedForShareIds.length === 0}
              onClick={handleOpenSelectedCollectionShare}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#C89E3C] text-[#0B1628] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer hover:brightness-105 transition"
            >
              <Share2 className="w-3.5 h-3.5" />
              Compartilhar ({selectedForShareIds.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectShareMode(false);
                setSelectedForShareIds([]);
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </section>
      )}

      {/* Collapsible Public Profile Featured Showcase (up to 4 unlocked achievements) */}
      {showFeaturedPanel && (
        <section
          data-testid="featured-achievements-panel"
          className="rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5 animate-pop-in"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Star className="w-4 h-4 text-gold-600 dark:text-gold-300 fill-current shrink-0" />
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-semibold text-navy-950 dark:text-white leading-tight">
                  Destaques no Perfil ({featuredList.length}/{MAX_FEATURED_ACHIEVEMENTS})
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Exibidos no seu Perfil, no Cartão compartilhável e no Ranking. Toque em qualquer conquista para gerenciar ou substituir.
                </p>
              </div>
            </div>
            {featuredNotice && (
              <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                {featuredNotice}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {Array.from({ length: MAX_FEATURED_ACHIEVEMENTS }, (_, slotIdx) => {
              const ach = featuredList[slotIdx];
              if (!ach) {
                return (
                  <div
                    key={`empty-${slotIdx}`}
                    className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 px-3 py-2.5 text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-2"
                  >
                    <Star className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    <span>Espaço {slotIdx + 1} livre</span>
                  </div>
                );
              }
              return (
                <div
                  key={ach.id}
                  className="rounded-xl border border-gold-400/70 bg-gold-50/70 dark:bg-gold-500/10 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedAchievement(ach)}
                    className="min-w-0 flex items-center gap-2 text-left cursor-pointer flex-1"
                  >
                    <Award className="w-4 h-4 text-gold-700 dark:text-gold-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-navy-950 dark:text-white truncate">
                        {ach.title}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {ach.category}
                      </div>
                    </div>
                  </button>
                  {onToggleFeaturedAchievement && (
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(ach.id)}
                      aria-label={`Remover ${ach.title} dos destaques`}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-navy-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Collapsible Search, Category & Rarity Filters */}
      {showFiltersPanel && (
        <section
          data-testid="achievements-filters-panel"
          className="rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-3.5 space-y-3 animate-pop-in"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar conquista por nome, tema ou critério..."
              aria-label="Buscar conquista"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0D1829] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('Todas')}
              className={`shrink-0 rounded-xl px-3 py-2 border text-left transition-colors cursor-pointer ${
                selectedCategory === 'Todas'
                  ? 'border-gold-500 bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1829] text-slate-700 dark:text-slate-300 hover:border-gold-400'
              }`}
            >
              <div className="text-[11px] font-semibold leading-tight">Todas as áreas</div>
              <div className="text-[10px] font-mono opacity-80 tabular-nums mt-0.5">
                {unlockedCount}/{totalCount}
              </div>
            </button>
            {categoryStats.map((cat) => {
              const active = selectedCategory === cat.category;
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => setSelectedCategory(active ? 'Todas' : cat.category)}
                  className={`shrink-0 min-w-[126px] rounded-xl px-3 py-2 border text-left transition-colors cursor-pointer space-y-1 ${
                    active
                      ? 'border-gold-500 bg-gold-50 dark:bg-gold-500/15 text-navy-950 dark:text-gold-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1829] text-slate-700 dark:text-slate-300 hover:border-gold-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold truncate">{cat.category}</span>
                    <span className="text-[10px] font-mono tabular-nums opacity-75 shrink-0">
                      {cat.done}/{cat.total}
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div className="h-full bg-gold-500 rounded-full" style={{ width: `${cat.pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex gap-1 overflow-x-auto no-scrollbar">
              {(['Todas', ...ACHIEVEMENT_RARITIES] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRarityFilter(r)}
                  className={`shrink-0 min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    rarityFilter === r
                      ? 'border-navy-900 bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1829] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {r === 'Todas' ? 'Raridade: Todas' : r}
                </button>
              ))}
            </div>

            {selectedCategory === 'Todas' && groupedCategories.length > 1 && (
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    const next: Record<string, boolean> = {};
                    groupedCategories.forEach((g) => {
                      next[g.category] = true;
                    });
                    setExpandedCategories(next);
                  }}
                  className="text-slate-500 dark:text-slate-400 hover:text-gold-700 dark:hover:text-gold-300 cursor-pointer"
                >
                  Expandir todas
                </button>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() => setExpandedCategories({})}
                  className="text-slate-500 dark:text-slate-400 hover:text-gold-700 dark:hover:text-gold-300 cursor-pointer"
                >
                  Recolher todas
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Governance Note when browsing Comunidade & Evolução */}
      {selectedCategory === 'Comunidade & Evolução' && (
        <div className="rounded-xl bg-navy-950/5 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-800 p-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <ShieldCheck className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            As conquistas de <strong>Comunidade & Evolução</strong> reconhecem participantes reais das fases Alpha, Beta, testes e fundação do Tevok, liberadas apenas mediante verificação administrativa registrada.
          </p>
        </div>
      )}

      {/* Organized Collapsible Category Sections */}
      {groupedCategories.length === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-2">
          <Trophy className="w-6 h-6 mx-auto text-slate-400" />
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Nenhuma conquista encontrada neste filtro.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {groupedCategories.map((group) => {
            const isOpen = isFilteredNarrowly || Boolean(expandedCategories[group.category]);
            return (
              <section
                key={group.category}
                data-testid={`achievement-category-section-${group.category}`}
                className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleCategoryAccordion(group.category)}
                  aria-expanded={isOpen}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors cursor-pointer text-left"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs sm:text-sm font-semibold text-navy-950 dark:text-white truncate">
                        {group.category}
                      </h3>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {group.doneCount}/{group.totalInCategory} ({group.pct}%)
                      </span>
                    </div>
                    <div className="h-1 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gold-500 rounded-full transition-all"
                        style={{ width: `${group.pct}%` }}
                      />
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {group.items.map((ach) => {
                      const unlocked = unlockedSet.has(ach.id);
                      const isFeatured = featuredIdSet.has(ach.id);
                      const isSelectedForShare = selectedForShareIds.includes(ach.id);
                      const rarity: AchievementRarity = ach.rarity ?? 'Comum';
                      const prog = !unlocked ? getAchievementProgress(ach.id, state) : null;
                      return (
                        <div
                          key={ach.id}
                          role="button"
                          tabIndex={0}
                          data-testid={`achievement-card-${ach.id}`}
                          onClick={() => {
                            if (selectShareMode) {
                              if (unlocked) handleToggleSelectForShare(ach.id);
                              return;
                            }
                            setSelectedAchievement(ach);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              if (selectShareMode) {
                                if (unlocked) handleToggleSelectForShare(ach.id);
                              } else {
                                setSelectedAchievement(ach);
                              }
                            }
                          }}
                          className={`text-left rounded-xl p-3 border transition-colors flex flex-col justify-between gap-2 ${
                            selectShareMode && !unlocked
                              ? 'opacity-50 cursor-not-allowed bg-slate-50/75 dark:bg-[#0D1626] border-slate-200/80 dark:border-slate-800/80'
                              : isSelectedForShare
                                ? 'cursor-pointer bg-amber-50/80 dark:bg-amber-500/15 border-amber-500 ring-1 ring-amber-400/60'
                                : isFeatured
                                  ? 'cursor-pointer bg-gold-50/45 dark:bg-gold-500/10 border-gold-500'
                                  : unlocked
                                    ? 'cursor-pointer bg-white dark:bg-[#0F1B2E] border-gold-400/60 hover:border-gold-400'
                                    : 'cursor-pointer bg-slate-50/75 dark:bg-[#0D1626] border-slate-200/80 dark:border-slate-800/80 opacity-85 hover:opacity-100 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                isSelectedForShare
                                  ? 'bg-[#0C1829] text-[#F7E5AE] dark:bg-amber-400 dark:text-slate-950'
                                  : unlocked
                                    ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300'
                                    : 'bg-slate-200/70 dark:bg-white/5 text-slate-400'
                              }`}
                            >
                              {selectShareMode && unlocked ? (
                                isSelectedForShare ? (
                                  <Check className="w-4 h-4 stroke-[3]" />
                                ) : (
                                  <span className="w-3.5 h-3.5 rounded border border-gold-500/70" />
                                )
                              ) : ach.iconKey ? (
                                <UnifiedAchievementIconSvg
                                  iconKey={ach.iconKey}
                                  className="w-4 h-4"
                                />
                              ) : unlocked ? (
                                <Award className="w-4 h-4" />
                              ) : (
                                <Lock className="w-3.5 h-3.5" />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-semibold shrink-0 ${RARITY_STYLES[rarity]}`}
                                >
                                  {rarity}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  <span
                                    className={`font-mono text-[10px] font-semibold tabular-nums ${
                                      unlocked
                                        ? 'text-emerald-700 dark:text-emerald-300'
                                        : 'text-gold-700 dark:text-gold-300'
                                    }`}
                                  >
                                    +{ach.xpReward} XP
                                  </span>
                                  {unlocked && !selectShareMode && (
                                    <button
                                      type="button"
                                      data-testid={`achievement-share-btn-${ach.id}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleShareSingleAchievement(ach);
                                      }}
                                      title={`Compartilhar conquista ${ach.title}`}
                                      aria-label={`Compartilhar conquista ${ach.title}`}
                                      className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/15 transition-colors cursor-pointer"
                                    >
                                      <Share2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <h4 className="text-xs font-semibold leading-snug text-navy-950 dark:text-white flex items-center gap-1 mt-0.5">
                                <span className="truncate">{ach.title}</span>
                                {unlocked && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                )}
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 mt-0.5">
                                {ach.description}
                              </p>
                            </div>
                          </div>

                          {prog && (
                            <div className="space-y-0.5">
                              <div className="h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                                <div
                                  className="h-full bg-gold-500 rounded-full"
                                  style={{ width: `${prog.percent}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                <span>{prog.current}/{prog.target}</span>
                                <span>{prog.percent}%</span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Achievement Detail Modal */}
      <ModalShell
        open={Boolean(selectedAchievement)}
        onClose={() => setSelectedAchievement(null)}
        bare
        maxWidthClass="max-w-md"
        ariaLabelledBy="achievement-modal-title"
        testId="achievement-detail-modal"
      >
        {selectedAchievement && (
          <div className="w-full rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[86dvh] flex flex-col">
            {(() => {
              const ach = selectedAchievement;
              const unlocked = unlockedSet.has(ach.id);
              const isFeatured = featuredIdSet.has(ach.id);
              const rarity: AchievementRarity = ach.rarity ?? 'Comum';
              const prog = getAchievementProgress(ach.id, state);
              const unlockDateLabel = unlocked
                ? formatUnlockDate(state.achievementUnlockDates?.[ach.id])
                : null;
              return (
                <div className="flex flex-col min-h-0">
                  <div className="bg-[#0C1829] text-white px-5 py-4 flex items-start justify-between gap-3 shrink-0">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          unlocked
                            ? 'bg-gold-400/20 text-[#DFB858]'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {unlocked ? (
                          ach.iconKey ? (
                            <UnifiedAchievementIconSvg
                              iconKey={ach.iconKey}
                              className="w-5 h-5"
                            />
                          ) : (
                            <Award className="w-5 h-5" />
                          )
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200 font-semibold">
                            {ach.category}
                          </span>
                          <span className={`px-2 py-0.5 rounded font-semibold ${RARITY_STYLES[rarity]}`}>
                            {rarity}
                          </span>
                        </div>
                        <h2
                          id="achievement-modal-title"
                          className="font-editorial text-lg font-semibold leading-snug mt-1"
                        >
                          {ach.title}
                        </h2>
                      </div>
                    </div>
                    <InteractiveIconButton
                      icon={<X className="w-4 h-4" />}
                      label="Fechar detalhes da conquista"
                      tooltip="Fechar"
                      onClick={() => setSelectedAchievement(null)}
                      className="w-8 h-8 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 shrink-0"
                    />
                  </div>

                    <div className="p-5 space-y-4 text-xs sm:text-sm overflow-y-auto overscroll-contain flex-1 min-h-0">
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {ach.description}
                      </p>

                      <div className="rounded-xl bg-slate-50 dark:bg-[#0C1829] border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-slate-500 dark:text-slate-400">Critério:</span>
                          <span className="font-semibold text-navy-950 dark:text-white text-right">
                            {ach.criteriaLabel}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 dark:text-slate-400">Recompensa:</span>
                          <span className="font-mono font-bold text-gold-700 dark:text-gold-300 tabular-nums">
                            +{ach.xpReward} XP
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 dark:text-slate-400">Situação:</span>
                          <span
                            className={`font-semibold inline-flex items-center gap-1 ${
                              unlocked
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {unlocked ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Conquistada
                              </>
                            ) : (
                              'Em andamento'
                            )}
                          </span>
                        </div>
                        {unlockDateLabel && (
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                            <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              Desbloqueio:
                            </span>
                            <span className="font-mono text-navy-950 dark:text-white tabular-nums">
                              {unlockDateLabel}
                            </span>
                          </div>
                        )}
                      </div>

                      {prog && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                            <span>Progresso atual</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {unlocked ? prog.target : prog.current} de {prog.target} ({unlocked ? 100 : prog.percent}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${unlocked ? 'bg-emerald-500' : 'bg-gold-500'}`}
                              style={{ width: `${unlocked ? 100 : prog.percent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0F1B2E] flex flex-wrap items-center justify-end gap-2">
                      {unlocked && (
                        <button
                          type="button"
                          data-testid="achievement-modal-share-btn"
                          onClick={() => handleShareSingleAchievement(ach)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-400/70 bg-white dark:bg-[#0C1829] text-xs font-semibold text-navy-950 dark:text-[#F7E5AE] hover:border-gold-500 cursor-pointer transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          Compartilhar
                        </button>
                      )}
                      {unlocked && onToggleFeaturedAchievement && (
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(ach.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                            isFeatured
                              ? 'bg-gold-500 text-navy-950'
                              : 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isFeatured ? 'fill-current' : ''}`} />
                          {isFeatured ? 'Em destaque no perfil' : 'Destacar no perfil'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedAchievement(null)}
                        className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/5 cursor-pointer"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                );
              })()}
          </div>
        )}
      </ModalShell>

      {/* Unified Share Studio Modal (Individual Unlocked Achievement or Curated Collection) */}
      {shareInput && (
        <ShareStudyModal
          open={Boolean(shareInput)}
          input={shareInput}
          onClose={() => setShareInput(null)}
        />
      )}
    </div>
  );
};
