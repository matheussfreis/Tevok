import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { GLOSSARY_TERMS, GlossaryEntry } from '../data/glossaryData';
import { TeolearnState } from '../types/teolearn';
import {
  getRelatedCharactersForTerm,
  getRelatedStudiesForTerm,
  resolveRelatedTerms,
  resolveTermByIdOrName,
} from '../utils/bibleCrossRefs';
import {
  getFlashcardCollectionStats,
  isFlashcardCollected,
} from '../utils/glossaryFlashcards';
import { isContentSavedInState, type SaveContentInput } from '../utils/savedItems';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { KnowledgeNetworkPanel } from './KnowledgeNetworkPanel';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';

interface TermsModuleProps {
  state: TeolearnState;
  initialTermId?: string | null;
  onBack: () => void;
  onMasterTerm: (term: string) => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenCharacter?: (charId: string) => void;
  onOpenBookStudies?: (bookId: string, studyId?: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
  onToggleSaveFlashcard?: (entry: GlossaryEntry) => void;
  onOpenCollectibles?: (collectibleId?: string) => void;
}

type TermCategory =
  | 'Todos'
  | 'Salvação'
  | 'Doutrina'
  | 'Espírito Santo'
  | 'Aliança'
  | 'Antigo Testamento'
  | 'Escatologia'
  | 'Igreja'
  | 'Vida Cristã'
  | 'Ética Bíblica'
  | 'Escrituras'
  | 'Estudo Bíblico'
  | 'Festas & Liturgia'
  | 'Estrutura & Cânon'
  | 'Idiomas & Origens'
  | 'Cultura & Cargos';

const CATEGORIES: TermCategory[] = [
  'Todos',
  'Salvação',
  'Doutrina',
  'Espírito Santo',
  'Aliança',
  'Antigo Testamento',
  'Escatologia',
  'Igreja',
  'Vida Cristã',
  'Ética Bíblica',
  'Escrituras',
  'Estudo Bíblico',
  'Festas & Liturgia',
  'Estrutura & Cânon',
  'Idiomas & Origens',
  'Cultura & Cargos',
];

function classifyTerm(entry: GlossaryEntry): TermCategory {
  if (entry.category && CATEGORIES.includes(entry.category as TermCategory)) {
    return entry.category as TermCategory;
  }
  const t = entry.term.toLowerCase();
  if (['pentecostes', 'ceia', 'batismo', 'ordenança', 'tabernáculo', 'maná', 'aleluia', 'amém', 'maranata', 'shemá'].some((k) => t.includes(k))) {
    return 'Festas & Liturgia';
  }
  if (['pentateuco', 'cânon', 'septuaginta', 'apócrifos', 'epístola', 'evangelho', 'sinóticos'].some((k) => t.includes(k))) {
    return 'Estrutura & Cânon';
  }
  if (['exegese', 'hermenêutica', 'tipologia', 'metáfora', 'alegoria', 'parábola', 'homilética'].some((k) => t.includes(k))) {
    return 'Estudo Bíblico';
  }
  if (['koinonia', 'logos', 'agape', 'shalom', 'kenosis', 'doxologia'].some((k) => t.includes(k))) {
    return 'Idiomas & Origens';
  }
  if (['fariseu', 'saduceu', 'escriba', 'samaritano', 'gentio', 'publicano', 'centurião', 'prosélito', 'sinagoga', 'sinédrio', 'diáspora', 'presbítero', 'diácono', 'bispo'].some((k) => t.includes(k))) {
    return 'Cultura & Cargos';
  }
  if (['arrebatamento', 'escatologia', 'milênio', 'parúsia', 'milenismo'].some((k) => t.includes(k))) {
    return 'Escatologia';
  }
  return 'Doutrina';
}

export const TermsModule: React.FC<TermsModuleProps> = ({
  state,
  initialTermId,
  onBack,
  onMasterTerm,
  onOpenBibleChapter,
  onOpenCharacter,
  onOpenBookStudies,
  onToggleSaveContent,
  onToggleSaveFlashcard,
  onOpenCollectibles,
}) => {
  const [view, setView] = useState<'explorar' | 'quiz'>('explorar');
  const [category, setCategory] = useState<TermCategory>('Todos');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<GlossaryEntry | null>(null);

  // Quick Quiz state — "Não sei" tracked separately from wrong answers
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState<number | 'idk' | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizWrong, setQuizWrong] = useState(0);
  const [quizUnknown, setQuizUnknown] = useState(0);

