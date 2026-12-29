import React, { useEffect, useMemo, useState } from 'react';
import {
  AlignLeft,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Download,
  Flag,
  FlaskConical,
  GalleryHorizontal,
  GraduationCap,
  HelpCircle,
  Highlighter,
  List,
  Loader2,
  MapPin,
  Maximize2,
  Minimize2,
  PanelRight,
  ScrollText,
  Search,
  SlidersHorizontal,
  StickyNote,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { getPlacesForChapter } from '../engine/bibleLocationMap';
import { getDailyReadingPlan } from '../engine/dailyReadingPlan';
import { playSoundCue } from '../engine/soundEffects';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import {
  hasSeenGuideModal,
  markGuideModalSeen,
} from '../services/navigationSession';
import { isContentSavedInState, type SaveContentInput } from '../utils/savedItems';
import { ArrowCarousel } from './ArrowCarousel';
import {
  BibleGospelsIntroModal,
  SchoolFavoritesIntroModal,
} from './GuidedIntroModals';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import {
  ALL_TRANSLATIONS,
  CURATED_READING_PLANS,
  FULL_BIBLE_BOOKS,
  FullBibleSearchHit,
  getAdjacentChapterId,
  getCachedTranslationIds,
  loadBibleTranslation,
  parseChapterId,
  RawBibleData,
  searchFullBible,
} from '../engine/bibleLibrary';
import {
  BibleBookmark,
  BibleHighlight,
  BibleNote,
  DensityMode,
  ModuleId,
  PaperTone,
  ReadingViewMode,
  TeolearnState,
  TranslationId,
  VersesPerSlide,
} from '../types/teolearn';

interface BibleModuleProps {
  state: TeolearnState;
  activeChapterId: string;
  initialVerse?: number;
  sessionScopeKey?: string;
  onSelectChapter: (chapterId: string, verseNumber?: number) => void;
  onUpdateReadingPosition?: (chapterId: string, verseNumber: number) => void;
  onAddBookmark?: (bookmark: Omit<BibleBookmark, 'id' | 'createdAt'>) => void;
  onDeleteBookmark?: (bookmarkId: string) => void;
  onChangeFontSize: (size: TeolearnState['preferences']['fontSize']) => void;
  onChangeReadingViewMode: (mode: ReadingViewMode) => void;
  onChangeVersesPerSlide: (count: VersesPerSlide) => void;
  onChangeDensity: (density: DensityMode) => void;
  onChangePaperTone: (tone: PaperTone) => void;
  onToggleConcentration: () => void;
  onSetTranslation: (t: TranslationId) => void;
  onMarkVersesVisited?: (chapterId: string, verseNumbers: number[]) => void;
  onMarkChapterRead: (chapterId: string, visitedVerses?: number[], totalVerses?: number) => void;
  onToggleFavorite: (chapterId: string, verseNumber: number, reference: string, text: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
  onSetHighlight: (key: string, color: BibleHighlight['color'] | null) => void;
  onAddNote: (note: Omit<BibleNote, 'id' | 'createdAt'>) => void;
  onDeleteNote: (noteId: string) => void;
  onOpenModule: (mod: ModuleId, targetId?: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onStartSermonFromPassage: (baseText: string, theme: string) => void;
}

const FONT_CLASS: Record<TeolearnState['preferences']['fontSize'], string> = {
  sm: 'text-[14px]',
  md: 'text-[15.5px]',
  lg: 'text-[17px]',
  xl: 'text-[19px]',
};

const DENSITY_LEADING: Record<DensityMode, { line: string; gap: string; pad: string }> = {
  compacta: { line: 'leading-snug', gap: 'space-y-1.5', pad: 'px-3.5 py-4 sm:p-6' },
  equilibrada: { line: 'leading-[1.75]', gap: 'space-y-3', pad: 'px-3.5 py-5 sm:p-8' },
  ampla: { line: 'leading-[2]', gap: 'space-y-5', pad: 'px-5 py-6 sm:p-11' },
};

const HIGHLIGHT_CLASS: Record<BibleHighlight['color'], string> = {
  gold: 'bg-gold-100/75 dark:bg-gold-500/20 ring-1 ring-inset ring-gold-400/55 dark:ring-gold-400/35',
  navy: 'bg-navy-100/80 dark:bg-navy-500/25 ring-1 ring-inset ring-navy-400/45 dark:ring-navy-300/35',
  emerald: 'bg-emerald-100/75 dark:bg-emerald-500/20 ring-1 ring-inset ring-emerald-400/50 dark:ring-emerald-400/35',
  rose: 'bg-rose-100/75 dark:bg-rose-500/20 ring-1 ring-inset ring-rose-400/50 dark:ring-rose-400/35',
};

const HIGHLIGHT_INLINE_CLASS: Record<BibleHighlight['color'], string> = {
  gold: 'bg-gold-100/80 dark:bg-gold-500/25 underline decoration-gold-500/45 decoration-1 underline-offset-[4px]',
  navy: 'bg-navy-100/85 dark:bg-navy-500/30 underline decoration-navy-400/45 decoration-1 underline-offset-[4px]',
  emerald: 'bg-emerald-100/80 dark:bg-emerald-500/25 underline decoration-emerald-500/45 decoration-1 underline-offset-[4px]',
  rose: 'bg-rose-100/80 dark:bg-rose-500/25 underline decoration-rose-500/45 decoration-1 underline-offset-[4px]',
};

function getAdaptiveCarouselTextClass(
  textLength: number,
  fontSize: TeolearnState['preferences']['fontSize'],
  versesPerSlide: VersesPerSlide
): string {
  if (versesPerSlide !== 1) {
    if (textLength > 420) return 'text-[13px] sm:text-[14px] leading-[1.5]';
    if (textLength > 240) return 'text-[14px] sm:text-[15px] leading-[1.6]';
    return `${FONT_CLASS[fontSize]} leading-[1.68]`;
  }
  const boost = fontSize === 'xl' ? 1 : fontSize === 'sm' ? -1 : 0;
  if (textLength > 340) {
    return boost > 0
      ? 'text-[13px] sm:text-[15.5px] leading-[1.44] sm:leading-[1.48]'
      : 'text-[12px] sm:text-[14px] leading-[1.38] sm:leading-[1.48]';
  }
  if (textLength > 220) {
    return boost > 0
      ? 'text-[15px] sm:text-[16.5px] leading-[1.58]'
      : boost < 0
      ? 'text-[13.5px] sm:text-[14.5px] leading-[1.52]'
      : 'text-[14px] sm:text-[15.5px] leading-[1.56]';
  }
  if (textLength > 130) {
    return boost > 0
      ? 'text-[16px] sm:text-[18px] leading-[1.66]'
      : boost < 0
      ? 'text-[14px] sm:text-[15.5px] leading-[1.6]'
      : 'text-[15px] sm:text-[16.5px] leading-[1.64]';
  }
  return boost > 0
    ? 'text-[17px] sm:text-[19.5px] leading-[1.72]'
    : boost < 0
    ? 'text-[14.5px] sm:text-[16px] leading-[1.66]'
    : 'text-base sm:text-[17.5px] leading-[1.72]';
}

const STUDY_LINK_MAP: Record<string, { unitId: string; label: string }> = {
  'jhn-4': { unitId: 'unit-jhn-4', label: 'Estudo de João 4 (13 etapas)' },
  'gen-1': { unitId: 'unit-gen-1', label: 'Estudo de Gênesis 1 (13 etapas)' },
  'psa-23': { unitId: 'unit-psa-23', label: 'Estudo do Salmo 23 (13 etapas)' },
  'act-2': { unitId: 'unit-act-2', label: 'Estudo de Atos 2 (13 etapas)' },
  '1co-12': { unitId: 'unit-1co-12', label: 'Estudo de 1 Coríntios 12 (13 etapas)' },
};

export const BibleModule: React.FC<BibleModuleProps> = ({
  state,
  activeChapterId,
  initialVerse,
  sessionScopeKey,
  onSelectChapter,
  onUpdateReadingPosition,
  onAddBookmark,
  onDeleteBookmark,
  onChangeFontSize,
  onChangeReadingViewMode,
  onChangeVersesPerSlide,
  onChangeDensity,
  onChangePaperTone,
  onToggleConcentration,
  onSetTranslation,
  onMarkVersesVisited,
  onMarkChapterRead,
  onToggleFavorite,
  onToggleSaveContent,
  onSetHighlight,
  onAddNote,
  onDeleteNote,
  onOpenModule,
  onOpenAtlasPlace,
  onStartSermonFromPassage,
}) => {
  const [subTab, setSubTab] = useState<'ler' | 'livros' | 'traducoes' | 'buscar' | 'salvos' | 'planos'>('ler');
  const [secondTranslation, setSecondTranslation] = useState<TranslationId>('arc');
  const [bibleData, setBibleData] = useState<RawBibleData | null>(null);
  const [compareData, setCompareData] = useState<RawBibleData | null>(null);
  const [loadingPrimary, setLoadingPrimary] = useState(true);
  const [loadingSecond, setLoadingSecond] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [cachedIds, setCachedIds] = useState<TranslationId[]>([]);
  const [downloadingId, setDownloadingId] = useState<TranslationId | null>(null);

  const [query, setQuery] = useState('');
  const [searchScope, setSearchScope] = useState<'all' | 'NT' | 'AT' | string>('all');
  const [activeVerseMenu, setActiveVerseMenu] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteTheme, setNoteTheme] = useState('');
  const [bookmarkLabel, setBookmarkLabel] = useState('');
  const [bookmarkColor, setBookmarkColor] = useState<BibleBookmark['color']>('gold');
  const [bookmarkFilter, setBookmarkFilter] = useState<'all' | BibleBookmark['color']>('all');
  const [bookmarksModalOpen, setBookmarksModalOpen] = useState(false);
  const [translationPickerTarget, setTranslationPickerTarget] = useState<'primary' | 'secondary' | null>(null);
  const [translationQuery, setTranslationQuery] = useState('');
  const [pendingJumpVerse, setPendingJumpVerse] = useState<number | null>(initialVerse ?? state.lastBibleVerse ?? null);
  const [pulsedVerse, setPulsedVerse] = useState<number | null>(null);
  const [testamentFilter, setTestamentFilter] = useState<'TODOS' | 'AT' | 'NT'>('TODOS');
  const [expandedBookId, setExpandedBookId] = useState<string | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [showBibleTabs, setShowBibleTabs] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showAppearance, setShowAppearance] = useState(false);
  const [versePickerOpen, setVersePickerOpen] = useState(false);
  const [copiedVerseNum, setCopiedVerseNum] = useState<number | null>(null);
  const [sessionVisitedVerses, setSessionVisitedVerses] = useState<number[]>([]);
  const [showGospelsIntro, setShowGospelsIntro] = useState(false);
  const [showFavoritesGuide, setShowFavoritesGuide] = useState(false);

  // Automatic first-visit presentation is now handled centrally by SectionIntroModal (no duplicate modal).

  const handleCloseGospelsIntro = () => {
    setShowGospelsIntro(false);
    if (sessionScopeKey) {
      markGuideModalSeen(sessionScopeKey, 'bible_gospels_intro');
    }
  };

  const handleOpenSecondaryFavoritesGuide = () => {
    handleCloseGospelsIntro();
    setShowFavoritesGuide(true);
  };

  const handleCloseFavoritesGuide = () => {
    setShowFavoritesGuide(false);
    if (sessionScopeKey) {
      markGuideModalSeen(sessionScopeKey, 'school_favorites_intro');
    }
  };

  const translation = state.preferences.defaultTranslation;
  const viewMode = state.preferences.readingViewMode;
  const versesPerSlide: VersesPerSlide = state.preferences.versesPerSlide ?? 1;
  const density = state.preferences.density;
  const paperTone = state.preferences.paperTone;
  const bookmarks = state.bookmarks ?? [];

  useEffect(() => {
    setSessionVisitedVerses([]);
  }, [activeChapterId]);

  useEffect(() => {
    setActiveVerseMenu(null);
    if (initialVerse && initialVerse > 0) {
      setPendingJumpVerse(initialVerse);
    } else if (state.lastBibleChapterId === activeChapterId && state.lastBibleVerse && state.lastBibleVerse > 1) {
      setPendingJumpVerse(state.lastBibleVerse);
    } else {
      setCarouselIndex(0);
    }
  }, [activeChapterId, initialVerse, versesPerSlide]);

  useEffect(() => {
    if (activeVerseMenu === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVerseMenu(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeVerseMenu]);

  const { book, chapter } = useMemo(() => parseChapterId(activeChapterId), [activeChapterId]);
  const prevChapterId = useMemo(() => getAdjacentChapterId(activeChapterId, -1), [activeChapterId]);
  const nextChapterId = useMemo(() => getAdjacentChapterId(activeChapterId, 1), [activeChapterId]);
  const primaryMeta = ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0];
  const densityStyle = DENSITY_LEADING[density];

  // Refresh offline cache list
  useEffect(() => {
    void getCachedTranslationIds().then(setCachedIds);
  }, []);

  // Load primary translation
  useEffect(() => {
    let active = true;
    setLoadingPrimary(true);
    setLoadError(null);
    loadBibleTranslation(translation)
      .then((data) => {
        if (!active) return;
        setBibleData(data);
        setLoadingPrimary(false);
        setCachedIds((prev) => (prev.includes(translation) ? prev : [...prev, translation]));
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Erro ao carregar tradução.');
        setLoadingPrimary(false);
      });
    return () => {
      active = false;
    };
  }, [translation]);

  // Load secondary translation when compare mode active
  useEffect(() => {
    if (viewMode !== 'comparar') return;
    let active = true;
    setLoadingSecond(true);
    loadBibleTranslation(secondTranslation)
      .then((data) => {
        if (!active) return;
        setCompareData(data);
        setLoadingSecond(false);
        setCachedIds((prev) => (prev.includes(secondTranslation) ? prev : [...prev, secondTranslation]));
      })
      .catch(() => {
        if (!active) return;
        setLoadingSecond(false);
      });
    return () => {
      active = false;
    };
  }, [viewMode, secondTranslation]);

  const verses: string[] = useMemo(() => {
    if (!bibleData) return [];
    return bibleData[book.index]?.chapters[chapter - 1] ?? [];
  }, [bibleData, book.index, chapter]);

  const compareVerses: string[] = useMemo(() => {
    if (!compareData) return [];
    return compareData[book.index]?.chapters[chapter - 1] ?? [];
  }, [compareData, book.index, chapter]);

  const verseSlides = useMemo(() => {
    if (!verses.length) return [] as Array<{ id: string; startNum: number; endNum: number; items: Array<{ num: number; text: string }> }>;
    const size = versesPerSlide === 0 ? verses.length : versesPerSlide;
    const chunks: Array<{ id: string; startNum: number; endNum: number; items: Array<{ num: number; text: string }> }> = [];
    for (let i = 0; i < verses.length; i += size) {
      const slice = verses.slice(i, i + size).map((text, idx) => ({ num: i + idx + 1, text }));
      chunks.push({
        id: `${activeChapterId}-slide-${i}`,
        startNum: i + 1,
        endNum: i + slice.length,
        items: slice,
      });
    }
    return chunks;
  }, [verses, versesPerSlide, activeChapterId]);

  const searchHits: FullBibleSearchHit[] = useMemo(() => {
    if (!bibleData || !query.trim()) return [];
    const scope = searchScope === 'BOOK' ? book.id : searchScope;
    return searchFullBible(bibleData, query, scope, 60);
  }, [bibleData, query, searchScope, book.id]);

  const todayStr = useLocalDateKey();
  const dailyPlan = useMemo(() => getDailyReadingPlan(state, todayStr), [state, todayStr]);
  const pendingDailyReadingForChapter = useMemo(
    () =>
      dailyPlan.items.find(
        (item) =>
          !item.completed &&
          item.chapterId === activeChapterId &&
          (item.kind === 'psalm' || item.kind === 'nt' || item.kind === 'proverb')
      ) ?? null,
    [dailyPlan.items, activeChapterId]
  );

  const isRead = state.readChapterIds.includes(activeChapterId);
  const needsFreshDailyRead = isRead && Boolean(pendingDailyReadingForChapter);
  const chapterAlreadySatisfied = isRead && !pendingDailyReadingForChapter;
  const visitedVerses = useMemo(
    () => state.chapterVisitedVerses?.[activeChapterId] ?? [],
    [state.chapterVisitedVerses, activeChapterId]
  );
  const effectiveVisitedVerses = needsFreshDailyRead ? sessionVisitedVerses : visitedVerses;
  const visitedCount = useMemo(() => {
    if (!verses.length) return 0;
    const valid = new Set(effectiveVisitedVerses.filter((n) => n >= 1 && n <= verses.length));
    return valid.size;
  }, [effectiveVisitedVerses, verses.length]);
  const allVersesVisited = verses.length > 0 && visitedCount >= verses.length;
  const safeSlideIdx = verseSlides.length > 0 ? Math.min(carouselIndex, verseSlides.length - 1) : 0;
  const activeSlide = verseSlides[safeSlideIdx] ?? null;

  // Mark currently displayed paginated/carousel slide verses as visited
  useEffect(() => {
    if (loadingPrimary || !verses.length || !activeSlide) return;
    if (versesPerSlide > 0) {
      const nums = activeSlide.items.map((it) => it.num);
      setSessionVisitedVerses((prev) => {
        const missingLocal = nums.filter((n) => !prev.includes(n));
        return missingLocal.length > 0 ? [...prev, ...missingLocal] : prev;
      });
      if (onMarkVersesVisited) {
        const missing = nums.filter((n) => !visitedVerses.includes(n));
        if (missing.length > 0) {
          onMarkVersesVisited(activeChapterId, missing);
        }
      }
    }
  }, [loadingPrimary, verses.length, activeSlide, versesPerSlide, activeChapterId, visitedVerses, onMarkVersesVisited]);

  // For full-chapter scroll mode (versesPerSlide === 0), mark verses visited as they enter the viewport
  useEffect(() => {
    if (loadingPrimary || !verses.length || versesPerSlide !== 0) return;
    if (typeof IntersectionObserver === 'undefined') {
      // Fallback: mark all when observer unavailable
      const all = Array.from({ length: verses.length }, (_, i) => i + 1);
      setSessionVisitedVerses(all);
      onMarkVersesVisited?.(activeChapterId, all);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const seen: number[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const raw = (entry.target as HTMLElement).dataset.bibleVerseNum;
            const num = raw ? Number(raw) : 0;
            if (num >= 1 && num <= verses.length) seen.push(num);
          }
        }
        if (seen.length > 0) {
          setSessionVisitedVerses((prev) => {
            const missingLocal = seen.filter((n) => !prev.includes(n));
            return missingLocal.length > 0 ? [...prev, ...missingLocal] : prev;
          });
          onMarkVersesVisited?.(activeChapterId, seen);
        }
      },
      { threshold: 0.25 }
    );
    const nodes = document.querySelectorAll(`[data-bible-chapter="${activeChapterId}"][data-bible-verse-num]`);
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [loadingPrimary, verses.length, versesPerSlide, activeChapterId, viewMode, onMarkVersesVisited]);

  const chapterNotes = state.notes.filter((n) => n.chapterId === activeChapterId);
  const studyLink = STUDY_LINK_MAP[activeChapterId];
  const chapterPlaces = useMemo(() => getPlacesForChapter(activeChapterId), [activeChapterId]);
  const secondaryMeta = ALL_TRANSLATIONS.find((t) => t.id === secondTranslation) ?? ALL_TRANSLATIONS[0];

  // Auto-restore carousel slide or scroll position to pending jump/last read verse
  useEffect(() => {
    if (!pendingJumpVerse || loadingPrimary || verses.length === 0) return;
    const clampedVerse = Math.min(verses.length, Math.max(1, pendingJumpVerse));
    if (viewMode === 'carrossel') {
      const size = versesPerSlide === 0 ? verses.length : versesPerSlide;
      const slideIdx = Math.floor((clampedVerse - 1) / size);
      setCarouselIndex(Math.min(verseSlides.length - 1, Math.max(0, slideIdx)));
    } else {
      requestAnimationFrame(() => {
        const el = document.getElementById(`bible-verse-${activeChapterId}-${clampedVerse}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
    setPulsedVerse(clampedVerse);
    setPendingJumpVerse(null);
    const t = setTimeout(() => setPulsedVerse(null), 2600);
    return () => clearTimeout(t);
  }, [pendingJumpVerse, loadingPrimary, verses.length, viewMode, versesPerSlide, verseSlides.length, activeChapterId]);

  const handleSaveNote = (verseNumber: number) => {
    if (!noteDraft.trim()) return;
    onAddNote({
      chapterId: activeChapterId,
      verseNumber,
      reference: `${book.name} ${chapter}:${verseNumber}`,
      text: noteDraft.trim(),
      theme: noteTheme.trim() || undefined,
    });
    setNoteDraft('');
    setNoteTheme('');
    setActiveVerseMenu(null);
  };

  const handleSaveBookmark = (verseNumber: number, verseText: string) => {
    if (!onAddBookmark) return;
    playSoundCue('bookmark', state.preferences.soundEffects);
    onAddBookmark({
      chapterId: activeChapterId,
      verseNumber,
      reference: `${book.name} ${chapter}:${verseNumber}`,
      excerpt: verseText.slice(0, 140),
      label: bookmarkLabel.trim() || undefined,
      color: bookmarkColor,
    });
    setBookmarkLabel('');
    onUpdateReadingPosition?.(activeChapterId, verseNumber);
  };

  const jumpToChapterVerse = (targetChapterId: string, targetVerse?: number) => {
    setBookmarksModalOpen(false);
    setSubTab('ler');
    onSelectChapter(targetChapterId, targetVerse);
    if (targetVerse && targetVerse > 0) {
      setPendingJumpVerse(targetVerse);
    }
  };

  const handleDownloadTranslation = async (id: TranslationId) => {
    setDownloadingId(id);
    try {
      await loadBibleTranslation(id);
      setCachedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Falha ao baixar tradução.');
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredBooks = FULL_BIBLE_BOOKS.filter(
    (b) => testamentFilter === 'TODOS' || b.testament === testamentFilter
  );

  const paperClass =
    paperTone === 'sepia'
      ? 'bg-[#F8F1E1] text-[#2C2418] border-[#E4D5B7] dark:bg-[#1B1712] dark:text-[#EFE6D4] dark:border-[#3A3125]'
      : 'bg-white text-slate-900 border-slate-200 dark:bg-[#111C30] dark:text-slate-100 dark:border-slate-800';

  const showSideRail = !state.preferences.concentrationMode && (viewMode === 'estudo' || viewMode === 'versiculos');

  return (
    <div className="space-y-5">
      {/* Concentration Mode subtle exit bar so user is never trapped */}
      {state.preferences.concentrationMode && (
        <div className="flex items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-editorial text-sm font-semibold text-navy-900 dark:text-slate-200 truncate">
            {book.name} {chapter} · {primaryMeta.short}
          </span>
          <button
            type="button"
            onClick={onToggleConcentration}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-medium cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Sair do foco
          </button>
        </div>
      )}

      {/* Header (minimal with friction toggle for secondary sub-tabs) */}
      {!state.preferences.concentrationMode && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {subTab === 'ler' ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowFilters((v) => !v);
                    setShowAppearance(false);
                  }}
                  aria-expanded={showFilters}
                  title="Trocar livro, capítulo ou tradução"
                  className="inline-flex items-center gap-1.5 font-editorial text-sm sm:text-base md:text-lg font-semibold leading-tight truncate hover:text-gold-700 dark:hover:text-gold-300 transition-colors cursor-pointer min-w-0"
                >
                  <span className="truncate">{book.name} {chapter}</span>
                  <ChevronDown className={`w-3.5 h-3.5 shrink-0 opacity-65 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
              ) : (
                <h1 className="font-editorial text-sm sm:text-base md:text-lg font-semibold leading-tight truncate">
                  {subTab === 'livros' ? 'Livros (66)' : subTab === 'traducoes' ? `Traduções (${ALL_TRANSLATIONS.length})` : subTab === 'buscar' ? 'Pesquisar' : subTab === 'salvos' ? 'Salvos' : 'Planos'}
                </h1>
              )}
              {subTab === 'ler' && (
                <span className="text-[11px] font-mono font-semibold text-gold-700 dark:text-gold-300 shrink-0">
                  {primaryMeta.short}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {subTab === 'ler' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFilters((v) => !v);
                      setShowAppearance(false);
                    }}
                    aria-expanded={showFilters}
                    aria-label="Abrir filtros e capítulos"
                    title="Livros, capítulos e tradução"
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      showFilters
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                        : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAppearance((v) => !v);
                      setShowFilters(false);
                    }}
                    aria-expanded={showAppearance}
                    aria-label="Abrir aparência e modo de leitura"
                    title="Texto, fonte e modo de leitura"
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      showAppearance
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                        : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                    }`}
                  >
                    <Type className="w-4 h-4" />
                  </button>
                  {onToggleSaveContent && (() => {
                    const isChapterSaved = isContentSavedInState(state, 'biblia', activeChapterId);
                    return (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSaveContent({
                            category: 'biblia',
                            sourceId: activeChapterId,
                            title: `${book.name} ${chapter}`,
                            subtitle: `Capítulo bíblico (${primaryMeta.short})`,
                            reference: `${book.name} ${chapter}`,
                            excerpt: verses[0] ? verses[0].slice(0, 180) : undefined,
                            moduleId: 'biblia',
                            chapterId: activeChapterId,
                          })
                        }
                        aria-pressed={isChapterSaved}
                        aria-label={isChapterSaved ? 'Remover capítulo dos salvos' : 'Salvar capítulo nos Meus Salvos'}
                        title={isChapterSaved ? 'Remover capítulo de Meus Salvos' : 'Salvar capítulo em Meus Salvos'}
                        className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                          isChapterSaved
                            ? 'bg-gold-50 dark:bg-gold-500/20 border-gold-400 text-gold-700 dark:text-gold-300'
                            : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isChapterSaved ? 'fill-current' : ''}`} />
                      </button>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={onToggleConcentration}
                    aria-label="Ativar modo foco"
                    title="Modo foco sem distrações"
                    className="p-2 rounded-xl border bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400 transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setShowBibleTabs((v) => !v)}
                aria-expanded={showBibleTabs}
                aria-label={showBibleTabs ? 'Fechar opções da Bíblia' : 'Abrir mais opções da Bíblia'}
                title="Livros, traduções, busca, salvos e planos"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  showBibleTabs || subTab !== 'ler'
                    ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                    : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                }`}
              >
                <BookOpen className="w-4 h-4" />
              </button>
            </div>
          </div>

          {(showBibleTabs || subTab !== 'ler') && (
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-white/10 rounded-xl animate-teolearn-fade">
              {[
                { id: 'ler' as const, label: 'Leitura' },
                { id: 'livros' as const, label: 'Livros (66)' },
                { id: 'traducoes' as const, label: `Traduções (${ALL_TRANSLATIONS.length})` },
                { id: 'buscar' as const, label: 'Pesquisar' },
                { id: 'salvos' as const, label: `Salvos (${bookmarks.length + state.favorites.length + state.notes.length})` },
                { id: 'planos' as const, label: 'Planos' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSubTab(t.id);
                    if (t.id === 'ler') setShowBibleTabs(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    subTab === t.id
                      ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                data-testid="reopen-bible-gospels-guide"
                onClick={() => setShowGospelsIntro(true)}
                title="Rever guia de leitura dos 4 Evangelhos"
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ml-auto"
              >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Guia dos Evangelhos</span>
              </button>
              <button
                type="button"
                data-testid="reopen-favorites-guide-from-bible"
                onClick={() => setShowFavoritesGuide(true)}
                title="Ver como funcionam a página padrão e os módulos favoritos"
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 transition-colors whitespace-nowrap cursor-pointer"
              >
                Módulos e favoritos
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB: LEITURA ==================== */}
      {subTab === 'ler' && (
        <div className="space-y-3">
          {/* Collapsible Reader Filter & Appearance Panel (hidden by default for clean reading) */}
          {(showFilters || showAppearance) && (
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 space-y-3 animate-teolearn-fade">
            {showFilters && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <button
                  type="button"
                  disabled={!prevChapterId}
                  onClick={() => prevChapterId && onSelectChapter(prevChapterId, 1)}
                  aria-label="Capítulo anterior"
                  className="shrink-0 p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <select
                  aria-label="Selecionar livro bíblico"
                  value={book.id}
                  onChange={(e) => onSelectChapter(`${e.target.value}-1`, 1)}
                  className="min-w-0 flex-1 sm:flex-none sm:w-auto max-w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm font-semibold"
                >
                  <optgroup label="Novo Testamento (Recomendado)">
                    {FULL_BIBLE_BOOKS.filter((b) => b.testament === 'NT').map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Antigo Testamento">
                    {FULL_BIBLE_BOOKS.filter((b) => b.testament === 'AT').map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </optgroup>
                </select>

                <select
                  aria-label="Selecionar capítulo"
                  value={chapter}
                  onChange={(e) => onSelectChapter(`${book.id}-${e.target.value}`, 1)}
                  className="shrink-0 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm font-mono tabular-nums"
                >
                  {Array.from({ length: book.chaptersCount }, (_, i) => i + 1).map((c) => (
                    <option key={c} value={c}>Cap. {c}</option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={!nextChapterId}
                  onClick={() => nextChapterId && onSelectChapter(nextChapterId, 1)}
                  aria-label="Próximo capítulo"
                  className="shrink-0 p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 min-w-0">
                <button
                  type="button"
                  onClick={() => setBookmarksModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-white/[0.04] hover:border-gold-400 text-xs font-semibold cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                  <span>Marcadores ({bookmarks.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTranslationQuery('');
                    setTranslationPickerTarget('primary');
                  }}
                  aria-label={`Tradução principal: ${primaryMeta.short} — ${primaryMeta.label}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 hover:border-gold-400 text-xs sm:text-sm font-semibold max-w-full cursor-pointer"
                >
                  <span className="font-mono text-gold-700 dark:text-gold-300">{primaryMeta.short}</span>
                  <span className="hidden sm:inline text-xs font-normal text-slate-500 dark:text-slate-400">
                    {cachedIds.includes(translation) ? 'em cache' : 'nuvem'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>

                <InfoPopover
                  align="right"
                  title={`${primaryMeta.short} · ${primaryMeta.label}`}
                  body={primaryMeta.description}
                  footer={`Estilo: ${primaryMeta.style} · ${primaryMeta.recommendedFor}`}
                />
              </div>
            </div>
            )}

            {/* Row 2: View Modes, Verses per Slide, Density, Font Size, Paper Tone, Concentration */}
            {showAppearance && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              {/* View Modes */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-lg" role="group" aria-label="Modo de visualização da leitura">
                {[
                  { id: 'carrossel' as const, label: 'Carrossel', icon: GalleryHorizontal },
                  { id: 'versiculos' as const, label: 'Versículos', icon: List },
                  { id: 'paragrafo' as const, label: 'Parágrafo', icon: AlignLeft },
                  { id: 'comparar' as const, label: 'Comparar', icon: Columns2 },
                  { id: 'estudo' as const, label: 'Estudo', icon: PanelRight },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeReadingViewMode(m.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        viewMode === m.id
                          ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-gold-300 shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 p-0.5 border border-slate-200 dark:border-slate-700 rounded-lg" role="group" aria-label="Versículos por página">
                <span className="px-1.5 text-[10px] text-slate-500 dark:text-slate-400">Por vez:</span>
                {([1, 2, 3, 5, 0] as VersesPerSlide[]).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => onChangeVersesPerSlide(cnt)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      versesPerSlide === cnt
                        ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    {cnt === 0 ? 'Cap.' : cnt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Density */}
                <div className="flex items-center gap-1 p-0.5 border border-slate-200 dark:border-slate-700 rounded-lg" role="group" aria-label="Densidade da leitura">
                  {(['compacta', 'equilibrada', 'ampla'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onChangeDensity(d)}
                      className={`px-2 py-1 rounded text-[11px] font-medium capitalize transition-colors ${
                        density === d
                          ? 'bg-navy-900 text-white dark:bg-gold-500 dark:text-navy-950'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                {/* Paper Tone */}
                <button
                  type="button"
                  onClick={() => onChangePaperTone(paperTone === 'padrao' ? 'sepia' : 'padrao')}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                    paperTone === 'sepia'
                      ? 'bg-[#F3E6C8] text-[#4E3B1F] border-[#D8C294]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {paperTone === 'sepia' ? 'Papel sépia' : 'Papel padrão'}
                </button>

                {/* Font Size */}
                <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                  {(['sm', 'md', 'lg', 'xl'] as const).map((sz, i) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onChangeFontSize(sz)}
                      className={`px-2 py-1 text-[11px] font-medium ${
                        state.preferences.fontSize === sz
                          ? 'bg-navy-900 text-white dark:bg-gold-500 dark:text-navy-950'
                          : 'hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                      aria-label={`Tamanho de fonte ${i + 1}`}
                    >
                      A{i === 0 ? '-' : i === 1 ? '' : i === 2 ? '+' : '++'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onToggleConcentration}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5"
                  aria-label={state.preferences.concentrationMode ? 'Sair do modo concentração' : 'Ativar modo foco'}
                >
                  {state.preferences.concentrationMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
            )}

            {showAppearance && viewMode === 'comparar' && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                <span>Comparando <strong>{primaryMeta.short}</strong> lado a lado com:</span>
                <button
                  type="button"
                  onClick={() => {
                    setTranslationQuery('');
                    setTranslationPickerTarget('secondary');
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs font-semibold cursor-pointer hover:border-gold-400"
                >
                  <span className="font-mono text-gold-700 dark:text-gold-300">{secondaryMeta.short}</span>
                  <span className="text-slate-500 dark:text-slate-400">({cachedIds.includes(secondTranslation) ? 'em cache' : 'externa'})</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
                {loadingSecond && <Loader2 className="w-3.5 h-3.5 animate-spin text-gold-500" />}
              </div>
            )}
          </div>
          )}

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Scripture Paper Surface */}
            <div className={`${showSideRail ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-4`}>
              <article
                key={activeChapterId}
                className={`border rounded-2xl ${densityStyle.pad} space-y-5 transition-colors animate-teolearn-fade ${paperClass}`}
              >
                {loadError ? (
                  <div className="p-6 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-sm text-rose-800 dark:text-rose-200 space-y-3">
                    <p>{loadError}</p>
                    <button
                      type="button"
                      onClick={() => onSetTranslation('kja')}
                      className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold"
                    >
                      Tentar novamente (KJA)
                    </button>
                  </div>
                ) : loadingPrimary ? (
                  <div className="h-[252px] sm:h-[276px] flex flex-col items-center justify-center gap-3 text-sm opacity-70">
                    <Loader2 className="w-6 h-6 animate-spin text-gold-500" />
                    Carregando {book.name} {chapter} ({primaryMeta.short})...
                  </div>
                ) : viewMode === 'carrossel' ? (
                  /* Fixed-geometry Carousel Stage: short & long verses adapt cleanly without moving buttons */
                  <div className="flex items-center gap-0.5 sm:gap-3">
                    {verseSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          playSoundCue('page_turn', state.preferences.soundEffects);
                          setCarouselIndex((i) => (i <= 0 ? verseSlides.length - 1 : i - 1));
                          setActiveVerseMenu(null);
                        }}
                        aria-label="Versículo anterior"
                        className="shrink-0 w-7 h-7 sm:w-9 sm:h-9 rounded-full text-slate-400 dark:text-slate-500 hover:text-navy-900 dark:hover:text-gold-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] opacity-75 hover:opacity-100 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    )}

                    <div className="flex-1 min-w-0">
                      <ArrowCarousel
                        items={verseSlides}
                        ariaLabel={`Versículos de ${book.name} ${chapter}`}
                        hideHeader
                        controlledIndex={carouselIndex}
                        onIndexChange={(idx) => {
                          playSoundCue('page_turn', state.preferences.soundEffects);
                          setCarouselIndex(idx);
                          setActiveVerseMenu(null);
                          const slide = verseSlides[idx];
                          if (slide) onUpdateReadingPosition?.(activeChapterId, slide.startNum);
                        }}
                        renderItem={(slide) => {
                          const totalSlideChars = slide.items.reduce((sum, it) => sum + it.text.length, 0);
                          const stageHeight =
                            versesPerSlide === 1
                              ? 'h-[324px] sm:h-[276px]'
                              : versesPerSlide === 0
                              ? 'min-h-[276px] max-h-[62vh]'
                              : 'h-[336px] sm:h-[336px]';
                          return (
                            <div className={`${stageHeight} flex flex-col justify-between`}>
                              <div className="shrink-0 flex items-center justify-center pt-0.5 pb-1.5">
                                <button
                                  type="button"
                                  onClick={() => setVersePickerOpen(true)}
                                  title="Ir direto para um versículo"
                                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-mono opacity-75 hover:opacity-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                                >
                                  <span>
                                    {slide.startNum === slide.endNum
                                      ? `v. ${slide.startNum}`
                                      : `v. ${slide.startNum}–${slide.endNum}`}
                                  </span>
                                  {verseSlides.length > 1 && (
                                    <>
                                      <span>·</span>
                                      <span className="tabular-nums">{safeSlideIdx + 1}/{verseSlides.length}</span>
                                    </>
                                  )}
                                  <ChevronDown className="w-3 h-3 opacity-70" />
                                </button>
                              </div>

                              <div className="flex-1 min-h-0 overflow-y-auto px-0.5 sm:px-1 flex flex-col">
                                <div className="my-auto w-full space-y-2.5 py-1">
                                  {slide.items.map(({ num: vNum, text: vText }) => {
                                    const vKey = `${activeChapterId}:${vNum}`;
                                    const hl = state.highlights.find((h) => h.key === vKey);
                                    const isFav = state.favorites.some((f) => f.key === vKey);
                                    const vBookmark = bookmarks.find(
                                      (bm) => bm.chapterId === activeChapterId && bm.verseNumber === vNum
                                    );
                                    const vNotes = chapterNotes.filter((n) => n.verseNumber === vNum);
                                    const menuOpen = activeVerseMenu === vNum;
                                    const isPulsed = pulsedVerse === vNum;
                                    const textScaleClass = getAdaptiveCarouselTextClass(
                                      versesPerSlide === 1 ? vText.length : totalSlideChars,
                                      state.preferences.fontSize,
                                      versesPerSlide
                                    );

                                    return (
                                      <div
                                        key={vNum}
                                        id={`bible-verse-${activeChapterId}-${vNum}`}
                                        className={`rounded-xl px-2.5 sm:px-3.5 py-2.5 transition-[background-color,box-shadow] duration-200 ${
                                          hl ? HIGHLIGHT_CLASS[hl.color] : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                                        } ${
                                          menuOpen
                                            ? 'ring-2 ring-inset ring-gold-500/80 dark:ring-gold-400/75 bg-gold-50/45 dark:bg-gold-500/10'
                                            : isPulsed
                                            ? 'animate-verse-pulse'
                                            : ''
                                        }`}
                                      >
                                        <div
                                          role="button"
                                          tabIndex={0}
                                          onClick={() => {
                                            setActiveVerseMenu(menuOpen ? null : vNum);
                                            onUpdateReadingPosition?.(activeChapterId, vNum);
                                          }}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                              e.preventDefault();
                                              setActiveVerseMenu(menuOpen ? null : vNum);
                                              onUpdateReadingPosition?.(activeChapterId, vNum);
                                            }
                                          }}
                                          className={`w-full ${
                                            versesPerSlide === 1
                                              ? `text-center ${textScaleClass} max-w-xl mx-auto text-pretty`
                                              : `text-left ${textScaleClass} max-w-2xl mx-auto text-pretty`
                                          } font-editorial transition-opacity cursor-pointer`}
                                        >
                                          <sup className="font-mono text-[11px] font-semibold text-gold-700 dark:text-gold-300 mr-1.5 tabular-nums">
                                            {vNum}
                                          </sup>
                                          <RichBibleText
                                            text={vText}
                                            translation={translation}
                                            enableScripture={false}
                                            enableGlossary
                                            enableEntities
                                            enableOriginalWords
                                          />
                                          {(vBookmark || isFav || vNotes.length > 0) && (
                                            <span className="inline-flex items-center gap-1 ml-2 align-middle opacity-90">
                                              {vBookmark && (
                                                <Flag
                                                  className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 fill-current"
                                                  aria-label="Versículo marcado"
                                                />
                                              )}
                                              {isFav && (
                                                <Bookmark
                                                  className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 fill-current"
                                                  aria-label="Versículo favoritado"
                                                />
                                              )}
                                              {vNotes.length > 0 && (
                                                <StickyNote
                                                  className="w-3.5 h-3.5 text-navy-600 dark:text-gold-300"
                                                  aria-label={`${vNotes.length} anotação(ões)`}
                                                />
                                              )}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        }}
                      />
                    </div>

                    {verseSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          playSoundCue('page_turn', state.preferences.soundEffects);
                          setCarouselIndex((i) => (i >= verseSlides.length - 1 ? 0 : i + 1));
                          setActiveVerseMenu(null);
                        }}
                        aria-label="Próximo versículo"
                        className="shrink-0 w-7 h-7 sm:w-9 sm:h-9 rounded-full text-slate-400 dark:text-slate-500 hover:text-navy-900 dark:hover:text-gold-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] opacity-75 hover:opacity-100 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    )}
                  </div>
                ) : viewMode === 'paragrafo' ? (
                  /* Paragraph Reading Mode (respects versesPerSlide pagination) */
                  <div className="space-y-4">
                    <div className={`font-editorial ${FONT_CLASS[state.preferences.fontSize]} ${densityStyle.line} reading-measure mx-auto text-pretty`}>
                      {(versesPerSlide > 0 && activeSlide ? activeSlide.items : verses.map((text, idx) => ({ num: idx + 1, text }))).map(({ num: vNum, text: vText }) => {
                        const vKey = `${activeChapterId}:${vNum}`;
                        const hl = state.highlights.find((h) => h.key === vKey);
                        const isFav = state.favorites.some((f) => f.key === vKey);
                        const menuOpen = activeVerseMenu === vNum;
                        return (
                          <span
                            key={vNum}
                            data-bible-chapter={activeChapterId}
                            data-bible-verse-num={vNum}
                            onClick={() => {
                              setActiveVerseMenu(menuOpen ? null : vNum);
                              onMarkVersesVisited?.(activeChapterId, [vNum]);
                            }}
                            className={`verse-highlight-inline cursor-pointer rounded-md px-1 py-0.5 transition-colors hover:bg-gold-100/60 dark:hover:bg-gold-500/15 ${
                              hl ? HIGHLIGHT_INLINE_CLASS[hl.color] : ''
                            } ${menuOpen ? 'bg-gold-100/90 dark:bg-gold-500/25 underline decoration-gold-500 decoration-2 underline-offset-[4px]' : ''}`}
                          >
                            <sup className="font-mono text-[11px] font-semibold text-gold-700 dark:text-gold-300 mr-1 ml-0.5 tabular-nums">
                              {vNum}
                            </sup>
                            <RichBibleText
                              text={vText}
                              translation={translation}
                              enableScripture={false}
                              enableGlossary
                              enableEntities
                              enableOriginalWords
                            />
                            {isFav && <Bookmark className="inline w-3 h-3 ml-0.5 text-gold-600 fill-current" />}{' '}
                          </span>
                        );
                      })}
                    </div>
                    {versesPerSlide > 0 && verseSlides.length > 1 && (
                      <div className="flex items-center justify-between pt-2 border-t border-current/10 text-xs">
                        <button
                          type="button"
                          disabled={safeSlideIdx === 0}
                          onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-current/20 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" /> Anterior
                        </button>
                        <span className="font-mono tabular-nums opacity-70">
                          {safeSlideIdx + 1}/{verseSlides.length}
                        </span>
                        <button
                          type="button"
                          disabled={safeSlideIdx >= verseSlides.length - 1}
                          onClick={() => setCarouselIndex((i) => Math.min(verseSlides.length - 1, i + 1))}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-current/20 disabled:opacity-40 cursor-pointer"
                        >
                          Próximo <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Verse-by-Verse, Compare, and Study Modes (respects versesPerSlide pagination) */
                  <div className="space-y-4">
                  <div className={densityStyle.gap}>
                    {(versesPerSlide > 0 && activeSlide ? activeSlide.items : verses.map((text, idx) => ({ num: idx + 1, text }))).map(({ num: vNum, text: vText }) => {
                      const idx = vNum - 1;
                      const vKey = `${activeChapterId}:${vNum}`;
                      const hl = state.highlights.find((h) => h.key === vKey);
                      const isFav = state.favorites.some((f) => f.key === vKey);
                      const vBookmark = bookmarks.find((bm) => bm.chapterId === activeChapterId && bm.verseNumber === vNum);
                      const vNotes = chapterNotes.filter((n) => n.verseNumber === vNum);
                      const menuOpen = activeVerseMenu === vNum;
                      const isPulsed = pulsedVerse === vNum;

                      return (
                        <div
                          key={vNum}
                          id={`bible-verse-${activeChapterId}-${vNum}`}
                          data-bible-chapter={activeChapterId}
                          data-bible-verse-num={vNum}
                          className={`rounded-xl px-3 py-2 transition-[background-color,box-shadow] duration-200 ${
                            hl ? HIGHLIGHT_CLASS[hl.color] : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.025]'
                          } ${
                            menuOpen
                              ? 'ring-2 ring-inset ring-gold-500/80 dark:ring-gold-400/75 bg-gold-50/45 dark:bg-gold-500/10'
                              : isPulsed
                              ? 'animate-verse-pulse'
                              : ''
                          }`}
                        >
                          <div className={`grid gap-4 ${viewMode === 'comparar' ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => {
                                setActiveVerseMenu(menuOpen ? null : vNum);
                                onUpdateReadingPosition?.(activeChapterId, vNum);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setActiveVerseMenu(menuOpen ? null : vNum);
                                  onUpdateReadingPosition?.(activeChapterId, vNum);
                                }
                              }}
                              className={`text-left font-editorial ${FONT_CLASS[state.preferences.fontSize]} ${densityStyle.line} hover:opacity-90 transition-opacity cursor-pointer`}
                            >
                              <sup className="font-mono text-xs font-semibold text-gold-700 dark:text-gold-300 mr-2 tabular-nums">
                                {vNum}
                              </sup>
                              <RichBibleText
                                text={vText}
                                translation={translation}
                                enableScripture={false}
                                enableGlossary
                                enableEntities
                                enableOriginalWords
                              />
                              {vBookmark && (
                                <Flag className="inline w-3.5 h-3.5 ml-1.5 text-gold-600 dark:text-gold-300 fill-current" aria-label="Versículo marcado" />
                              )}
                              {isFav && (
                                <Bookmark className="inline w-3.5 h-3.5 ml-1.5 text-gold-600 dark:text-gold-300 fill-current" />
                              )}
                            </div>

                            {viewMode === 'comparar' && (
                              <div className={`font-editorial ${FONT_CLASS[state.preferences.fontSize]} ${densityStyle.line} opacity-85 md:border-l md:border-current/15 md:pl-4`}>
                                <sup className="font-mono text-xs opacity-60 mr-2 tabular-nums">{vNum}</sup>
                                {compareVerses[idx] ?? '—'}
                              </div>
                            )}
                          </div>

                          {vNotes.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {vNotes.map((n) => (
                                <div key={n.id} className="text-xs bg-black/[0.03] dark:bg-white/[0.05] border border-current/10 rounded-lg px-3 py-2 flex items-start justify-between gap-2">
                                  <div>
                                    <span className="font-semibold">Nota</span>
                                    {n.theme && <span className="opacity-70"> · {n.theme}</span>}
                                    <p className="mt-0.5">{n.text}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteNote(n.id)}
                                    className="opacity-60 hover:text-rose-600 cursor-pointer"
                                    aria-label="Excluir anotação"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {versesPerSlide > 0 && verseSlides.length > 1 && (
                    <div className="flex items-center justify-between pt-2 border-t border-current/10 text-xs">
                      <button
                        type="button"
                        disabled={safeSlideIdx === 0}
                        onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-current/20 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Anterior
                      </button>
                      <span className="font-mono tabular-nums opacity-70">
                        {safeSlideIdx + 1}/{verseSlides.length}
                      </span>
                      <button
                        type="button"
                        disabled={safeSlideIdx >= verseSlides.length - 1}
                        onClick={() => setCarouselIndex((i) => Math.min(verseSlides.length - 1, i + 1))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-current/20 disabled:opacity-40 cursor-pointer"
                      >
                        Próximo <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  </div>
                )}

                {/* Progress bar showing verses visited for chapter completion gating */}
                {verses.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-[11px] opacity-75">
                      <span>
                        {needsFreshDailyRead
                          ? 'Leitura completa da tarefa de hoje'
                          : 'Progresso de leitura do capítulo'}
                      </span>
                      <span className="font-mono tabular-nums font-semibold">
                        {chapterAlreadySatisfied
                          ? `${verses.length}/${verses.length}`
                          : `${visitedCount}/${verses.length}`}{' '}
                        versículos
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-current/10 overflow-hidden">
                      <div
                        className={`h-full w-full rounded-full transition-transform duration-300 ease-out origin-left ${
                          chapterAlreadySatisfied || allVersesVisited ? 'bg-emerald-500' : 'bg-gold-500'
                        }`}
                        style={{
                          transform: `scaleX(${
                            chapterAlreadySatisfied
                              ? 1
                              : Math.max(0.02, Math.min(1, visitedCount / Math.max(1, verses.length)))
                          })`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Chapter Footer with Navigation Arrows & Gated Mark Read */}
                <footer className="pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!prevChapterId}
                      onClick={() => prevChapterId && onSelectChapter(prevChapterId)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-current/15 bg-black/[0.02] dark:bg-white/[0.03] text-xs font-semibold hover:border-gold-400/70 hover:bg-gold-50/40 dark:hover:bg-white/[0.07] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 opacity-75" />
                      <span>Cap. anterior</span>
                    </button>
                    <button
                      type="button"
                      disabled={!nextChapterId}
                      onClick={() => nextChapterId && onSelectChapter(nextChapterId)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-current/15 bg-black/[0.02] dark:bg-white/[0.03] text-xs font-semibold hover:border-gold-400/70 hover:bg-gold-50/40 dark:hover:bg-white/[0.07] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <span>Próximo cap.</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-75" />
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="mark-chapter-read-btn"
                    disabled={chapterAlreadySatisfied || !allVersesVisited}
                    onClick={() => {
                      if (!chapterAlreadySatisfied && allVersesVisited) {
                        onMarkChapterRead(activeChapterId, effectiveVisitedVerses, verses.length);
                      }
                    }}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      chapterAlreadySatisfied
                        ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200 cursor-default'
                        : allVersesVisited
                        ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 hover:opacity-95 cursor-pointer'
                        : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {chapterAlreadySatisfied
                      ? 'Capítulo lido (+10 XP registrado)'
                      : allVersesVisited
                      ? needsFreshDailyRead
                        ? 'Concluir leitura de hoje (+10 XP) →'
                        : 'Marcar como lido (+10 XP) →'
                      : `Leia todos os versículos (${visitedCount}/${verses.length})`}
                  </button>
                </footer>
                {chapterPlaces.length > 0 && onOpenAtlasPlace && (
                  <div className="pt-3 border-t border-current/10 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] opacity-70 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                      Locais no Atlas:
                    </span>
                    {chapterPlaces.slice(0, 4).map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => onOpenAtlasPlace(loc.id)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-gold-50 dark:bg-gold-500/15 text-navy-900 dark:text-gold-200 border border-gold-300/70 dark:border-gold-500/30 hover:opacity-90 cursor-pointer"
                      >
                        {loc.name} →
                      </button>
                    ))}
                  </div>
                )}
              </article>

              {/* Guided Next Step nudge after reading */}
              {isRead && (
                <div className="bg-[#0C1829] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="text-xs text-gold-300 font-medium">Próximo passo sugerido</div>
                    <div className="font-editorial text-lg font-semibold">
                      Que tal testar o que você absorveu de {book.name} {chapter}?
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {nextChapterId && (
                      <button
                        type="button"
                        onClick={() => onSelectChapter(nextChapterId)}
                        className="px-4 py-2 rounded-lg border border-white/25 text-xs font-medium hover:bg-white/10"
                      >
                        Avançar capítulo →
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenModule('quizzes')}
                      className="px-4 py-2 rounded-lg bg-gold-400 text-navy-950 text-xs font-semibold hover:bg-gold-300"
                    >
                      Fazer quiz adaptativo →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Study Side Rail */}
            {showSideRail && (
              <aside className="lg:col-span-4 space-y-5">
                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                  <h3 className="font-editorial text-lg font-semibold">Estudar esta passagem</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Toque em qualquer versículo para destacar, favoritar ou anotar.
                  </p>
                  <div className="space-y-2 pt-1">
                    {studyLink && (
                      <button
                        type="button"
                        onClick={() => onOpenModule('escola', studyLink.unitId)}
                        className="w-full text-left px-4 py-3 rounded-xl bg-gold-50 dark:bg-gold-500/15 border border-gold-300 dark:border-gold-500/40 flex items-center justify-between gap-2 text-sm font-semibold text-navy-900 dark:text-gold-200"
                      >
                        <span className="flex items-center gap-2.5">
                          <GraduationCap className="w-4 h-4 shrink-0" />
                          {studyLink.label}
                        </span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenModule('laboratorio')}
                      className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-between gap-2 text-sm font-medium"
                    >
                      <span className="flex items-center gap-2.5">
                        <FlaskConical className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                        Laboratório Bíblico
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartSermonFromPassage(`${book.name} ${chapter}`, book.group)}
                      className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-between gap-2 text-sm font-medium cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <ScrollText className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                        Criar sermão desta passagem
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                    {chapterPlaces.length > 0 && onOpenAtlasPlace && (
                      <button
                        type="button"
                        onClick={() => onOpenAtlasPlace(chapterPlaces[0].id)}
                        className="w-full text-left px-4 py-3 rounded-xl border border-gold-300/70 dark:border-gold-500/30 bg-gold-50/70 dark:bg-gold-500/10 hover:opacity-90 flex items-center justify-between gap-2 text-sm font-medium cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <MapPin className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                          Ver {chapterPlaces[0].name} no Atlas
                        </span>
                        <ArrowRight className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Book Chapters Jump */}
                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-lg font-semibold">Capítulos de {book.name}</h3>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">{book.chaptersCount}</span>
                  </div>
                  <div className="grid grid-cols-4 min-[380px]:grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-60 overflow-y-auto pr-1">
                    {Array.from({ length: book.chaptersCount }, (_, i) => i + 1).map((c) => {
                      const cId = `${book.id}-${c}`;
                      const active = c === chapter;
                      const done = state.readChapterIds.includes(cId);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => onSelectChapter(cId)}
                          className={`py-2 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors ${
                            active
                              ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                              : done
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                              : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB: 66 LIVROS ==================== */}
      {subTab === 'livros' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Todos os 66 livros completos (39 AT + 27 NT) disponíveis para leitura integral. Clique em um livro para escolher o capítulo.
            </p>
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-white/10 rounded-lg">
              {(['TODOS', 'NT', 'AT'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTestamentFilter(f)}
                  className={`px-3 py-1 rounded text-xs font-medium ${
                    testamentFilter === f ? 'bg-white dark:bg-navy-900 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f === 'TODOS' ? 'Todos (66)' : f === 'NT' ? 'Novo — Recomendado (27)' : 'Antigo (39)'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filteredBooks.map((b) => {
              const isGospel = ['mat', 'mrk', 'luk', 'jhn'].includes(b.id);
              const isExpanded = expandedBookId === b.id;
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border transition-colors ${
                    isExpanded
                      ? 'col-span-2 sm:col-span-3 md:col-span-4 lg:col-span-6 bg-white dark:bg-[#111C30] border-gold-500 p-4 space-y-3'
                      : isGospel
                      ? 'bg-gold-50/60 dark:bg-gold-500/10 border-gold-300 dark:border-gold-500/40'
                      : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedBookId(isExpanded ? null : b.id)}
                    className="w-full text-left p-3.5"
                  >
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {b.abbrev} · {b.chaptersCount} cap.
                    </div>
                    <div className="font-semibold text-sm mt-0.5 leading-snug break-words">{b.name}</div>
                    <div className="text-[11px] mt-1 text-gold-700 dark:text-gold-300">
                      {isGospel ? 'Evangelho · Recomendado' : b.group}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-3.5 pb-2 space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Escolha o capítulo de <strong>{b.name}</strong>:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from({ length: b.chaptersCount }, (_, i) => i + 1).map((c) => {
                          const cId = `${b.id}-${c}`;
                          const done = state.readChapterIds.includes(cId);
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => {
                                onSelectChapter(cId);
                                setSubTab('ler');
                              }}
                              className={`w-10 h-9 rounded-lg font-mono text-xs tabular-nums font-medium border transition-colors ${
                                done
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'border-slate-200 dark:border-slate-700 hover:bg-navy-900 hover:text-white dark:hover:bg-gold-400 dark:hover:text-navy-950'
                              }`}
                            >
                              {c}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB: TODAS AS 21 TRADUÇÕES ==================== */}
      {subTab === 'traducoes' && (
        <div className="space-y-5">
          <div>
            <h2 className="font-editorial text-2xl font-semibold">Todas as 21 traduções em português</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Todas as 21 traduções (com <strong>KJA</strong> como padrão) são carregadas exclusivamente de base bíblica externa (jsDelivr / GitHub) e salvas no navegador via IndexedDB após o primeiro acesso.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ALL_TRANSLATIONS.map((tr) => {
              const isCached = cachedIds.includes(tr.id);
              const isActive = translation === tr.id;
              const isDownloading = downloadingId === tr.id;
              return (
                <div
                  key={tr.id}
                  className={`bg-white dark:bg-[#111C30] border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                    isActive ? 'border-gold-500' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-navy-900 dark:text-gold-300">{tr.short}</span>
                      <span className={isCached ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''}>
                        {isCached ? 'Salva no aparelho' : 'Base externa'}
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg font-semibold leading-snug">{tr.label}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{tr.description}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      {tr.style} · {tr.recommendedFor}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {isCached ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSetTranslation(tr.id);
                          setSubTab('ler');
                        }}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-semibold ${
                          isActive
                            ? 'bg-gold-50 text-gold-800 dark:bg-gold-500/20 dark:text-gold-200'
                            : 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
                        }`}
                      >
                        {isActive ? 'Tradução em uso' : 'Usar na leitura →'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isDownloading}
                        onClick={() => handleDownloadTranslation(tr.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-60"
                      >
                        {isDownloading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Baixando...
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            Salvar texto em cache local
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB: PESQUISA EM TODA A BÍBLIA ==================== */}
      {subTab === 'buscar' && (
        <div className="space-y-5 max-w-4xl">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Pesquise em todos os 66 livros (ex.: água viva, amor, João 3:16)..."
                aria-label="Pesquisar na Bíblia completa"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-sm"
              />
            </div>
            <select
              aria-label="Escopo da busca"
              value={searchScope}
              onChange={(e) => setSearchScope(e.target.value)}
              className="px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C30] text-sm"
            >
              <option value="all">Toda a Bíblia (66 livros)</option>
              <option value="NT">Novo Testamento (27)</option>
              <option value="AT">Antigo Testamento (39)</option>
              <option value="BOOK">Apenas em {book.name}</option>
            </select>
          </div>

          {query.trim() === '' ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              A busca ignora acentos e percorre os <strong>31.000+ versículos</strong> da tradução <strong>{primaryMeta.short}</strong> em milissegundos.
            </p>
          ) : searchHits.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Nenhum versículo encontrado para “{query}” neste escopo.
            </p>
          ) : (
            <div className="space-y-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Mostrando {searchHits.length} resultado(s) em <strong>{primaryMeta.short}</strong>:
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {searchHits.map((hit) => (
                  <button
                    key={`${hit.chapterId}-${hit.verseNumber}`}
                    type="button"
                    onClick={() => {
                      onSelectChapter(hit.chapterId);
                      setSubTab('ler');
                    }}
                    className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors space-y-1"
                  >
                    <div className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                      {hit.reference} · {hit.testament}
                    </div>
                    <p className="font-editorial text-base">{hit.text}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB: SALVOS ==================== */}
      {subTab === 'salvos' && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
              <Flag className="w-4 h-4 text-gold-600" />
              Marcadores ({bookmarks.length})
            </h2>
            {bookmarks.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Toque em qualquer versículo na leitura para inserir um marcador colorido e voltar direto ao ponto salvo.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {bookmarks.map((bm) => (
                  <li key={bm.id} className="py-3 flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => jumpToChapterVerse(bm.chapterId, bm.verseNumber)}
                        className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline flex items-center gap-1.5 cursor-pointer"
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            bm.color === 'gold'
                              ? 'bg-gold-400'
                              : bm.color === 'navy'
                              ? 'bg-navy-600'
                              : bm.color === 'emerald'
                              ? 'bg-emerald-500'
                              : 'bg-rose-500'
                          }`}
                        />
                        {bm.reference} →
                      </button>
                      {bm.label && (
                        <div className="text-[11px] font-medium text-navy-900 dark:text-slate-200">
                          {bm.label}
                        </div>
                      )}
                      <p className="font-editorial text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {bm.excerpt}
                      </p>
                    </div>
                    {onDeleteBookmark && (
                      <button
                        type="button"
                        onClick={() => onDeleteBookmark(bm.id)}
                        className="text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                        aria-label={`Remover marcador de ${bm.reference}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-gold-600" />
              Favoritos ({state.favorites.length})
            </h2>
            {state.favorites.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Toque em qualquer versículo na aba Leitura para salvar aqui.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {state.favorites.map((f) => (
                  <li key={f.key} className="py-3 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChapter(f.chapterId);
                        setSubTab('ler');
                      }}
                      className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline"
                    >
                      {f.reference} →
                    </button>
                    <p className="font-editorial text-sm">{f.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-gold-600" />
              Anotações pessoais ({state.notes.length})
            </h2>
            {state.notes.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Suas notas por versículo e tema aparecerão aqui.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {state.notes.map((n) => (
                  <li key={n.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectChapter(n.chapterId);
                          setSubTab('ler');
                        }}
                        className="text-xs font-semibold text-navy-800 dark:text-gold-300 hover:underline"
                      >
                        {n.reference}{n.theme ? ` · ${n.theme}` : ''}
                      </button>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{n.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      className="text-slate-400 hover:text-rose-600"
                      aria-label={`Excluir anotação de ${n.reference}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB: PLANOS ==================== */}
      {subTab === 'planos' && (
        <div className="grid md:grid-cols-3 gap-5">
          {CURATED_READING_PLANS.map((plan) => {
            const doneCount = plan.chapters.filter((id) => state.readChapterIds.includes(id)).length;
            return (
              <div
                key={plan.id}
                className={`bg-white dark:bg-[#111C30] border rounded-2xl p-6 flex flex-col justify-between gap-4 ${
                  plan.recommended ? 'border-gold-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {plan.recommended ? 'Recomendado · ' : ''}{plan.duration} · {doneCount}/{plan.chapters.length} lidos
                  </div>
                  <h3 className="font-editorial text-xl font-semibold">{plan.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{plan.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapter(plan.chapters[0]);
                    setSubTab('ler');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Abrir plano →
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== MODAL: SELETOR DE TRADUÇÃO (ZERO OVERFLOW) ==================== */}
      {translationPickerTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setTranslationPickerTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Escolher tradução da Bíblia"
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg max-h-[85vh] bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-700 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              <header className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-editorial text-xl font-semibold">
                    {translationPickerTarget === 'primary' ? 'Escolher tradução' : 'Tradução para comparar'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {ALL_TRANSLATIONS.length} traduções · {cachedIds.length} salvas no aparelho
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTranslationPickerTarget(null)}
                  aria-label="Fechar seletor de tradução"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              <div className="shrink-0 px-5 pt-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={translationQuery}
                    onChange={(e) => setTranslationQuery(e.target.value)}
                    placeholder="Buscar sigla ou nome (ex.: KJA, NVI, ARA)..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {ALL_TRANSLATIONS.filter((t) => {
                  const q = translationQuery.trim().toLowerCase();
                  if (!q) return true;
                  return `${t.short} ${t.label} ${t.style}`.toLowerCase().includes(q);
                }).map((tr) => {
                  const isCached = cachedIds.includes(tr.id);
                  const isSelected =
                    translationPickerTarget === 'primary'
                      ? translation === tr.id
                      : secondTranslation === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => {
                        if (translationPickerTarget === 'primary') {
                          onSetTranslation(tr.id);
                        } else {
                          setSecondTranslation(tr.id);
                        }
                        setTranslationPickerTarget(null);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                        isSelected
                          ? 'bg-gold-50 dark:bg-gold-500/15 border-gold-400'
                          : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          <span className="font-mono text-gold-700 dark:text-gold-300 mr-1.5">{tr.short}</span>
                          <span>{tr.label}</span>
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                            isCached
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                          }`}
                        >
                          {isCached ? 'Em cache' : 'Externa'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {tr.style} · {tr.recommendedFor}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ==================== MODAL: MARCADORES SALVOS ==================== */}
      {bookmarksModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setBookmarksModalOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Seus marcadores da Bíblia"
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg max-h-[85vh] bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-700 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              <header className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
                    <Flag className="w-4 h-4 text-gold-500" />
                    Marcadores ({bookmarks.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Retome exatamente o versículo onde você parou.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookmarksModalOpen(false)}
                  aria-label="Fechar marcadores"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              <div className="shrink-0 flex flex-wrap gap-1.5 px-5 py-3 border-b border-slate-100 dark:border-slate-800">
                {([
                  { id: 'all' as const, label: 'Todos' },
                  { id: 'gold' as const, label: 'Dourado' },
                  { id: 'navy' as const, label: 'Azul' },
                  { id: 'emerald' as const, label: 'Verde' },
                  { id: 'rose' as const, label: 'Rosa' },
                ]).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBookmarkFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      bookmarkFilter === f.id
                        ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-900 dark:border-gold-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {bookmarks.filter((b) => bookmarkFilter === 'all' || b.color === bookmarkFilter).length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                    Nenhum marcador salvo ainda. Toque em qualquer versículo na leitura para inserir um marcador colorido.
                  </p>
                ) : (
                  bookmarks
                    .filter((b) => bookmarkFilter === 'all' || b.color === bookmarkFilter)
                    .map((bm) => (
                      <div
                        key={bm.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => jumpToChapterVerse(bm.chapterId, bm.verseNumber)}
                          className="text-left space-y-1 flex-1 min-w-0 cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-gold-700 dark:text-gold-300">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                bm.color === 'gold'
                                  ? 'bg-gold-400'
                                  : bm.color === 'navy'
                                  ? 'bg-navy-600'
                                  : bm.color === 'emerald'
                                  ? 'bg-emerald-500'
                                  : 'bg-rose-500'
                              }`}
                            />
                            <span>{bm.reference}</span>
                            {bm.label && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                                {bm.label}
                              </span>
                            )}
                          </div>
                          <p className="font-editorial text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {bm.excerpt}
                          </p>
                        </button>
                        {onDeleteBookmark && (
                          <button
                            type="button"
                            onClick={() => onDeleteBookmark(bm.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                            aria-label={`Remover marcador de ${bm.reference}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ==================== MODAL: AÇÕES DO VERSÍCULO (SEM EMPURRAR A LEITURA) ==================== */}
      {activeVerseMenu !== null &&
        verses[activeVerseMenu - 1] &&
        typeof document !== 'undefined' &&
        (() => {
          const vNum = activeVerseMenu;
          const vText = verses[vNum - 1];
          const vKey = `${activeChapterId}:${vNum}`;
          const hl = state.highlights.find((h) => h.key === vKey);
          const isFav = state.favorites.some((f) => f.key === vKey);
          const vBookmark = bookmarks.find((bm) => bm.chapterId === activeChapterId && bm.verseNumber === vNum);
          const vNotes = chapterNotes.filter((n) => n.verseNumber === vNum);

          return createPortal(
            <div
              className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-teolearn-backdrop"
              onClick={() => setActiveVerseMenu(null)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`Ações para ${book.name} ${chapter}:${vNum}`}
                onClick={(e) => e.stopPropagation()}
                className="w-full sm:max-w-lg max-h-[85vh] bg-white dark:bg-[#0F1B2E] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-teolearn-modal"
              >
                <header className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                  <div className="min-w-0">
                    <div className="font-editorial text-lg font-semibold">
                      {book.name} {chapter}:{vNum}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {primaryMeta.short} · “{vText}”
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveVerseMenu(null)}
                    aria-label="Fechar ações do versículo"
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </header>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleFavorite(activeChapterId, vNum, `${book.name} ${chapter}:${vNum}`, vText)
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          isFav
                            ? 'bg-gold-500 text-navy-950 border-gold-500'
                            : 'border-slate-300 dark:border-slate-600 hover:border-gold-400'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        {isFav ? 'Favoritado' : 'Favoritar'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const shareText = `“${vText}” — ${book.name} ${chapter}:${vNum} (${primaryMeta.short})`;
                          navigator.clipboard?.writeText(shareText).catch(() => {});
                          setCopiedVerseNum(vNum);
                          setTimeout(() => setCopiedVerseNum((cur) => (cur === vNum ? null : cur)), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 hover:border-gold-400 transition-colors cursor-pointer"
                      >
                        {copiedVerseNum === vNum ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>

                      <ShareStudyButton
                        variant="outline"
                        label="Compartilhar"
                        className="!min-h-[32px] !py-1.5 !px-3 !rounded-lg"
                        input={{
                          origin: 'biblia',
                          kicker: primaryMeta.short,
                          quote: vText,
                          reference: `${book.name} ${chapter}:${vNum} (${primaryMeta.short})`,
                        }}
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Highlighter className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
                      {(['gold', 'navy', 'emerald', 'rose'] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => onSetHighlight(vKey, hl?.color === c ? null : c)}
                          className={`w-6 h-6 rounded-full border cursor-pointer transition-transform ${
                            c === 'gold'
                              ? 'bg-gold-300 border-gold-500'
                              : c === 'navy'
                              ? 'bg-navy-300 border-navy-600'
                              : c === 'emerald'
                              ? 'bg-emerald-300 border-emerald-600'
                              : 'bg-rose-300 border-rose-600'
                          } ${hl?.color === c ? 'ring-2 ring-offset-1 ring-slate-700 dark:ring-gold-300 scale-110' : ''}`}
                          aria-label={`Destacar versículo com cor ${c}`}
                        />
                      ))}
                      {hl && (
                        <button
                          type="button"
                          onClick={() => onSetHighlight(vKey, null)}
                          className="ml-1 text-[11px] text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          Limpar
                        </button>
                      )}
                    </div>
                  </div>

                  {onAddBookmark && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                          <Flag className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                          {vBookmark ? `Marcado${vBookmark.label ? `: ${vBookmark.label}` : ''}` : 'Marcador de leitura'}
                        </span>
                        <div className="flex items-center gap-1">
                          {(['gold', 'navy', 'emerald', 'rose'] as const).map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setBookmarkColor(c)}
                              aria-label={`Cor do marcador ${c}`}
                              className={`w-5 h-5 rounded-full border cursor-pointer ${
                                c === 'gold'
                                  ? 'bg-gold-400 border-gold-600'
                                  : c === 'navy'
                                  ? 'bg-navy-600 border-navy-800'
                                  : c === 'emerald'
                                  ? 'bg-emerald-400 border-emerald-600'
                                  : 'bg-rose-400 border-rose-600'
                              } ${bookmarkColor === c ? 'ring-2 ring-offset-1 ring-slate-700 dark:ring-gold-300' : ''}`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={bookmarkLabel}
                          onChange={(e) => setBookmarkLabel(e.target.value)}
                          placeholder="Etiqueta (ex.: Promessa, Revisar)"
                          className="flex-1 min-w-0 w-full sm:w-auto sm:min-w-[160px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#111C30] text-xs"
                        />
                        {vBookmark && onDeleteBookmark ? (
                          <button
                            type="button"
                            onClick={() => onDeleteBookmark(vBookmark.id)}
                            className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                          >
                            Remover
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSaveBookmark(vNum, vText)}
                            className="px-3 py-1.5 rounded-lg bg-gold-400 hover:bg-gold-300 text-navy-950 text-xs font-semibold cursor-pointer"
                          >
                            Marcar
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {vNotes.length > 0 && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Suas anotações neste versículo ({vNotes.length})
                      </div>
                      {vNotes.map((n) => (
                        <div
                          key={n.id}
                          className="text-xs bg-slate-50 dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            {n.theme && <span className="font-semibold text-gold-700 dark:text-gold-300">{n.theme} · </span>}
                            <span>{n.text}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(n.id)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                            aria-label="Excluir anotação"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <input
                      type="text"
                      value={noteTheme}
                      onChange={(e) => setNoteTheme(e.target.value)}
                      placeholder="Tema opcional (ex.: Graça, Fé)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#111C30] text-xs"
                    />
                    <textarea
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      rows={2}
                      placeholder="Escreva sua anotação pessoal..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#111C30] text-xs"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveVerseMenu(null);
                          onStartSermonFromPassage(`${book.name} ${chapter}:${vNum}`, noteTheme || book.group);
                        }}
                        className="text-xs text-navy-700 dark:text-gold-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ScrollText className="w-3.5 h-3.5" />
                        Levar para sermão
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveNote(vNum)}
                        className="px-4 py-2 rounded-lg bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                      >
                        Salvar nota
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          );
        })()}

      {/* ==================== MODAL: PULAR DIRETO PARA VERSÍCULO ==================== */}
      {versePickerOpen &&
        verses.length > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-teolearn-backdrop"
            onClick={() => setVersePickerOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Ir para versículo em ${book.name} ${chapter}`}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md max-h-[84dvh] bg-white dark:bg-[#0F1B2E] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-teolearn-modal"
            >
              <header className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-editorial text-lg font-semibold">
                    {book.name} {chapter}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Escolha o versículo ({verses.length} no capítulo)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVersePickerOpen(false)}
                  aria-label="Fechar seletor de versículo"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-5 min-[380px]:grid-cols-6 sm:grid-cols-7 gap-2">
                  {verses.map((_, i) => {
                    const vNum = i + 1;
                    const isCurrent =
                      activeSlide && vNum >= activeSlide.startNum && vNum <= activeSlide.endNum;
                    const hasMark =
                      state.highlights.some((h) => h.key === `${activeChapterId}:${vNum}`) ||
                      bookmarks.some((bm) => bm.chapterId === activeChapterId && bm.verseNumber === vNum);
                    return (
                      <button
                        key={vNum}
                        type="button"
                        onClick={() => {
                          setVersePickerOpen(false);
                          setPendingJumpVerse(vNum);
                          onUpdateReadingPosition?.(activeChapterId, vNum);
                        }}
                        className={`h-10 rounded-xl font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                            : hasMark
                            ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-900 dark:text-gold-200 border border-gold-300 dark:border-gold-500/40'
                            : 'bg-slate-50 dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400'
                        }`}
                      >
                        {vNum}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <BibleGospelsIntroModal
        open={showGospelsIntro}
        onClose={handleCloseGospelsIntro}
        onOpenSecondaryGuide={handleOpenSecondaryFavoritesGuide}
      />

      <SchoolFavoritesIntroModal
        open={showFavoritesGuide}
        onClose={handleCloseFavoritesGuide}
      />
    </div>
  );
};
