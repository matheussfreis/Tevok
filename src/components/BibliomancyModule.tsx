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
} from 'lucide-react';
import {
  BIBLIOMANCY_LIBRARY,
  BIBLIOMANCY_THEMES,
  BibliomancyEntry,
  getRandomBibliomancy,
} from '../data/bibliomancyData';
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
  const [currentEntry, setCurrentEntry] = useState<BibliomancyEntry>(() => {
    if (initialEntryId) {
      const found = BIBLIOMANCY_LIBRARY.find((e) => e.id === initialEntryId);
      if (found) return found;
    }
    return getRandomBibliomancy();
  });
  const [animating, setAnimating] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [savedTab, setSavedTab] = useState<'salvos' | 'aplicados'>('salvos');
  const [showGuidance, setShowGuidance] = useState(false);
  const [localSavedIds, setLocalSavedIds] = useState<string[]>([]);
  const [localAppliedIds, setLocalAppliedIds] = useState<string[]>([]);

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

  const savedEntries = useMemo(
    () => BIBLIOMANCY_LIBRARY.filter((b) => savedIds.includes(b.id)),
    [savedIds],
  );
  const appliedEntries = useMemo(
    () => BIBLIOMANCY_LIBRARY.filter((b) => appliedIds.includes(b.id)),
    [appliedIds],
  );

  const handleDraw = (themeOverride?: string) => {
    const activeTheme = themeOverride ?? selectedTheme;
    playSoundCue('draw', soundEffects);
    setAnimating(true);
    setTimeout(() => {
      const next = getRandomBibliomancy(currentEntry.id, activeTheme);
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

  const drawerList = savedTab === 'salvos' ? savedEntries : appliedEntries;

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
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
              Bibliomancia
            </h1>
            <InfoPopover
              title="Bibliomancia e Direção"
              body={`Sorteie um dos ${BIBLIOMANCY_LIBRARY.length} textos bíblicos com reflexão pastoral, lente cristocêntrica e passo prático. Use os ícones para filtrar tema, salvar respostas, marcar como aplicada ou gerar um sermão.`}
              align="left"
              translation={translation}
              onOpenBibleChapter={onOpenBibleChapter}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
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
            onClick={() => {
              setShowSavedDrawer((v) => !v);
              setShowFilters(false);
            }}
            aria-label="Salvos e aplicados"
            title="Salvos e aplicados"
            className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              showSavedDrawer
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
        <div className="bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl p-3 shadow-sm animate-pop-in">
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
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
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

      {/* Collapsible Saved / Applied Drawer */}
      {showSavedDrawer && (
        <div className="bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm space-y-3 animate-pop-in">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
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
            </div>
            <button
              type="button"
              onClick={() => setShowSavedDrawer(false)}
              aria-label="Fechar salvos"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {drawerList.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">
              {savedTab === 'salvos'
                ? 'Nenhuma resposta salva ainda. Toque no marcador abaixo do texto.'
                : 'Nenhuma palavra marcada como aplicada ainda.'}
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
                  <div className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                    {item.reference}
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
        className={`bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-lg transition-all duration-300 ${
          animating
            ? 'opacity-0 scale-95 translate-y-2'
            : 'opacity-100 scale-100 translate-y-0 animate-pop-in'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300 truncate">
            {currentEntry.theme}
          </span>
          <span className="font-editorial text-base sm:text-lg font-bold text-navy-900 dark:text-gold-300 shrink-0">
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
        <blockquote className="py-5 sm:py-7 px-4 sm:px-6 rounded-2xl bg-slate-50 dark:bg-[#0F1B2E] border border-slate-200/80 dark:border-slate-800 text-center">
          <p className="font-editorial text-xl sm:text-2xl leading-relaxed text-slate-900 dark:text-slate-100 italic">
            “
            <RichBibleText
              text={currentEntry.verseText}
              translation={translation}
              onOpenBibleChapter={onOpenBibleChapter}
              enableScripture
              enableGlossary
              enableEntities
              enableOriginalWords
            />
            ”
          </p>
        </blockquote>

        {/* Reflection toggle (friction to keep verse front & center) */}
        <button
          type="button"
          onClick={() => setShowGuidance((v) => !v)}
          className="w-full mt-4 flex items-center justify-between px-4 py-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300" />
            {showGuidance ? 'Ocultar reflexão e direção' : 'Ver reflexão, lente de Cristo e prática'}
          </span>
          {showGuidance ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showGuidance && (
          <div className="space-y-3 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 animate-teolearn-fade">
            <div className="space-y-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Reflexão Pastoral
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
                <Heart className="w-3.5 h-3.5" /> Lente de Cristo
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
                <Sparkles className="w-3.5 h-3.5" /> Passo Prático Hoje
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
            onClick={() => handleDraw()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs hover:opacity-95 transition-opacity cursor-pointer shadow-md"
          >
            <RefreshCw className={`w-4 h-4 ${animating ? 'animate-spin' : ''}`} />
            Sortear outra
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={isSaved ? 'Remover dos salvos' : 'Salvar resposta'}
              title={isSaved ? 'Salvo' : 'Salvar resposta'}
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
              label="Compartilhar palavra"
              className="border border-slate-200 dark:border-slate-700"
              input={{
                origin: 'bibliomancia',
                kicker: currentEntry.theme,
                quote: currentEntry.verseText,
                reference: currentEntry.reference,
                reflection: currentEntry.reflection,
                reflectionLabel: 'Reflexão pastoral',
                extraText: currentEntry.practicalGuidance,
                extraLabel: 'Aplicação prática',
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
                className="inline-flex items-center gap-1 px-3 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <span>Bíblia</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
};
