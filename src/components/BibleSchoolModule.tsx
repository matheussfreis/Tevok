import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Layers,
  Play,
  Search,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { BOOKS_INFO } from '../data/booksData';
import {
  getNTLessonsByBook,
  NT_CURRICULUM,
  NT_GROUPS,
  NTGroup,
  NTLesson,
} from '../data/ntCurriculumData';
import { normalizeCompletedUnitIds } from '../data/ntLessonMigration';
import { getQuickStudyProgress, type QuickStudyItem } from '../data/quickStudies';
import { computeRetentionProfile } from '../engine/adaptiveEngine';
import { playSoundCue } from '../engine/soundEffects';
import { AnswerOutcome, TeolearnState } from '../types/teolearn';
import { isContentSavedInState, type SaveContentInput } from '../utils/savedItems';
import {
  getBookNTProgress,
  getCrossTestamentConnections,
  getNTSchoolStats,
} from '../utils/schoolProgress';
import { recommendNextNTStudy } from '../utils/schoolRecommendations';
import { matchesSearchQuery } from '../utils/textSearch';
import { InfoPopover } from './InfoPopover';
import { ShareStudyButton } from './ShareStudyModal';
import { buildProgressShareInput } from '../utils/shareBuilders';
import { QuickStudiesModal } from './QuickStudiesModal';
import { StepLessonPlayer } from './StepLessonPlayer';

interface BibleSchoolModuleProps {
  state: TeolearnState;
  initialUnitId?: string;
  initialStepIdx?: number;
  initialQuickStudyId?: string;
  resumeScopeKey?: string;
  onBack: () => void;
  onCompleteUnit: (unitId: string) => void;
  onCompleteNTLesson: (lesson: NTLesson, outcome: AnswerOutcome) => void;
  onCompleteMission?: (missionId: string, xpReward: number) => void;
  onCompleteQuickStudy?: (study: QuickStudyItem) => void;
  onOpenBookInfo?: (bookId: string) => void;
  onToggleSound: () => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenBibleChapterFromLesson?: (chapterId: string, lessonId: string, stepIdx: number) => void;
  onCloseLessonPreset?: () => void;
  onStartUnitQuiz: (category: string) => void;
  onOpenSettings: () => void;
  onToggleATInterest?: (groupId: string) => void;
  onOpenATSchool?: (bookId?: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
}

/**
 * Independent New Testament Bible School module (27 books, 5 divisions).
 * Shares identical entry layout, adaptive recommendation card, 3-action bar
 * (Escolher outro livro, Informações sobre o livro, Estudos rápidos), and
 * step-by-step completion flow with Escola Bíblica AT.
 */
export const BibleSchoolModule: React.FC<BibleSchoolModuleProps> = ({
  state,
  initialUnitId,
  initialStepIdx,
  initialQuickStudyId,
  resumeScopeKey,
  onBack,
  onCompleteNTLesson,
  onCompleteQuickStudy,
  onOpenBookInfo,
  onToggleSound,
  onOpenBibleChapter,
  onOpenBibleChapterFromLesson,
  onCloseLessonPreset,
  onOpenSettings,
  onOpenATSchool,
  onToggleSaveContent,
}) => {
  const ntBooks = useMemo(
    () => BOOKS_INFO.filter((b) => b.testament === 'NT'),
    [],
  );

  const initialLesson = useMemo(() => {
    if (initialUnitId?.startsWith('nt-')) {
      return NT_CURRICULUM.find((l) => l.id === initialUnitId) ?? null;
    }
    return null;
  }, [initialUnitId]);

  const [selectedGroup, setSelectedGroup] = useState<'Todos' | NTGroup>(
    initialLesson?.group ?? 'Evangelhos',
  );
  const [selectedBookId, setSelectedBookId] = useState<string>(initialLesson?.bookId ?? 'mat');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLesson, setActiveLesson] = useState<NTLesson | null>(initialLesson);
  const [activeStepIdx, setActiveStepIdx] = useState<number | undefined>(initialStepIdx);

