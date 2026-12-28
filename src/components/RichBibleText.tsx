import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Bookmark, BookMarked, BookOpen, CheckCircle2, Languages, Loader2, MapPin, Users, X } from 'lucide-react';
import { MatchedEntity } from '../data/entityLexicon';
import { GLOSSARY_TERMS, GlossaryEntry } from '../data/glossaryData';
import { ALL_TRANSLATIONS, loadBibleTranslation } from '../engine/bibleLibrary';
import {
  ParsedScriptureRef,
  ResolvedVerseSnippet,
  resolveVerseSnippet,
  tokenizeRichText,
} from '../engine/scriptureParser';
import { TranslationId } from '../types/teolearn';
import { isFlashcardCollected } from '../utils/glossaryFlashcards';
import {
  buildAtlasStudyCheck,
  buildOriginalWordStudyCheck,
  classifyAtlasLocationCategory,
  makeStudyActionKey,
  normalizeStudyItemId,
  STUDY_XP_RULES,
} from '../utils/studyXp';
import { useEntityNavigation } from './EntityNavigationContext';
import { StudyVerificationBar } from './StudyVerificationBar';

type ModalEntry =
  | { kind: 'scripture'; scripture: ParsedScriptureRef }
  | { kind: 'glossary'; glossary: GlossaryEntry }
  | { kind: 'entity'; entity: MatchedEntity };

interface RichBibleTextProps {
  text: string;
  translation?: TranslationId;
  enableScripture?: boolean;
  enableGlossary?: boolean;
  enableEntities?: boolean;
  enableOriginalWords?: boolean;
  excludeKeys?: string[];
  onOpenBibleChapter?: (chapterId: string) => void;
  className?: string;
}

