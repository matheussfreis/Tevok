import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { MinistryExercisesV040Panel } from './MinistryExercisesV040Panel';
import { ArrowCarousel } from './ArrowCarousel';
import { InlineDomainQuiz } from './InlineDomainQuiz';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { PRACTICAL_SCENARIOS } from '../data/giftsData';
import {
  GIFT_CATEGORIES_META,
  STRUCTURED_GIFTS_LIBRARY,
  type GiftCategoryId,
  type StructuredGiftStudyItem,
} from '../data/giftsStructuredData';
import { getDomainQuizQuestions } from '../engine/megaQuizBank';
import { QuizAttempt, QuizQuestion, TeolearnState, TranslationId } from '../types/teolearn';

interface GiftsModuleProps {
  state: TeolearnState;
  onBack: () => void;
  onSaveGiftAnswer?: (id: string, value: number) => void;
  onOpenFormacaoAfinidades?: () => void;
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>, question: QuizQuestion) => void;
  onCompleteGiftsQuiz: (correctCount: number, totalCount: number) => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
}

type GiftsTab = 'estudo' | 'discernir' | 'pratica' | 'quiz';
type StudyStage = 'overview' | 'category_list' | 'reader';

const READER_STEP_LABELS = [
  'Definição',
  'Fundamento Bíblico',
  'Contexto Teológico',
  'Exemplos Bíblicos',
  'Aplicação Prática',
  'Reflexão Final',
] as const;

const DISCERNMENT_PILLARS = [
  {
    id: 'dp-1',
    title: '1. Teste da Palavra (Escrituras)',
    reference: '1 João 4:1; 1 Tessalonicenses 5:20–21',
    spiritSign:
      'Concorda integralmente com o caráter e o ensino claro da Bíblia. Nunca contradiz o evangelho nem cria “novas revelações” acima da Escritura.',
    fleshSign:
      'Pede para ignorar um versículo claro, inventa regras pessoais ou diz “Deus me revelou algo que você não pode questionar”.',
    question: 'Esta impressão ou fala resiste ao exame calmo da Bíblia aberta?',
  },
  {
    id: 'dp-2',
    title: '2. Teste de Cristo (Cristologia)',
    reference: '1 João 4:2–3; João 16:14',
    spiritSign:
      'O Espírito Santo sempre glorifica Jesus Cristo — Sua cruz, ressurreição, suficiência e santidade.',
    fleshSign:
      'O centro da conversa vira a pessoa do “profeta”, vaidade pessoal, dinheiro ou medo espiritual.',
    question: 'Isso me aproxima de Jesus com humildade ou exalta o ego de alguém?',
  },
  {
    id: 'dp-3',
    title: '3. Teste do Fruto e da Paz',
    reference: 'Gálatas 5:22–23; Tiago 3:17',
    spiritSign:
      'Produz amor, mansidão, domínio próprio, verdade pura e paz lúcida — mesmo quando confronta um pecado com firmeza.',
    fleshSign:
      'Nasce de raiva impulsiva, ciúme, pânico imediato, ansiedade acelerada ou necessidade de aprovação.',
    question: 'Qual fruto aparece no meu caráter e no ambiente após obedecer a essa direção?',
  },
  {
    id: 'dp-4',
    title: '4. Teste da Edificação e Ordem',
    reference: '1 Coríntios 14:3, 29, 40',
    spiritSign:
      'Visa edificação, exortação e consolação do Corpo, respeitando a ordem no culto e o discernimento da comunidade madura.',
    fleshSign:
      'Gera confusão, competição entre dons, acusações públicas ou constrangimento de pessoas vulneráveis.',
    question: 'A igreja local é fortalecida e lideranças maduras confirmam com sabedoria?',
  },
];

