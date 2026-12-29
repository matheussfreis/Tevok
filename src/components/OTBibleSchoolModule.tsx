import React, { useMemo, useState } from 'react';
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
  Zap,
} from 'lucide-react';
import { BOOKS_INFO } from '../data/booksData';
import {
  ALL_OT_STUDIES,
  getStudiesForBook,
  OT_STUDIES_BY_BOOK,
} from '../data/otStudies';
import { OT_GROUPS, type OTGroup, type OTStudy } from '../data/otStudiesTypes';
import { getQuickStudyProgress, type QuickStudyItem } from '../data/quickStudies';
import {
  getBookOTProgress,
  getCrossTestamentConnections,
  getOTSchoolStats,
} from '../utils/schoolProgress';
import { recommendNextATStudy } from '../utils/schoolRecommendations';
import { isContentSavedInState, type SaveContentInput } from '../utils/savedItems';
import { matchesSearchQuery } from '../utils/textSearch';
import type { TeolearnState } from '../types/teolearn';
import { InfoPopover } from './InfoPopover';
import { ShareStudyButton } from './ShareStudyModal';
import { buildProgressShareInput } from '../utils/shareBuilders';
import { OTStudyReaderModal } from './OTStudyReaderModal';
import { QuickStudiesModal } from './QuickStudiesModal';

interface OTBibleSchoolModuleProps {
  state: TeolearnState;
  initialBookId?: string;
  initialQuickStudyId?: string;
  resumeScopeKey?: string;
  onBack: () => void;
  onCompleteOTStudy: (study: OTStudy) => void;
  onCompleteQuickStudy?: (study: QuickStudyItem) => void;
  onOpenBookInfo?: (bookId: string) => void;
  onToggleSound?: () => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenNTSchool?: (bookId?: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenCharacter?: (charId: string) => void;
  onOpenTerm?: (termIdOrName: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
}

/**
 * Independent Old Testament Bible School module (39 books, 5 divisions).
 * Shares identical entry layout, adaptive recommendation card, 3-action bar
 * (Escolher outro livro, Informações sobre o livro, Estudos rápidos), and
 * step-by-step completion flow with Escola Bíblica NT.
 */
export const OTBibleSchoolModule: React.FC<OTBibleSchoolModuleProps> = ({
  state,
  initialBookId,
  initialQuickStudyId,
  resumeScopeKey,
  onBack,
  onCompleteOTStudy,
  onCompleteQuickStudy,
  onOpenBookInfo,
  onToggleSound,
  onOpenBibleChapter,
  onOpenNTSchool,
  onOpenAtlasPlace,
  onOpenCharacter,
  onOpenTerm,
  onToggleSaveContent,
}) => {
  const otBooks = useMemo(
    () => BOOKS_INFO.filter((b) => b.testament === 'AT'),
    [],
  );

  const initialBook = useMemo(
    () => (initialBookId ? otBooks.find((b) => b.id === initialBookId) : undefined),
    [initialBookId, otBooks],
  );

  const [selectedGroup, setSelectedGroup] = useState<'Todos' | OTGroup>(
    (initialBook?.group as OTGroup | undefined) ?? 'Pentateuco',
  );
  const [selectedBookId, setSelectedBookId] = useState<string>(initialBook?.id ?? 'gen');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStudy, setActiveStudy] = useState<OTStudy | null>(null);
  const [showCurriculum, setShowCurriculum] = useState(Boolean(initialBookId));
  const [showQuickStudies, setShowQuickStudies] = useState(Boolean(initialQuickStudyId));

  const stats = useMemo(() => getOTSchoolStats(state), [state]);
  const quickProgress = useMemo(
    () => getQuickStudyProgress('AT', state.completedMissionIds),
    [state.completedMissionIds],
  );
  const completedSet = useMemo(
    () => new Set(state.completedUnitIds ?? []),
    [state.completedUnitIds],
  );

  const recommendation = useMemo(
    () => recommendNextATStudy(state, resumeScopeKey),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, resumeScopeKey, activeStudy],
  );
  const nextStudy = recommendation.item;

  const filteredBooks = useMemo(() => {
    return otBooks.filter((b) => {
      const studies = OT_STUDIES_BY_BOOK[b.id] ?? [];
      const bookGroup = studies[0]?.group;
      const matchesGrp = selectedGroup === 'Todos' || bookGroup === selectedGroup;
      if (!matchesGrp) return false;
      return matchesSearchQuery(searchQuery, [b.name, b.mainTheme, b.author, b.group]);
    });
  }, [otBooks, selectedGroup, searchQuery]);

  const activeBook = useMemo(
    () => otBooks.find((b) => b.id === selectedBookId) ?? filteredBooks[0] ?? otBooks[0],
    [otBooks, selectedBookId, filteredBooks],
  );