export const RichBibleText: React.FC<RichBibleTextProps> = ({
  text,
  translation = 'kja',
  enableScripture = true,
  enableGlossary = true,
  enableEntities,
  enableOriginalWords,
  excludeKeys,
  onOpenBibleChapter,
  className = '',
}) => {
  const navCtx = useEntityNavigation();
  const useEntities = enableEntities ?? navCtx.enableEntities;
  const useOriginalWords = enableOriginalWords ?? navCtx.enableOriginalWords;
  const openChapterFn = onOpenBibleChapter ?? navCtx.onOpenBibleChapter;

  const [stack, setStack] = useState<ModalEntry[]>([]);
  const [snippet, setSnippet] = useState<ResolvedVerseSnippet | null>(null);
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const current = stack.length > 0 ? stack[stack.length - 1] : null;
  const activeScripture = current?.kind === 'scripture' ? current.scripture : null;
  const activeGlossary = current?.kind === 'glossary' ? current.glossary : null;
  const activeEntity = current?.kind === 'entity' ? current.entity : null;

  const transMeta = ALL_TRANSLATIONS.find((t) => t.id === translation) ?? ALL_TRANSLATIONS[0];

  const pushEntry = (entry: ModalEntry) => {
    setExpanded(false);
    if (entry.kind === 'glossary') {
      navCtx.onCollectFlashcard?.(entry.glossary);
    }
    setStack((prev) => [...prev, entry]);
  };

  const popEntry = () => {
    setExpanded(false);
    setStack((prev) => prev.slice(0, -1));
  };

  const closeAll = () => {
    setStack([]);
    setExpanded(false);
  };

  useEffect(() => {
    if (!activeScripture) return;
    let alive = true;
    setLoadingVerse(true);
    setSnippet(null);
    loadBibleTranslation(translation)
      .then((data) => {
        if (!alive) return;
        setSnippet(resolveVerseSnippet(data, activeScripture, expanded ? 12 : 4));
      })
      .catch(() => {
        if (!alive) return;
        setSnippet(null);
      })
      .finally(() => {
        if (alive) setLoadingVerse(false);
      });
    return () => {
      alive = false;
    };
  }, [activeScripture, translation, expanded]);

  useEffect(() => {
    if (stack.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAll();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [stack.length]);

  const normalizeBiblicalTypography = (raw: string): string =>
    raw
      .replace(/\s+([,.;:!?)}\]»”’])/g, '$1')
      .replace(/([(\[{«“‘])\s+/g, '$1')
      .replace(/\s{2,}/g, ' ');

  const normalizedText = normalizeBiblicalTypography(text);

  const tokens = tokenizeRichText(normalizedText, GLOSSARY_TERMS, {
    enableScripture,
    enableGlossary,
    enableEntities: useEntities,
    enableOriginalWords: useOriginalWords,
    excludeKeys,
  });

  const LEADING_PUNCT_RE = /^([,.;:!?)}\]»”’]+)(.*)$/s;

  const renderTokenSequence = (
    tokenList: ReturnType<typeof tokenizeRichText>,
    keyPrefix: string
  ): React.ReactNode[] => {
    const out: React.ReactNode[] = [];
    for (let i = 0; i < tokenList.length; i++) {
      const tok = tokenList[i];
      const next = tokenList[i + 1];
      let gluedPunct = '';
      let restAfterPunct = '';
      let consumedNext = false;

      if (tok.type !== 'text' && next && next.type === 'text') {
        const match = next.value.match(LEADING_PUNCT_RE);
        if (match) {
          gluedPunct = match[1];
          restAfterPunct = match[2];
          consumedNext = true;
        }
      }

      const padCls = gluedPunct ? 'pl-[1px] pr-0' : 'px-[1px]';
      let buttonNode: React.ReactNode = null;

      if (tok.type === 'scripture' && tok.scripture) {
        buttonNode = (
          <button
            key={`${keyPrefix}-s-${i}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              pushEntry({ kind: 'scripture', scripture: tok.scripture! });
            }}
            className={`inline text-left font-medium text-navy-800 dark:text-gold-300 underline decoration-gold-500/75 decoration-1 underline-offset-[3px] hover:bg-gold-100/70 dark:hover:bg-gold-500/15 rounded-sm ${padCls} transition-[background-color,color] duration-150 cursor-pointer`}
            aria-label={`Ver versículo ${tok.scripture.label}`}
          >
            {tok.value}
          </button>
        );
      } else if (tok.type === 'glossary' && tok.glossary) {
        buttonNode = (
          <button
            key={`${keyPrefix}-g-${i}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              pushEntry({ kind: 'glossary', glossary: tok.glossary! });
            }}
            className={`inline text-left underline decoration-dotted decoration-navy-600/60 dark:decoration-gold-300/60 underline-offset-[3px] hover:bg-slate-200/70 dark:hover:bg-white/10 rounded-sm ${padCls} transition-[background-color,color] duration-150 cursor-pointer`}
            aria-label={`Significado de ${tok.glossary.term}`}
          >
            {tok.value}
          </button>
        );
      } else if (tok.type === 'entity' && tok.entity) {
        const underlineCls =
          tok.entity.kind === 'city'
            ? 'underline decoration-dashed decoration-sky-600/60 dark:decoration-sky-400/60 underline-offset-[3px] hover:bg-sky-100/60 dark:hover:bg-sky-500/15'
            : tok.entity.kind === 'person'
            ? 'underline decoration-dashed decoration-emerald-600/60 dark:decoration-emerald-400/60 underline-offset-[3px] hover:bg-emerald-100/60 dark:hover:bg-emerald-500/15'
            : 'underline decoration-dotted decoration-amber-600/70 dark:decoration-amber-400/70 underline-offset-[3px] hover:bg-amber-100/60 dark:hover:bg-amber-500/15';
        const kindDesc =
          tok.entity.kind === 'city'
            ? 'Ver lugar bíblico'
            : tok.entity.kind === 'person'
            ? 'Ver personagem bíblico'
            : 'Ver termo no idioma original';
        buttonNode = (
          <button
            key={`${keyPrefix}-e-${i}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              pushEntry({ kind: 'entity', entity: tok.entity! });
            }}
            className={`inline text-left rounded-sm ${padCls} transition-[background-color,color] duration-150 cursor-pointer ${underlineCls}`}
            aria-label={`${kindDesc}: ${tok.value}`}
          >
            {tok.value}
          </button>
        );
      }

      if (buttonNode) {
        if (consumedNext) {
          out.push(
            <span key={`${keyPrefix}-wrap-${i}`} className="whitespace-nowrap">
              {buttonNode}
              {gluedPunct}
            </span>
          );
          if (restAfterPunct) {
            out.push(<React.Fragment key={`${keyPrefix}-rest-${i}`}>{restAfterPunct}</React.Fragment>);
          }
          i += 1;
        } else {
          out.push(buttonNode);
        }
      } else {
        out.push(<React.Fragment key={`${keyPrefix}-t-${i}`}>{tok.value}</React.Fragment>);
      }
    }
    return out;
  };

  // Inline renderer helper for nested text inside modal — pushes onto the SAME modal stack
  const renderNested = (nestedText: string, extraExclude: string[] = []) => {
    const nestedTokens = tokenizeRichText(normalizeBiblicalTypography(nestedText), GLOSSARY_TERMS, {
      enableScripture: true,
      enableGlossary: true,
      enableEntities: true,
      enableOriginalWords: true,
      excludeKeys: [...(excludeKeys ?? []), ...extraExclude],
    });
    return renderTokenSequence(nestedTokens, 'nest');
  };

  return (
    <>
      <span className={className}>{renderTokenSequence(tokens, 'main')}</span>

      {current &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-navy-950/55 backdrop-blur-[2px] animate-teolearn-backdrop"
            onClick={(e) => {
              e.stopPropagation();
              closeAll();
            }}
          >
            <div
              key={`${stack.length}-${current.kind}`}
              role="dialog"
              aria-modal="true"
              aria-label={
                activeScripture
                  ? activeScripture.label
                  : activeGlossary
                  ? activeGlossary.term
                  : activeEntity?.label
              }
              onClick={(e) => e.stopPropagation()}
              className={`w-full rounded-2xl bg-white dark:bg-[#132036] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-teolearn-modal ${
                expanded ? 'sm:max-w-xl max-h-[88vh]' : 'sm:max-w-md max-h-[82vh]'
              }`}
            >
              {stack.length > 1 && (
                <div className="shrink-0 px-4 py-1.5 bg-slate-50 dark:bg-[#0F1B2E] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={popEntry}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy-800 dark:text-gold-300 hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Voltar ({stack.length - 1})
                  </button>
                </div>
              )}

              {activeScripture && (
                <>
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-white dark:bg-[#132036]">
                    <div className="flex items-center gap-2 min-w-0">
                      <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-editorial text-lg font-semibold leading-tight break-words">
                          {activeScripture.label}
                        </h4>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {transMeta.short} ({transMeta.label})
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={closeAll}
                      aria-label="Fechar versículo"
                      className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-2.5">
                    {loadingVerse ? (
                      <div className="flex items-center gap-2 text-sm text-slate-500 py-3">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Carregando em {transMeta.short}...
                      </div>
                    ) : snippet ? (
                      <>
                        {snippet.verses.map((v) => (
                          <p key={v.number} className="font-editorial text-base leading-relaxed text-slate-800 dark:text-slate-100">
                            <span className="font-sans text-[11px] font-semibold text-gold-700 dark:text-gold-300 mr-1.5 tabular-nums">
                              {v.number}
                            </span>
                            {renderNested(v.text)}
                          </p>
                        ))}
                        {snippet.truncated && !expanded && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Toque em “Ler mais” para ver mais versículos.
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Não foi possível carregar o texto agora. Abra o capítulo para ler completo.
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-white/5 cursor-pointer"
                    >
                      {expanded ? 'Mostrar menos' : 'Ler mais'}
                    </button>
                    {openChapterFn && (
                      <button
                        type="button"
                        onClick={() => {
                          const cid = activeScripture.chapterId;
                          closeAll();
                          openChapterFn(cid);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                      >
                        Abrir capítulo
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </>
              )}

              {activeGlossary && (
                <>
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-white dark:bg-[#132036]">
                    <div className="flex items-center gap-2 min-w-0">
                      <BookMarked className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-editorial text-xl font-semibold leading-tight break-words">
                          {activeGlossary.term}
                        </h4>
                        {activeGlossary.origin && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {renderNested(activeGlossary.origin, [activeGlossary.term])}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={closeAll}
                      aria-label="Fechar definição"
                      className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3">
                    {navCtx.onCollectFlashcard && (() => {
                      const isCollected = isFlashcardCollected(navCtx.collectedFlashcardIds, activeGlossary);
                      const isSaved = isFlashcardCollected(navCtx.savedFlashcardIds, activeGlossary);
                      return (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 px-3 py-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            {isCollected ? 'Adicionado aos Colecionáveis' : 'Disponível nos Colecionáveis'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {navCtx.onOpenCollectibles && (
                              <button
                                type="button"
                                onClick={() => {
                                  const termKey = activeGlossary.id ?? activeGlossary.term;
                                  closeAll();
                                  navCtx.onOpenCollectibles!(`col:term:${termKey}`);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-emerald-900 dark:text-emerald-200 hover:underline cursor-pointer"
                              >
                                Ver coleção
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                            {navCtx.onToggleSaveFlashcard && (
                              <button
                                type="button"
                                onClick={() => navCtx.onToggleSaveFlashcard!(activeGlossary)}
                                aria-pressed={isSaved}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                                  isSaved
                                    ? 'bg-gold-50 dark:bg-gold-500/20 border-gold-400 text-gold-900 dark:text-gold-200'
                                    : 'bg-white dark:bg-[#132036] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                                }`}
                              >
                                <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />
                                {isSaved ? 'Salvo' : 'Salvar'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {renderNested(activeGlossary.shortDef, [activeGlossary.term])}
                    </p>

                    {expanded && (
                      <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-3.5 space-y-2 animate-teolearn-fade">
                        <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                          Como aplicar na leitura bíblica
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {renderNested(
                            activeGlossary.detail ??
                              `Ao encontrar o termo "${activeGlossary.term}", observe sempre o versículo anterior e posterior para entender se ele descreve um fato histórico, uma promessa da Nova Aliança ou uma instrução prática para a Igreja.`,
                            [activeGlossary.term]
                          )}
                        </p>
                      </div>
                    )}

                    {activeGlossary.biblicalExample && (
                      <p className="text-xs text-gold-700 dark:text-gold-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <strong>Veja na Bíblia:</strong> {renderNested(activeGlossary.biblicalExample, [activeGlossary.term])}
                      </p>
                    )}

                    {expanded && navCtx.onCompleteStudyReward && (() => {
                      const normTerm = normalizeStudyItemId(activeGlossary.term);
                      const isDone =
                        (navCtx.rewardedActionIds ?? []).includes(
                          makeStudyActionKey('term', activeGlossary.term),
                        ) ||
                        (navCtx.masteredTermIds ?? []).some(
                          (t) => normalizeStudyItemId(t) === normTerm,
                        );
                      return (
                        <StudyVerificationBar
                          compact
                          category="term"
                          itemId={activeGlossary.term}
                          title={activeGlossary.term}
                          xpAmount={STUDY_XP_RULES.term.defaultXp}
                          isCompleted={isDone}
                          check={{
                            prompt: `Sobre o termo "${activeGlossary.term}", como deve ser lido na Bíblia?`,
                            options: [
                              'Apenas como palavra moderna sem ligação com o contexto bíblico',
                              'Observando o contexto dos versículos ao redor e o plano da aliança',
                              'Como nome próprio exclusivo de uma cidade grega',
                            ],
                            correctIndex: 1,
                          }}
                          onConfirmStudy={() =>
                            navCtx.onCompleteStudyReward!({
                              category: 'term',
                              itemId: activeGlossary.term,
                              title: `Termo dominado: ${activeGlossary.term}`,
                              subtitle: activeGlossary.origin || 'Vocabulário bíblico e teológico',
                              verified: true,
                            })
                          }
                        />
                      );
                    })()}
                  </div>

                  <div className="shrink-0 px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-white/5 cursor-pointer"
                    >
                      {expanded ? 'Recolher' : 'Ler mais'}
                    </button>
                    <div className="flex items-center gap-2">
                      {navCtx.onOpenTerm && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = activeGlossary.id ?? activeGlossary.term;
                            closeAll();
                            navCtx.onOpenTerm!(target);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gold-300/70 dark:border-gold-500/40 bg-gold-50/80 dark:bg-gold-500/15 text-navy-900 dark:text-gold-200 text-xs font-semibold cursor-pointer"
                        >
                          Glossário
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={closeAll}
                        className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeEntity && activeEntity.original && (
                <>
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-white dark:bg-[#132036]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Languages className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-editorial text-xl font-semibold leading-tight break-words">
                          {activeEntity.original.word}
                        </h4>
                        <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                          {activeEntity.original.language}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={closeAll}
                      aria-label="Fechar palavra original"
                      className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3">
                    <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 p-3.5 flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-2xl font-serif font-semibold text-navy-950 dark:text-white">
                        {activeEntity.original.originalScript}
                      </span>
                      <div className="text-right">
                        <div className="text-xs font-mono font-semibold text-amber-800 dark:text-amber-300">
                          {activeEntity.original.transliteration}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Pronúncia: {activeEntity.original.pronunciation}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {renderNested(activeEntity.original.meaning, [activeEntity.original.word, activeEntity.original.transliteration])}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <strong>Ocorrências:</strong> {renderNested(activeEntity.original.exampleRef, [activeEntity.original.word])}
                    </p>

                    {navCtx.onCompleteStudyReward && (() => {
                      const origId = activeEntity.original!.moduleWordId ?? activeEntity.original!.key;
                      const isDone = (navCtx.rewardedActionIds ?? []).includes(
                        makeStudyActionKey('original_word', origId),
                      );
                      return (
                        <StudyVerificationBar
                          compact
                          category="original_word"
                          itemId={origId}
                          title={activeEntity.original!.word}
                          xpAmount={STUDY_XP_RULES.original_word.defaultXp}
                          isCompleted={isDone}
                          check={buildOriginalWordStudyCheck({
                            id: origId,
                            transliteration: activeEntity.original!.transliteration,
                            language: activeEntity.original!.language,
                            meaning: activeEntity.original!.meaning,
                          })}
                          onConfirmStudy={() =>
                            navCtx.onCompleteStudyReward!({
                              category: 'original_word',
                              itemId: origId,
                              title: `${activeEntity.original!.transliteration} (${activeEntity.original!.originalScript})`,
                              subtitle: `${activeEntity.original!.language} · Léxico original`,
                              verified: true,
                            })
                          }
                        />
                      );
                    })()}
                  </div>

                  <div className="shrink-0 px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={closeAll}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                    >
                      Fechar
                    </button>
                    {navCtx.onOpenOriginalLanguage && (
                      <button
                        type="button"
                        onClick={() => {
                          closeAll();
                          navCtx.onOpenOriginalLanguage!();
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                      >
                        Idiomas Originais
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </>
              )}

              {activeEntity && activeEntity.city && (
                <>
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-white dark:bg-[#132036]">
                    <div className="flex items-center gap-2 min-w-0">
                      <MapPin className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-editorial text-xl font-semibold leading-tight break-words">
                          {activeEntity.city.name}
                        </h4>
                        <span className="text-[11px] font-medium text-sky-700 dark:text-sky-300">
                          {activeEntity.city.region} · {activeEntity.city.testament}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={closeAll}
                      aria-label="Fechar local bíblico"
                      className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3">
                    {activeEntity.city.modernHint && (
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <strong>Localização atual:</strong> {activeEntity.city.modernHint}
                      </div>
                    )}
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {renderNested(activeEntity.city.description, [activeEntity.city.name, activeEntity.city.id])}
                    </p>
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Acontecimentos importantes
                      </div>
                      <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {activeEntity.city.events.slice(0, 4).map((ev) => (
                          <li key={ev} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0" />
                            <span>{renderNested(ev, [activeEntity.city!.name, activeEntity.city!.id])}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-xs text-gold-700 dark:text-gold-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <strong>Referências:</strong> {renderNested(activeEntity.city.refs, [activeEntity.city.name, activeEntity.city.id])}
                    </p>

                    {navCtx.onCompleteStudyReward && (() => {
                      const city = activeEntity.city!;
                      const cat = classifyAtlasLocationCategory(city);
                      const isDone = (navCtx.rewardedActionIds ?? []).includes(
                        makeStudyActionKey(cat, city.id),
                      );
                      return (
                        <StudyVerificationBar
                          compact
                          category={cat}
                          itemId={city.id}
                          title={city.name}
                          xpAmount={STUDY_XP_RULES[cat].defaultXp}
                          isCompleted={isDone}
                          check={buildAtlasStudyCheck(city)}
                          onConfirmStudy={() =>
                            navCtx.onCompleteStudyReward!({
                              category: cat,
                              itemId: city.id,
                              title: city.name,
                              subtitle: `${city.region} · ${city.testament}`,
                              verified: true,
                            })
                          }
                        />
                      );
                    })()}
                  </div>

                  <div className="shrink-0 px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={closeAll}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                    >
                      Fechar
                    </button>
                    {navCtx.onOpenAtlasPlace && (
                      <button
                        type="button"
                        onClick={() => {
                          const pid = activeEntity.city!.id;
                          closeAll();
                          navCtx.onOpenAtlasPlace!(pid);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                      >
                        Abrir no Atlas
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </>
              )}

              {activeEntity && activeEntity.person && (
                <>
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-white dark:bg-[#132036]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-editorial text-xl font-semibold leading-tight break-words">
                          {activeEntity.person.name}
                        </h4>
                        <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          {activeEntity.person.epithet} · {activeEntity.person.testament}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={closeAll}
                      aria-label="Fechar personagem"
                      className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {activeEntity.person.period} · {activeEntity.person.category}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {renderNested(activeEntity.person.summary, [activeEntity.person.name, activeEntity.person.id])}
                    </p>
                    <p className="text-xs text-gold-700 dark:text-gold-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <strong>Passagens-chave:</strong> {renderNested(activeEntity.person.keyRefs, [activeEntity.person.name, activeEntity.person.id])}
                    </p>

                    {navCtx.onCompleteStudyReward && (() => {
                      const person = activeEntity.person!;
                      const normName = normalizeStudyItemId(person.name);
                      const isDone =
                        (navCtx.rewardedActionIds ?? []).includes(
                          makeStudyActionKey('character', person.id),
                        ) ||
                        (navCtx.rewardedActionIds ?? []).includes(
                          makeStudyActionKey('character', normName),
                        ) ||
                        (navCtx.studiedCharacterIds ?? []).some(
                          (cid) => cid === person.id || normalizeStudyItemId(cid) === normName,
                        );
                      return (
                        <StudyVerificationBar
                          compact
                          category="character"
                          itemId={person.id}
                          title={person.name}
                          xpAmount={STUDY_XP_RULES.character.defaultXp}
                          isCompleted={isDone}
                          check={{
                            prompt: `Em qual parte das Escrituras e perfil atua ${person.name}?`,
                            options: [
                              `${person.testament} · ${person.epithet}`,
                              'Apenas em cartas apócrifas medievais',
                              'Somente como nome de uma região geográfica',
                            ],
                            correctIndex: 0,
                          }}
                          onConfirmStudy={() =>
                            navCtx.onCompleteStudyReward!({
                              category: 'character',
                              itemId: person.id,
                              title: `${person.name} estudado`,
                              subtitle: `${person.epithet} · ${person.testament}`,
                              verified: true,
                            })
                          }
                        />
                      );
                    })()}
                  </div>

                  <div className="shrink-0 px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={closeAll}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                    >
                      Fechar
                    </button>
                    {navCtx.onOpenCharacter && (
                      <button
                        type="button"
                        onClick={() => {
                          const cid = activeEntity.person!.id;
                          closeAll();
                          navCtx.onOpenCharacter!(cid);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                      >
                        Ver Personagem
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
