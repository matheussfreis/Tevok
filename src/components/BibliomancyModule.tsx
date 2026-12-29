import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  RefreshCw,
  BookOpen,
  Heart,
  ArrowRight,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  SlidersHorizontal,
  Mic2,
  X,
  ChevronDown,
  ChevronUp,
  History,
  ScrollText,
  Compass,
} from 'lucide-react';
import {
  BIBLIOMANCY_LIBRARY,
  BIBLIOMANCY_THEMES,
  BibliomancyEntry,
  drawNextBibliomancyEntry,
  resolveBibliomancyTranslationText,
} from '../data/bibliomancyData';
import { ALL_TRANSLATIONS, loadBibleTranslation, type RawBibleData } from '../engine/bibleLibrary';
import { parseBibleReference } from '../engine/scriptureParser';
import { playSoundCue } from '../engine/soundEffects';
import { TranslationId } from '../types/teolearn';
import { RichBibleText } from './RichBibleText';
import { InfoPopover } from './InfoPopover';
import { ShareStudyButton } from './ShareStudyModal';

interface BibliomancyModuleProps {
  translation: TranslationId;
  initialEntryId?: string | null;
  savedIds?: string[];
  appliedIds?: string[];
  soundEffects?: boolean;
  onToggleSave?: (entryId: string) => void;
  onToggleApplied?: (entryId: string, reference: string) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onStartSermonFromPassage?: (baseText: string, theme: string) => void;
  onBack?: () => void;
}

const SESSION_HISTORY_KEY = 'tevok_bibliomancy_recent_v1';
const MAX_RECENT_HISTORY = 120;

