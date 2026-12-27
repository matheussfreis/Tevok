import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Calendar, CheckCircle2, Clock, Compass, GraduationCap, Languages, MapPin, Search, SlidersHorizontal, Sparkles, Tag, Users } from 'lucide-react';
import { BOOKS_INFO, BookStudyInfo } from '../data/booksData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { OT_TOTAL_STUDIES } from '../data/otStudies';
import { getPlacesForBook } from '../engine/bibleLocationMap';
import { TranslationId } from '../types/teolearn';
import { getRelatedStudiesForBook, resolveTermByIdOrName } from '../utils/bibleCrossRefs';
import type { StudyRewardRequest } from '../utils/studyXp';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';

interface BooksModuleProps {
  studiedBookIds: string[];
  rewardedActionIds?: string[];
  initialBookId?: string | null;
  initialStudyId?: string | null;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  onBack: () => void;
  onMarkStudied: (book: BookStudyInfo) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenCharacter?: (charId: string) => void;
  onOpenTerm?: (termIdOrName: string) => void;
  onOpenATSchool?: (bookId?: string) => void;
  onOpenNTSchool?: (bookId?: string) => void;
}

type BookDetailTab = 'visao' | 'cristo' | 'leitura' | 'mapa';

export const BooksModule: React.FC<BooksModuleProps> = ({
  studiedBookIds,
  initialBookId,
  initialStudyId,
  translation = 'kja',
  glossaryPopovers = true,
  scripturePopovers = true,
  onBack,
  onMarkStudied,
  onOpenBibleChapter,
  onOpenAtlasPlace,
  onOpenCharacter,
  onOpenTerm,
  onOpenATSchool,
  onOpenNTSchool,
}) => {
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'NT' | 'AT'>('NT');
  const [groupFilter, setGroupFilter] = useState<string>('Todos');
  const [query, setQuery] = useState('');
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [detailTab, setDetailTab] = useState<BookDetailTab>('visao');
  const [showFilters, setShowFilters] = useState(false);

  const studiedSet = useMemo(() => new Set(studiedBookIds), [studiedBookIds]);

  const groups = useMemo(() => {
    const base =
      testamentFilter === 'ALL'
        ? BOOKS_INFO
        : BOOKS_INFO.filter((b) => b.testament === testamentFilter);
    return ['Todos', ...Array.from(new Set(base.map((b) => b.group)))];
  }, [testamentFilter]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BOOKS_INFO.filter((b) => {
      if (testamentFilter !== 'ALL' && b.testament !== testamentFilter) return false;
      if (groupFilter !== 'Todos' && b.group !== groupFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.group.toLowerCase().includes(q) ||
        b.mainTheme.toLowerCase().includes(q)
      );
    });
  }, [testamentFilter, groupFilter, query]);

  // Handle cross-module deep link directly to a panoramic book card (redirecting study deep links to Escola AT)
  useEffect(() => {
    if (!initialBookId) return;
    const targetBook = BOOKS_INFO.find((b) => b.id === initialBookId);
    if (!targetBook) return;
    if (initialStudyId && targetBook.testament === 'AT' && onOpenATSchool) {
      onOpenATSchool(targetBook.id);
      return;
    }
    setTestamentFilter(targetBook.testament);
    setGroupFilter('Todos');
    setQuery('');
    const listInTestament = BOOKS_INFO.filter((b) => b.testament === targetBook.testament);
    const idx = listInTestament.findIndex((b) => b.id === targetBook.id);
    if (idx >= 0) setCarouselIdx(idx);
    setDetailTab('visao');
  }, [initialBookId, initialStudyId, onOpenATSchool]);

  const ntStudiedCount = BOOKS_INFO.filter((b) => b.testament === 'NT' && studiedSet.has(b.id)).length;
  const atStudiedCount = BOOKS_INFO.filter((b) => b.testament === 'AT' && studiedSet.has(b.id)).length;

  const findCharacterIdByName = (name: string): string | undefined => {
    const norm = name.toLowerCase().trim();
    return BIBLICAL_CHARACTERS.find((c) => c.name.toLowerCase() === norm || c.name.toLowerCase().includes(norm))?.id;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">Livros da Bíblia</h1>
          <InfoPopover
            title="Visão panorâmica dos 66 livros"
            body={`Resumo editorial dos 39 livros do AT (${atStudiedCount}/39) e 27 livros do NT (${ntStudiedCount}/27): autoria, data, estrutura, propósito e conexões. Para estudos guiados passo a passo (${OT_TOTAL_STUDIES} no AT e 216 no NT), use as Escolas Bíblicas AT e NT.`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-white/10 rounded-xl p-1">
            {([
              { id: 'NT' as const, label: 'NT (27)' },
              { id: 'AT' as const, label: 'AT (39)' },
              { id: 'ALL' as const, label: 'Todos' },
            ]).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTestamentFilter(tab.id);
                  setGroupFilter('Todos');
                  setCarouselIdx(0);
                  setDetailTab('visao');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  testamentFilter === tab.id
                    ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Filtrar grupo literário"
            title="Filtrar por grupo"
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              showFilters || groupFilter !== 'Todos'
                ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCarouselIdx(0);
          }}
          placeholder="Buscar livro ou estudo (ex.: Gênesis, Isaías, Aliança, Salmos, Filipenses...)"
          aria-label="Buscar livro bíblico ou estudo"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-sm"
        />
      </div>

      {/* Collapsible Filters */}
      {showFilters && (
        <div className="bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2.5 shadow-sm animate-pop-in">
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: 'NT' as const, label: 'NT (27)' },
              { id: 'AT' as const, label: 'AT (39)' },
              { id: 'ALL' as const, label: 'Todos (66)' },
            ]).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTestamentFilter(tab.id);
                  setGroupFilter('Todos');
                  setCarouselIdx(0);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  testamentFilter === tab.id
                    ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => {
                  setGroupFilter(grp);
                  setCarouselIdx(0);
                  setShowFilters(false);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  groupFilter === grp
                    ? 'bg-gold-400 text-navy-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Swipeable Book Study Carousel */}
      {filteredBooks.length === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
          Nenhum livro ou estudo encontrado para “{query}”.
        </div>
      ) : (
      <ArrowCarousel
        items={filteredBooks}
        controlledIndex={carouselIdx}
        onIndexChange={setCarouselIdx}
        ariaLabel="Livros da Bíblia"
        hideHeader
        renderItem={(book) => {
          const isStudied = studiedSet.has(book.id);
          const places = getPlacesForBook(book.id);
          const bookStudies = book.testament === 'AT' ? getRelatedStudiesForBook(book.id) : [];
          const activeTab: BookDetailTab = detailTab;
          return (
            <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                    <span>{book.testament === 'NT' ? 'Novo Testamento' : 'Antigo Testamento'}</span>
                    <span>·</span>
                    <span>{book.group}</span>
                    <span>·</span>
                    <span className="font-mono">{book.chaptersCount} capítulos</span>
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold flex flex-wrap items-center gap-2">
                    <span>{book.name}</span>
                    {book.comingSoon && (
                      <span className="text-[11px] font-sans font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                        Estudo guiado em breve
                      </span>
                    )}
                    {isStudied && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                  </h2>
                  {book.nameMeaning && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Significado do nome: <span className="text-slate-700 dark:text-slate-200">{book.nameMeaning}</span>
                    </p>
                  )}
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichBibleText
                      text={book.mainTheme}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {onOpenBibleChapter && (
                    <button
                      type="button"
                      onClick={() => onOpenBibleChapter(`${book.id}-1`)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Abrir {book.name} 1
                    </button>
                  )}
                  {onOpenAtlasPlace && places.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenAtlasPlace(places[0].id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gold-300/70 dark:border-gold-500/30 bg-gold-50/70 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                      Atlas: {places[0].name}
                    </button>
                  )}
                </div>
              </header>

              {/* Detail Tabs inside each Book Card (panoramic role) */}
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
                {([
                  { id: 'visao' as const, label: 'Visão Geral' },
                  { id: 'cristo' as const, label: 'Cristo & Mensagem' },
                  { id: 'leitura' as const, label: 'Guia & Curiosidade' },
                  { id: 'mapa' as const, label: 'Temas & Personagens' },
                ]).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDetailTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      activeTab === t.id
                        ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-gold-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {activeTab === 'visao' && (
                <div className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Users className="w-3 h-3" /> Quem escreveu
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        <RichBibleText
                          text={book.author}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Quando e gênero
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        {book.dateWritten} · {book.genre}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Languages className="w-3 h-3" /> Idioma original & público
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        {book.originalLanguage ? `${book.originalLanguage} — ` : ''}
                        {book.audience}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-slate-800 space-y-1">
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Local e versículo-chave
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        {book.placeWritten} ·{' '}
                        <RichBibleText
                          text={book.keyVerse}
                          translation={translation}
                          enableGlossary={false}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>
                  </div>

                  {book.outline.length > 0 && (
                    <div className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Estrutura do livro
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {book.outline.map((part) => (
                          <span
                            key={part}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200"
                          >
                            {part}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'cristo' && (
                <div className="space-y-3 text-xs sm:text-sm">
                  {book.christInBook && (
                    <div className="p-4 rounded-xl bg-[#0C1829] text-white space-y-1.5">
                      <div className="text-[11px] font-semibold text-gold-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Cristo neste livro
                      </div>
                      <p className="leading-relaxed text-slate-100">
                        <RichBibleText
                          text={book.christInBook}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/60 dark:border-slate-700 space-y-1">
                      <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300">
                        Contexto histórico
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        <RichBibleText
                          text={book.historicalContext}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900 space-y-1">
                      <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                        Conexão bíblica & lição de hoje
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        <RichBibleText
                          text={`${book.otConnection} ${book.todayLesson}`}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'leitura' && (
                <div className="space-y-3 text-xs sm:text-sm">
                  {book.literaryNote && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-gold-500" />
                        Estilo & estrutura literária
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {book.literaryNote}
                      </p>
                    </div>
                  )}

                  {book.readingTip && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900 space-y-1">
                      <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        Dica prática para ler este livro
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {book.readingTip}
                      </p>
                    </div>
                  )}

                  {book.curiosity && (
                    <div className="p-3.5 rounded-xl bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25 space-y-1">
                      <div className="text-[11px] font-semibold text-gold-800 dark:text-gold-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Você sabia?
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {book.curiosity}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'mapa' && (
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-gold-500" />
                      Palavras-chave e temas
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(book.keyWords ?? [book.group]).map((kw) => {
                        const matchedTerm = resolveTermByIdOrName(kw);
                        return matchedTerm && onOpenTerm ? (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => onOpenTerm(matchedTerm.id ?? matchedTerm.term)}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-800 dark:text-slate-100 hover:border-gold-400 cursor-pointer"
                          >
                            {kw}
                          </button>
                        ) : (
                          <span
                            key={kw}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-800 dark:text-slate-100"
                          >
                            <RichBibleText
                              text={kw}
                              translation={translation}
                              enableGlossary={glossaryPopovers}
                              enableScripture={false}
                            />
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-gold-500" />
                      Personagens em destaque
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        book.keyCharacters ??
                        Array.from(
                          new Set(
                            bookStudies.flatMap((st) => st.charactersInvolved.map((c) => c.name))
                          )
                        ).slice(0, 8)
                      ).map((ch) => {
                        const charId = findCharacterIdByName(ch);
                        return charId && onOpenCharacter ? (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => onOpenCharacter(charId)}
                            className="px-2.5 py-1 rounded-lg bg-gold-50/80 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25 font-medium text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
                          >
                            {ch} →
                          </button>
                        ) : (
                          <span
                            key={ch}
                            className="px-2.5 py-1 rounded-lg bg-gold-50/80 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25 font-medium text-navy-900 dark:text-gold-200"
                          >
                            {ch}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Action + School Bridge (single source of truth for step-by-step studies) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  {book.testament === 'AT' && onOpenATSchool && (
                    <button
                      type="button"
                      onClick={() => onOpenATSchool(book.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-300/70 dark:border-gold-500/35 bg-gold-50/80 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                      Estudar na Escola AT
                    </button>
                  )}
                  {book.testament === 'NT' && onOpenNTSchool && (
                    <button
                      type="button"
                      onClick={() => onOpenNTSchool(book.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-300/70 dark:border-gold-500/35 bg-gold-50/80 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                      Estudar na Escola NT
                    </button>
                  )}
                </div>

                {isStudied ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Panorama concluído
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onMarkStudied(book)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Marcar panorama como lido (+8 XP)
                  </button>
                )}
              </div>
            </article>
          );
        }}
      />
      )}
    </div>
  );
};