  const bookForInfo = showCurriculum ? activeBook : (otBooks.find((b) => b.id === nextStudy.bookId) ?? activeBook);

  const activeBookStudies = useMemo(
    () => (activeBook ? getStudiesForBook(activeBook.id) : []),
    [activeBook],
  );
  const activeBookProgress = useMemo(
    () => getBookOTProgress(activeBook.id, state.completedUnitIds ?? []),
    [activeBook.id, state.completedUnitIds],
  );
  const nextConnections = useMemo(
    () => (nextStudy ? getCrossTestamentConnections(nextStudy.bookId) : []),
    [nextStudy],
  );

  if (activeStudy) {
    const studyBookList = getStudiesForBook(activeStudy.bookId);
    const studyBookProg = getBookOTProgress(activeStudy.bookId, state.completedUnitIds ?? []);
    return (
      <OTStudyReaderModal
        study={activeStudy}
        bookStudies={studyBookList}
        isCompleted={completedSet.has(activeStudy.id)}
        bookProgressLabel={`${studyBookProg.completedLessons}/${studyBookProg.totalLessons} (${studyBookProg.completionPercent}%)`}
        schoolProgressLabel={`${stats.completedLessons}/${stats.totalLessons} (${stats.completionPercent}%)`}
        translation={state.preferences.defaultTranslation}
        glossaryPopovers={state.preferences.glossaryPopovers}
        scripturePopovers={state.preferences.scripturePopovers}
        soundEffects={state.preferences.soundEffects}
        resumeScopeKey={resumeScopeKey}
        onToggleSound={onToggleSound}
        onClose={() => setActiveStudy(null)}
        onSelectStudy={(next) => {
          setSelectedGroup(next.group);
          setSelectedBookId(next.bookId);
          setActiveStudy(next);
        }}
        onCompleteStudy={(st) => onCompleteOTStudy(st)}
        onOpenBibleChapter={onOpenBibleChapter}
        onOpenAtlasPlace={onOpenAtlasPlace}
        onOpenCharacter={onOpenCharacter}
        onOpenTerm={onOpenTerm}
      />
    );
  }