function readSessionHistory(): string[] {
  try {
    const raw = sessionStorage.getItem(SESSION_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeSessionHistory(ids: string[]): void {
  try {
    sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(ids.slice(0, MAX_RECENT_HISTORY)));
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export const BibliomancyModule: React.FC<BibliomancyModuleProps> = ({
  translation,
  initialEntryId,
  savedIds: controlledSavedIds,
  appliedIds: controlledAppliedIds,
  soundEffects = true,
  onToggleSave,
  onToggleApplied,
  onOpenBibleChapter,
  onStartSermonFromPassage,
  onBack,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<string>('Todos');
  const [bibleData, setBibleData] = useState<RawBibleData | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>(() => readSessionHistory());
  const [currentEntry, setCurrentEntry] = useState<BibliomancyEntry>(() => {
    if (initialEntryId) {
      const found = BIBLIOMANCY_LIBRARY.find((e) => e.id === initialEntryId);
      if (found) return found;
    }
    const existingRecent = readSessionHistory();
    const { entry } = drawNextBibliomancyEntry({ recentIds: existingRecent });
    return entry;
  });
  const [animating, setAnimating] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [savedTab, setSavedTab] = useState<'salvos' | 'aplicados' | 'recentes'>('salvos');
  const [showGuidance, setShowGuidance] = useState(false);
  const [showResponsibleNote, setShowResponsibleNote] = useState(false);
  const [localSavedIds, setLocalSavedIds] = useState<string[]>([]);
  const [localAppliedIds, setLocalAppliedIds] = useState<string[]>([]);

  const transMeta = ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0];

  // Record current entry in recent history so it doesn't repeat in sequence
  useEffect(() => {
    setRecentIds((prev) => {
      if (prev[0] === currentEntry.id) return prev;
      const next = [currentEntry.id, ...prev.filter((id) => id !== currentEntry.id)].slice(
        0,
        MAX_RECENT_HISTORY,
      );
      writeSessionHistory(next);
      return next;
    });
  }, [currentEntry.id]);

  // Load user's active Bible translation to render exact scripture text
  useEffect(() => {
    let active = true;
    loadBibleTranslation(translation)
      .then((data) => {
        if (active) setBibleData(data);
      })
      .catch(() => {
        // Fallback to curated entry.verseText silently
      });
    return () => {
      active = false;
    };
  }, [translation]);

  useEffect(() => {
    if (!initialEntryId) return;
    const found = BIBLIOMANCY_LIBRARY.find((e) => e.id === initialEntryId);
    if (found) {
      setCurrentEntry(found);
      setShowGuidance(false);
      setShowSavedDrawer(false);
    }
  }, [initialEntryId]);

  const savedIds = controlledSavedIds ?? localSavedIds;
  const appliedIds = controlledAppliedIds ?? localAppliedIds;

  const isSaved = savedIds.includes(currentEntry.id);
  const isApplied = appliedIds.includes(currentEntry.id);

  const displayedVerseText = useMemo(
    () =>
      resolveBibliomancyTranslationText(
        currentEntry.reference,
        bibleData,
        currentEntry.verseText,
      ),
    [currentEntry.reference, currentEntry.verseText, bibleData],
  );

  const savedEntries = useMemo(
    () => BIBLIOMANCY_LIBRARY.filter((b) => savedIds.includes(b.id)),
    [savedIds],
  );
  const appliedEntries = useMemo(
    () => BIBLIOMANCY_LIBRARY.filter((b) => appliedIds.includes(b.id)),
    [appliedIds],
  );
  const recentEntries = useMemo(() => {
    const byId = new Map(BIBLIOMANCY_LIBRARY.map((b) => [b.id, b]));
    return recentIds
      .map((id) => byId.get(id))
      .filter((item): item is BibliomancyEntry => Boolean(item));
  }, [recentIds]);

  const handleDraw = (themeOverride?: string) => {
    const activeTheme = themeOverride ?? selectedTheme;
    playSoundCue('draw', soundEffects);
    setAnimating(true);
    setTimeout(() => {
      const { entry: next, cycleReset } = drawNextBibliomancyEntry({
        recentIds: [currentEntry.id, ...recentIds],
        theme: activeTheme,
      });
      if (cycleReset) {
        const fresh = [next.id];
        setRecentIds(fresh);
        writeSessionHistory(fresh);
      }
      setCurrentEntry(next);
      setShowGuidance(false);
      setAnimating(false);
    }, 210);
  };

  const handleSelectTheme = (theme: string) => {
    setSelectedTheme(theme);
    setShowFilters(false);
    handleDraw(theme);
  };

  const handleToggleSave = () => {
    if (onToggleSave) {
      onToggleSave(currentEntry.id);
      return;
    }
    playSoundCue('bookmark', soundEffects);
    setLocalSavedIds((prev) =>
      prev.includes(currentEntry.id)
        ? prev.filter((id) => id !== currentEntry.id)
        : [currentEntry.id, ...prev],
    );
  };

  const handleToggleApplied = () => {
    if (onToggleApplied) {
      onToggleApplied(currentEntry.id, currentEntry.reference);
      return;
    }
    playSoundCue(isApplied ? 'toggle' : 'sparkle', soundEffects);
    setLocalAppliedIds((prev) =>
      prev.includes(currentEntry.id)
        ? prev.filter((id) => id !== currentEntry.id)
        : [currentEntry.id, ...prev],
    );
  };

  const handleOpenInBible = () => {
    if (!onOpenBibleChapter) return;
    const parsed = parseBibleReference(currentEntry.reference);
    onOpenBibleChapter(parsed ? parsed.chapterId : 'psa-23');
  };

  const handleGenerateSermon = () => {
    if (!onStartSermonFromPassage) return;
    onStartSermonFromPassage(currentEntry.reference, currentEntry.theme);
  };

  const drawerList =
    savedTab === 'salvos'
      ? savedEntries
      : savedTab === 'aplicados'
      ? appliedEntries
      : recentEntries;

  return (
    <div className="space-y-4 max-w-2xl mx-auto animate-teolearn-fade">
      {/* Compact dense header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar"
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white truncate">
              Bibliomancia
            </h1>
            <InfoPopover
              title="Leitura e Reflexão Bíblica"
              body={`Explore ${BIBLIOMANCY_LIBRARY.length} passagens distintas de todos os 66 livros da Bíblia com contexto original, reflexão fiel e aplicação prática. Este recurso promove descoberta e meditação nas Escrituras — nunca adivinhação ou previsão do futuro.`}
              align="left"
              translation={translation}
              onOpenBibleChapter={onOpenBibleChapter}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="bibliomancy-filter-btn"
            onClick={() => {
              setShowFilters((v) => !v);
              setShowSavedDrawer(false);
            }}
            aria-label="Filtrar tema"
            title="Filtrar tema"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              showFilters || selectedTheme !== 'Todos'
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-testid="bibliomancy-history-btn"
            onClick={() => {
              if (showSavedDrawer && savedTab === 'recentes') {
                setShowSavedDrawer(false);
              } else {
                setSavedTab('recentes');
                setShowSavedDrawer(true);
                setShowFilters(false);
              }
            }}
            aria-label="Histórico recente"
            title="Passagens recentes"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              showSavedDrawer && savedTab === 'recentes'
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <History className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-testid="bibliomancy-saved-btn"
            onClick={() => {
              if (showSavedDrawer && savedTab !== 'recentes') {
                setShowSavedDrawer(false);
              } else {
                setSavedTab('salvos');
                setShowSavedDrawer(true);
                setShowFilters(false);
              }
            }}
            aria-label="Salvos e aplicados"
            title="Salvos e aplicados"
            className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              showSavedDrawer && savedTab !== 'recentes'
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            {(savedIds.length > 0 || appliedIds.length > 0) && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-gold-500 text-navy-950 text-[10px] font-bold flex items-center justify-center">
                {savedIds.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Theme Filter */}
      {showFilters && (
        <div
          data-testid="bibliomancy-filter-panel"
          className="bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl p-3 shadow-sm animate-pop-in"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Filtrar por tema ({selectedTheme})
            </span>
            <button
              type="button"
              onClick={() => setShowFilters(false)}
              aria-label="Fechar filtros"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-64 overflow-y-auto pr-1">
            {BIBLIOMANCY_THEMES.map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => handleSelectTheme(th)}
                className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer text-left truncate ${
                  selectedTheme === th
                    ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {th}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Collapsible Saved / Applied / Recent Drawer */}
      {showSavedDrawer && (
        <div
          data-testid="bibliomancy-drawer"
          className="bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm space-y-3 animate-pop-in"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSavedTab('salvos')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  savedTab === 'salvos'
                    ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Salvos ({savedEntries.length})
              </button>
              <button
                type="button"
                onClick={() => setSavedTab('aplicados')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  savedTab === 'aplicados'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Aplicados ({appliedEntries.length})
              </button>
              <button
                type="button"
                onClick={() => setSavedTab('recentes')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  savedTab === 'recentes'
                    ? 'bg-gold-500 text-navy-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Recentes ({recentEntries.length})
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowSavedDrawer(false)}
              aria-label="Fechar painel"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {drawerList.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">
              {savedTab === 'salvos'
                ? 'Nenhuma passagem salva ainda. Toque no marcador abaixo do texto.'
                : savedTab === 'aplicados'
                ? 'Nenhuma passagem marcada como aplicada ainda.'
                : 'As passagens exploradas nesta sessão aparecerão aqui para você revisitar.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {drawerList.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCurrentEntry(item);
                    setShowSavedDrawer(false);
                    setShowGuidance(false);
                  }}
                  className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 transition-colors cursor-pointer bg-slate-50/70 dark:bg-[#0F1B2E]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                      {item.reference}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{item.testament}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 italic">
                    “{item.verseText}”
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Primary Focus Card — Scripture Front and Center */}
      <article
        key={currentEntry.id}
        data-testid="bibliomancy-card"
        className={`bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-lg transition-all duration-300 ${
          animating
            ? 'opacity-0 scale-95 translate-y-2'
            : 'opacity-100 scale-100 translate-y-0 animate-pop-in'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300 truncate">
              {currentEntry.theme}
            </span>
            <span className="text-[10px] font-mono uppercase text-slate-400 shrink-0">
              · {currentEntry.testament}
            </span>
          </div>
          <span
            data-testid="bibliomancy-reference"
            className="font-editorial text-base sm:text-lg font-bold text-navy-900 dark:text-gold-300 shrink-0"
          >
            <RichBibleText
              text={currentEntry.reference}
              translation={translation}
              onOpenBibleChapter={onOpenBibleChapter}
              enableScripture
              enableGlossary
              enableEntities
              enableOriginalWords
            />
          </span>
        </div>

        {/* Highlighted Verse */}
        <blockquote className="py-5 sm:py-7 px-4 sm:px-6 rounded-2xl bg-slate-50 dark:bg-[#0F1B2E] border border-slate-200/80 dark:border-slate-800 text-center space-y-2.5">
          <p className="font-editorial text-xl sm:text-2xl leading-relaxed text-slate-900 dark:text-slate-100 italic">
            “
            <RichBibleText
              text={displayedVerseText}
              translation={translation}
              onOpenBibleChapter={onOpenBibleChapter}
              enableScripture
              enableGlossary
              enableEntities
              enableOriginalWords
            />
            ”
          </p>
          <footer className="text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {currentEntry.reference} · {transMeta.short}
          </footer>
        </blockquote>

        {/* Reflection toggle (keeps verse front & center) */}
        <button
          type="button"
          data-testid="bibliomancy-toggle-guidance"
          onClick={() => setShowGuidance((v) => !v)}
          className="w-full mt-4 flex items-center justify-between px-4 py-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300" />
            {showGuidance
              ? 'Ocultar contexto, reflexão e aplicação'
              : 'Ver contexto da passagem, reflexão e aplicação'}
          </span>
          {showGuidance ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showGuidance && (
          <div
            data-testid="bibliomancy-guidance-panel"
            className="space-y-3 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 animate-teolearn-fade"
          >
            <div className="space-y-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-navy-800 dark:text-gold-200 flex items-center gap-1.5">
                <ScrollText className="w-3.5 h-3.5" /> Contexto da Passagem
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichBibleText
                  text={currentEntry.context}
                  translation={translation}
                  onOpenBibleChapter={onOpenBibleChapter}
                  enableScripture
                  enableGlossary
                  enableEntities
                  enableOriginalWords
                />
              </p>
            </div>

            <div className="space-y-1 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Reflexão Bíblica
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichBibleText
                  text={currentEntry.reflection}
                  translation={translation}
                  onOpenBibleChapter={onOpenBibleChapter}
                  enableScripture
                  enableGlossary
                  enableEntities
                  enableOriginalWords
                />
              </p>
            </div>

            <div className="space-y-1 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5" /> Conexão com Cristo
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichBibleText
                  text={currentEntry.christLens}
                  translation={translation}
                  onOpenBibleChapter={onOpenBibleChapter}
                  enableScripture
                  enableGlossary
                  enableEntities
                  enableOriginalWords
                />
              </p>
            </div>

            <div className="space-y-1 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Aplicação Pessoal
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichBibleText
                  text={currentEntry.practicalGuidance}
                  translation={translation}
                  onOpenBibleChapter={onOpenBibleChapter}
                  enableScripture
                  enableGlossary
                  enableEntities
                  enableOriginalWords
                />
              </p>
            </div>
          </div>
        )}

        {/* Compact Action Toolbar */}
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            data-testid="bibliomancy-draw-btn"
            onClick={() => handleDraw()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs hover:opacity-95 transition-opacity cursor-pointer shadow-md"
          >
            <RefreshCw className={`w-4 h-4 ${animating ? 'animate-spin' : ''}`} />
            Outra passagem
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={isSaved ? 'Remover dos salvos' : 'Salvar passagem'}
              title={isSaved ? 'Salvo' : 'Salvar passagem'}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isSaved
                  ? 'border-gold-400 bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleToggleApplied}
              aria-label={isApplied ? 'Desmarcar como aplicada' : 'Marcar como aplicada'}
              title={isApplied ? 'Aplicada' : 'Marcar como aplicada'}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isApplied
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>

            <ShareStudyButton
              variant="icon"
              label="Compartilhar passagem"
              className="border border-slate-200 dark:border-slate-700"
              input={{
                origin: 'bibliomancia',
                kicker: currentEntry.theme,
                quote: displayedVerseText,
                reference: `${currentEntry.reference} (${transMeta.short})`,
                reflection: currentEntry.reflection,
                reflectionLabel: 'Reflexão bíblica',
                extraText: currentEntry.practicalGuidance,
                extraLabel: 'Aplicação pessoal',
              }}
            />

            {onStartSermonFromPassage && (
              <button
                type="button"
                onClick={handleGenerateSermon}
                aria-label="Gerar sermão"
                title="Gerar sermão desta passagem"
                className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400 hover:text-gold-700 dark:hover:text-gold-300 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Mic2 className="w-4 h-4" />
              </button>
            )}

            {onOpenBibleChapter && (
              <button
                type="button"
                onClick={handleOpenInBible}
                aria-label="Ler na Bíblia"
                title={`Ler ${currentEntry.reference} na Bíblia`}
                className="inline-flex items-center gap-1 px-3 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-navy-900 dark:text-slate-100 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <span>Bíblia</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </article>

      {/* Discreet, visually integrated Responsible Guidance Notice */}
      <aside
        data-testid="bibliomancy-responsible-notice"
        aria-label="Orientação responsável sobre o uso da Bibliomancia"
        className="rounded-2xl bg-slate-50/85 dark:bg-[#0F1A2D]/80 border border-slate-200/80 dark:border-slate-800 px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-2.5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Compass className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-semibold text-navy-900 dark:text-gold-200">
                Orientação responsável
              </div>
              <p className="leading-relaxed">
                Os versículos exibidos aqui são um convite à leitura, reflexão e edificação espiritual — não um método isolado para tomar decisões.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowResponsibleNote((v) => !v)}
            aria-expanded={showResponsibleNote}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-navy-800 dark:text-gold-300 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer transition-colors"
          >
            <span>{showResponsibleNote ? 'Recolher' : 'Como discernir'}</span>
            {showResponsibleNote ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showResponsibleNote && (
          <ul className="pt-2 border-t border-slate-200/80 dark:border-slate-800 grid sm:grid-cols-2 gap-2 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="font-mono font-bold text-gold-700 dark:text-gold-400">1.</span>
              <span>Busque direção de Deus em oração sincera, sem pressa nem superstição.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono font-bold text-gold-700 dark:text-gold-400">2.</span>
              <span>Leia o capítulo inteiro e considere o contexto bíblico da passagem.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono font-bold text-gold-700 dark:text-gold-400">3.</span>
              <span>Avalie suas escolhas com sabedoria, sobriedade e responsabilidade prática.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono font-bold text-gold-700 dark:text-gold-400">4.</span>
              <span>Converse e peça conselho a pastores, mentores ou irmãos maduros quando necessário.</span>
            </li>
          </ul>
        )}
      </aside>
    </div>
  );
};
