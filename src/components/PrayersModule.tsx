import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getDailyPsalmPrayer,
  PRAYER_THEMES,
  PRAYERS_LIBRARY,
  PrayerEntry,
  PrayerTheme,
} from '../data/prayersData';
import { getDailyReadingPlan } from '../engine/dailyReadingPlan';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { parseBibleReference } from '../engine/scriptureParser';
import { playSoundCue } from '../engine/soundEffects';
import { TeolearnState } from '../types/teolearn';
import { isContentSavedInState, SaveContentInput } from '../utils/savedItems';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';

interface PrayersModuleProps {
  state: TeolearnState;
  initialPrayerId?: string | null;
  initialShowDailyPsalm?: boolean;
  onBack: () => void;
  onMarkPrayerPrayed: (prayer: PrayerEntry) => void;
  onMarkDailyPsalmPrayed: (psalmNumber: number, chapterId: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
  onOpenBibleChapter: (chapterId: string) => void;
}

export const PrayersModule: React.FC<PrayersModuleProps> = ({
  state,
  initialPrayerId,
  initialShowDailyPsalm = false,
  onBack,
  onMarkPrayerPrayed,
  onMarkDailyPsalmPrayed,
  onToggleSaveContent,
  onOpenBibleChapter,
}) => {
  const isDailyPsalmTarget =
    initialShowDailyPsalm ||
    initialPrayerId === 'daily-psalm' ||
    Boolean(initialPrayerId?.startsWith('daily-psalm-'));

  const [selectedTheme, setSelectedTheme] = useState<'Todas' | PrayerTheme>('Todas');
  const [query, setQuery] = useState('');
  const [onlyUnprayed, setOnlyUnprayed] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showDailyPsalm, setShowDailyPsalm] = useState(isDailyPsalmTarget);
  const [showStepHint, setShowStepHint] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Pick requested prayer when opened from "Meus Salvos", otherwise a gentle random prayer
  const [activeId, setActiveId] = useState<string>(() => {
    if (initialPrayerId && PRAYERS_LIBRARY.some((p) => p.id === initialPrayerId)) {
      return initialPrayerId;
    }
    const idx = Math.floor(Math.random() * PRAYERS_LIBRARY.length);
    return PRAYERS_LIBRARY[idx]?.id ?? PRAYERS_LIBRARY[0].id;
  });

  useEffect(() => {
    if (
      initialShowDailyPsalm ||
      initialPrayerId === 'daily-psalm' ||
      initialPrayerId?.startsWith('daily-psalm-')
    ) {
      setShowDailyPsalm(true);
      return;
    }
    if (initialPrayerId && PRAYERS_LIBRARY.some((p) => p.id === initialPrayerId)) {
      setSelectedTheme('Todas');
      setQuery('');
      setOnlyUnprayed(false);
      setActiveId(initialPrayerId);
      setShowDailyPsalm(false);
    }
  }, [initialPrayerId, initialShowDailyPsalm]);

  useEffect(() => {
    if (!saveFeedback) return;
    const t = window.setTimeout(() => setSaveFeedback(null), 2600);
    return () => window.clearTimeout(t);
  }, [saveFeedback]);

  const soundOn = state.preferences.soundEffects;
  const todayStr = useLocalDateKey();
  const dailyPlan = useMemo(() => getDailyReadingPlan(state, todayStr), [state, todayStr]);
  const psalmItem = dailyPlan.items.find((i) => i.kind === 'psalm');
  const psalmPrayerItem = dailyPlan.items.find((i) => i.kind === 'psalm_prayer');
  const psalmNum = psalmItem ? Number(psalmItem.chapterId.replace('psa-', '')) || 23 : 23;
  const dailyPsalmPrayer = useMemo(() => getDailyPsalmPrayer(psalmNum), [psalmNum]);
  const dailyPsalmDone =
    Boolean(psalmPrayerItem?.completed) || (state.dailyPsalmPrayedDates ?? []).includes(todayStr);
  const dailyPsalmReadDone = Boolean(psalmItem?.completed);

