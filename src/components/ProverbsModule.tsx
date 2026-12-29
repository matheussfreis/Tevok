import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  Shuffle,
  Sparkles,
  Target,
} from 'lucide-react';
import { getProverbForDay, PROVERBS_DAILY_ENTRIES } from '../data/proverbsData';
import {
  getProverbPerspectivesForDay,
  pickInitialPerspectiveIndex,
  PROVERB_LENS_META,
} from '../data/proverbsPerspectives';
import {
  ALL_TRANSLATIONS,
  loadBibleTranslation,
  parseChapterId,
  RawBibleData,
} from '../engine/bibleLibrary';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { SavedContentItem, TranslationId } from '../types/teolearn';
import { getLocalDayOfMonth } from '../utils/localDate';
import { makeSavedItemId, type SaveContentInput } from '../utils/savedItems';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';

interface ProverbsModuleProps {
  translation: TranslationId;
  completedDays: number[];
  completedDates?: string[];
  dailyDoneIdsToday?: string[];
  savedItems?: SavedContentItem[];
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  onBack: () => void;
  onCompleteProverbDay: (day: number, chapterId: string) => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
}

type ProverbPanel = 'reflexao' | 'texto' | 'pratica';

export const ProverbsModule: React.FC<ProverbsModuleProps> = ({
  translation,
  completedDays,
  completedDates = [],
  dailyDoneIdsToday = [],
  savedItems = [],
  glossaryPopovers = true,
  scripturePopovers = true,
  onBack,
  onCompleteProverbDay,
  onOpenBibleChapter,
  onToggleSaveContent,
}) => {
  const todayStr = useLocalDateKey();
  const todayProverb = useMemo(
    () => getProverbForDay(getLocalDayOfMonth(todayStr)),
    [todayStr],
  );
  const [selectedDay, setSelectedDay] = useState<number>(todayProverb.day);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [perspectiveIdx, setPerspectiveIdx] = useState<number>(() => pickInitialPerspectiveIndex());
  const [panel, setPanel] = useState<ProverbPanel>('reflexao');
  const [bibleData, setBibleData] = useState<RawBibleData | null>(null);
  const [loadingText, setLoadingText] = useState(false);

  const entry = useMemo(() => getProverbForDay(selectedDay), [selectedDay]);
  const perspectives = useMemo(() => getProverbPerspectivesForDay(selectedDay), [selectedDay]);
  const activePerspective = perspectives[perspectiveIdx] ?? perspectives[0];

  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);
  const isToday = entry.day === todayProverb.day;
  const isTodayCompletedOnDate =
    completedDates.includes(todayStr) ||
    dailyDoneIdsToday.includes(`proverb-${todayProverb.chapterId}`);
  const isCompleted = isToday ? isTodayCompletedOnDate : completedSet.has(entry.day);
  const transMeta = ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0];

  const isPerspectiveSaved = useMemo(() => {
    const canonicalId = makeSavedItemId('estudo', activePerspective.id);
    return savedItems.some((item) => item.id === canonicalId);
  }, [savedItems, activePerspective.id]);

  useEffect(() => {
    let active = true;
    setLoadingText(true);
    loadBibleTranslation(translation)
      .then((data) => {
        if (!active) return;
        setBibleData(data);
        setLoadingText(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadingText(false);
      });
    return () => {
      active = false;
    };
  }, [translation]);

  const chapterVerses: string[] = useMemo(() => {
    if (!bibleData) return [];
    const { book, chapter } = parseChapterId(entry.chapterId);
    return bibleData[book.index]?.chapters[chapter - 1] ?? [];
  }, [bibleData, entry.chapterId]);

  const completedCount = completedSet.size;
  const pct = Math.round((completedCount / 31) * 100);

  const handleCyclePerspective = () => {
    setPerspectiveIdx((prev) => (prev + 1) % perspectives.length);
  };

  const handleSavePerspective = () => {
    if (!onToggleSaveContent) return;
    onToggleSaveContent({
      category: 'estudo',
      sourceId: activePerspective.id,
      title: `Provérbios ${entry.day} — ${activePerspective.title}`,
      subtitle: `${activePerspective.lensLabel} · Provérbios do Dia`,
      excerpt: activePerspective.reflection,
      reference: activePerspective.focusVerseRef,
      moduleId: 'proverbios',
      targetId: activePerspective.id,
      chapterId: entry.chapterId,
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-4">
      {/* Header limpo com navegação e progresso discreto */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate text-navy-950 dark:text-white">
                Provérbios do Dia
              </h1>
              <InfoPopover
                title={`Dia ${todayProverb.day} → Provérbios ${todayProverb.day}`}
                body="Leitura diária organizada pelos 31 capítulos de Provérbios, com 3 perspectivas distintas por capítulo: Espiritual e Teológica, Humana e Comportamental, e Prática e Aplicação Pessoal."
                align="left"
              />
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {completedCount} de 31 capítulos concluídos
              </span>
              <div className="hidden sm:block w-20 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gold-500 rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isToday && (
            <button
              type="button"
              onClick={() => {
                setSelectedDay(todayProverb.day);
                setShowDayPicker(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-gold-50 dark:bg-gold-500/15 border border-gold-300/70 dark:border-gold-500/30 text-xs font-semibold text-navy-900 dark:text-gold-200 cursor-pointer transition-colors"
            >
              Hoje (Dia {todayProverb.day})
            </button>
          )}
          <button
            type="button"
            data-testid="proverbs-toggle-day-picker"
            onClick={() => setShowDayPicker((v) => !v)}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              showDayPicker
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-800 dark:text-gold-200'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200 hover:border-gold-400'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Capítulos</span>
          </button>
        </div>
      </header>

      {/* Seletor 1–31 sob demanda, compacto e com toque confortável */}
      {showDayPicker && (
        <div
          data-testid="proverbs-day-picker"
          className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm animate-pop-in"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Escolher capítulo de Provérbios (1 a 31)
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Provérbio de hoje: capítulo {todayProverb.day}
            </span>
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-11 gap-1.5">
            {PROVERBS_DAILY_ENTRIES.map((p) => {
              const active = p.day === selectedDay;
              const done = completedSet.has(p.day);
              const todayFlag = p.day === todayProverb.day;
              return (
                <button
                  key={p.day}
                  type="button"
                  onClick={() => {
                    setSelectedDay(p.day);
                    setShowDayPicker(false);
                  }}
                  className={`min-h-[40px] rounded-xl border text-xs font-mono font-semibold transition-colors flex items-center justify-center cursor-pointer ${
                    active
                      ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-900 dark:border-gold-400'
                      : done
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                      : todayFlag
                      ? 'bg-gold-50 dark:bg-gold-500/15 text-navy-900 dark:text-gold-200 border-gold-400'
                      : 'bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-gold-400'
                  }`}
                  aria-label={`Provérbios capítulo ${p.day}${todayFlag ? ' (hoje)' : ''}${done ? ' (concluído)' : ''}`}
                >
                  {p.day}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Card Principal — Hierarquia editorial clara: Capítulo -> Título -> Versículo -> Perspectiva */}
      <article className="bg-[#0C1829] text-white rounded-3xl p-5 sm:p-7 space-y-5 border border-gold-400/15 shadow-lg">
        {/* Linha superior: Destaque sóbrio do capítulo + navegação anterior/próximo */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold-300">
              {isToday ? `Provérbio de Hoje · Capítulo ${entry.day}` : `Provérbios · Capítulo ${entry.day}`}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Concluído
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={selectedDay <= 1}
              onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
              aria-label="Dia anterior"
              className="w-10 h-10 rounded-xl border border-white/15 hover:bg-white/10 disabled:opacity-30 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={selectedDay >= 31}
              onClick={() => setSelectedDay((d) => Math.min(31, d + 1))}
              aria-label="Próximo dia"
              className="w-10 h-10 rounded-xl border border-white/15 hover:bg-white/10 disabled:opacity-30 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Título e tema do capítulo */}
        <div className="space-y-1.5">
          <h2 className="font-editorial text-2xl sm:text-[30px] font-semibold leading-snug text-white">
            {activePerspective.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Provérbios {entry.chapter} · {activePerspective.lensLabel} · ~{entry.estimatedMinutes} min de leitura
          </p>
        </div>

        {/* Versículo em foco — respiração generosa e leitura serena */}
        <blockquote className="rounded-2xl bg-white/[0.05] border-l-4 border-l-gold-400 border-y border-r border-white/10 px-5 py-4 sm:px-6 sm:py-5 space-y-2">
          <p className="font-editorial text-lg sm:text-xl leading-relaxed text-slate-100">
            “{activePerspective.focusVerseSummary}”
          </p>
          <footer className="text-xs font-semibold tracking-wide text-gold-300">
            — {activePerspective.focusVerseRef}
          </footer>
        </blockquote>

        {/* Seletor progressivo das 3 perspectivas (uma por vez, limpo e legível) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
            <span data-testid="proverbs-active-lens" className="font-medium">
              Perspectiva {perspectiveIdx + 1} de {perspectives.length}:{' '}
              <strong className="text-gold-200">{activePerspective.lensLabel}</strong>
            </span>
            <button
              type="button"
              onClick={handleCyclePerspective}
              className="inline-flex items-center gap-1 text-gold-300 hover:text-gold-200 font-semibold cursor-pointer py-1"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Alternar
            </button>
          </div>

          <div
            data-testid="proverbs-perspective-switcher"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            {perspectives.map((persp, idx) => {
              const active = idx === perspectiveIdx;
              return (
                <button
                  key={persp.id}
                  type="button"
                  data-testid={`proverbs-lens-${persp.lens}`}
                  onClick={() => setPerspectiveIdx(idx)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border text-left sm:text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-gold-400 text-navy-950 border-gold-400'
                      : 'bg-white/[0.05] text-slate-200 border-white/12 hover:bg-white/10'
                  }`}
                >
                  {PROVERB_LENS_META[persp.lens].label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-300/90">
            {PROVERB_LENS_META[activePerspective.lens].description}
          </p>
        </div>

        {/* Ações principais e secundárias — alvos >= 44px */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onCompleteProverbDay(entry.day, entry.chapterId)}
            disabled={isCompleted}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 cursor-default'
                : 'bg-gold-400 hover:bg-gold-300 text-navy-950 cursor-pointer'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isCompleted
              ? isToday
                ? `Provérbios ${entry.day} concluído hoje`
                : `Provérbios ${entry.day} concluído`
              : completedSet.has(entry.day) && isToday
              ? `Concluir leitura de hoje (Provérbios ${entry.day})`
              : `Concluir Provérbios ${entry.day} (+8 XP)`}
          </button>

          {onToggleSaveContent && (
            <button
              type="button"
              data-testid="proverbs-save-perspective"
              onClick={handleSavePerspective}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isPerspectiveSaved
                  ? 'border-gold-400 bg-gold-400/20 text-gold-200'
                  : 'border-white/20 hover:bg-white/10 text-white'
              }`}
            >
              {isPerspectiveSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-gold-300" />
                  Salvo
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 text-gold-300" />
                  Salvar
                </>
              )}
            </button>
          )}

          <ShareStudyButton
            variant="dark"
            className="min-h-[44px] px-3.5"
            input={{
              origin: 'proverbios',
              kicker: activePerspective.lensLabel,
              title: activePerspective.title,
              quote: activePerspective.focusVerseSummary,
              reference: activePerspective.focusVerseRef,
              reflection: activePerspective.reflection,
              reflectionLabel: 'Reflexão de sabedoria',
              prayer: activePerspective.prayer,
              prayerLabel: 'Oração do dia',
              extraText: activePerspective.practicalStep,
              extraLabel: 'Passo prático',
            }}
          />

          <button
            type="button"
            onClick={() => onOpenBibleChapter(entry.chapterId)}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 text-xs font-semibold cursor-pointer text-slate-100"
          >
            <BookOpen className="w-4 h-4 text-gold-300" />
            Bíblia ({transMeta.short})
          </button>
        </div>
      </article>

      {/* Navegação das seções de estudo — limpa e responsiva */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/75 dark:bg-white/10 rounded-2xl">
        {([
          { id: 'reflexao' as const, label: 'Reflexão' },
          { id: 'texto' as const, label: `Provérbios ${entry.day}` },
          { id: 'pratica' as const, label: 'Prática & Oração' },
        ]).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPanel(tab.id)}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              panel === tab.id
                ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-gold-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Painel 1: Reflexão & Princípios */}
      {panel === 'reflexao' && (
        <div className="space-y-4">
          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-5">
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {activePerspective.lensLabel}
              </div>

              {activePerspective.contextNote && (
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 px-4 py-3 text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-navy-900 dark:text-gold-300 uppercase tracking-wider text-[10px] mr-1.5">
                    No texto do capítulo:
                  </span>
                  <RichBibleText
                    text={activePerspective.contextNote}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
              )}

              <p className="text-[15px] sm:text-base leading-[1.78] text-slate-700 dark:text-slate-200">
                <RichBibleText
                  text={activePerspective.reflection}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
            </div>

            {activePerspective.crossRef && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold uppercase tracking-wider text-[10px] text-navy-800 dark:text-gold-300">
                  Referência bíblica complementar:
                </span>
                <RichBibleText
                  text={activePerspective.crossRef}
                  translation={translation}
                  enableGlossary={false}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </div>
            )}

            {activePerspective.lens !== 'cristo' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-navy-800 dark:text-gold-300">
                  Conexão com o Evangelho
                </div>
                <p className="text-sm sm:text-[15px] leading-[1.72] text-slate-700 dark:text-slate-200">
                  <RichBibleText
                    text={entry.christLens}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </p>
              </div>
            )}
          </section>

          <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Princípios para guardar hoje
            </h3>
            <ul className="space-y-3">
              {activePerspective.takeaways.map((tip, i) => (
                <li
                  key={tip}
                  className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200"
                >
                  <span className="shrink-0 w-6 h-6 rounded-lg bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-300 text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* Painel 2: Texto integral do capítulo */}
      {panel === 'texto' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3.5">
            <div>
              <h3 className="font-editorial text-xl font-semibold text-navy-950 dark:text-white">
                Provérbios {entry.day} ({transMeta.short})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {chapterVerses.length > 0
                  ? `${chapterVerses.length} versículos · leitura contínua`
                  : 'Carregando texto bíblico'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenBibleChapter(entry.chapterId)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Modo leitura completo
            </button>
          </div>

          {loadingText ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-gold-500" />
              Carregando Provérbios {entry.day}...
            </div>
          ) : chapterVerses.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">
              Não foi possível carregar o capítulo agora. Use “Modo leitura completo” para abrir na Bíblia.
            </p>
          ) : (
            <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1.5">
              {chapterVerses.map((text, idx) => (
                <p
                  key={idx}
                  className="text-[15px] sm:text-base leading-[1.8] text-slate-800 dark:text-slate-100 rounded-lg px-2 py-1 -mx-2 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <sup className="font-mono text-[11px] font-bold text-gold-700 dark:text-gold-400 mr-2 select-none">
                    {idx + 1}
                  </sup>
                  {text}
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Painel 3: Desafio prático & Oração */}
      {panel === 'pratica' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <section className="bg-white dark:bg-[#111C30] border border-emerald-200/80 dark:border-emerald-900/60 rounded-2xl p-5 sm:p-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <Target className="w-4 h-4" />
              Passo prático
            </h3>
            <p className="text-[15px] leading-[1.75] text-slate-800 dark:text-slate-100">
              {activePerspective.practicalStep}
            </p>
          </section>

          <section className="bg-white dark:bg-[#111C30] border border-gold-300/70 dark:border-gold-500/25 rounded-2xl p-5 sm:p-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold-800 dark:text-gold-300 flex items-center gap-1.5">
              <Heart className="w-4 h-4" />
              Oração do dia
            </h3>
            <p className="font-editorial text-base sm:text-[17px] leading-[1.75] text-slate-800 dark:text-slate-100 italic">
              {activePerspective.prayer}
            </p>
          </section>
        </div>
      )}
    </div>
  );
};