export const GiftsModule: React.FC<GiftsModuleProps> = ({
  state,
  onBack,
  onOpenFormacaoAfinidades,
  onRecordAttempt,
  onCompleteGiftsQuiz,
  translation,
  glossaryPopovers,
  scripturePopovers,
  onOpenBibleChapter,
}) => {
  const activeTrans = translation ?? state.preferences.defaultTranslation;
  const gPop = glossaryPopovers ?? state.preferences.glossaryPopovers;
  const sPop = scripturePopovers ?? state.preferences.scripturePopovers;
  const rich = (text: string, enableGloss = gPop) => (
    <RichBibleText
      text={text}
      translation={activeTrans}
      enableGlossary={enableGloss}
      enableScripture={sPop}
      enableEntities
      enableOriginalWords
      onOpenBibleChapter={onOpenBibleChapter}
    />
  );

  const [tab, setTab] = useState<GiftsTab>('estudo');
  const [showMenu, setShowMenu] = useState(false);

  // Progressive 3-stage guided study flow (Overview -> Category List -> Step-by-Step Reader)
  const [studyStage, setStudyStage] = useState<StudyStage>('overview');
  const [selectedCategoryId, setSelectedCategoryId] = useState<GiftCategoryId>('ministeriais');
  const [selectedItemId, setSelectedItemId] = useState<string>(STRUCTURED_GIFTS_LIBRARY[0].id);
  const [readerStep, setReaderStep] = useState<number>(0);
  const [showDeepening, setShowDeepening] = useState(false);
  const [discernIdx, setDiscernIdx] = useState(0);

  const giftsQuestions = useMemo(() => getDomainQuizQuestions('dons'), []);

  const categoryItems = useMemo(
    () => STRUCTURED_GIFTS_LIBRARY.filter((item) => item.categoryId === selectedCategoryId),
    [selectedCategoryId],
  );

  const activeCategoryMeta = useMemo(
    () => GIFT_CATEGORIES_META.find((c) => c.id === selectedCategoryId) ?? GIFT_CATEGORIES_META[0],
    [selectedCategoryId],
  );

  const selectedItem = useMemo<StructuredGiftStudyItem>(
    () => categoryItems.find((item) => item.id === selectedItemId) ?? categoryItems[0] ?? STRUCTURED_GIFTS_LIBRARY[0],
    [categoryItems, selectedItemId],
  );

  const openCategoryList = (catId: GiftCategoryId) => {
    setSelectedCategoryId(catId);
    const first = STRUCTURED_GIFTS_LIBRARY.find((item) => item.categoryId === catId);
    if (first) setSelectedItemId(first.id);
    setStudyStage('category_list');
    setReaderStep(0);
    setShowDeepening(false);
  };

  const openItemReader = (itemId: string) => {
    setSelectedItemId(itemId);
    setReaderStep(0);
    setShowDeepening(false);
    setStudyStage('reader');
  };

  const tabLabel: Record<GiftsTab, string> = {
    estudo: 'Biblioteca Guiada',
    discernir: 'Discernir',
    pratica: 'Prática',
    quiz: 'Quiz',
  };

  return (
    <div className="space-y-4">
      {/* Header */}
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
          <h1 className="font-editorial text-xl sm:text-2xl font-semibold truncate">
            Dons, Fruto e Mordomia
          </h1>
          <InfoPopover
            title="Estudo Progressivo de Dons e Serviço"
            body={`${GIFT_CATEGORIES_META.length} categorias distintas (${STRUCTURED_GIFTS_LIBRARY.length} estudos bíblicos), leitura em etapas focadas, 4 critérios de discernimento, ${PRACTICAL_SCENARIOS.length} cenários práticos e ${giftsQuestions.length} questões.`}
            align="left"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowMenu((v) => !v)}
          aria-label="Alternar resumo teológico"
          title="Visão doutrinária"
          className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
            showMenu
              ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{tabLabel[tab]}</span>
        </button>
      </div>

      {/* Navigation Tabs (Afinidades moved to Formação Cristã) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'estudo' as const, label: `Estudo Guiado (${STRUCTURED_GIFTS_LIBRARY.length})` },
          { id: 'discernir' as const, label: 'Discernir a Voz' },
          { id: 'pratica' as const, label: `Prática (${PRACTICAL_SCENARIOS.length})` },
          { id: 'quiz' as const, label: `Quiz (${giftsQuestions.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            data-testid={`gifts-tab-${t.id}`}
            onClick={() => {
              setTab(t.id);
              setShowMenu(false);
            }}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-gold-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {showMenu && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-2">
          <p className="font-semibold text-navy-900 dark:text-gold-300">
            Organização teológica em 5 blocos distintos
          </p>
          <p className="leading-relaxed">
            Separamos claramente os <strong>dons de capacitação</strong> (Ministeriais, Espirituais e de Serviço)
            do <strong>Fruto do Espírito</strong> (caráter de todo cristão) e da{' '}
            <strong>Prosperidade e Mordomia Bíblica</strong> (princípio de administração fiel — nunca barganha).
          </p>
        </div>
      )}

      {/* ==================== TAB 1: ESTUDO PROGRESSIVO EM 3 ESTÁGIOS ==================== */}
      {tab === 'estudo' && (
        <div className="space-y-4" data-testid="gifts-structured-study">
          {/* STAGE 1: OVERVIEW + 5 CATEGORIES */}
          {studyStage === 'overview' && (
            <div className="space-y-4" data-testid="gifts-stage-overview">
              <div className="bg-[#0C1829] text-white border border-white/10 rounded-2xl p-5 sm:p-6 space-y-2.5">
                <div className="text-xs font-semibold text-[#DFB858] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>Jornada progressiva · 1 etapa por vez</span>
                </div>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold">
                  Explore Dons, Fruto e Mordomia sem sobrecarga
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                  Escolha uma categoria abaixo para ver sua lista focada de temas e estudar passo a passo — separando capacitações do Espírito, caráter cristão e princípios de mordomia fiel.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {GIFT_CATEGORIES_META.map((cat) => {
                  const count = STRUCTURED_GIFTS_LIBRARY.filter((i) => i.categoryId === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-testid={`gifts-category-${cat.id}`}
                      onClick={() => openCategoryList(cat.id)}
                      className="text-left p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400 transition-colors cursor-pointer flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              cat.isSpiritualGiftCategory
                                ? 'bg-gold-500/12 text-gold-700 dark:text-gold-300'
                                : 'bg-amber-500/12 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {cat.isSpiritualGiftCategory ? 'Dom' : 'Princípio / Caráter'}
                          </span>
                          <span className="text-xs font-mono tabular-nums text-slate-400">
                            {count} {count === 1 ? 'estudo' : 'estudos'}
                          </span>
                        </div>
                        <h3 className="font-editorial text-base font-semibold text-navy-900 dark:text-white">
                          {cat.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                          {cat.doctrinalDistinction}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-navy-900 dark:text-gold-300">
                        <span className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {cat.biblicalAnchor}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <span>Explorar</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {onOpenFormacaoAfinidades && (
                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-sm font-semibold text-navy-900 dark:text-white">
                      Mapeamento de Afinidades de Serviço
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Integrado à Formação Cristã para manter distinção clara entre vocação pessoal e dons do Espírito.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="gifts-open-afinidades"
                    onClick={onOpenFormacaoAfinidades}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-gold-400/60 text-xs font-semibold text-navy-900 dark:text-gold-300 hover:bg-gold-50 dark:hover:bg-gold-500/10 cursor-pointer shrink-0"
                  >
                    <span>Abrir em Formação Cristã</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STAGE 2: CLEAN CATEGORY ITEMS LIST */}
          {studyStage === 'category_list' && (
            <div className="space-y-4" data-testid="gifts-stage-list">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStudyStage('overview')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Todas as categorias</span>
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {categoryItems.length} estudos disponíveis
                </span>
              </div>

              <div
                data-testid="gifts-category-distinction"
                className={`rounded-2xl p-4 border flex items-start gap-3 text-xs sm:text-sm ${
                  activeCategoryMeta.isSpiritualGiftCategory
                    ? 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                    : 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-300/80 dark:border-amber-800 text-amber-950 dark:text-amber-100'
                }`}
              >
                {activeCategoryMeta.isSpiritualGiftCategory ? (
                  <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="font-semibold">
                    {activeCategoryMeta.title} · <span className="font-mono text-xs">{activeCategoryMeta.biblicalAnchor}</span>
                  </div>
                  <p className="leading-relaxed">{activeCategoryMeta.doctrinalDistinction}</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {categoryItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`gifts-item-${item.id}`}
                    onClick={() => openItemReader(item.id)}
                    className="text-left p-4 rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 hover:border-gold-400 transition-colors cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11px] font-mono text-gold-700 dark:text-gold-300">
                        {String(idx + 1).padStart(2, '0')} · {item.reference}
                      </div>
                      <div className="font-editorial text-base font-semibold text-navy-900 dark:text-white truncate">
                        {item.name}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 3: STEP-BY-STEP FOCUSED READER */}
          {studyStage === 'reader' && (
            <div className="max-w-3xl mx-auto space-y-4" data-testid="gifts-stage-reader">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStudyStage('category_list')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar à lista ({activeCategoryMeta.shortTitle})</span>
                </button>
                <span className="text-xs font-mono tabular-nums font-semibold text-gold-700 dark:text-gold-300">
                  Etapa {readerStep + 1} de {READER_STEP_LABELS.length}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-navy-900 dark:text-white truncate">
                    {selectedItem.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {READER_STEP_LABELS[readerStep]}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gold-500 dark:bg-gold-400 transition-all duration-300"
                    style={{
                      width: `${Math.round(((readerStep + 1) / READER_STEP_LABELS.length) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <article
                data-testid="gifts-structured-article"
                className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-5 shadow-sm"
              >
                <header className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                      {activeCategoryMeta.title} · {rich(selectedItem.reference, false)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                        selectedItem.isSpiritualGift
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {selectedItem.isSpiritualGift
                        ? 'Capacitação do Espírito (Dom)'
                        : activeCategoryMeta.id === 'fruto'
                        ? 'Caráter Cristão (Não é dom funcional)'
                        : 'Princípio Bíblico (Não é dom espiritual)'}
                    </span>
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 dark:text-white">
                    {selectedItem.name}
                  </h2>
                </header>

                {/* Focused Single-Step Content */}
                <div className="min-h-[160px] text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200 space-y-4">
                  {readerStep === 0 && (
                    <section data-testid="gifts-section-1" className="space-y-2">
                      <h3 className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                        1. Definição e introdução
                      </h3>
                      <p>{rich(selectedItem.definitionAndIntro)}</p>
                    </section>
                  )}

                  {readerStep === 1 && (
                    <section
                      data-testid="gifts-section-2"
                      className="rounded-xl p-4 bg-gold-50/60 dark:bg-gold-500/[0.08] border border-gold-200/70 dark:border-gold-500/25 space-y-2"
                    >
                      <h3 className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                        2. Fundamentação bíblica
                      </h3>
                      <p>{rich(selectedItem.biblicalFoundation)}</p>
                    </section>
                  )}

                  {readerStep === 2 && (
                    <section
                      data-testid="gifts-section-3"
                      className="rounded-xl p-4 bg-navy-50/70 dark:bg-white/[0.04] border border-navy-200/70 dark:border-slate-700 space-y-2"
                    >
                      <h3 className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                        3. Explicação e contexto teológico
                      </h3>
                      <p>{rich(selectedItem.theologicalExplanation)}</p>
                    </section>
                  )}

                  {readerStep === 3 && (
                    <section data-testid="gifts-section-4" className="space-y-2">
                      <h3 className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                        4. Exemplos e características bíblicas
                      </h3>
                      <p>{rich(selectedItem.biblicalExamples)}</p>
                    </section>
                  )}

                  {readerStep === 4 && (
                    <div className="space-y-3">
                      <section
                        data-testid="gifts-section-5"
                        className="rounded-xl p-4 bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/70 space-y-2"
                      >
                        <h3 className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          5. Aplicação prática
                        </h3>
                        <p>{rich(selectedItem.practicalApplication)}</p>
                      </section>

                      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          aria-expanded={showDeepening}
                          onClick={() => setShowDeepening((v) => !v)}
                          className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
                        >
                          <span>Aprofundamento teológico (opcional)</span>
                          {showDeepening ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {showDeepening && (
                          <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {rich(selectedItem.deepening)}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {readerStep === 5 && (
                    <section
                      data-testid="gifts-section-7"
                      className="rounded-xl p-4 bg-gold-50/60 dark:bg-gold-500/[0.08] border border-gold-200/70 dark:border-gold-500/25 space-y-2"
                    >
                      <h3 className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                        6. Reflexão final e conclusão
                      </h3>
                      <p>{rich(selectedItem.reflectionAndConclusion)}</p>
                    </section>
                  )}
                </div>

                {/* Step Footer */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={readerStep === 0}
                    onClick={() => setReaderStep((s) => Math.max(0, s - 1))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Anterior</span>
                  </button>

                  {readerStep < READER_STEP_LABELS.length - 1 ? (
                    <button
                      type="button"
                      data-testid="gifts-reader-next"
                      onClick={() => setReaderStep((s) => Math.min(READER_STEP_LABELS.length - 1, s + 1))}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer hover:opacity-95"
                    >
                      <span>Próxima etapa</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStudyStage('category_list')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Voltar à lista da categoria</span>
                    </button>
                  )}
                </div>
              </article>
            </div>
          )}
        </div>
      )}

      {/* DISCERNIMENTO: ESPÍRITO SANTO VS EMOÇÃO/CARNE */}
      {tab === 'discernir' && (
        <div className="space-y-4">
          <ArrowCarousel
            items={DISCERNMENT_PILLARS}
            controlledIndex={discernIdx}
            onIndexChange={setDiscernIdx}
            ariaLabel="Critérios bíblicos de discernimento espiritual"
            hideHeader
            renderItem={(p) => (
              <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-2xl font-semibold">{p.title}</h3>
                  <span className="text-xs font-semibold text-gold-700 dark:text-gold-300">
                    {rich(p.reference, false)}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4" />
                      Sinais do Espírito Santo
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rich(p.spiritSign)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-300">
                      <XCircle className="w-4 h-4" />
                      Alertas de Emoção / Carne
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rich(p.fleshSign)}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/30 text-xs sm:text-sm font-medium text-navy-900 dark:text-gold-200 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
                  <span>Pergunta de bolso: {p.question}</span>
                </div>
              </div>
            )}
          />

          <div className="flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={() => setTab('quiz')}
              className="px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
            >
              Testar discernimento no Quiz →
            </button>
          </div>
        </div>
      )}

      {/* SITUAÇÕES PRÁTICAS */}
      {tab === 'pratica' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Diretriz inegociável: evite manipulação espiritual, promessas de cura garantida ou substituição de cuidados médicos profissionais.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {PRACTICAL_SCENARIOS.map((sc) => (
              <div
                key={sc.id}
                className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
              >
                <h2 className="font-editorial text-xl font-semibold">{sc.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <strong>Situação:</strong> {rich(sc.situation)}
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-200">
                  <strong>Postura responsável:</strong> {rich(sc.responsibleResponse)}
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <strong>Atenção:</strong> {rich(sc.warning)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUIZ DE DONS E DISCERNIMENTO */}
      {tab === 'quiz' && (
        <InlineDomainQuiz
          title="Quiz de Dons Espirituais e Discernimento"
          subtitle="Discernir o Espírito Santo vs. emoção/carne, 1 Co 12–14 e ética pastoral"
          questions={giftsQuestions}
          translation={activeTrans}
          glossaryPopovers={gPop}
          scripturePopovers={sPop}
          soundEffects={state.preferences.soundEffects}
          completedCount={state.giftsQuizzesCompleted ?? 0}
          onRecordAttempt={onRecordAttempt}
          onCompleteSession={onCompleteGiftsQuiz}
          onOpenBibleChapter={onOpenBibleChapter}
        />
      )}

      {tab === 'estudo' && studyStage === 'overview' && (
        <MinistryExercisesV040Panel kind="gifts" />
      )}
    </div>
  );
};
