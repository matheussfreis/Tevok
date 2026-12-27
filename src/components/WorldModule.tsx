import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Globe2,
  Landmark,
  Search,
  Shuffle,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { TIMELINE_EVENTS, WORLD_ARTICLES } from '../data/advancedData';
import { BIBLICAL_CIVILIZATIONS } from '../data/civilizationsData';
import {
  CULTURAL_COMPARISONS_V040,
  WORLD_ENCYCLOPEDIA_V040,
  type EpistemicLevel,
} from '../data/worldEncyclopediaV040';
import {
  WORLD_CULTURAL_DOMAINS,
  WORLD_EXPANSION_V046,
  type WorldCulturalDomain,
  type WorldEpistemicTag,
} from '../data/worldExpansionV046';
import { TranslationId } from '../types/teolearn';
import { resolveRelatedCharacters } from '../utils/bibleCrossRefs';
import {
  buildArticleStudyCheck,
  buildTimelineStudyCheck,
  makeStudyActionKey,
  STUDY_XP_RULES,
  type StudyRewardRequest,
} from '../utils/studyXp';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { StudyVerificationBar } from './StudyVerificationBar';

interface WorldModuleProps {
  onBack: () => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  rewardedActionIds?: string[];
  studiedCharacterIds?: string[];
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenCharacters?: () => void;
  onOpenCharacter?: (charId: string) => void;
}

type WorldTab = 'povos' | 'cotidiano' | 'artigos' | 'linha' | 'enciclopedia';
type ArticleSection = 'Todas' | 'História' | 'Arqueologia' | 'Cultura' | 'Política e sociedade';
type TestamentFilter = 'Todos' | 'AT' | 'NT';