  const masteredSet = useMemo(
    () => new Set(state.masteredTermIds ?? []),
    [state.masteredTermIds]
  );

  const collectionStats = useMemo(
    () =>
      getFlashcardCollectionStats(
        state.collectedFlashcardIds,
        state.savedFlashcardIds,
        state.masteredTermIds
      ),
    [state.collectedFlashcardIds, state.savedFlashcardIds, state.masteredTermIds]
  );

  useEffect(() => {
    if (!initialTermId) return;
    const match = resolveTermByIdOrName(initialTermId);
    if (match) {
      setView('explorar');
      setSelected(match);
    }
  }, [initialTermId]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  const enrichedTerms = useMemo(
    () => GLOSSARY_TERMS.map((entry) => ({ entry, cat: classifyTerm(entry) })),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedTerms.filter(({ entry, cat }) => {
      if (category !== 'Todos' && cat !== category) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.shortDef.toLowerCase().includes(q) ||
        (entry.origin ?? '').toLowerCase().includes(q)
      );
    });
  }, [enrichedTerms, category, query]);

  const [carouselIdx, setCarouselIdx] = useState(0);

  const quizDeck = useMemo(() => {
    const pool = [...GLOSSARY_TERMS];
    const items = pool.slice(0, 12).map((target, idx) => {
      const distractors = [
        pool[(idx * 5 + 3) % pool.length],
        pool[(idx * 7 + 11) % pool.length],
        pool[(idx * 11 + 17) % pool.length],
      ].filter((d) => d.term !== target.term);
      const uniqueDistractors = Array.from(new Map(distractors.map((d) => [d.term, d])).values()).slice(0, 3);
      while (uniqueDistractors.length < 3) {
        const candidate = pool[(uniqueDistractors.length + idx + 19) % pool.length];
        if (candidate.term !== target.term && !uniqueDistractors.some((u) => u.term === candidate.term)) {
          uniqueDistractors.push(candidate);
        }
      }
      const options = [...uniqueDistractors.map((d) => d.shortDef), target.shortDef];
      // Deterministic shuffle
      const swapIdx = idx % 4;
      [options[3], options[swapIdx]] = [options[swapIdx], options[3]];
      return {
        target,
        options,
        correctIndex: swapIdx,
      };
    });
    return items;
  }, []);

  const currentQ = quizDeck[quizIdx % quizDeck.length];

  return (
    <div className="space-y-4">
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
            Termos ({GLOSSARY_TERMS.length})
          </h1>
          <InfoPopover
            title="Glossário bíblico ativo"
            body={`Pentecostes, Pentateuco, Koinonia, Exegese e mais ${GLOSSARY_TERMS.length} termos clicáveis em todo o app (${masteredSet.size} dominados).`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-white/10 rounded-xl p-1">
          {([
            ['explorar', 'Explorar'],
            ['quiz', 'Quiz'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setView(id);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                view === id
                  ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact link to centralized Colecionáveis module */}
      {view !== 'quiz' && (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-navy-900 dark:text-slate-100 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 shrink-0" />
            <span>Acervo de Flashcards centralizado em Colecionáveis</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {collectionStats.collectedCount}/{collectionStats.total} descobertos ·{' '}
              {collectionStats.masteredCount} dominados
            </span>
            {onOpenCollectibles && (
              <button
                type="button"
                onClick={() => onOpenCollectibles()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-[11px] font-semibold cursor-pointer"
              >
                Abrir Colecionáveis →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Single Clean Swipeable Carousel driven by search & category */}
      {view === 'explorar' && (
        <div className="space-y-4">
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCarouselIdx(0);
                }}
                placeholder="Buscar termo (ex.: Wesleyano, Pentateuco, Pentecostes, Graça...)"
                aria-label="Buscar termo bíblico"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-sm"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setCarouselIdx(0);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
              Nenhum termo encontrado para “{query}”.
            </div>
          ) : (
            <ArrowCarousel
              items={filtered}
              controlledIndex={carouselIdx}
              onIndexChange={setCarouselIdx}
              ariaLabel="Termos bíblicos em carrossel"
              title={category === 'Todos' ? 'Vocabulário essencial' : category}
              subtitle={`${filtered.length} termos`}
              renderItem={({ entry: t, cat }) => {
                const done = masteredSet.has(t.term);
                const collected = isFlashcardCollected(state.collectedFlashcardIds, t);
                const saved =
                  isFlashcardCollected(state.savedFlashcardIds, t) ||
                  isContentSavedInState(state, 'termo', t.term);
                return (
                  <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="bg-[#0C1829] text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-gold-300">
                          <span>{cat} · {t.origin ?? 'Vocabulário bíblico'}</span>
                          {collected && (
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 text-[10px] font-semibold">
                              Colecionado na leitura
                            </span>
                          )}
                        </div>
                        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight flex items-center gap-2">
                          {t.term}
                          {done && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed">
                          <RichBibleText
                            text={t.shortDef}
                            translation={state.preferences.defaultTranslation}
                            enableGlossary={false}
                            enableScripture={state.preferences.scripturePopovers}
                            onOpenBibleChapter={onOpenBibleChapter}
                          />
                        </p>
                      </div>
                      <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 sm:min-w-[165px]">
                        <button
                          type="button"
                          onClick={() => setSelected(t)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 text-xs font-semibold cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {done ? 'Revisar detalhes' : 'Estudar detalhes'}
                        </button>
                        {onToggleSaveFlashcard && (
                          <button
                            type="button"
                            onClick={() => onToggleSaveFlashcard(t)}
                            aria-pressed={saved}
                            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                              saved
                                ? 'bg-gold-400/20 border-gold-300 text-gold-200'
                                : 'border-white/20 text-slate-200 hover:border-gold-300'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                            {saved ? 'Salvo' : 'Salvar flashcard'}
                          </button>
                        )}
                        {done && (
                          <span className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-medium bg-emerald-500/20 text-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Dominado
                          </span>
                        )}
                      </div>
                    </div>

                    {t.biblicalExample && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 px-1">
                        <strong className="text-gold-700 dark:text-gold-300 mr-1.5">Exemplo na Bíblia:</strong>
                        <RichBibleText
                          text={t.biblicalExample}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={false}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />
                      </div>
                    )}
                  </article>
                );
              }}
            />
          )}
        </div>
      )}

      {/* Quick Terms Quiz */}
      {view === 'quiz' && currentQ && (
        <div className="max-w-xl mx-auto bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Desafio de Vocabulário · {quizIdx + 1}/{quizDeck.length}</span>
            <span className="font-mono">
              Acertos: {quizScore} · Erros: {quizWrong} · Não sei: {quizUnknown}
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-gold-700 dark:text-gold-300 font-medium">
              O que significa o termo abaixo?
            </p>
            <h2 className="font-editorial text-3xl font-semibold">{currentQ.target.term}</h2>
            {currentQ.target.origin && (
              <p className="text-xs text-slate-500 dark:text-slate-400">{currentQ.target.origin}</p>
            )}
          </div>

          <div className="space-y-2">
            {currentQ.options.map((opt, idx) => {
              const isCorrect = idx === currentQ.correctIndex;
              const isPicked = quizAnswered === idx;
              let cls = 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5';
              if (quizAnswered !== null) {
                if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35';
                else if (isPicked) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/35';
                else cls = 'border-slate-200 dark:border-slate-800 opacity-50';
              }
              return (
                <button
                  key={`${idx}-${opt.slice(0, 12)}`}
                  type="button"
                  disabled={quizAnswered !== null}
                  onClick={() => {
                    setQuizAnswered(idx);
                    if (isCorrect) {
                      setQuizScore((s) => s + 1);
                      onMasterTerm(currentQ.target.term);
                    } else {
                      setQuizWrong((w) => w + 1);
                    }
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}

            <button
              type="button"
              disabled={quizAnswered !== null}
              onClick={() => {
                setQuizAnswered('idk');
                setQuizUnknown((u) => u + 1);
              }}
              className="w-full text-left p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-medium flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-gold-600" />
              NÃO SEI (registrado separado dos erros)
            </button>
          </div>

          {quizAnswered !== null && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setQuizAnswered(null);
                  setQuizIdx((i) => (i + 1) % quizDeck.length);
                }}
                className="px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Próximo termo →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Detail Modal */}
      {selected &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-50 bg-navy-950/65 backdrop-blur-[2px]"
              onClick={() => setSelected(null)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Termo: ${selected.term}`}
              className="fixed z-50 inset-x-3 bottom-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md rounded-3xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl max-h-[85vh] flex flex-col overflow-hidden"
            >
              <div className="shrink-0 px-5 pt-5 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-gold-700 dark:text-gold-300">
                    {classifyTerm(selected)}
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight break-words">
                    {selected.term}
                  </h2>
                  {selected.origin && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {selected.origin}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onToggleSaveContent && (() => {
                    const isSavedTerm = isContentSavedInState(state, 'termo', selected.term);
                    return (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSaveContent({
                            category: 'termo',
                            sourceId: selected.term,
                            title: selected.term,
                            subtitle: selected.origin ?? classifyTerm(selected),
                            reference: selected.biblicalExample,
                            excerpt: selected.shortDef,
                            moduleId: 'termos',
                            targetId: selected.term,
                          })
                        }
                        aria-pressed={isSavedTerm}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                          isSavedTerm
                            ? 'bg-gold-50 dark:bg-gold-500/15 border-gold-400 text-gold-800 dark:text-gold-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSavedTerm ? 'fill-current' : ''}`} />
                        <span>{isSavedTerm ? 'Salvo' : 'Salvar'}</span>
                      </button>
                    );
                  })()}
                  <ShareStudyButton
                    variant="icon"
                    label={`Compartilhar ${selected.term}`}
                    input={{
                      origin: 'termos',
                      kicker: selected.origin ? `${classifyTerm(selected)} · ${selected.origin}` : classifyTerm(selected),
                      title: selected.term,
                      quote: selected.shortDef,
                      reference: selected.biblicalExample,
                      reflection: selected.theologicalImportance || selected.detail,
                      reflectionLabel: 'Aplicação bíblica',
                      extraText: selected.theologicalImportance ? selected.detail : undefined,
                      extraLabel: 'Detalhamento',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Fechar termo"
                    className="shrink-0 p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {selected.shortDef}
                </p>

                {selected.detail && (
                  <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {selected.detail}
                  </div>
                )}

                {selected.contextOfUse && (
                  <div className="text-xs space-y-1">
                    <div className="font-semibold uppercase tracking-wide text-[10px] text-slate-500 dark:text-slate-400">
                      Contexto de utilização
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {selected.contextOfUse}
                    </p>
                  </div>
                )}

                {selected.theologicalImportance && (
                  <div className="rounded-xl bg-navy-50/70 dark:bg-white/[0.04] border border-navy-200/60 dark:border-slate-700 p-3.5 text-xs space-y-1">
                    <div className="font-semibold text-navy-900 dark:text-gold-300">
                      Importância teológica
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {selected.theologicalImportance}
                    </p>
                  </div>
                )}

                {selected.biblicalExample && (
                  <div className="text-xs rounded-xl bg-gold-50 dark:bg-gold-500/10 border border-gold-200 dark:border-gold-500/30 p-3">
                    <strong className="mr-1 text-gold-800 dark:text-gold-200">Exemplo bíblico:</strong>
                    <RichBibleText
                      text={selected.biblicalExample}
                      translation={state.preferences.defaultTranslation}
                      enableGlossary={state.preferences.glossaryPopovers}
                      enableScripture={state.preferences.scripturePopovers}
                      onOpenBibleChapter={(cid) => {
                        setSelected(null);
                        onOpenBibleChapter(cid);
                      }}
                    />
                  </div>
                )}

                {selected.interpretiveDifferences && (
                  <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-slate-700 p-3 text-xs space-y-1">
                    <div className="font-semibold text-slate-700 dark:text-slate-200">
                      Diferenças interpretativas entre tradições cristãs
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selected.interpretiveDifferences}
                    </p>
                  </div>
                )}

                {/* Cross-module links */}
                {(() => {
                  const relatedTerms = resolveRelatedTerms(selected.relatedTerms).filter(
                    (t) =>
                      (t.id && selected.id ? t.id !== selected.id : true) &&
                      t.term.toLowerCase() !== selected.term.toLowerCase()
                  );
                  const relatedChars = getRelatedCharactersForTerm(selected);
                  const relatedStudies = getRelatedStudiesForTerm(selected.id ?? selected.term).slice(0, 5);
                  if (relatedTerms.length === 0 && relatedChars.length === 0 && relatedStudies.length === 0) {
                    return null;
                  }
                  return (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      {relatedTerms.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Conceitos relacionados
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {relatedTerms.map((rt) => (
                              <button
                                key={rt.id ?? rt.term}
                                type="button"
                                onClick={() => setSelected(rt)}
                                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950/60 text-xs font-medium text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
                              >
                                {rt.term}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {relatedChars.length > 0 && onOpenCharacter && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Personagens relacionados
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {relatedChars.map((ch) => (
                              <button
                                key={ch.id}
                                type="button"
                                onClick={() => {
                                  setSelected(null);
                                  onOpenCharacter(ch.id);
                                }}
                                className="px-2.5 py-1 rounded-lg border border-gold-300/70 dark:border-gold-500/30 bg-gold-50/70 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
                              >
                                {ch.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {relatedStudies.length > 0 && onOpenBookStudies && (
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Estudos relacionados ({getRelatedStudiesForTerm(selected.id ?? selected.term).length})
                          </div>
                          <div className="space-y-1.5">
                            {relatedStudies.map((st) => (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => {
                                  setSelected(null);
                                  onOpenBookStudies(st.bookId, st.id);
                                }}
                                className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 bg-slate-50/70 dark:bg-white/[0.03] cursor-pointer"
                              >
                                <div className="text-[10px] font-semibold text-gold-700 dark:text-gold-300">
                                  {st.bookName} · Estudo {st.orderInBook}
                                </div>
                                <div className="text-xs font-semibold text-navy-950 dark:text-white line-clamp-1">
                                  {st.title}
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <KnowledgeNetworkPanel
                  entityName={selected.term}
                  refsText={selected.biblicalExample}
                  onNavigate={(mod, id) => {
                    if (mod === 'personagens' && onOpenCharacter) {
                      setSelected(null);
                      onOpenCharacter(id);
                    } else if (mod === 'escola_at' && onOpenBookStudies) {
                      setSelected(null);
                      onOpenBookStudies(id);
                    }
                  }}
                />
              </div>

              <div className="shrink-0 px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E]">
                <button
                  type="button"
                  onClick={() => {
                    onMasterTerm(selected.term);
                    setSelected(null);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {masteredSet.has(selected.term)
                    ? 'Termo já dominado'
                    : 'Marcar como dominado (+6 XP)'}
                </button>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
};
