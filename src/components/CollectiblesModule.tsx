import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Layers,
  Lock,
  RotateCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ALL_COLLECTIBLES,
  COLLECTIBLE_CATEGORIES,
  filterCollectibles,
  getCollectiblesStats,
  getCollectibleUnlockHint,
  normalizeCollectiblesState,
  resolveCollectibleNavigation,
  type CollectibleCategoryId,
  type CollectibleItem,
} from '../data/collectiblesRegistry';
import type { ModuleId, TeolearnState } from '../types/teolearn';
import type { StudyReturnOrigin } from '../services/studyReturnContext';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';

interface CollectiblesModuleProps {
  state: TeolearnState;
  initialCollectibleId?: string | null;
  returnOrigin?: StudyReturnOrigin | null;
  onReturnToStudyOrigin?: () => void;
  onDismissReturnOrigin?: () => void;
  onBack: () => void;
  onToggleSaveCollectible: (collectibleId: string) => void;
  onMarkReviewed: (collectibleId: string) => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenOriginModule: (moduleId: ModuleId, targetId?: string, fromCollectibleId?: string) => void;
}

export const CollectiblesModule: React.FC<CollectiblesModuleProps> = ({
  state,
  initialCollectibleId,
  returnOrigin,
  onReturnToStudyOrigin,
  onDismissReturnOrigin,
  onBack,
  onToggleSaveCollectible,
  onMarkReviewed,
  onOpenBibleChapter,
  onOpenOriginModule,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CollectibleCategoryId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'saved' | 'locked'>('all');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CollectibleItem | null>(null);
  const [flipped, setFlipped] = useState(false);

  const normalized = useMemo(() => normalizeCollectiblesState(state.collectiblesData), [state.collectiblesData]);
  const stats = useMemo(() => getCollectiblesStats(normalized), [normalized]);
  const unlockedSet = useMemo(() => new Set(normalized.unlockedIds), [normalized.unlockedIds]);
  const savedSet = useMemo(() => new Set(normalized.savedIds), [normalized.savedIds]);
  const reviewedSet = useMemo(() => new Set(normalized.reviewedIds), [normalized.reviewedIds]);

  const activeCategories = useMemo(
    () => COLLECTIBLE_CATEGORIES.filter((c) => c.active),
    [],
  );
  const upcomingCategories = useMemo(
    () => COLLECTIBLE_CATEGORIES.filter((c) => !c.active),
    [],
  );

  const filtered = useMemo(
    () =>
      filterCollectibles(normalized, {
        categoryId: categoryFilter,
        status: statusFilter,
        query,
      }),
    [normalized, categoryFilter, statusFilter, query],
  );

  const unlockedFiltered = useMemo(
    () => filtered.filter((item) => unlockedSet.has(item.id)),
    [filtered, unlockedSet],
  );

  const recentItems = useMemo(() => {
    const map = new Map(ALL_COLLECTIBLES.map((c) => [c.id, c]));
    return normalized.recentUnlocks
      .map((entry) => ({ entry, item: map.get(entry.id) }))
      .filter((x): x is { entry: (typeof normalized.recentUnlocks)[number]; item: CollectibleItem } =>
        Boolean(x.item),
      )
      .slice(0, 6);
  }, [normalized.recentUnlocks]);

  useEffect(() => {
    if (!initialCollectibleId) return;
    const direct = ALL_COLLECTIBLES.find(
      (c) =>
        c.id === initialCollectibleId ||
        c.sourceId === initialCollectibleId ||
        c.id === `term:${initialCollectibleId}` ||
        c.id === `quiz:${initialCollectibleId}`,
    );
    if (direct) {
      setSelectedItem(direct);
      setFlipped(false);
    }
  }, [initialCollectibleId]);

  const openCard = (item: CollectibleItem) => {
    setSelectedItem(item);
    setFlipped(false);
  };

  const navigateViewer = (delta: number) => {
    if (!selectedItem) return;
    const pool = unlockedSet.has(selectedItem.id)
      ? unlockedFiltered.length > 0
        ? unlockedFiltered
        : filtered
      : filtered;
    if (pool.length === 0) return;
    const idx = pool.findIndex((c) => c.id === selectedItem.id);
    const nextIdx = (idx + delta + pool.length) % pool.length;
    setSelectedItem(pool[nextIdx]);
    setFlipped(false);
  };

  const selectedUnlocked = selectedItem ? unlockedSet.has(selectedItem.id) : false;
  const selectedNav = selectedItem
    ? resolveCollectibleNavigation(selectedItem, selectedUnlocked)
    : null;
  const hasActiveFilter = categoryFilter !== 'all' || statusFilter !== 'all' || query.trim().length > 0;

  return (
    <div className="max-w-5xl mx-auto space-y-5" data-testid="collectibles-module">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white truncate">
                Colecionáveis
              </h1>
              <InfoPopover
                title="Sua Biblioteca de Colecionáveis"
                body="Todos os flashcards de termos bíblicos e cartões de fixação descobertos durante sua jornada ficam reunidos aqui. Itens ainda bloqueados mostram onde você pode descobri-los sem revelar a resposta antes da hora."
                align="left"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stats.unlockedCount} desbloqueados · {stats.savedCount} salvos · {stats.reviewedCount}{' '}
              revisados
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="collectibles-filter-toggle"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Alternar busca e filtros"
            title="Buscar e filtrar coleção"
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              showFilters || hasActiveFilter
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          {unlockedFiltered.length > 0 && !selectedItem && (
            <button
              type="button"
              onClick={() => openCard(unlockedFiltered[0])}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold hover:opacity-95 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              Revisar desbloqueados ({unlockedFiltered.length})
            </button>
          )}
        </div>
      </div>

      {/* Persistent Return-to-Study Banner when user came from an active study */}
      {returnOrigin && onReturnToStudyOrigin && (
        <div
          data-testid="collectibles-return-origin-banner"
          className="rounded-2xl bg-[#101C30] border border-[#C89E3C]/50 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm"
        >
          <div className="min-w-0 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#C89E3C]/20 border border-[#C89E3C]/40 flex items-center justify-center shrink-0">
              <ArrowLeft className="w-4 h-4 text-[#E6C56E]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#E6C56E] uppercase tracking-wider">
                Estudo em andamento preservado
              </div>
              <div className="text-xs sm:text-sm font-medium text-white truncate">
                {returnOrigin.sourceTitle}
                {typeof returnOrigin.sourceStep === 'number'
                  ? ` · Etapa ${returnOrigin.sourceStep + 1}`
                  : ''}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="collectibles-return-origin-btn"
              onClick={onReturnToStudyOrigin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C89E3C] text-[#0B1628] text-xs font-semibold hover:brightness-105 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {returnOrigin.returnLabel}
            </button>
            {onDismissReturnOrigin && (
              <button
                type="button"
                onClick={onDismissReturnOrigin}
                aria-label="Dispensar atalho de retorno"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Summary Banner */}
      <section className="rounded-2xl bg-[#0D192B] border border-white/10 text-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[#E6C56E]">
              Progresso da Coleção
            </div>
            <div className="font-editorial text-xl sm:text-2xl font-semibold tabular-nums mt-0.5">
              {stats.unlockedCount}{' '}
              <span className="text-slate-400 text-base font-normal">
                de {stats.totalCatalog} itens descobertos ({stats.percentUnlocked}%)
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {activeCategories.map((cat) => {
              const b = stats.byCategory[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setCategoryFilter((prev) => (prev === cat.id ? 'all' : cat.id))
                  }
                  className={`px-3 py-1.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    categoryFilter === cat.id
                      ? 'bg-[#C89E3C]/20 border-[#C89E3C] text-[#F5DC93]'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="text-[11px] font-semibold">{cat.label}</div>
                  <div className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {b.unlocked}/{b.total}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-[#C89E3C] rounded-full transition-all"
            style={{ width: `${Math.max(2, stats.percentUnlocked)}%` }}
          />
        </div>
      </section>

      {/* Collapsible Search & Status Filters */}
      {showFilters && (
        <section
          data-testid="collectibles-filter-panel"
          className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-3 animate-pop-in"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por título, categoria ou referência..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1626] text-xs sm:text-sm focus:outline-none focus:border-gold-400"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `Todos (${stats.totalCatalog})` },
                  { id: 'unlocked', label: `Desbloqueados (${stats.unlockedCount})` },
                  { id: 'saved', label: `Salvos (${stats.savedCount})` },
                  {
                    id: 'locked',
                    label: `Bloqueados (${Math.max(0, stats.totalCatalog - stats.unlockedCount)})`,
                  },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    statusFilter === st.id
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  categoryFilter === 'all'
                    ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-200'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                Todas as coleções
              </button>
              {activeCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    categoryFilter === cat.id
                      ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-200'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setStatusFilter('all');
                  setQuery('');
                }}
                className="text-[11px] font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </section>
      )}

      {/* Interactive Viewer (STRICTLY splits Unlocked Study Viewer vs Locked Unlock Guide) */}
      {selectedItem && selectedNav && (
        <section
          data-testid="collectible-viewer"
          className="bg-white dark:bg-[#111C30] border border-gold-300/70 dark:border-gold-500/30 rounded-2xl p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-gold-700 dark:text-gold-300 flex items-center gap-1.5 min-w-0">
              {selectedUnlocked ? (
                <Layers className="w-4 h-4 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 shrink-0" />
              )}
              <span className="truncate">
                {selectedItem.subCategory} · {selectedItem.sourceLabel}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {selectedUnlocked && (
                <>
                  <ShareStudyButton
                    variant="icon"
                    label="Compartilhar colecionável"
                    input={{
                      origin: 'flashcards',
                      kicker: `${selectedItem.subCategory} · ${selectedItem.sourceLabel}`,
                      title: selectedItem.title,
                      quote: selectedItem.back,
                      reference: selectedItem.reference,
                      reflection: selectedItem.detail,
                      reflectionLabel: 'Aprofundamento',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => onToggleSaveCollectible(selectedItem.id)}
                    aria-label="Salvar colecionável"
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer ${
                      savedSet.has(selectedItem.id)
                        ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${savedSet.has(selectedItem.id) ? 'fill-current' : ''}`}
                    />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Fechar visualizador"
                className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {selectedUnlocked ? (
            <>
              <button
                type="button"
                data-testid="collectible-flip-card"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[200px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-navy-950 to-navy-900 text-white p-6 flex flex-col items-center justify-center text-center gap-3 cursor-pointer hover:border-gold-400/60 transition-colors"
              >
                <span className="text-[11px] uppercase tracking-wider text-gold-300 font-semibold">
                  {flipped ? 'Verso · Explicação' : 'Frente · Toque para virar'}
                </span>
                {!flipped ? (
                  <>
                    <h2 className="font-editorial text-xl sm:text-2xl font-semibold">
                      {selectedItem.title}
                    </h2>
                    <p className="text-sm text-slate-200 max-w-xl leading-relaxed">
                      {selectedItem.front}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs text-gold-300 pt-1">
                      <RotateCw className="w-3.5 h-3.5" />
                      Ver explicação
                    </span>
                  </>
                ) : (
                  <>
                    <p className="text-sm sm:text-base text-slate-100 leading-relaxed max-w-xl">
                      {selectedItem.back}
                    </p>
                    {selectedItem.detail && (
                      <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                        {selectedItem.detail}
                      </p>
                    )}
                    {selectedItem.reference && (
                      <div
                        className="text-xs font-mono text-gold-200 pt-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <RichBibleText
                          text={selectedItem.reference}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={false}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                    )}
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateViewer(-1)}
                    className="px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
                  >
                    ← Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateViewer(1)}
                    className="px-3 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
                  >
                    Próximo →
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="collectible-study-origin-btn"
                    onClick={() =>
                      onOpenOriginModule(
                        selectedNav.moduleId,
                        selectedNav.targetId,
                        selectedItem.id,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-navy-900 dark:text-gold-300 hover:border-gold-400 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {selectedNav.actionLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkReviewed(selectedItem.id);
                      navigateViewer(1);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {reviewedSet.has(selectedItem.id)
                      ? 'Revisado · Próximo'
                      : 'Marcar como revisado'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div
              data-testid="collectible-locked-guide"
              className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1626] p-6 text-center space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-lg mx-auto">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Colecionável ainda bloqueado
                </div>
                <h2 className="font-editorial text-xl font-semibold text-navy-950 dark:text-white">
                  {selectedItem.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                  {selectedNav.unlockHint}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  data-testid="collectible-locked-go-btn"
                  onClick={() =>
                    onOpenOriginModule(
                      selectedNav.moduleId,
                      selectedNav.targetId,
                      selectedItem.id,
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold hover:opacity-95 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  {selectedNav.actionLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-3.5 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-gold-400 cursor-pointer"
                >
                  Voltar à coleção
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Recent Unlocks Strip */}
      {recentItems.length > 0 && !selectedItem && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-navy-900 dark:text-slate-100">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
              Descobertos recentemente
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {recentItems.length} recente(s)
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {recentItems.map(({ item }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openCard(item)}
                className="text-left rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 hover:border-gold-400 p-2.5 transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-semibold text-gold-700 dark:text-gold-300 truncate">
                  {item.categoryId === 'flashcard_termo' ? 'Termo' : 'Quiz'}
                </div>
                <div className="text-xs font-semibold text-navy-900 dark:text-white line-clamp-2 mt-0.5">
                  {item.title}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Items Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Nenhum colecionável encontrado com esses filtros.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Limpe a busca ou explore textos bíblicos e quizzes para descobrir novos cartões.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.slice(0, 60).map((item) => {
            const unlocked = unlockedSet.has(item.id);
            const saved = savedSet.has(item.id);
            const reviewed = reviewedSet.has(item.id);
            const navTarget = resolveCollectibleNavigation(item, unlocked);

            return (
              <article
                key={item.id}
                data-testid={`collectible-card-${unlocked ? 'unlocked' : 'locked'}`}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                  unlocked
                    ? 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                    : 'bg-slate-50/80 dark:bg-white/[0.02] border-slate-200/70 dark:border-slate-800/70'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-gold-700 dark:text-gold-300 truncate">
                      {item.subCategory}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {unlocked && reviewed && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-label="Revisado"
                        />
                      )}
                      {!unlocked && (
                        <Lock
                          className="w-3.5 h-3.5 text-slate-400"
                          aria-label="Bloqueado"
                        />
                      )}
                      {unlocked && (
                        <button
                          type="button"
                          onClick={() => onToggleSaveCollectible(item.id)}
                          aria-label={saved ? 'Remover dos salvos' : 'Salvar colecionável'}
                          className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${
                              saved
                                ? 'fill-current text-gold-600 dark:text-gold-300'
                                : 'text-slate-400'
                            }`}
                          />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="font-editorial text-base font-semibold leading-snug text-navy-950 dark:text-white line-clamp-2">
                    {item.title}
                  </h3>
                  {unlocked ? (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {item.back}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {getCollectibleUnlockHint(item)}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {unlocked ? 'Desbloqueado' : 'Bloqueado'}
                  </span>
                  {unlocked ? (
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenOriginModule(navTarget.moduleId, navTarget.targetId, item.id)
                        }
                        className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-gold-600 dark:hover:text-gold-300 cursor-pointer"
                      >
                        Estudar sobre isso
                      </button>
                      <button
                        type="button"
                        onClick={() => openCard(item)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 dark:text-gold-300 hover:underline cursor-pointer"
                      >
                        Abrir cartão
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openCard(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-gold-600 dark:hover:text-gold-300 cursor-pointer"
                    >
                      Como desbloquear
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {filtered.length > 60 && (
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Exibindo os primeiros 60 de {filtered.length} resultados. Use o ícone de filtro acima para localizar um item específico.
        </p>
      )}

      {/* Extensible Future Categories (honest, understated roadmap strip) */}
      <section className="bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <Sparkles className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
          Arquitetura preparada para futuras coleções
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {upcomingCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl bg-white/80 dark:bg-[#111C30]/60 border border-dashed border-slate-300 dark:border-slate-700 px-3 py-2"
            >
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {cat.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {cat.description}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