  const dailyPsalmSavedId = `daily-psalm-${dailyPsalmPrayer.psalmNumber}`;
  const isDailyPsalmSaved = isContentSavedInState(state, 'oracao', dailyPsalmSavedId);

  const prayedSet = useMemo(() => new Set(state.prayedPrayerIds ?? []), [state.prayedPrayerIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRAYERS_LIBRARY.filter((p) => {
      if (selectedTheme !== 'Todas' && p.theme !== selectedTheme) return false;
      if (onlyUnprayed && prayedSet.has(p.id)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.theme.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.prayerText.toLowerCase().includes(q)
      );
    });
  }, [selectedTheme, onlyUnprayed, prayedSet, query]);

  const activeIndex = useMemo(() => {
    if (filtered.length === 0) return -1;
    const found = filtered.findIndex((p) => p.id === activeId);
    return found >= 0 ? found : 0;
  }, [filtered, activeId]);

  const currentPrayer = activeIndex >= 0 ? filtered[activeIndex] : null;
  const isCurrentPrayed = currentPrayer ? prayedSet.has(currentPrayer.id) : false;
  const isCurrentSaved = currentPrayer
    ? isContentSavedInState(state, 'oracao', currentPrayer.id)
    : false;

  const handleToggleSavePrayer = (prayer: PrayerEntry) => {
    if (!onToggleSaveContent) return;
    const saved = onToggleSaveContent({
      category: 'oracao',
      sourceId: prayer.id,
      title: prayer.title,
      subtitle: prayer.theme,
      excerpt: prayer.prayerText,
      reference: prayer.reference,
      moduleId: 'oracao',
      targetId: prayer.id,
    });
    setSaveFeedback(
      saved ? 'Oração salva em Meus Salvos.' : 'Oração removida de Meus Salvos.'
    );
  };

  const handleToggleSaveDailyPsalm = () => {
    if (!onToggleSaveContent) return;
    const saved = onToggleSaveContent({
      category: 'oracao',
      sourceId: dailyPsalmSavedId,
      title: `Oração de ${dailyPsalmPrayer.reference}`,
      subtitle: dailyPsalmPrayer.focus,
      excerpt: dailyPsalmPrayer.prayerText,
      reference: dailyPsalmPrayer.reference,
      moduleId: 'oracao',
      targetId: dailyPsalmSavedId,
      chapterId: dailyPsalmPrayer.chapterId,
    });
    setSaveFeedback(
      saved ? 'Oração do Salmo salva em Meus Salvos.' : 'Oração do Salmo removida de Meus Salvos.'
    );
  };

  const transitionToPrayer = (nextPrayer: PrayerEntry, sound: 'page_turn' | 'draw' = 'page_turn') => {
    playSoundCue(sound, soundOn);
    setAnimating(true);
    setTimeout(() => {
      setActiveId(nextPrayer.id);
      setShowStepHint(false);
      setAnimating(false);
    }, 140);
  };

  const handleRandom = (listOverride?: PrayerEntry[]) => {
    const pool = listOverride ?? filtered;
    if (pool.length === 0) return;
    if (pool.length === 1) {
      transitionToPrayer(pool[0], 'draw');
      return;
    }
    const candidates = pool.filter((p) => p.id !== currentPrayer?.id);
    const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
    transitionToPrayer(pick, 'draw');
  };

  const handlePrev = () => {
    if (filtered.length <= 1 || activeIndex < 0) return;
    const nextIdx = (activeIndex - 1 + filtered.length) % filtered.length;
    transitionToPrayer(filtered[nextIdx], 'page_turn');
  };

  const handleNext = () => {
    if (filtered.length <= 1 || activeIndex < 0) return;
    const nextIdx = (activeIndex + 1) % filtered.length;
    transitionToPrayer(filtered[nextIdx], 'page_turn');
  };