const EPISTEMIC_BADGE: Record<EpistemicLevel, { label: WorldEpistemicTag; cls: string }> = {
  evidencia: {
    label: 'Fato documentado',
    cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  interpretacao: {
    label: 'Interpretação histórica',
    cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  },
  hipotese: {
    label: 'Hipótese aberta',
    cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
};

const EPISTEMIC_TAG_CLASS: Record<WorldEpistemicTag, string> = {
  'Fato documentado': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  'Interpretação histórica': 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  'Hipótese aberta': 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
};

export const WorldModule: React.FC<WorldModuleProps> = ({
  onBack,
  translation = 'kja',
  glossaryPopovers = true,
  scripturePopovers = true,
  rewardedActionIds = [],
  onCompleteStudyReward,
  onOpenBibleChapter,
  onOpenCharacters,
  onOpenCharacter,
}) => {
  const rich = (text: string, enableGloss = glossaryPopovers) => (
    <RichBibleText
      text={text}
      translation={translation}
      enableGlossary={enableGloss}
      enableScripture={scripturePopovers}
      enableEntities
      enableOriginalWords
      onOpenBibleChapter={onOpenBibleChapter}
    />
  );

  const [tab, setTab] = useState<WorldTab>('povos');
  const [sectionFilter, setSectionFilter] = useState<ArticleSection>('Todas');
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('Todos');
  const [domainFilter, setDomainFilter] = useState<'Todos' | WorldCulturalDomain>('Todos');
  const [epistemicFilter, setEpistemicFilter] = useState<'Todas' | WorldEpistemicTag>('Todas');
  const [cultureQuery, setCultureQuery] = useState('');
  const [timelineQuery, setTimelineQuery] = useState('');
  const [civQuery, setCivQuery] = useState('');
  const [showControls, setShowControls] = useState(false);

  const [articleIdx, setArticleIdx] = useState(0);
  const [timelineIdx, setTimelineIdx] = useState(0);
  const [civIdx, setCivIdx] = useState(0);

  const articles = WORLD_ARTICLES.filter(
    (a) => sectionFilter === 'Todas' || a.section === sectionFilter,
  );

  const timelineItems = TIMELINE_EVENTS.filter((ev) => {
    const q = timelineQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      ev.title.toLowerCase().includes(q) ||
      ev.period.toLowerCase().includes(q) ||
      ev.ref.toLowerCase().includes(q)
    );
  });

  const civilizations = BIBLICAL_CIVILIZATIONS.filter((c) => {
    if (testamentFilter !== 'Todos' && c.testament !== 'Ambos' && c.testament !== testamentFilter) {
      return false;
    }
    const q = civQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.bibleConnection.toLowerCase().includes(q)
    );
  });

  const culturalEntries = WORLD_EXPANSION_V046.filter((entry) => {
    if (domainFilter !== 'Todos' && entry.domain !== domainFilter) return false;
    if (epistemicFilter !== 'Todas' && entry.epistemicTag !== epistemicFilter) return false;
    const q = cultureQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.title.toLowerCase().includes(q) ||
      entry.domain.toLowerCase().includes(q) ||
      entry.summary.toLowerCase().includes(q) ||
      entry.documentedFact.toLowerCase().includes(q) ||
      entry.bibleRefs.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setArticleIdx(0);
  }, [sectionFilter]);

  useEffect(() => {
    setTimelineIdx(0);
  }, [timelineQuery]);

  useEffect(() => {
    setCivIdx(0);
  }, [testamentFilter, civQuery]);

  const activeListLength =
    tab === 'artigos'
      ? articles.length
      : tab === 'linha'
      ? timelineItems.length
      : civilizations.length;

  const activeIdx =
    tab === 'artigos'
      ? Math.min(articleIdx, Math.max(0, articles.length - 1))
      : tab === 'linha'
      ? Math.min(timelineIdx, Math.max(0, timelineItems.length - 1))
      : Math.min(civIdx, Math.max(0, civilizations.length - 1));

  const setActiveIdx = (next: number) => {
    if (activeListLength === 0) return;
    const wrapped = ((next % activeListLength) + activeListLength) % activeListLength;
    if (tab === 'artigos') setArticleIdx(wrapped);
    else if (tab === 'linha') setTimelineIdx(wrapped);
    else setCivIdx(wrapped);
  };

  const handleRandom = () => {
    if (activeListLength <= 1) return;
    let pick = Math.floor(Math.random() * activeListLength);
    if (pick === activeIdx) pick = (activeIdx + 1) % activeListLength;
    setActiveIdx(pick);
  };

  const currentArticle = articles[activeIdx];
  const currentEvent = timelineItems[activeIdx];
  const currentCiv = civilizations[activeIdx];

  const hasActiveFilter =
    sectionFilter !== 'Todas' ||
    testamentFilter !== 'Todos' ||
    domainFilter !== 'Todos' ||
    epistemicFilter !== 'Todas' ||
    cultureQuery.trim().length > 0 ||
    timelineQuery.trim().length > 0 ||
    civQuery.trim().length > 0;

  return (
    <div className="space-y-4">
      {/* Header compacto */}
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
            Mundo Bíblico
          </h1>
          <InfoPopover
            title="Mundo Bíblico e Contexto"
            body={`${BIBLICAL_CIVILIZATIONS.length} povos e civilizações, ${WORLD_EXPANSION_V046.length} dossiês culturais em ${WORLD_CULTURAL_DOMAINS.length} domínios históricos, ${WORLD_ARTICLES.length} artigos, ${TIMELINE_EVENTS.length} marcos na linha do tempo e ${WORLD_ENCYCLOPEDIA_V040.length} registros arqueológicos epistêmicos.`}
            align="left"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowControls((v) => !v)}
          aria-label="Seções e filtros"
          title="Seções e filtros"
          className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-xl border text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
            showControls || hasActiveFilter
              ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-700 dark:text-gold-300'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-slate-700 dark:text-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>
            <span className="hidden sm:inline">Seções &amp; </span>Filtros
          </span>
        </button>
      </div>

      {/* Seletor rápido de modo em 5 abas distintas */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 bg-white dark:bg-[#111C30] p-1 rounded-2xl border border-slate-200 dark:border-slate-800">
        {[
          { id: 'povos' as const, label: `Povos · ${BIBLICAL_CIVILIZATIONS.length}`, icon: Landmark },
          { id: 'cotidiano' as const, label: `Cultura · ${WORLD_EXPANSION_V046.length}`, icon: Compass },
          { id: 'artigos' as const, label: `História · ${WORLD_ARTICLES.length}`, icon: Globe2 },
          { id: 'linha' as const, label: `Linha · ${TIMELINE_EVENTS.length}`, icon: Clock },
          { id: 'enciclopedia' as const, label: `Arqueol. · ${WORLD_ENCYCLOPEDIA_V040.length}`, icon: Landmark },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              data-testid={`world-tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-2 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                active
                  ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Gaveta de busca e filtros */}
      {showControls && (
        <div className="bg-white dark:bg-[#132036] border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3 shadow-sm animate-pop-in">
          {tab === 'povos' && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={civQuery}
                  onChange={(e) => setCivQuery(e.target.value)}
                  placeholder="Buscar povo, império ou região..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1626] text-xs sm:text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(['Todos', 'AT', 'NT'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTestamentFilter(tf)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        testamentFilter === tf
                          ? 'bg-gold-400 text-navy-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {tf === 'Todos'
                        ? 'Todos (AT + NT)'
                        : tf === 'AT'
                        ? 'Antigo Testamento'
                        : 'Novo Testamento'}
                    </button>
                  ))}
                </div>
                {(civQuery || testamentFilter !== 'Todos') && (
                  <button
                    type="button"
                    onClick={() => {
                      setCivQuery('');
                      setTestamentFilter('Todos');
                    }}
                    className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            </>
          )}

          {tab === 'cotidiano' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={cultureQuery}
                  onChange={(e) => setCultureQuery(e.target.value)}
                  placeholder="Buscar costume, alimentação, vestimenta, arquitetura, comércio..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1626] text-xs sm:text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(['Todas', 'Fato documentado', 'Interpretação histórica', 'Hipótese aberta'] as const).map(
                    (tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setEpistemicFilter(tag)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          epistemicFilter === tag
                            ? 'bg-gold-400 text-navy-950'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {tag}
                      </button>
                    ),
                  )}
                </div>
                {(cultureQuery || domainFilter !== 'Todos' || epistemicFilter !== 'Todas') && (
                  <button
                    type="button"
                    onClick={() => {
                      setCultureQuery('');
                      setDomainFilter('Todos');
                      setEpistemicFilter('Todas');
                    }}
                    className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'artigos' && (
            <div className="flex flex-wrap gap-1.5">
              {(['Todas', 'História', 'Arqueologia', 'Cultura', 'Política e sociedade'] as const).map(
                (s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSectionFilter(s);
                      setShowControls(false);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      sectionFilter === s
                        ? 'bg-gold-400 text-navy-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s}
                  </button>
                ),
              )}
            </div>
          )}

          {tab === 'linha' && (
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={timelineQuery}
                onChange={(e) => setTimelineQuery(e.target.value)}
                placeholder="Filtrar marco histórico ou século..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1626] text-xs sm:text-sm"
              />
            </div>
          )}

          {tab === 'enciclopedia' && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Todos os registros arqueológicos abaixo já separam <strong>Fato documentado</strong>,{' '}
              <strong>Interpretação histórica</strong> e <strong>Hipótese aberta</strong>.
            </p>
          )}
        </div>
      )}

      {/* NOVA ABA: COTIDIANO, CULTURA & DOMÍNIOS HISTÓRICOS (10 domínios, 12 dossiês) */}
      {tab === 'cotidiano' ? (
        <div className="space-y-4" data-testid="world-culture-expansion">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0C1829] text-white border border-white/10 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-editorial text-lg sm:text-xl font-semibold">
                Vida Cotidiana, Cultura Material e Instituições
              </h2>
              <span className="text-[11px] font-mono text-gold-300">
                {culturalEntries.length}/{WORLD_EXPANSION_V046.length} dossiês · {WORLD_CULTURAL_DOMAINS.length} domínios
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Explore os 10 domínios do mundo bíblico — clima, dieta, vestimentas, habitações, economia,
              guerra, instituições e arqueologia — distinguindo sempre{' '}
              <strong className="text-emerald-300">Fato documentado</strong>,{' '}
              <strong className="text-sky-300">Interpretação histórica</strong> e{' '}
              <strong className="text-amber-300">Hipótese aberta</strong>.
            </p>
          </div>

          {/* Seletor horizontal dos 10 domínios */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setDomainFilter('Todos')}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                domainFilter === 'Todos'
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                  : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Todos ({WORLD_EXPANSION_V046.length})
            </button>
            {WORLD_CULTURAL_DOMAINS.map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setDomainFilter(domain)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  domainFilter === domain
                    ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                    : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>

          {culturalEntries.length === 0 ? (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Nenhum dossiê cultural encontrado para esse filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDomainFilter('Todos');
                  setEpistemicFilter('Todas');
                  setCultureQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {culturalEntries.map((entry) => {
                const relatedChars = resolveRelatedCharacters(entry.relatedCharacterIds);
                return (
                  <article
                    key={entry.id}
                    data-testid={`world-culture-${entry.id}`}
                    className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3.5 shadow-sm flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                          {entry.domain} · {entry.testament} · {entry.period}
                        </span>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${EPISTEMIC_TAG_CLASS[entry.epistemicTag]}`}
                        >
                          {entry.epistemicTag}
                        </span>
                      </div>

                      <h3 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white leading-snug">
                        {entry.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {rich(entry.summary)}
                      </p>

                      <div className="space-y-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-2.5">
                          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                            Fato documentado:{' '}
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">{entry.documentedFact}</span>
                        </div>
                        <div className="rounded-xl bg-sky-500/5 border border-sky-500/20 p-2.5">
                          <span className="font-semibold text-sky-700 dark:text-sky-300">
                            Interpretação histórica:{' '}
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            {entry.historicalInterpretation}
                          </span>
                        </div>
                        <div className="rounded-xl bg-amber-500/5 border border-amber-500/20 p-2.5">
                          <span className="font-semibold text-amber-700 dark:text-amber-300">
                            Hipótese aberta:{' '}
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">{entry.openHypothesis}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-[11px] font-mono text-gold-700 dark:text-gold-300">
                        <span className="font-sans font-semibold text-slate-500 dark:text-slate-400 mr-1.5">
                          Passagens:
                        </span>
                        {rich(entry.bibleRefs, false)}
                      </div>

                      {relatedChars.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-0.5">
                            <Users className="w-3 h-3 text-gold-500" />
                            Personagens:
                          </span>
                          {relatedChars.map((ch) => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() =>
                                onOpenCharacter ? onOpenCharacter(ch.id) : onOpenCharacters?.()
                              }
                              className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-gold-500/20 text-[11px] font-semibold text-navy-900 dark:text-gold-200 transition-colors cursor-pointer"
                            >
                              {ch.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : tab === 'enciclopedia' ? (
        <div className="space-y-4" data-testid="world-encyclopedia-v040">
          <div className="p-4 rounded-2xl bg-[#0C1829] text-white border border-white/10 space-y-1">
            <h2 className="font-editorial text-lg font-semibold">
              Enciclopédia Epistêmica &amp; Arqueologia
            </h2>
            <p className="text-xs text-slate-300">
              Cada registro separa explicitamente <strong>Fato documentado</strong>,{' '}
              <strong>Interpretação histórica</strong> e <strong>Hipótese aberta</strong>.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {WORLD_ENCYCLOPEDIA_V040.map((entry) => {
              const badge = EPISTEMIC_BADGE[entry.epistemicLevel];
              return (
                <article
                  key={entry.id}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-gold-700 dark:text-gold-300 font-semibold">
                      {entry.section} · {entry.period}
                    </span>
                    <span className={`inline-flex px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <h3 className="font-editorial text-base font-semibold text-navy-900 dark:text-white leading-snug">
                    {entry.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rich(entry.summary)}</p>
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                        Fato documentado:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">{entry.evidence}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-sky-700 dark:text-sky-300">
                        Interpretação histórica:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">{entry.interpretation}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-amber-700 dark:text-amber-300">
                        Hipótese aberta:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">{entry.hypothesis}</span>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-gold-700 dark:text-gold-300 pt-1">
                    {rich(entry.bibleRefs, false)}
                  </div>
                </article>
              );
            })}
          </div>

          <section className="space-y-3 pt-2">
            <h3 className="font-editorial text-lg font-semibold text-navy-900 dark:text-white">
              Comparações Culturais (Antigo Oriente Próximo × Mundo Greco-Romano)
            </h3>
            <div className="grid md:grid-cols-3 gap-3">
              {CULTURAL_COMPARISONS_V040.map((cmp) => (
                <div
                  key={cmp.id}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2 text-xs"
                >
                  <h4 className="font-editorial text-sm font-semibold text-navy-900 dark:text-gold-300">
                    {cmp.topic}
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong>Israel / AOP:</strong> {cmp.ancientIsraelAndANE}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong>Mundo NT:</strong> {cmp.grecoRomanNTWorld}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 italic">{cmp.biblicalSignificance}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : activeListLength === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Nenhum registro encontrado para esse filtro.
          </p>
          <button
            type="button"
            onClick={() => {
              setSectionFilter('Todas');
              setTestamentFilter('Todos');
              setTimelineQuery('');
              setCivQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
          >
            Mostrar todos novamente
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tab === 'povos' && currentCiv && (
            <article
              key={currentCiv.id}
              data-testid={`world-civ-${currentCiv.id}`}
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm animate-pop-in"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-gold-700 dark:text-gold-300">
                    {currentCiv.testament}
                  </span>{' '}
                  · {currentCiv.period} · {currentCiv.region}
                </div>
                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeIdx + 1} / {activeListLength}
                </span>
              </div>

              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 dark:text-white">
                {currentCiv.name}
              </h2>

              <p className="text-base text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                {rich(currentCiv.summary)}
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
                  <div className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                    Conexão com as Escrituras
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rich(currentCiv.bibleConnection)}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
                  <div className="text-[11px] font-semibold text-navy-800 dark:text-slate-200">
                    Cultura e organização social
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rich(currentCiv.culturalHighlights)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-gold-700 dark:text-gold-300">
                <span className="font-sans font-semibold text-slate-500 dark:text-slate-400">
                  Passagens relacionadas:
                </span>
                {rich(currentCiv.refs, false)}
              </div>

              {onCompleteStudyReward && (
                <StudyVerificationBar
                  category="civilization"
                  itemId={currentCiv.id}
                  title={currentCiv.name}
                  xpAmount={STUDY_XP_RULES.civilization.defaultXp}
                  isCompleted={rewardedActionIds.includes(
                    makeStudyActionKey('civilization', currentCiv.id),
                  )}
                  check={{
                    prompt: currentCiv.checkQuestion,
                    options: currentCiv.checkOptions,
                    correctIndex: currentCiv.correctIndex,
                  }}
                  onConfirmStudy={() =>
                    onCompleteStudyReward({
                      category: 'civilization',
                      itemId: currentCiv.id,
                      title: currentCiv.name,
                      subtitle: `${currentCiv.region} · Povos e civilizações`,
                      verified: true,
                    })
                  }
                />
              )}
            </article>
          )}

          {tab === 'artigos' && currentArticle && (
            <article
              key={currentArticle.id}
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm animate-pop-in"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-slate-500 dark:text-slate-400">
                  {currentArticle.section} ·{' '}
                  <span className="font-semibold text-gold-700 dark:text-gold-300">
                    {currentArticle.classification}
                  </span>
                </div>
                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeIdx + 1} / {activeListLength}
                </span>
              </div>

              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 dark:text-white">
                {currentArticle.title}
              </h2>

              <p className="text-base text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                {rich(currentArticle.summary)}
              </p>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                {rich(currentArticle.details)}
              </p>

              {onCompleteStudyReward && (
                <StudyVerificationBar
                  category="event_period"
                  itemId={`art-${currentArticle.id}`}
                  title={currentArticle.title}
                  xpAmount={STUDY_XP_RULES.event_period.defaultXp}
                  isCompleted={rewardedActionIds.includes(
                    makeStudyActionKey('event_period', `art-${currentArticle.id}`),
                  )}
                  check={buildArticleStudyCheck(currentArticle)}
                  onConfirmStudy={() =>
                    onCompleteStudyReward({
                      category: 'event_period',
                      itemId: `art-${currentArticle.id}`,
                      title: currentArticle.title,
                      subtitle: `${currentArticle.section} · Contexto histórico`,
                      verified: true,
                    })
                  }
                />
              )}
            </article>
          )}

          {tab === 'linha' && currentEvent && (
            <article
              key={currentEvent.id}
              className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm animate-pop-in"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-gold-700 dark:text-gold-300">
                  {currentEvent.period}
                </span>
                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeIdx + 1} / {activeListLength}
                </span>
              </div>

              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 dark:text-white">
                {currentEvent.title}
              </h2>

              <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Grau de precisão cronológica:{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {currentEvent.uncertainty}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs font-mono text-gold-700 dark:text-gold-300">
                <span className="font-sans font-semibold text-slate-500 dark:text-slate-400">
                  Texto base:
                </span>
                {rich(currentEvent.ref, false)}
              </div>

              {onCompleteStudyReward && (
                <StudyVerificationBar
                  category="event_period"
                  itemId={`tl-${currentEvent.id}`}
                  title={currentEvent.title}
                  xpAmount={STUDY_XP_RULES.event_period.defaultXp}
                  isCompleted={rewardedActionIds.includes(
                    makeStudyActionKey('event_period', `tl-${currentEvent.id}`),
                  )}
                  check={buildTimelineStudyCheck(currentEvent)}
                  onConfirmStudy={() =>
                    onCompleteStudyReward({
                      category: 'event_period',
                      itemId: `tl-${currentEvent.id}`,
                      title: currentEvent.title,
                      subtitle: `${currentEvent.period} · Marco histórico`,
                      verified: true,
                    })
                  }
                />
              )}
            </article>
          )}

          {/* Barra de navegação 1-por-vez */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveIdx(activeIdx - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-semibold cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>

            <button
              type="button"
              onClick={handleRandom}
              title="Sortear outro item"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] hover:bg-slate-50 dark:hover:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Aleatório</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveIdx(activeIdx + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 hover:opacity-95 text-xs font-semibold cursor-pointer transition-opacity"
            >
              Próximo
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bridge contextual para Personagens (sem duplicação biográfica) */}
      {onOpenCharacters && (
        <div
          data-testid="world-characters-bridge"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300 min-w-0">
            <Users className="w-4 h-4 text-gold-500 shrink-0" />
            <span>
              Biografias, famílias e linhagens ficam reunidas no módulo{' '}
              <strong className="text-navy-900 dark:text-white">Personagens</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenCharacters}
            className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer shrink-0"
          >
            Abrir Personagens →
          </button>
        </div>
      )}
    </div>
  );
};