  const [showCurriculum, setShowCurriculum] = useState(false);
  const [showQuickStudies, setShowQuickStudies] = useState(Boolean(initialQuickStudyId));

  useEffect(() => {
    if (initialLesson) {
      setSelectedGroup(initialLesson.group);
      setSelectedBookId(initialLesson.bookId);
      setActiveLesson(initialLesson);
      setActiveStepIdx(initialStepIdx);
    }
  }, [initialLesson, initialStepIdx]);

  const retention = useMemo(
    () => computeRetentionProfile(state.attempts, state.reviews, state.preferences.lessonPace),
    [state.attempts, state.reviews, state.preferences.lessonPace],
  );

  const normalizedCompletedSet = useMemo(
    () => new Set(normalizeCompletedUnitIds(state.completedUnitIds)),
    [state.completedUnitIds],
  );

  const ntStats = useMemo(() => getNTSchoolStats(state), [state]);
  const quickProgress = useMemo(
    () => getQuickStudyProgress('NT', state.completedMissionIds),
    [state.completedMissionIds],
  );

  const recommendation = useMemo(
    () => recommendNextNTStudy(state, resumeScopeKey),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, resumeScopeKey, activeLesson],
  );
  const nextLesson = recommendation.item;

  const filteredBooks = useMemo(() => {
    return ntBooks.filter((b) => {
      const bookLessons = getNTLessonsByBook(b.id);
      const bookGroup = bookLessons[0]?.group;
      const matchesGrp = selectedGroup === 'Todos' || bookGroup === selectedGroup;
      if (!matchesGrp) return false;
      return matchesSearchQuery(searchQuery, [b.name, b.mainTheme, b.author, b.group]);
    });
  }, [ntBooks, selectedGroup, searchQuery]);

  const activeBook = useMemo(
    () => ntBooks.find((b) => b.id === selectedBookId) ?? filteredBooks[0] ?? ntBooks[0],
    [ntBooks, selectedBookId, filteredBooks],
  );

  const bookForInfo = showCurriculum
    ? activeBook
    : (ntBooks.find((b) => b.id === nextLesson.bookId) ?? activeBook);

  const activeBookLessons = useMemo(
    () => (activeBook ? getNTLessonsByBook(activeBook.id) : []),
    [activeBook],
  );
  const activeBookProgress = useMemo(
    () => getBookNTProgress(activeBook.id, state.completedUnitIds ?? []),
    [activeBook.id, state.completedUnitIds],
  );
  const nextConnections = useMemo(
    () => getCrossTestamentConnections(nextLesson.bookId),
    [nextLesson.bookId],
  );

  const nextAfterActive = useMemo(() => {
    if (!activeLesson) return undefined;
    const sameBook = getNTLessonsByBook(activeLesson.bookId);
    const bookIdx = sameBook.findIndex((l) => l.id === activeLesson.id);
    if (bookIdx >= 0 && bookIdx < sameBook.length - 1) return sameBook[bookIdx + 1];
    const idx = NT_CURRICULUM.findIndex((l) => l.id === activeLesson.id);
    return idx >= 0 ? NT_CURRICULUM[idx + 1] : undefined;
  }, [activeLesson]);

  if (activeLesson) {
    const activeLessonBookProg = getBookNTProgress(activeLesson.bookId, state.completedUnitIds ?? []);
    return (
      <StepLessonPlayer
        lesson={activeLesson}
        mode={retention.lessonMode}
        initialStepIdx={activeStepIdx}
        resumeScopeKey={resumeScopeKey}
        isCompleted={normalizedCompletedSet.has(activeLesson.id)}
        bookProgressLabel={`${activeLessonBookProg.completedLessons}/${activeLessonBookProg.totalLessons} (${activeLessonBookProg.completionPercent}%)`}
        schoolProgressLabel={`${ntStats.completedLessons}/${ntStats.totalLessons} (${ntStats.completionPercent}%)`}
        translation={state.preferences.defaultTranslation}
        glossaryPopovers={state.preferences.glossaryPopovers}
        scripturePopovers={state.preferences.scripturePopovers}
        soundEffects={state.preferences.soundEffects}
        nextLessonTitle={nextAfterActive ? `${nextAfterActive.bookName}: ${nextAfterActive.title}` : undefined}
        onToggleSound={onToggleSound}
        onOpenBibleChapter={onOpenBibleChapter}
        onOpenBibleChapterFromLesson={onOpenBibleChapterFromLesson}
        onComplete={(lesson, outcome) => onCompleteNTLesson(lesson, outcome)}
        onNextLesson={
          nextAfterActive
            ? () => {
                setSelectedGroup(nextAfterActive.group);
                setSelectedBookId(nextAfterActive.bookId);
                setActiveStepIdx(undefined);
                setActiveLesson(nextAfterActive);
              }
            : undefined
        }
        onClose={() => {
          setActiveLesson(null);
          setActiveStepIdx(undefined);
          onCloseLessonPreset?.();
        }}
      />
    );
  }

  return (
    <div className="space-y-4" data-testid="nt-school-view">
      {/* Compact Header (identical to Escola AT) */}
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
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold">
            <span className="sm:hidden">Escola Bíblica — NT</span>
            <span className="hidden sm:inline">Escola Bíblica — Novo Testamento</span>
          </h1>
          <InfoPopover
            title="Currículo independente do Novo Testamento"
            body={`${ntStats.totalBooks} livros organizados em 5 divisões (${ntStats.totalLessons} estudos progressivos + ${quickProgress.total} estudos rápidos). O progresso do NT é independente da Escola Bíblica do Antigo Testamento, com pontes canônicas entre ambos.`}
            footer={`Ritmo atual: ${retention.label}. ${retention.reason}`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {ntStats.completedLessons}/{ntStats.totalLessons} · {ntStats.completionPercent}%
          </span>
          <ShareStudyButton
            input={buildProgressShareInput({
              origin: 'estudos',
              moduleLabel: 'Escola Bíblica — NT',
              kicker: 'Novo Testamento · 27 livros',
              title: 'Progresso na Escola Bíblica (NT)',
              summary: 'Jornada sistemática pelos 27 livros do Novo Testamento com lições passo a passo no Tevok.',
              completedCount: ntStats.completedLessons,
              totalCount: ntStats.totalLessons,
              unitLabel: 'estudos concluídos',
              highlightNote: `${ntStats.completedBooks} de ${ntStats.totalBooks} livros concluídos no currículo do Novo Testamento.`,
              badgeIcon: 'graduation',
              extraMetrics: [
                {
                  id: 'books',
                  label: 'Livros NT',
                  value: `${ntStats.completedBooks}/${ntStats.totalBooks}`,
                  defaultEnabled: true,
                },
              ],
            })}
            variant="icon"
            label="Compartilhar progresso na Escola NT"
            testId="nt-school-share-progress-btn"
            className="!w-9 !h-9 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
          />
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-medium hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{retention.lessonMode === 'micro' ? 'Micro' : 'Completo'}</span>
          </button>
        </div>
      </div>

      {/* 1. Primary Calm Focus Card: Próximo estudo recomendado (identical to AT) */}
      <section className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="text-xs text-gold-300 font-medium">
            {recommendation.isResumed ? 'Retomar de onde parou' : 'Próximo estudo recomendado'} · {nextLesson.group} ·{' '}
            {retention.lessonMode === 'micro'
              ? `${nextLesson.estimatedMicroMin} min (curta)`
              : `${nextLesson.estimatedFullMin} min`}
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-snug">
            {nextLesson.bookName}: {nextLesson.title}
          </h2>
          <p className="text-xs text-slate-300 leading-snug">
            {recommendation.reason}
          </p>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden max-w-xs mt-2">
            <div
              className="h-full bg-gold-400 rounded-full transition-all"
              style={{ width: `${Math.max(4, ntStats.completionPercent)}%` }}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onToggleSaveContent && (() => {
            const isSavedNext = isContentSavedInState(state, 'estudo', nextLesson.id);
            return (
              <button
                type="button"
                onClick={() =>
                  onToggleSaveContent({
                    category: 'estudo',
                    sourceId: nextLesson.id,
                    title: `${nextLesson.bookName}: ${nextLesson.title}`,
                    subtitle: `${nextLesson.group} · ${nextLesson.keyRef}`,
                    reference: nextLesson.keyRef,
                    excerpt: nextLesson.subtitle,
                    moduleId: 'escola_nt',
                    targetId: nextLesson.id,
                  })
                }
                aria-pressed={isSavedNext}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-3.5 rounded-xl border text-xs font-semibold min-h-[48px] cursor-pointer transition-colors ${
                  isSavedNext
                    ? 'bg-gold-400/20 border-gold-300 text-gold-200'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSavedNext ? 'fill-current' : ''}`} />
                {isSavedNext ? 'Salvo' : 'Salvar'}
              </button>
            );
          })()}
          <button
            type="button"
            onClick={() => {
              playSoundCue('tap', state.preferences.soundEffects);
              setSelectedGroup(nextLesson.group);
              setSelectedBookId(nextLesson.bookId);
              setActiveLesson(nextLesson);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gold-400 text-navy-950 font-semibold text-sm shrink-0 hover:bg-gold-300 transition-colors min-h-[48px] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Estudar agora
          </button>
        </div>
      </section>

      {/* 2. Unified 3-Action Bar (identical to Escola AT) */}
      <div className="grid sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => setShowCurriculum((v) => !v)}
          aria-expanded={showCurriculum}
          className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
            showCurriculum
              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
              : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
          }`}
        >
          <span>Escolher outro livro ({NT_CURRICULUM.length})</span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 transition-transform ${showCurriculum ? 'rotate-180' : ''}`}
          />
        </button>

        <button
          type="button"
          onClick={() => {
            if (onOpenBookInfo) onOpenBookInfo(bookForInfo.id);
            else onOpenBibleChapter(`${bookForInfo.id}-1`);
          }}
          className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] hover:border-gold-400 text-xs font-semibold text-navy-900 dark:text-slate-100 cursor-pointer transition-colors"
        >
          <span className="truncate">Informações sobre {bookForInfo.name}</span>
          <BookMarked className="w-4 h-4 shrink-0 text-gold-600 dark:text-gold-300" />
        </button>

        <button
          type="button"
          data-testid="open-quick-studies-nt-btn"
          onClick={() => setShowQuickStudies(true)}
          className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-gold-300/70 dark:border-gold-500/35 bg-gold-50/70 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 cursor-pointer hover:border-gold-400 transition-colors"
        >
          <span>
            Estudos rápidos ({quickProgress.completed}/{quickProgress.total})
          </span>
          <Zap className="w-4 h-4 shrink-0 text-gold-600 dark:text-gold-300" />
        </button>
      </div>

      {/* Collapsible NT Book & Study Explorer (identical pattern to Escola AT) */}
      {showCurriculum && (
        <div className="space-y-3.5 animate-fadeIn">
          {/* Scroll-safe Division Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {(['Todos', ...NT_GROUPS] as const).map((group) => {
              const active = selectedGroup === group;
              const grpBooks =
                group === 'Todos'
                  ? ntBooks
                  : ntBooks.filter((b) => (getNTLessonsByBook(b.id)[0]?.group) === group);
              const done = grpBooks.reduce(
                (sum, b) => sum + getBookNTProgress(b.id, state.completedUnitIds ?? []).completedLessons,
                0,
              );
              const total = grpBooks.reduce(
                (sum, b) => sum + getNTLessonsByBook(b.id).length,
                0,
              );
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => {
                    playSoundCue('toggle', state.preferences.soundEffects);
                    setSelectedGroup(group);
                    if (grpBooks.length > 0 && !grpBooks.some((b) => b.id === selectedBookId)) {
                      setSelectedBookId(grpBooks[0].id);
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors shrink-0 flex items-center gap-2 cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{group}</span>
                  <span className={`font-mono tabular-nums ${active ? 'opacity-80' : 'text-slate-400'}`}>
                    {done}/{total}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar livro ou tema do Novo Testamento..."
              aria-label="Buscar livro do Novo Testamento"
              className="w-full min-h-[40px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-gold-400"
            />
          </div>

          {/* Horizontal Book Picker Strip */}
          {filteredBooks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] p-5 text-center text-xs text-slate-500">
              Nenhum livro encontrado para esta busca.
            </div>
          ) : (
            <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
              {filteredBooks.map((b) => {
                const prog = getBookNTProgress(b.id, state.completedUnitIds ?? []);
                const active = b.id === activeBook.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      playSoundCue('toggle', state.preferences.soundEffects);
                      setSelectedBookId(b.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-300 border border-gold-300 dark:border-gold-500/40'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {b.name} <span className="font-mono opacity-75">{prog.completedLessons}/{prog.totalLessons}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Focused Study Cards for Selected Book (identical to Escola AT) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-navy-900 dark:text-white">
                {activeBook.name} · {activeBookLessons.length} estudos progressivos
              </span>
              <div className="flex items-center gap-3">
                {onOpenBookInfo && (
                  <button
                    type="button"
                    onClick={() => onOpenBookInfo(activeBook.id)}
                    className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                  >
                    Sobre {activeBook.name} →
                  </button>
                )}
                <span className="font-mono tabular-nums">
                  {activeBookProgress.completedLessons}/{activeBookProgress.totalLessons} ({activeBookProgress.completionPercent}%)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeBookLessons.map((lesson, idx) => {
                const done = normalizedCompletedSet.has(lesson.id);
                const duration =
                  retention.lessonMode === 'micro' ? lesson.estimatedMicroMin : lesson.estimatedFullMin;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      playSoundCue('tap', state.preferences.soundEffects);
                      setActiveLesson(lesson);
                    }}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                      done
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/60 dark:border-emerald-700/50'
                        : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-gold-700 dark:text-gold-300">
                        Estudo {idx + 1}/{activeBookLessons.length} · {duration} min
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
                        </span>
                      ) : (
                        <span className="text-slate-400">{lesson.group}</span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {lesson.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {lesson.keyRef}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Cross-Testament Bridge Strip */}
      {nextConnections.length > 0 && onOpenATSchool && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-navy-900 dark:text-gold-300">
              Ponte com o Antigo Testamento ({nextLesson.bookName} → {nextConnections[0].targetLabel}):
            </span>
            <span>{nextConnections[0].relation}</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenATSchool(nextConnections[0].targetBookId)}
            className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer shrink-0"
          >
            Abrir na Escola AT →
          </button>
        </div>
      )}

      {/* Subtle Footer Shortcut (identical to Escola AT) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" />
          Todos os versículos e termos difíceis podem ser tocados para abrir explicação.
        </span>
        <div className="flex flex-wrap items-center gap-4">
          {onOpenATSchool && (
            <button
              type="button"
              onClick={() => onOpenATSchool()}
              className="font-semibold text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer"
            >
              Escola Bíblica AT (39 livros)
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenBibleChapter(nextLesson.chapterId)}
            className="inline-flex items-center gap-1.5 font-semibold text-navy-800 dark:text-gold-300 hover:underline cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Abrir {nextLesson.bookName} na Bíblia →
          </button>
        </div>
      </div>

      {/* Quick Studies Modal (NT: 50 estudos rápidos) */}
      {showQuickStudies && (
        <QuickStudiesModal
          testament="NT"
          completedMissionIds={state.completedMissionIds ?? []}
          savedItems={state.savedItems ?? []}
          resumeScopeKey={resumeScopeKey}
          initialQuickStudyId={initialQuickStudyId}
          translation={state.preferences.defaultTranslation}
          glossaryPopovers={state.preferences.glossaryPopovers}
          scripturePopovers={state.preferences.scripturePopovers}
          onCompleteQuickStudy={(item) => onCompleteQuickStudy?.(item)}
          onOpenBibleChapter={onOpenBibleChapter}
          onToggleSaveContent={onToggleSaveContent}
          onClose={() => setShowQuickStudies(false)}
        />
      )}
    </div>
  );
};