  return (
    <div className="space-y-4" data-testid="ot-school-view">
      {/* Compact Header (identical to Escola NT) */}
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
            <span className="sm:hidden">Escola Bíblica — AT</span>
            <span className="hidden sm:inline">Escola Bíblica — Antigo Testamento</span>
          </h1>
          <InfoPopover
            title="Currículo independente do Antigo Testamento"
            body={`${stats.totalBooks} livros organizados em 5 divisões (${stats.totalLessons} estudos progressivos + ${quickProgress.total} estudos rápidos). O progresso do AT é independente da Escola Bíblica do Novo Testamento, com pontes canônicas entre ambos.`}
            footer={`${stats.completedBooks}/${stats.totalBooks} livros concluídos · ${stats.inProgressBooks} em andamento.`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {stats.completedLessons}/{stats.totalLessons} · {stats.completionPercent}%
          </span>
          <ShareStudyButton
            input={buildProgressShareInput({
              origin: 'estudos',
              moduleLabel: 'Escola Bíblica — AT',
              kicker: 'Antigo Testamento · 39 livros',
              title: 'Progresso na Escola Bíblica (AT)',
              summary: 'Jornada sistemática pelos 39 livros do Antigo Testamento com estudos estruturados no Tevok.',
              completedCount: stats.completedLessons,
              totalCount: stats.totalLessons,
              unitLabel: 'estudos concluídos',
              highlightNote: `${stats.completedBooks} de ${stats.totalBooks} livros concluídos no currículo do Antigo Testamento.`,
              badgeIcon: 'book',
              extraMetrics: [
                {
                  id: 'books',
                  label: 'Livros AT',
                  value: `${stats.completedBooks}/${stats.totalBooks}`,
                  defaultEnabled: true,
                },
              ],
            })}
            variant="icon"
            label="Compartilhar progresso na Escola AT"
            testId="ot-school-share-progress-btn"
            className="!w-9 !h-9 border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036]"
          />
        </div>
      </div>

      {/* 1. Primary Calm Focus Card: Próximo estudo recomendado */}
      {nextStudy && (
        <section className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="text-xs text-gold-300 font-medium">
              {recommendation.isResumed ? 'Retomar de onde parou' : 'Próximo estudo recomendado'} · {nextStudy.group} · {nextStudy.estimatedMin} min
            </div>
            <h2 className="font-editorial text-xl sm:text-2xl font-semibold leading-snug">
              {nextStudy.bookName}: {nextStudy.title}
            </h2>
            <p className="text-xs text-slate-300 leading-snug">
              {recommendation.reason}
            </p>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden max-w-xs mt-2">
              <div
                className="h-full bg-gold-400 rounded-full transition-all"
                style={{ width: `${Math.max(4, stats.completionPercent)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onToggleSaveContent && (() => {
              const isSavedNext = isContentSavedInState(state, 'estudo', nextStudy.id);
              return (
                <button
                  type="button"
                  onClick={() =>
                    onToggleSaveContent({
                      category: 'estudo',
                      sourceId: nextStudy.id,
                      title: `${nextStudy.bookName}: ${nextStudy.title}`,
                      subtitle: `${nextStudy.group} · ${nextStudy.keyRef}`,
                      reference: nextStudy.keyRef,
                      excerpt: nextStudy.description,
                      moduleId: 'escola_at',
                      targetId: nextStudy.id,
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
                setSelectedGroup(nextStudy.group);
                setSelectedBookId(nextStudy.bookId);
                setActiveStudy(nextStudy);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gold-400 text-navy-950 font-semibold text-sm shrink-0 hover:bg-gold-300 transition-colors min-h-[48px] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Estudar agora
            </button>
          </div>
        </section>
      )}

      {/* 2. Unified 3-Action Bar (Escolher outro livro · Informações sobre o livro · Estudos rápidos) */}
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
          <span>Escolher outro livro ({ALL_OT_STUDIES.length})</span>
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
          data-testid="open-quick-studies-at-btn"
          onClick={() => setShowQuickStudies(true)}
          className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-gold-300/70 dark:border-gold-500/35 bg-gold-50/70 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 cursor-pointer hover:border-gold-400 transition-colors"
        >
          <span>
            Estudos rápidos ({quickProgress.completed}/{quickProgress.total})
          </span>
          <Zap className="w-4 h-4 shrink-0 text-gold-600 dark:text-gold-300" />
        </button>
      </div>

      {/* Collapsible AT Book & Study Explorer */}
      {showCurriculum && (
        <div className="space-y-3.5 animate-fadeIn">
          {/* Scroll-safe Division Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {(['Todos', ...OT_GROUPS] as const).map((group) => {
              const active = selectedGroup === group;
              const grpBooks =
                group === 'Todos'
                  ? otBooks
                  : otBooks.filter((b) => (OT_STUDIES_BY_BOOK[b.id]?.[0]?.group) === group);
              const done = grpBooks.reduce(
                (sum, b) => sum + getBookOTProgress(b.id, state.completedUnitIds ?? []).completedLessons,
                0,
              );
              const total = grpBooks.reduce(
                (sum, b) => sum + (OT_STUDIES_BY_BOOK[b.id]?.length ?? 0),
                0,
              );
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => {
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
              placeholder="Buscar livro ou tema do Antigo Testamento..."
              aria-label="Buscar livro do Antigo Testamento"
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
                const prog = getBookOTProgress(b.id, state.completedUnitIds ?? []);
                const active = b.id === activeBook.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBookId(b.id)}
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

          {/* Focused Study Cards for Selected Book */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-navy-900 dark:text-white">
                {activeBook.name} · {activeBookStudies.length} estudos progressivos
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
              {activeBookStudies.map((study) => {
                const done = completedSet.has(study.id);
                return (
                  <button
                    key={study.id}
                    type="button"
                    onClick={() => setActiveStudy(study)}
                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                      done
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/60 dark:border-emerald-700/50'
                        : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-gold-700 dark:text-gold-300">
                        Estudo {study.orderInBook}/{activeBookStudies.length} · {study.estimatedMin} min
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
                        </span>
                      ) : (
                        <span className="text-slate-400">{study.difficulty}</span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {study.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {study.keyRef}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Cross-Testament Bridge Strip */}
      {nextStudy && nextConnections.length > 0 && onOpenNTSchool && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-navy-900 dark:text-gold-300">
              Ponte com o Novo Testamento ({nextStudy.bookName} → {nextConnections[0].targetLabel}):
            </span>
            <span>{nextConnections[0].relation}</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenNTSchool(nextConnections[0].targetBookId)}
            className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer shrink-0"
          >
            Abrir na Escola NT →
          </button>
        </div>
      )}

      {/* Subtle Footer Shortcut (matches Escola NT) */}
      {nextStudy && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Todos os versículos e termos difíceis podem ser tocados para abrir explicação.
          </span>
          <div className="flex flex-wrap items-center gap-4">
            {onOpenNTSchool && (
              <button
                type="button"
                onClick={() => onOpenNTSchool()}
                className="font-semibold text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer"
              >
                Escola Bíblica NT (27 livros)
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenBibleChapter(nextStudy.chapterId)}
              className="inline-flex items-center gap-1.5 font-semibold text-navy-800 dark:text-gold-300 hover:underline cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Abrir {nextStudy.bookName} na Bíblia →
            </button>
          </div>
        </div>
      )}

      {/* Quick Studies Modal (AT: 50 estudos rápidos) */}
      {showQuickStudies && (
        <QuickStudiesModal
          testament="AT"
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
