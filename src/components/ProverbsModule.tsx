import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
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
import { ALL_TRANSLATIONS, loadBibleTranslation, parseChapterId, RawBibleData } from '../engine/bibleLibrary';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { SavedContentItem, TranslationId } from '../types/teolearn';
import { getLocalDayOfMonth } from '../utils/localDate';
import { makeSavedItemId, type SaveContentInput } from '../utils/savedItems';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';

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
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header limpo com seletor de outro dia discreto */}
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
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            Provérbios do Dia
          </h1>
          <InfoPopover
            title={`Dia ${todayProverb.day} → Provérbios ${todayProverb.day}`}
            body="Abre automaticamente no capítulo do dia de hoje com 3 perspectivas de reflexão distintas por capítulo (Sabedoria Prática, Coração e Caráter, Teologia e Cristo)."
            align="left"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isToday && (
            <button
              type="button"
              onClick={() => {
                setSelectedDay(todayProverb.day);
                setShowDayPicker(false);
              }}
              className="px-2.5 h-8 rounded-xl bg-gold-50 dark:bg-gold-500/15 border border-gold-300/70 dark:border-gold-500/30 text-[11px] font-semibold text-navy-900 dark:text-gold-200 cursor-pointer"
            >
              Hoje (Dia {todayProverb.day})
            </button>
          )}
          <button
            type="button"
            data-testid="proverbs-toggle-day-picker"
            onClick={() => setShowDayPicker((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
              showDayPicker
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300 hover:border-gold-400'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Outro dia</span>
          </button>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            {completedCount}/31
          </span>
          <div className="hidden sm:block w-16 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div className="h-full bg-gold-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Seletor 1–31 oculto por padrão (aberto apenas sob demanda) */}
      {showDayPicker && (
        <div
          data-testid="proverbs-day-picker"
          className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-2.5 animate-pop-in"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gold-500" />
              Escolher capítulo por dia do mês (1 a 31)
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Hoje é dia {todayProverb.day}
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
                  className={`h-9 rounded-xl border text-xs font-mono font-semibold transition-colors flex flex-col items-center justify-center cursor-pointer ${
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
                  <span>{p.day}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Hero Card focado no capítulo e perspectiva sorteada */}
      <article className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded-md bg-gold-400/20 text-gold-300 border border-gold-400/30">
                Dia {entry.day} · Provérbios {entry.day}
              </span>
              <span
                data-testid="proverbs-active-lens"
                className="px-2 py-0.5 rounded-md bg-white/10 text-slate-100 border border-white/15"
              >
                Perspectiva {perspectiveIdx + 1}/3 · {activePerspective.lensLabel}
              </span>
              {isToday && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                  Leitura de hoje
                </span>
              )}
              {isCompleted && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/25 text-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Concluído
                </span>
              )}
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight">
              {activePerspective.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Tema do capítulo: {entry.theme}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={selectedDay <= 1}
              onClick={() => setSelectedDay((d) => Math.max(1, d - 1))}
              aria-label="Dia anterior"
              className="p-2 rounded-xl border border-white/20 hover:bg-white/10 disabled:opacity-35 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={selectedDay >= 31}
              onClick={() => setSelectedDay((d) => Math.min(31, d + 1))}
              aria-label="Próximo dia"
              className="p-2 rounded-xl border border-white/20 hover:bg-white/10 disabled:opacity-35 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Alternador discreto das 3 perspectivas do capítulo */}
        <div className="flex flex-wrap items-center gap-1.5" data-testid="proverbs-perspective-switcher">
          {perspectives.map((persp, idx) => {
            const active = idx === perspectiveIdx;
            return (
              <button
                key={persp.id}
                type="button"
                data-testid={`proverbs-lens-${persp.lens}`}
                onClick={() => setPerspectiveIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-gold-400 text-navy-950 border-gold-400'
                    : 'bg-white/[0.06] text-slate-200 border-white/15 hover:bg-white/15'
                }`}
              >
                {PROVERB_LENS_META[persp.lens].label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleCyclePerspective}
            title="Alternar para próxima perspectiva"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border border-white/15 bg-white/[0.04] hover:bg-white/10 text-slate-200 cursor-pointer"
          >
            <Shuffle className="w-3 h-3 text-gold-300" />
            Outra perspectiva
          </button>
        </div>

        <blockquote className="rounded-xl bg-white/[0.06] border border-white/10 p-4 space-y-1.5">
          <div className="text-xs font-semibold text-gold-300">{activePerspective.focusVerseRef}</div>
          <p className="font-editorial text-base sm:text-lg leading-relaxed text-slate-100">
            “{activePerspective.focusVerseSummary}”
          </p>
        </blockquote>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onCompleteProverbDay(entry.day, entry.chapterId)}
            disabled={isCompleted}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                : 'bg-gold-400 hover:bg-gold-300 text-navy-950'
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
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isPerspectiveSaved
                  ? 'border-gold-400 bg-gold-400/20 text-gold-200'
                  : 'border-white/25 hover:bg-white/10 text-white'
              }`}
            >
              {isPerspectiveSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-gold-300" />
                  Salvo em Meus Salvos
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 text-gold-300" />
                  Salvar reflexão
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenBibleChapter(entry.chapterId)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 hover:bg-white/10 text-xs font-semibold cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-gold-300" />
            Abrir na Bíblia ({transMeta.short})
          </button>
        </div>
      </article>

      {/* Panel Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 dark:bg-white/10 rounded-xl w-fit">
        {([
          { id: 'reflexao' as const, label: 'Reflexão de Sabedoria' },
          { id: 'texto' as const, label: `Ler Provérbios ${entry.day} (${transMeta.short})` },
          { id: 'pratica' as const, label: 'Desafio & Oração' },
        ]).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPanel(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              panel === tab.id
                ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-gold-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {panel === 'reflexao' && (
        <div className="grid md:grid-cols-12 gap-4">
          <section className="md:col-span-8 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gold-700 dark:text-gold-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                {activePerspective.lensLabel}
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <RichBibleText
                  text={activePerspective.reflection}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
            </div>

            <div className="p-4 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/60 dark:border-slate-700 space-y-1">
              <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300">
                À luz de Jesus Cristo
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <RichBibleText
                  text={entry.christLens}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </p>
            </div>
          </section>

          <aside className="md:col-span-4 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Princípios desta perspectiva
            </h3>
            <ul className="space-y-2.5">
              {activePerspective.takeaways.map((tip, i) => (
                <li key={tip} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  <span className="shrink-0 w-5 h-5 rounded-md bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-300 text-[11px] font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-snug">{tip}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {panel === 'texto' && (
        <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-editorial text-xl font-semibold">
                Provérbios {entry.day} ({transMeta.short})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {chapterVerses.length > 0 ? `${chapterVerses.length} versículos` : 'Carregando texto bíblico externo'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenBibleChapter(entry.chapterId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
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
            <p className="text-xs text-slate-500 py-6">
              Não foi possível carregar o capítulo agora. Use “Abrir na Bíblia” para tentar novamente.
            </p>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {chapterVerses.map((text, idx) => (
                <p key={idx} className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
                  <sup className="font-mono text-[11px] font-bold text-gold-600 dark:text-gold-400 mr-1.5">
                    {idx + 1}
                  </sup>
                  {text}
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {panel === 'pratica' && (
        <div className="grid sm:grid-cols-2 gap-4">
          <section className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900 rounded-2xl p-5 space-y-2.5">
            <h3 className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <Target className="w-4 h-4" />
              Desafio prático ({activePerspective.lensLabel})
            </h3>
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
              {activePerspective.practicalStep}
            </p>
          </section>

          <section className="bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25 rounded-2xl p-5 space-y-2.5">
            <h3 className="text-xs font-semibold text-gold-800 dark:text-gold-300 flex items-center gap-1.5">
              <Heart className="w-4 h-4" />
              Oração do dia
            </h3>
            <p className="font-editorial text-base leading-relaxed text-slate-800 dark:text-slate-100 italic">
              {activePerspective.prayer}
            </p>
          </section>
        </div>
      )}
    </div>
  );
};
