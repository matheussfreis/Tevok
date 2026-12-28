import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Lock,
  RotateCw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ALL_COLLECTIBLES,
  COLLECTIBLE_CATEGORIES,
  COLLECTIBLES_BY_ID,
  filterCollectibles,
  getCollectiblesStats,
  normalizeCollectiblesState,
  type CollectibleCategoryId,
  type CollectibleItem,
} from '../data/collectiblesRegistry';
import type { StudyReturnOrigin } from '../services/studyReturnContext';
import type { ModuleId, TeolearnState } from '../types/teolearn';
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
  onOpenOriginModule: (moduleId: ModuleId, targetId?: string) => void;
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
  const [categoryId, setCategoryId] = useState<CollectibleCategoryId | 'all'>('all');
  const [status, setStatus] = useState<'all' | 'unlocked' | 'saved' | 'locked'>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(initialCollectibleId ?? null);
  const [flipped, setFlipped] = useState(false);

  const userCollectibles = useMemo(
    () => normalizeCollectiblesState(state.collectiblesData),
    [state.collectiblesData],
  );
  const stats = useMemo(() => getCollectiblesStats(userCollectibles), [userCollectibles]);
  const unlockedSet = useMemo(() => new Set(userCollectibles.unlockedIds), [userCollectibles.unlockedIds]);
  const savedSet = useMemo(() => new Set(userCollectibles.savedIds), [userCollectibles.savedIds]);
  const reviewedSet = useMemo(() => new Set(userCollectibles.reviewedIds), [userCollectibles.reviewedIds]);

  const filtered = useMemo(
    () =>
      filterCollectibles(userCollectibles, {
        categoryId,
        status,
        query,
      }),
    [userCollectibles, categoryId, status, query],
  );

  useEffect(() => {
    if (initialCollectibleId && COLLECTIBLES_BY_ID.has(initialCollectibleId)) {
      setSelectedId(initialCollectibleId);
      setFlipped(false);
    }
  }, [initialCollectibleId]);

  const selectedItem: CollectibleItem | null = useMemo(() => {
    if (selectedId && COLLECTIBLES_BY_ID.has(selectedId)) {
      return COLLECTIBLES_BY_ID.get(selectedId) ?? null;
    }
    return null;
  }, [selectedId]);

  const recentItems = useMemo(() => {
    return userCollectibles.recentUnlocks
      .map((entry) => {
        const item = COLLECTIBLES_BY_ID.get(entry.id);
        return item ? { item, unlockedAt: entry.unlockedAt } : null;
      })
      .filter((x): x is { item: CollectibleItem; unlockedAt: string } => Boolean(x))
      .slice(0, 6);
  }, [userCollectibles.recentUnlocks]);

  const activeCategories = COLLECTIBLE_CATEGORIES.filter((c) => c.active);
  const upcomingCategories = COLLECTIBLE_CATEGORIES.filter((c) => !c.active);

  const openCard = (item: CollectibleItem) => {
    setSelectedId(item.id);
    setFlipped(false);
  };

  const navigateViewer = (delta: number) => {
    if (!selectedItem || filtered.length === 0) return;
    const idx = filtered.findIndex((i) => i.id === selectedItem.id);
    const nextIdx = idx < 0 ? 0 : (idx + delta + filtered.length) % filtered.length;
    setSelectedId(filtered[nextIdx].id);
    setFlipped(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
              Colecionáveis
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Sua biblioteca central de flashcards e descobertas bíblicas
            </p>
          </div>
          <InfoPopover
            title="Como funciona sua coleção?"
            body="Sempre que você descobre termos teológicos durante a leitura bíblica, estuda no Glossário ou pratica cartões nos Quizzes, eles são reunidos aqui automaticamente para consulta e revisão rápida."
            footer={`${stats.unlockedCount} de ${stats.totalCatalog} itens já encontrados na jornada.`}
            align="left"
          />
        </div>
      </div>

      {/* Contextual Return to Study Origin Banner */}
      {returnOrigin && onReturnToStudyOrigin && (
        <section
          data-testid="collectibles-return-origin-card"
          className="rounded-2xl bg-[#0C1829] text-white border border-[#DFB858]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="text-[11px] font-semibold text-[#DFB858]">
              Estudo anterior em aberto
            </div>
            <div className="text-xs sm:text-sm font-semibold text-white truncate">
              {returnOrigin.sourceTitle}
              {typeof returnOrigin.sourceStep === 'number'
                ? ` · Etapa ${returnOrigin.sourceStep + 1}`
                : ''}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="collectibles-return-origin-btn"
              onClick={onReturnToStudyOrigin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DFB858] hover:bg-[#e6c46d] text-[#0C1829] text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retomar estudo de origem</span>
            </button>
            {onDismissReturnOrigin && (
              <button
                type="button"
                onClick={onDismissReturnOrigin}
                className="px-2.5 py-2 rounded-xl border border-white/15 text-[11px] text-slate-300 hover:text-white cursor-pointer"
              >
                Ocultar
              </button>
            )}
          </div>
        </section>
      )}

      {/* Summary Banner (Navy & Gold) */}
      <section className="bg-[#0C1829] text-white border border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#DFB858]">
              <Layers className="w-3.5 h-3.5" />
              Progresso da coleção
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                {stats.unlockedCount}
              </span>
              <span className="text-xs text-slate-300 font-mono tabular-nums">
                / {stats.totalCatalog} itens ({stats.percentUnlocked}%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2">
              <div className="text-[10px] text-slate-300">Termos</div>
              <div className="font-mono text-sm font-bold tabular-nums text-[#DFB858]">
                {stats.byCategory.flashcard_termo.unlocked}/{stats.byCategory.flashcard_termo.total}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2">
              <div className="text-[10px] text-slate-300">Quizzes</div>
              <div className="font-mono text-sm font-bold tabular-nums text-[#DFB858]">
                {stats.byCategory.flashcard_quiz.unlocked}/{stats.byCategory.flashcard_quiz.total}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2">
              <div className="text-[10px] text-slate-300">Salvos</div>
              <div className="font-mono text-sm font-bold tabular-nums text-emerald-300">
                {stats.savedCount}
              </div>
            </div>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#C89E3C] to-[#E5C66B] rounded-full transition-all duration-500"
            style={{ width: `${Math.max(stats.unlockedCount > 0 ? 4 : 0, stats.percentUnlocked)}%` }}
          />
        </div>
      </section>

      {/* Interactive Flip-to-Reveal Card Viewer */}
      {selectedItem && (
        <section
          data-testid="collectible-viewer"
          className="bg-white dark:bg-[#111C30] border border-gold-300/70 dark:border-gold-500/35 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-navy-900 dark:text-gold-300">
                {selectedItem.subCategory}
              </span>
              <span>·</span>
              <span>{selectedItem.sourceLabel}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleSaveCollectible(selectedItem.id)}
                aria-pressed={savedSet.has(selectedItem.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                  savedSet.has(selectedItem.id)
                    ? 'bg-gold-50 dark:bg-gold-500/15 border-gold-400 text-gold-900 dark:text-gold-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${savedSet.has(selectedItem.id) ? 'fill-current' : ''}`}
                />
                {savedSet.has(selectedItem.id) ? 'Salvo' : 'Salvar'}
              </button>
              <ShareStudyButton
                variant="outline"
                label="Compartilhar"
                className="!min-h-[34px] !py-1.5 !px-2.5 !rounded-lg"
                input={{
                  origin: 'flashcards',
                  kicker: `${selectedItem.subCategory} · ${selectedItem.sourceLabel}`,
                  title: selectedItem.title,
                  quote: selectedItem.front,
                  reference: selectedItem.reference,
                  reflection: selectedItem.back,
                  reflectionLabel: 'Explicação',
                }}
              />
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                Fechar cartão
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[220px] rounded-2xl bg-[#0C1829] text-white border border-gold-400/35 p-6 flex flex-col items-center justify-center text-center gap-3 shadow-md cursor-pointer"
          >
            {!flipped ? (
              <>
                <span className="text-[11px] font-medium text-gold-300">
                  {selectedItem.categoryId === 'flashcard_termo'
                    ? 'Flashcard de Termo Bíblico'
                    : 'Flashcard de Desafio Bíblico'}
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold max-w-xl leading-snug">
                  {selectedItem.front}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 pt-1">
                  <RotateCw className="w-3.5 h-3.5" />
                  Toque para virar e ver a explicação
                </span>
              </>
            ) : (
              <>
                <span className="text-xs font-semibold text-gold-300">{selectedItem.title}</span>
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
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
              >
                ← Anterior
              </button>
              <button
                type="button"
                onClick={() => navigateViewer(1)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
              >
                Próximo →
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onOpenOriginModule(
                    selectedItem.sourceModule,
                    selectedItem.sourceModule === 'termos' ? selectedItem.sourceId : undefined,
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-navy-900 dark:text-gold-300 hover:border-gold-400 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Abrir na origem
              </button>
              <button
                type="button"
                onClick={() => {
                  onMarkReviewed(selectedItem.id);
                  navigateViewer(1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {reviewedSet.has(selectedItem.id) ? 'Revisado · Próximo' : 'Marcar como revisado'}
              </button>
            </div>
          </div>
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

      {/* Search & Filters */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar em todos os colecionáveis (termo, livro, doutrina, referência)..."
            aria-label="Buscar colecionáveis"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryId('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                categoryId === 'all'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Todos ({ALL_COLLECTIBLES.length})
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  categoryId === cat.id
                    ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                    : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat.shortLabel} ({stats.byCategory[cat.id].unlocked}/{stats.byCategory[cat.id].total})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([
              ['all', 'Todos'],
              ['unlocked', `Desbloqueados (${stats.unlockedCount})`],
              ['saved', `Salvos (${stats.savedCount})`],
              ['locked', `Não encontrados (${stats.totalCatalog - stats.unlockedCount})`],
            ] as const).map(([sid, label]) => (
              <button
                key={sid}
                type="button"
                onClick={() => setStatus(sid)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                  status === sid
                    ? 'bg-gold-500/15 border-gold-400 text-navy-900 dark:text-gold-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2.5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Nenhum item encontrado para os filtros atuais.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryId('all');
              setStatus('all');
              setQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
          >
            Mostrar todos os {ALL_COLLECTIBLES.length} colecionáveis
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filtered.slice(0, 60).map((item) => {
            const unlocked = unlockedSet.has(item.id);
            const saved = savedSet.has(item.id);
            const reviewed = reviewedSet.has(item.id);
            return (
              <article
                key={item.id}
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
                      {reviewed && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-label="Revisado"
                        />
                      )}
                      {!unlocked && (
                        <Lock
                          className="w-3.5 h-3.5 text-slate-400"
                          aria-label="Ainda não descoberto na leitura"
                        />
                      )}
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
                    </div>
                  </div>
                  <h3 className="font-editorial text-base font-semibold leading-snug text-navy-950 dark:text-white line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {item.back}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {unlocked ? 'Desbloqueado' : 'Disponível para estudo'}
                  </span>
                  <button
                    type="button"
                    onClick={() => openCard(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 dark:text-gold-300 hover:underline cursor-pointer"
                  >
                    Estudar cartão
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {filtered.length > 60 && (
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Exibindo os primeiros 60 de {filtered.length} resultados. Use a busca ou os filtros acima para localizar um item específico.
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
