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
  Users,
  X,
} from 'lucide-react';
import {
  ALL_COMPARATIVE_PERSPECTIVES,
  ComparativePerspective,
  PERSPECTIVE_CATEGORIES,
  PerspectiveCategory,
} from '../data/theologicalPerspectivesExtra';
import { BOOKS_INFO } from '../data/booksData';
import { MESSAGE_PERSPECTIVES, MessagePerspective } from '../data/messagePerspectivesData';
import { ALL_OT_STUDIES } from '../data/otStudies';
import { PERSPECTIVE_THEMES } from '../data/perspectivesGenerator';
import {
  getAtlasPlace,
  resolveRelatedCharacters,
  resolveRelatedTerms,
} from '../utils/bibleCrossRefs';
import { TranslationId, type ReligiousPreference } from '../types/teolearn';
import type { DoctrinalContextTopicId } from '../data/religiousTraditionsData';
import { makeStudyActionKey, STUDY_XP_RULES, type StudyRewardRequest } from '../utils/studyXp';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { ShareStudyButton } from './ShareStudyModal';
import { RichBibleText } from './RichBibleText';
import { TraditionContextPanel } from './TraditionContextPanel';

function resolveDoctrinalContextTopic(item: ComparativePerspective): DoctrinalContextTopicId {
  const hay = `${item.category} ${item.topic} ${item.id}`.toLowerCase();
  if (/arrebat|mil[eê]ni|tribula|escatolog|parusia|ju[ií]zo/.test(hay)) return 'escatologia';
  if (/batismo no esp[ií]rito|enchimento|glossolalia/.test(hay)) return 'batismo_espirito';
  if (/l[ií]nguas|profecia|cura|manifesta/.test(hay)) return 'manifestacoes_espirituais';
  if (/dom\b|dons|continu|cessacion|carism/.test(hay)) return 'dons_espirituais';
  if (/ceia|batismo\b|sacramento|ordenan|eucarist|pedobatis|credobatis/.test(hay)) {
    return 'sacramentos_ordenancas';
  }
  if (/igreja|minist[eé]rio|presb[ií]tero|bispo|di[aá]cono|governo|eclesiolog|mulher/.test(hay)) {
    return 'eclesiologia_ministerios';
  }
  return 'interpretacao_passagens';
}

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
  onOpenCharacter?: (characterId: string) => void;
  onOpenTerm?: (termId: string) => void;
  onOpenBookStudies?: (bookId: string, studyId?: string) => void;
  religiousPreference?: ReligiousPreference | null;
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
  onOpenCharacter,
  onOpenTerm,
  onOpenBookStudies,
  religiousPreference = null,
}) => {
  const [tab, setTab] = useState<'mensagem' | 'tradicoes'>('mensagem');
  const [passageIdx, setPassageIdx] = useState(0);
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'NT' | 'AT'>('ALL');
  const [themeFilter, setThemeFilter] = useState<string>('Todos');
  const [bookFilter, setBookFilter] = useState<string>('Todos');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [doctrineCatFilter, setDoctrineCatFilter] = useState<'Todas' | PerspectiveCategory>('Todas');
  const [doctrineQuery, setDoctrineQuery] = useState('');
  const [doctrineIdx, setDoctrineIdx] = useState(0);
  const [modalItem, setModalItem] = useState<ComparativePerspective | null>(null);
  const [modalQuizPick, setModalQuizPick] = useState<number | null>(null);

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

  const filteredDoctrines = useMemo(() => {
    const q = doctrineQuery.trim().toLowerCase();
    return ALL_COMPARATIVE_PERSPECTIVES.filter((item) => {
      if (doctrineCatFilter !== 'Todas' && item.category !== doctrineCatFilter) return false;
      if (!q) return true;
      return (
        item.topic.toLowerCase().includes(q) ||
        item.introduction.toLowerCase().includes(q) ||
        item.refs.toLowerCase().includes(q) ||
        item.positions.some((p) => p.name.toLowerCase().includes(q))
      );
    });
  }, [doctrineCatFilter, doctrineQuery]);

  const safeDoctrineIdx = filteredDoctrines.length > 0 ? Math.min(doctrineIdx, filteredDoctrines.length - 1) : 0;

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
            body={`${MESSAGE_PERSPECTIVES.length.toLocaleString('pt-BR')} passagens em múltiplos ângulos (${exploredSet.size} exploradas) e ${ALL_COMPARATIVE_PERSPECTIVES.length} temas teológicos comparados entre tradições cristãs.`}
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
                <span className="hidden sm:inline">Doutrinas ({ALL_COMPARATIVE_PERSPECTIVES.length})</span>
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
              <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px]">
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
                          <ShareStudyButton
                            variant="icon"
                            label={`Compartilhar ${passage.title}`}
                            className="!w-8 !h-8"
                            input={{
                              origin: 'teologia',
                              kicker: `${passage.testament ?? 'NT'} · ${passage.theme || passage.bookGroup}`,
                              title: passage.title,
                              quote: passage.centralTruth,
                              reference: passage.reference,
                              reflection: passage.scene,
                              reflectionLabel: 'Contexto da cena',
                            }}
                          />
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

      {/* TAB 2: TRADIÇÕES E DOUTRINAS (30 estudos comparativos) */}
      {tab === 'tradicoes' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={doctrineQuery}
                  onChange={(e) => {
                    setDoctrineQuery(e.target.value);
                    setDoctrineIdx(0);
                  }}
                  placeholder="Buscar tema (ex.: Arminianismo, Arrebatamento, Continuísmo...)"
                  aria-label="Buscar perspectiva doutrinária"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
                />
              </div>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {filteredDoctrines.length} de {ALL_COMPARATIVE_PERSPECTIVES.length} temas
              </span>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {PERSPECTIVE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setDoctrineCatFilter(cat);
                    setDoctrineIdx(0);
                  }}
                  className={`shrink-0 px-3 py-1.5 min-h-[34px] rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                    doctrineCatFilter === cat
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredDoctrines.length === 0 ? (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
              Nenhum tema comparativo corresponde aos filtros selecionados.
            </div>
          ) : (
            <ArrowCarousel
              items={filteredDoctrines}
              controlledIndex={safeDoctrineIdx}
              onIndexChange={setDoctrineIdx}
              ariaLabel="Tradições e doutrinas comparadas"
              title="Comparativo teológico lado a lado"
              subtitle="Use ← / → para navegar entre os temas"
              renderItem={(item) => {
                const tradId = `trad-${item.id}`;
                const tradDone =
                  rewardedActionIds.includes(makeStudyActionKey('perspective', tradId)) ||
                  exploredSet.has(tradId);
                return (
                  <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                    <header className="space-y-1.5 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-lg bg-gold-50 dark:bg-gold-500/15 border border-gold-200/80 dark:border-gold-500/30 text-gold-800 dark:text-gold-300 font-semibold text-[11px]">
                          {item.category}
                        </span>
                        <RichBibleText
                          text={item.refs}
                          translation={translation}
                          enableGlossary={false}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                      <h2 className="font-editorial text-2xl font-semibold flex items-center gap-2">
                        {item.topic}
                        {tradDone && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <RichBibleText
                          text={item.introduction}
                          translation={translation}
                          enableGlossary={glossaryPopovers}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </p>
                    </header>

                    {/* Editorial Reference Clearly Distinguished */}
                    <div className="p-3.5 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/70 dark:border-slate-700 space-y-1">
                      <div className="text-[11px] font-semibold text-navy-900 dark:text-gold-300">
                        Referência Batista Pentecostal (Linha Editorial Tevok)
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {item.baptistPentecostalReference}
                      </p>
                    </div>

                    {/* Side-by-side Positions Preview */}
                    <div className={`grid gap-3 ${item.positions.length >= 2 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
                      {item.positions.map((pos) => (
                        <div
                          key={pos.name}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-slate-800 space-y-1.5"
                        >
                          <div className="text-xs font-semibold text-navy-900 dark:text-white">{pos.name}</div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{pos.summary}</p>
                          <div className="text-[11px] text-gold-700 dark:text-gold-300 pt-1">
                            <RichBibleText
                              text={pos.refs}
                              translation={translation}
                              enableGlossary={false}
                              enableScripture={scripturePopovers}
                              onOpenBibleChapter={onOpenBibleChapter}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-900/60">
                        <strong className="text-emerald-800 dark:text-emerald-300 block mb-0.5">Onde concordam</strong>
                        <span className="text-slate-700 dark:text-slate-200 leading-relaxed">{item.consensus}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60">
                        <strong className="text-amber-800 dark:text-amber-300 block mb-0.5">Onde divergem</strong>
                        <span className="text-slate-700 dark:text-slate-200 leading-relaxed">{item.divergences}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setModalItem(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-400/70 text-xs font-semibold text-navy-900 dark:text-gold-200 hover:bg-gold-50 dark:hover:bg-gold-500/10 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Análise completa (críticas, história e conexões) →
                      </button>
                      <button
                        type="button"
                        onClick={onOpenQuiz}
                        className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                      >
                        Praticar no quiz →
                      </button>
                    </div>

                    <TraditionContextPanel
                      topicId={resolveDoctrinalContextTopic(item)}
                      religiousPreference={religiousPreference}
                    />
                  </article>
                );
              }}
            />
          )}
        </div>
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
              className="fixed z-50 inset-x-3 bottom-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
            >
              <div className="shrink-0 flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30]">
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                    {modalItem.category} ·{' '}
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

              <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-4 space-y-3.5 text-xs sm:text-sm leading-relaxed">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Contexto histórico
                  </div>
                  <p>{modalItem.historicalContext}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-navy-50 dark:bg-white/[0.04] border border-navy-200/70 dark:border-slate-700 space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-navy-900 dark:text-gold-300">
                    Referência Batista Pentecostal (Distinção Editorial)
                  </div>
                  <p>{modalItem.baptistPentecostalReference}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Posições comparadas ({modalItem.positions.length})
                  </div>
                  {modalItem.positions.map((pos) => (
                    <div
                      key={pos.name}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950/60 space-y-1.5 text-xs"
                    >
                      <div className="font-semibold text-sm text-navy-900 dark:text-white">{pos.name}</div>
                      <p className="text-slate-700 dark:text-slate-200">{pos.summary}</p>
                      <p><strong className="text-gold-800 dark:text-gold-300">Argumentos bíblicos:</strong> {pos.biblicalArguments}</p>
                      <p><strong className="text-slate-600 dark:text-slate-300">Representantes históricos:</strong> {pos.historicalRepresentatives}</p>
                      <p><strong className="text-amber-700 dark:text-amber-300">Críticas e questionamentos:</strong> {pos.critiques}</p>
                      <div className="text-[11px] text-gold-700 dark:text-gold-300 pt-0.5">
                        <RichBibleText
                          text={pos.refs}
                          translation={translation}
                          enableGlossary={false}
                          enableScripture={scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
                    <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 mb-0.5">
                      Consenso cristão
                    </div>
                    <p>{modalItem.consensus}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
                    <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 mb-0.5">
                      Questões em debate
                    </div>
                    <p>{modalItem.openQuestions}</p>
                  </div>
                </div>

                <TraditionContextPanel
                  topicId={resolveDoctrinalContextTopic(modalItem)}
                  religiousPreference={religiousPreference}
                />

                {(() => {
                  const ext = modalItem as Partial<import('../data/theologicalPerspectivesV040').ExtendedComparativePerspectiveV040>;
                  if (!ext.definition && !ext.theologicalImplications && !ext.comprehensionQuiz) return null;
                  return (
                    <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                      {ext.definition && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                          <div className="font-semibold text-navy-900 dark:text-gold-300">Definição sintética</div>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{ext.definition}</p>
                        </div>
                      )}
                      {ext.theologicalImplications && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                          <div className="font-semibold text-navy-900 dark:text-gold-300">Implicações teológicas e pastorais</div>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{ext.theologicalImplications}</p>
                        </div>
                      )}
                      {ext.reflectionQuestions && ext.reflectionQuestions.length > 0 && (
                        <div className="p-3 rounded-xl bg-gold-50/40 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/30 text-xs space-y-1">
                          <div className="font-semibold text-gold-800 dark:text-gold-300">Perguntas para reflexão</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-200">
                            {ext.reflectionQuestions.map((q) => (
                              <li key={q}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {ext.furtherReadingRefs && ext.furtherReadingRefs.length > 0 && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold">Leituras complementares:</span> {ext.furtherReadingRefs.join(' · ')}
                        </div>
                      )}
                      {ext.comprehensionQuiz && (
                        <div className="p-3.5 rounded-xl bg-[#0C1829] text-white border border-white/10 space-y-2.5 text-xs">
                          <div className="font-semibold text-gold-300">Verificação rápida de compreensão</div>
                          <p className="text-slate-100 leading-relaxed">{ext.comprehensionQuiz.question}</p>
                          <div className="space-y-1.5">
                            {ext.comprehensionQuiz.options.map((opt, idx) => {
                              const picked = modalQuizPick === idx;
                              const correct = idx === ext.comprehensionQuiz!.correctIndex;
                              const answered = modalQuizPick !== null;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setModalQuizPick(idx)}
                                  className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                                    answered && correct
                                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                                      : answered && picked && !correct
                                      ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                                      : 'border-white/15 hover:border-gold-400/70 bg-white/5 text-slate-200'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {modalQuizPick !== null && (
                            <p className="text-[11px] text-gold-200 leading-relaxed">
                              {ext.comprehensionQuiz.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Cross-module links */}
                {(() => {
                  const relTerms = resolveRelatedTerms(modalItem.relatedTermIds);
                  const relChars = resolveRelatedCharacters(modalItem.relatedCharacterIds);
                  const relStudies = modalItem.relatedStudyIds
                    .map((id) => ALL_OT_STUDIES.find((s) => s.id === id))
                    .filter((s): s is NonNullable<typeof s> => Boolean(s));
                  const relPlaces = modalItem.relatedAtlasPlaceIds
                    .map((id) => getAtlasPlace(id))
                    .filter((p): p is NonNullable<typeof p> => Boolean(p));

                  if (!relTerms.length && !relChars.length && !relStudies.length && !relPlaces.length) return null;

                  return (
                    <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                      {relTerms.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">Termos:</span>
                          {relTerms.map((t) => (
                            <button
                              key={t.id ?? t.term}
                              type="button"
                              disabled={!onOpenTerm || !t.id}
                              onClick={() => {
                                if (t.id && onOpenTerm) {
                                  setModalItem(null);
                                  onOpenTerm(t.id);
                                }
                              }}
                              className="px-2 py-1 rounded-lg bg-gold-50 dark:bg-gold-500/15 border border-gold-200 dark:border-gold-500/30 text-gold-900 dark:text-gold-200 font-medium cursor-pointer disabled:cursor-default"
                            >
                              {t.term}
                            </button>
                          ))}
                        </div>
                      )}
                      {relChars.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
                            <Users className="w-3 h-3" /> Personagens:
                          </span>
                          {relChars.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              disabled={!onOpenCharacter}
                              onClick={() => {
                                if (onOpenCharacter) {
                                  setModalItem(null);
                                  onOpenCharacter(c.id);
                                }
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-slate-700 font-medium cursor-pointer disabled:cursor-default"
                            >
                              {c.name}
                            </button>
                          ))}
                        </div>
                      )}
                      {relPlaces.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> Atlas:
                          </span>
                          {relPlaces.map((pl) => (
                            <button
                              key={pl.id}
                              type="button"
                              disabled={!onOpenAtlasPlace}
                              onClick={() => {
                                if (onOpenAtlasPlace) {
                                  setModalItem(null);
                                  onOpenAtlasPlace(pl.id);
                                }
                              }}
                              className="px-2 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/60 text-sky-900 dark:text-sky-200 font-medium cursor-pointer disabled:cursor-default"
                            >
                              {pl.name}
                            </button>
                          ))}
                        </div>
                      )}
                      {relStudies.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
                            <BookOpen className="w-3 h-3" /> Estudos AT:
                          </span>
                          {relStudies.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              disabled={!onOpenBookStudies}
                              onClick={() => {
                                if (onOpenBookStudies) {
                                  setModalItem(null);
                                  onOpenBookStudies(st.bookId, st.id);
                                }
                              }}
                              className="px-2 py-1 rounded-lg bg-navy-50 dark:bg-white/[0.04] border border-navy-200 dark:border-slate-700 font-medium cursor-pointer disabled:cursor-default"
                            >
                              {st.bookName}: {st.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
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
                  onClick={() => {
                    setModalQuizPick(null);
                    setModalItem(null);
                  }}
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
