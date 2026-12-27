import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Compass,
  ExternalLink,
  GraduationCap,
  Heart,
  MapPin,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  SavedContentCategory,
  SavedContentItem,
  TeolearnState,
} from '../types/teolearn';
import { formatProfileJoinedDate } from '../utils/profileIdentity';
import {
  buildUnifiedSavedItemsList,
  countSavedItemsByCategory,
  filterSavedItems,
  SAVED_CONTENT_CATEGORIES,
} from '../utils/savedItems';

interface SavedLibrarySectionProps {
  state: TeolearnState;
  onOpenItem?: (item: SavedContentItem) => void;
  onRemoveItem?: (savedId: string) => void;
}

const CATEGORY_ICONS: Record<SavedContentCategory, React.ComponentType<{ className?: string }>> = {
  oracao: Heart,
  bibliomancy: Sparkles,
  estudo: GraduationCap,
  personagem: Users,
  lugar: MapPin,
  termo: Compass,
  biblia: BookOpen,
  outro: Tag,
};

export const SavedLibrarySection: React.FC<SavedLibrarySectionProps> = ({
  state,
  onOpenItem,
  onRemoveItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | SavedContentCategory>('all');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const unifiedItems = useMemo(
    () => buildUnifiedSavedItemsList(state),
    [state.savedItems, state.bibliomancySavedIds, state.favorites, state.savedDiscoveries],
  );

  const counts = useMemo(() => countSavedItemsByCategory(unifiedItems), [unifiedItems]);

  const filteredItems = useMemo(
    () => filterSavedItems(unifiedItems, selectedCategory, query),
    [unifiedItems, selectedCategory, query],
  );

  const categoryMetaMap = useMemo(() => {
    const map = new Map(SAVED_CONTENT_CATEGORIES.map((c) => [c.id, c]));
    return map;
  }, []);

  // Show categories that either have items or are the primary core categories for easy scanning
  const visibleCategoryTabs = useMemo(() => {
    return SAVED_CONTENT_CATEGORIES.filter(
      (cat) =>
        counts[cat.id] > 0 ||
        selectedCategory === cat.id ||
        cat.id === 'oracao' ||
        cat.id === 'bibliomancy' ||
        cat.id === 'estudo' ||
        cat.id === 'biblia',
    );
  }, [counts, selectedCategory]);

  const handleRemove = (item: SavedContentItem) => {
    if (!onRemoveItem) return;
    onRemoveItem(item.id);
    setFeedback(`"${item.title}" removido de Meus Salvos.`);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      feedbackTimerRef.current = null;
    }, 2800);
  };

  return (
    <section
      aria-labelledby="profile-saved-heading"
      data-testid="profile-saved-section"
      className="space-y-3.5"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="profile-saved-heading"
              className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white"
            >
              Meus Salvos
            </h2>
            <span
              data-testid="saved-items-total-count"
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-mono font-semibold tabular-nums bg-[#C89E3C]/15 text-[#8A6512] dark:text-[#DFB858] border border-[#C89E3C]/30"
            >
              {unifiedItems.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sua biblioteca pessoal de orações, bibliomancias, estudos, passagens e descobertas.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          data-testid="saved-library-feedback"
          className="rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Fechar aviso"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800/90 p-4 sm:p-5 space-y-4">
        {/* Category Filters & Optional Search */}
        {unifiedItems.length > 0 && (
          <div className="space-y-3">
            <div
              role="tablist"
              aria-label="Filtrar conteúdos salvos por categoria"
              className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                data-testid="saved-filter-all"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                  selectedCategory === 'all'
                    ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#0B1628] dark:border-[#C89E3C]'
                    : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#C89E3C]/60'
                }`}
              >
                Todos ({counts.all})
              </button>
              {visibleCategoryTabs.map((cat) => {
                const active = selectedCategory === cat.id;
                const count = counts[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`saved-filter-${cat.id}`}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                      active
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-[#C89E3C] dark:text-[#0B1628] dark:border-[#C89E3C]'
                        : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#C89E3C]/60'
                    }`}
                  >
                    {cat.label}
                    {count > 0 ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>

            {unifiedItems.length >= 4 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar nos seus salvos por título, referência ou trecho..."
                  aria-label="Buscar nos conteúdos salvos"
                  data-testid="saved-search-input"
                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950/60 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                />
              </div>
            )}
          </div>
        )}

        {/* Empty States */}
        {unifiedItems.length === 0 ? (
          <div
            data-testid="saved-empty-state"
            className="py-6 px-3 text-center space-y-2"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#C89E3C]/12 border border-[#C89E3C]/25 text-[#9A7420] dark:text-[#DFB858] flex items-center justify-center mx-auto">
              <Bookmark className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-navy-950 dark:text-white">
              Você ainda não salvou conteúdos
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Toque em <strong>Salvar</strong> nas orações, bibliomancias, estudos bíblicos,
              personagens, lugares, termos ou passagens da Bíblia para consultá-los aqui quando
              quiser.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-6 px-3 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Nenhum item encontrado nesta categoria
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {query.trim()
                ? `Nenhum conteúdo salvo corresponde a "${query.trim()}".`
                : 'Salve itens deste módulo para reuni-los aqui.'}
            </p>
            {(selectedCategory !== 'all' || query.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setQuery('');
                }}
                className="text-xs font-semibold text-[#9A7420] dark:text-[#DFB858] hover:underline cursor-pointer"
              >
                Ver todos os salvos ({unifiedItems.length})
              </button>
            )}
          </div>
        ) : (
          <ul
            data-testid="saved-items-list"
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
          >
            {filteredItems.map((item) => {
              const catMeta = categoryMetaMap.get(item.category);
              const CatIcon = CATEGORY_ICONS[item.category] ?? Tag;
              const savedDateLabel = item.savedAt
                ? formatProfileJoinedDate(item.savedAt)
                : null;
              const showSavedDate =
                savedDateLabel && savedDateLabel !== 'Data não registrada';

              return (
                <li
                  key={item.id}
                  data-testid={`saved-card-${item.category}`}
                  className="rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                          catMeta?.badgeTone ??
                          'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25'
                        }`}
                      >
                        <CatIcon className="w-3 h-3 shrink-0" />
                        <span>{catMeta?.shortLabel ?? 'Salvo'}</span>
                      </span>
                      {showSavedDate && (
                        <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                          {savedDateLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-semibold text-navy-950 dark:text-white leading-snug break-words">
                      {item.title}
                    </h3>

                    {(item.reference || item.subtitle) && (
                      <p className="text-[11px] font-medium text-[#9A7420] dark:text-[#DFB858] truncate">
                        {item.reference || item.subtitle}
                      </p>
                    )}

                    {item.excerpt && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {item.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
                    {onOpenItem ? (
                      <button
                        type="button"
                        data-testid={`saved-open-btn-${item.sourceId}`}
                        onClick={() => onOpenItem(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg bg-navy-900 dark:bg-[#C89E3C] text-white dark:text-[#0B1628] text-xs font-semibold hover:opacity-95 transition cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        Abrir
                      </button>
                    ) : (
                      <span />
                    )}

                    {onRemoveItem && (
                      <button
                        type="button"
                        data-testid={`saved-remove-btn-${item.sourceId}`}
                        onClick={() => handleRemove(item)}
                        aria-label={`Remover ${item.title} dos salvos`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-800 text-xs font-medium transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        Remover
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};
