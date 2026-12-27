import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Filter,
  HelpCircle,
  MapPin,
  Scale,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { THEOLOGICAL_PERSPECTIVES } from '../data/advancedData';
import { BOOKS_INFO } from '../data/booksData';
import { MESSAGE_PERSPECTIVES, MessagePerspective } from '../data/messagePerspectivesData';
import { PERSPECTIVE_THEMES } from '../data/perspectivesGenerator';
import { TranslationId } from '../types/teolearn';
import { makeStudyActionKey, STUDY_XP_RULES, type StudyRewardRequest } from '../utils/studyXp';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';

interface TheologyModuleProps {
  onBack: () => void;
  onOpenQuiz: () => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  exploredPerspectiveIds?: string[];
  rewardedActionIds?: string[];
  onExplorePerspective?: (item: MessagePerspective) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
}

export const TheologyModule: React.FC<TheologyModuleProps> = ({
  onBack,
  onOpenQuiz,
  translation = 'kja',
  glossaryPopovers = true,
  scripturePopovers = true,
  exploredPerspectiveIds = [],
  rewardedActionIds = [],
  onExplorePerspective,
  onCompleteStudyReward,
  onOpenBibleChapter,
  onOpenAtlasPlace,
}) => {
  const [tab, setTab] = useState<'mensagem' | 'tradicoes'>('mensagem');
  const [passageIdx, setPassageIdx] = useState(0);
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'NT' | 'AT'>('ALL');
  const [themeFilter, setThemeFilter] = useState<string>('Todos');
  const [bookFilter, setBookFilter] = useState<string>('Todos');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [modalItem, setModalItem] = useState<(typeof THEOLOGICAL_PERSPECTIVES)[number] | null>(null);

  const exploredSet = useMemo(() => new Set(exploredPerspectiveIds), [exploredPerspectiveIds]);

  const availableBooks = useMemo(() => {
    return BOOKS_INFO.filter((b) => testamentFilter === 'ALL' || b.testament === testamentFilter);
  }, [testamentFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MESSAGE_PERSPECTIVES.filter((p) => {
      if (testamentFilter !== 'ALL' && p.testament !== testamentFilter) return false;
      if (themeFilter !== 'Todos' && p.theme !== themeFilter) return false;
      if (bookFilter !== 'Todos' && p.bookId !== bookFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        (p.theme ?? '').toLowerCase().includes(q) ||
        p.centralTruth.toLowerCase().includes(q) ||
        (p.bookName ?? '').toLowerCase().includes(q)
      );
    });
  }, [testamentFilter, themeFilter, bookFilter, query]);

  const safeIdx = filtered.length > 0 ? Math.min(passageIdx, filtered.length - 1) : 0;

  const resetFilters = () => {
    setTestamentFilter('ALL');
    setThemeFilter('Todos');
    setBookFilter('Todos');
    setQuery('');
    setPassageIdx(0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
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
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">Perspectivas</h1>
          <InfoPopover
            title="Perspectivas e Doutrinas"
            body={`${MESSAGE_PERSPECTIVES.length.toLocaleString('pt-BR')} passagens em múltiplos ângulos (${exploredSet.size} exploradas) e ${THEOLOGICAL_PERSPECTIVES.length} temas teológicos comparados entre tradições cristãs.`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTab((t) => (t === 'mensagem' ? 'tradicoes' : 'mensagem'))}
            title={tab === 'mensagem' ? 'Ver Tradições e Doutrinas' : 'Ver Perspectivas da Mensagem'}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
          >
            {tab === 'mensagem' ? (
              <>
                <Scale className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                <span className="hidden sm:inline">Doutrinas ({THEOLOGICAL_PERSPECTIVES.length})</span>
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                <span className="hidden sm:inline">Mensagem</span>
              </>
            )}
          </button>
          {tab === 'mensagem' && (
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-label="Filtrar perspectivas"
              title="Filtrar perspectivas"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                showFilters || testamentFilter !== 'ALL' || themeFilter !== 'Todos' || bookFilter !== 'Todos' || query
                  ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Filter className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenQuiz}
            aria-label="Abrir quiz bíblico"
            title="Quiz bíblico"
            className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 flex items-center justify-center cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TAB 1: PERSPECTIVAS DA MENSAGEM (2.000+ com Filtros!) */}
      {tab === 'mensagem' && (
        <div className="space-y-4">
          {/* Compact Filter Bar */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPassageIdx(0);
                  }}
                  placeholder="Buscar por livro, referência ou tema (ex.: João 13, Salmos, perdão...)"
                  aria-label="Buscar perspectiva bíblica"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5" />
                Filtros
              </button>
            </div>

            {showFilters && (
              <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
                <div className="flex gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
                  {(['ALL', 'NT', 'AT'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setTestamentFilter(t);
                        setBookFilter('Todos');
                        setPassageIdx(0);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        testamentFilter === t
                          ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t === 'ALL' ? 'Todos' : t}
                    </button>
                  ))}
                </div>

                <select
                  value={themeFilter}
                  aria-label="Filtrar por tema"
                  onChange={(e) => {
                    setThemeFilter(e.target.value);
                    setPassageIdx(0);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                >
                  <option value="Todos">Todos os temas (12)</option>
                  {PERSPECTIVE_THEMES.map((th) => (
                    <option key={th} value={th}>
                      {th}
                    </option>
                  ))}
                </select>

                <select
                  value={bookFilter}
                  aria-label="Filtrar por livro"
                  onChange={(e) => {
                    setBookFilter(e.target.value);
                    setPassageIdx(0);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                >
                  <option value="Todos">Todos os livros ({availableBooks.length})</option>
                  {availableBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.testament})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                {filtered.length.toLocaleString('pt-BR')} perspectivas encontradas
              </span>
              {(testamentFilter !== 'ALL' || themeFilter !== 'Todos' || bookFilter !== 'Todos' || query) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
              Nenhuma perspectiva corresponde aos filtros selecionados.
            </div>
          ) : (
            <ArrowCarousel
              items={filtered}
              controlledIndex={safeIdx}
              onIndexChange={setPassageIdx}
              ariaLabel="Perspectivas da mensagem"
              title="Passagens por múltiplos ângulos"
              renderItem={(passage) => {
                const isExplored = exploredSet.has(passage.id);
                return (
                  <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                    <header className="space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-gold-700 dark:text-gold-300">
                            {passage.testament ?? 'NT'} · {passage.bookGroup}
                          </span>
                          {passage.theme && (
                            <>
                              <span className="text-slate-400">·</span>
                              <span className="text-slate-600 dark:text-slate-300 font-medium">
                                {passage.theme}
                              </span>
                            </>
                          )}
                          <span className="text-slate-400">·</span>
                          <RichBibleText
                            text={passage.reference}
                            translation={translation}
                            enableGlossary={false}
                            enableScripture={scripturePopovers}
                            onOpenBibleChapter={onOpenBibleChapter}
                          />
                        </span>
                        <div className="flex items-center gap-2.5">
                          {passage.placeId && onOpenAtlasPlace && (
                            <button
                              type="button"
                              onClick={() => onOpenAtlasPlace(passage.placeId!)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              Atlas
                            </button>
                          )}
                          {onOpenBibleChapter && (
                            <button
                              type="button"
                              onClick={() => onOpenBibleChapter(passage.chapterId)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy-800 dark:text-gold-300 hover:underline cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              Ler capítulo
                            </button>
                          )}
                        </div>
                      </div>

                      <h2 className="font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                        {passage.title}
                        {isExplored && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                      </h2>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <RichBibleText
                          text={passage.scene}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>

                      <div className="p-3 rounded-xl bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25 text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                        <strong className="text-gold-800 dark:text-gold-300">Verdade central: </strong>
                        <RichBibleText
                          text={passage.centralTruth}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                    </header>

                    {/* Nested Angle Carousel */}
                    <ArrowCarousel
                      key={passage.id}
                      items={passage.angles}
                      ariaLabel={`Ângulos de ${passage.title}`}
                      title={`Ângulos da mensagem (${passage.angles.length})`}
                      subtitle="Um único texto visto de várias formas"
                      showDots
                      renderItem={(angle, angleIdx) => (
                        <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                            <span>Perspectiva {angleIdx + 1}: {angle.lens}</span>
                          </div>
                          <h3 className="font-editorial text-xl font-semibold text-navy-950 dark:text-white">
                            {angle.label}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            <RichBibleText
                              text={angle.insight}
                              translation={translation}
                              enableGlossary={glossaryPopovers}
                              enableScripture={scripturePopovers}
                              onOpenBibleChapter={onOpenBibleChapter}
                            />
                          </p>
                          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 text-xs text-navy-900 dark:text-gold-200 italic">
                            <Sparkles className="w-3.5 h-3.5 inline mr-1.5 text-gold-500" />
                            <RichBibleText
                              text={angle.heartQuestion}
                              translation={translation}
                              enableGlossary={glossaryPopovers}
                              enableScripture={scripturePopovers}
                              onOpenBibleChapter={onOpenBibleChapter}
                            />
                          </div>
                        </div>
                      )}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {isExplored ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          Perspectivas exploradas
                        </span>
                      ) : onExplorePerspective ? (
                        <button
                          type="button"
                          onClick={() => onExplorePerspective(passage)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Marcar explorada (+{passage.xpReward} XP)
                        </button>
                      ) : <span />}

                      <button
                        type="button"
                        onClick={onOpenQuiz}
                        className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                      >
                        Praticar no quiz →
                      </button>
                    </div>
                  </article>
                );
              }}
            />
          )}
        </div>
      )}

      {/* TAB 2: TRADIÇÕES E DOUTRINAS */}
      {tab === 'tradicoes' && (
        <ArrowCarousel
          items={THEOLOGICAL_PERSPECTIVES}
          ariaLabel="Tradições e doutrinas"
          title="Comparativo objetivo"
          subtitle="Use ← / → ou arraste para alternar temas"
          renderItem={(item) => (
            <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
              <header className="space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                <div className="text-xs">
                  <RichBibleText
                    text={item.refs}
                    translation={translation}
                    enableGlossary={false}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
                <h2 className="font-editorial text-2xl font-semibold">{item.topic}</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <RichBibleText
                    text={item.definition}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </p>
              </header>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/70 dark:border-slate-700 space-y-1">
                  <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300">
                    Referência Batista Pentecostal
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichBibleText
                      text={item.baptistPentecostal}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Outras interpretações
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichBibleText
                      text={item.otherViews}
                      translation={translation}
                      enableGlossary={glossaryPopovers}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalItem(item)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-400/70 text-xs font-semibold text-navy-900 dark:text-gold-200 hover:bg-gold-50 dark:hover:bg-gold-500/10 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Ler mais (argumentos & consenso) →
                </button>
                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                >
                  Praticar este tema →
                </button>
              </div>
            </article>
          )}
        />
      )}

      {/* Expanded Reading Modal — STICKY HEADER & FOOTER so X is ALWAYS visible */}
      {modalItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-[2px]"
              onClick={() => setModalItem(null)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={modalItem.topic}
              className="fixed z-50 inset-x-3 bottom-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-xl max-h-[86vh] flex flex-col rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
            >
              <div className="shrink-0 flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30]">
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-gold-700 dark:text-gold-300">
                    <RichBibleText
                      text={modalItem.refs}
                      translation={translation}
                      enableGlossary={false}
                      enableScripture={scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </span>
                  <h3 className="font-editorial text-2xl font-semibold leading-tight mt-0.5">
                    {modalItem.topic}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  aria-label="Fechar modal"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-4 space-y-3 text-xs sm:text-sm leading-relaxed">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Contexto</div>
                  <RichBibleText
                    text={modalItem.context}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
                <div className="p-3.5 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/60 dark:border-slate-700">
                  <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300 mb-1">Argumentos bíblicos comparados</div>
                  <RichBibleText
                    text={modalItem.arguments}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
                  <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 mb-1">Consenso cristão</div>
                  <RichBibleText
                    text={modalItem.consensus}
                    translation={translation}
                    enableGlossary={glossaryPopovers}
                    enableScripture={scripturePopovers}
                    onOpenBibleChapter={onOpenBibleChapter}
                  />
                </div>
              </div>

              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30]">
                {onCompleteStudyReward ? (() => {
                  const tradId = `trad-${modalItem.id}`;
                  const tradActionKey = makeStudyActionKey('perspective', tradId);
                  const tradDone =
                    rewardedActionIds.includes(tradActionKey) || exploredSet.has(tradId);
                  return tradDone ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Estudo concluído
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onCompleteStudyReward({
                          category: 'perspective',
                          itemId: tradId,
                          title: modalItem.topic,
                          subtitle: `Perspectiva teológica · ${modalItem.refs}`,
                          xpOverride: STUDY_XP_RULES.perspective.defaultXp,
                          verified: true,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Concluir leitura (+{STUDY_XP_RULES.perspective.defaultXp} XP)
                    </button>
                  );
                })() : <span />}
                <button
                  type="button"
                  onClick={() => setModalItem(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
};