  const handleSelectTheme = (theme: 'Todas' | PrayerTheme) => {
    playSoundCue('toggle', soundOn);
    setSelectedTheme(theme);
    const pool = PRAYERS_LIBRARY.filter((p) => {
      if (theme !== 'Todas' && p.theme !== theme) return false;
      if (onlyUnprayed && prayedSet.has(p.id)) return false;
      return true;
    });
    if (pool.length > 0) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      setActiveId(pick.id);
      setShowStepHint(false);
    }
    setShowFilters(false);
  };

  const openRefChapter = (refStr: string) => {
    const parsed = parseBibleReference(refStr);
    if (parsed) onOpenBibleChapter(parsed.chapterId);
  };

  const hasActiveFilter = selectedTheme !== 'Todas' || onlyUnprayed || Boolean(query.trim());

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-8 animate-teolearn-fade">
      {/* Compact Header */}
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
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">Orações</h1>
          <InfoPopover
            title="Central de Orações Bíblicas"
            body={`${PRAYERS_LIBRARY.length} orações em ${PRAYER_THEMES.length} temas — todas encerradas em nome de Jesus. Uma oração é exibida por vez para foco e paz. Progresso: ${prayedSet.size}/${PRAYERS_LIBRARY.length}.`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            data-testid="prayers-progress-counter"
            className="px-2.5 h-9 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums inline-flex items-center"
          >
            <strong className="text-navy-900 dark:text-gold-300">
              {prayedSet.size}/{PRAYERS_LIBRARY.length}
            </strong>
          </span>

          <button
            type="button"
            onClick={() => handleRandom()}
            aria-label="Oração aleatória"
            title="Sortear oração aleatória"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:border-gold-400 hover:text-gold-700 dark:hover:text-gold-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              playSoundCue('toggle', soundOn);
              setShowFilters((v) => !v);
              setShowDailyPsalm(false);
            }}
            aria-label="Filtrar orações"
            aria-expanded={showFilters}
            title="Filtrar por tema ou buscar"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              showFilters || hasActiveFilter
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Filter Panel (friction: hidden by default) */}
      {showFilters && (
        <section className="space-y-3 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 animate-pop-in">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Filtros ({filtered.length} disponíveis)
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

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar palavra, tema ou versículo..."
                aria-label="Buscar oração"
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                playSoundCue('toggle', soundOn);
                setOnlyUnprayed((v) => !v);
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                onlyUnprayed
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {onlyUnprayed ? 'Só não oradas' : 'Todas'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {(['Todas', ...PRAYER_THEMES] as const).map((theme) => {
              const active = selectedTheme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  onClick={() => handleSelectTheme(theme)}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold truncate text-left cursor-pointer transition-colors ${
                    active
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                  }`}
                >
                  {theme}
                </button>
              );
            })}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                playSoundCue('toggle', soundOn);
                setSelectedTheme('Todas');
                setQuery('');
                setOnlyUnprayed(false);
              }}
              className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
            >
              Limpar filtros
            </button>
          )}
        </section>
      )}

      {/* Optional compact trigger for Daily Psalm Prayer (decoupled from main prayer deck) */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400 truncate">
          {selectedTheme === 'Todas' ? 'Modo livre · aleatória ou por tema' : `Tema: ${selectedTheme}`}
        </span>
        <button
          type="button"
          onClick={() => {
            playSoundCue('toggle', soundOn);
            setShowDailyPsalm((v) => !v);
            setShowFilters(false);
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors shrink-0 ${
            dailyPsalmDone
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
              : showDailyPsalm
              ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] text-slate-600 dark:text-slate-300 hover:border-gold-400'
          }`}
        >
          {dailyPsalmDone ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
          )}
          {dailyPsalmDone ? 'Salmo de hoje orado' : `Opcional: ${dailyPsalmPrayer.reference}`}
        </button>
      </div>

      {saveFeedback && (
        <div
          role="status"
          aria-live="polite"
          data-testid="prayer-save-feedback"
          className="rounded-xl border border-gold-400/50 bg-gold-50 dark:bg-gold-500/15 px-3.5 py-2 text-xs font-medium text-navy-900 dark:text-gold-200 flex items-center justify-between gap-2 animate-teolearn-fade"
        >
          <span className="inline-flex items-center gap-1.5">
            <Bookmark className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 shrink-0" />
            {saveFeedback}
          </span>
          <button
            type="button"
            onClick={() => setSaveFeedback(null)}
            aria-label="Fechar aviso"
            className="p-0.5 text-slate-500 hover:text-navy-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Optional Collapsible Daily Psalm Drawer */}
      {showDailyPsalm && (
        <section
          data-testid="daily-psalm-prayer-drawer"
          className="rounded-2xl bg-[#0C1829] text-white border border-gold-400/35 p-5 space-y-3 animate-pop-in"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold-300">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{dailyPsalmPrayer.reference} · {dailyPsalmPrayer.focus}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowDailyPsalm(false)}
              aria-label="Fechar Salmo do dia"
              className="p-1 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="font-editorial text-sm text-slate-100 leading-relaxed border-l-2 border-gold-400/70 pl-3">
            “{dailyPsalmPrayer.prayerText}”
          </p>
          <p className="text-[11px] text-slate-300">
            Tarefa independente: concluir esta oração registra apenas a <strong>Oração do Salmo</strong>. A leitura integral do capítulo é concluída na Bíblia.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="complete-daily-psalm-prayer-btn"
              disabled={dailyPsalmDone}
              onClick={() => onMarkDailyPsalmPrayed(dailyPsalmPrayer.psalmNumber, dailyPsalmPrayer.chapterId)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                dailyPsalmDone
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/30 cursor-default'
                  : 'bg-gold-400 hover:bg-gold-300 text-navy-950'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {dailyPsalmDone ? 'Oração concluída hoje' : 'Concluir oração do Salmo (+8 XP)'}
            </button>
            <button
              type="button"
              onClick={() => onOpenBibleChapter(dailyPsalmPrayer.chapterId)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                dailyPsalmReadDone
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/20 hover:bg-white/10 text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-gold-300" />
              {dailyPsalmReadDone
                ? `Leitura de ${dailyPsalmPrayer.reference} concluída`
                : `Ler ${dailyPsalmPrayer.reference} na Bíblia`}
            </button>
            {onToggleSaveContent && (
              <button
                type="button"
                onClick={handleToggleSaveDailyPsalm}
                aria-pressed={isDailyPsalmSaved}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  isDailyPsalmSaved
                    ? 'border-gold-400 bg-gold-400/20 text-gold-200'
                    : 'border-white/20 hover:bg-white/10 text-slate-200'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isDailyPsalmSaved ? 'fill-current' : ''}`} />
                {isDailyPsalmSaved ? 'Salva' : 'Salvar'}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Single Focused Prayer Card */}
      {!currentPrayer ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-2">
          <Heart className="w-7 h-7 text-gold-500 mx-auto" />
          <p className="text-sm font-medium">Nenhuma oração encontrada com este filtro.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedTheme('Todas');
              setQuery('');
              setOnlyUnprayed(false);
            }}
            className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
          >
            Mostrar todas as {PRAYERS_LIBRARY.length} orações
          </button>
        </div>
      ) : (
        <article
          key={currentPrayer.id}
          data-testid="single-prayer-card"
          className={`bg-white dark:bg-[#132036] border rounded-3xl p-6 sm:p-8 shadow-sm transition-all duration-200 space-y-5 ${
            isCurrentPrayed
              ? 'border-emerald-300 dark:border-emerald-800/80'
              : 'border-slate-200 dark:border-slate-800'
          } ${animating ? 'opacity-0 translate-y-1 scale-[0.99]' : 'opacity-100 translate-y-0 scale-100 animate-pop-in'}`}
        >
          {/* Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-lg bg-gold-50 dark:bg-gold-500/15 text-gold-800 dark:text-gold-300 font-semibold">
              {currentPrayer.theme}
            </span>
            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              <span>{activeIndex + 1}/{filtered.length}</span>
              <RichBibleText
                text={currentPrayer.reference}
                translation={state.preferences.defaultTranslation}
                enableGlossary={false}
                enableScripture={state.preferences.scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter}
                className="text-xs font-mono font-semibold text-navy-900 dark:text-gold-300"
              />
            </div>
          </div>

          {/* Title & verse prompt */}
          <div className="space-y-2 text-center">
            <h2 className="font-editorial text-2xl sm:text-[26px] font-semibold leading-snug text-navy-950 dark:text-white">
              {currentPrayer.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic leading-relaxed max-w-lg mx-auto">
              “{currentPrayer.versePrompt}”
            </p>
          </div>

          {/* Focused Prayer Text */}
          <div className="rounded-2xl bg-slate-50 dark:bg-[#0F1B2E] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 font-editorial text-base sm:text-lg leading-relaxed text-slate-800 dark:text-slate-100">
            <RichBibleText
              text={currentPrayer.prayerText}
              translation={state.preferences.defaultTranslation}
              enableGlossary={state.preferences.glossaryPopovers}
              enableScripture={state.preferences.scripturePopovers}
              enableEntities
              enableOriginalWords
              onOpenBibleChapter={onOpenBibleChapter}
            />
          </div>

          {/* Practical step hidden behind subtle toggle (friction) */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                playSoundCue('toggle', soundOn);
                setShowStepHint((v) => !v);
              }}
              className="text-xs font-semibold text-navy-800 dark:text-gold-300 hover:underline cursor-pointer"
            >
              {showStepHint ? 'Ocultar passo prático' : 'Ver passo prático para hoje'}
            </button>
            {showStepHint && (
              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg mx-auto animate-teolearn-fade">
                {currentPrayer.practicalStep}
              </p>
            )}
          </div>

          {/* Primary Actions */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={isCurrentPrayed}
              onClick={() => onMarkPrayerPrayed(currentPrayer)}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors min-h-[44px] flex-1 sm:flex-initial ${
                isCurrentPrayed
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 hover:opacity-95'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCurrentPrayed ? 'Oração registrada' : 'Orar e registrar (+8 XP)'}
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {onToggleSaveContent && (
                <button
                  type="button"
                  data-testid="toggle-save-prayer-btn"
                  aria-pressed={isCurrentSaved}
                  onClick={() => handleToggleSavePrayer(currentPrayer)}
                  className={`inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                    isCurrentSaved
                      ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-800 dark:text-gold-200'
                      : 'border-slate-200 dark:border-slate-700 hover:border-gold-400 hover:text-gold-700 dark:hover:text-gold-300'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isCurrentSaved ? 'fill-current' : ''}`} />
                  {isCurrentSaved ? 'Salva' : 'Salvar'}
                </button>
              )}

              <ShareStudyButton
                variant="icon"
                label="Compartilhar oração"
                className="border border-slate-200 dark:border-slate-700 !w-11 !h-11"
                input={{
                  origin: 'oracao',
                  kicker: currentPrayer.theme,
                  title: currentPrayer.title,
                  quote: currentPrayer.prayerText,
                  reference: currentPrayer.reference,
                  reflection: currentPrayer.practicalStep,
                  reflectionLabel: 'Direção espiritual',
                }}
              />

              <button
                type="button"
                onClick={() => openRefChapter(currentPrayer.reference)}
                className="inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Texto base
              </button>

              <button
                type="button"
                onClick={() => handleRandom()}
                className="inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 hover:text-gold-700 dark:hover:text-gold-300 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Outra
              </button>
            </div>
          </div>

          {/* Navigation arrows */}
          {filtered.length > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>
              <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                {activeIndex + 1} de {filtered.length}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                Próxima
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </article>
      )}
    </div>
  );
};
