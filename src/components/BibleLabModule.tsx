import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  FileText,
  GitBranch,
  HelpCircle,
  Lightbulb,
  MapPin,
  Network,
  NotebookPen,
  RefreshCw,
  ScrollText,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  filterLabStudies,
  getLabStudyDifficulty,
  LAB_CATEGORIES,
  LAB_DIFFICULTIES,
  LAB_STUDIES,
  LabCategoryId,
  LabDifficulty,
} from '../data/bibleLabData';
import { BIBLICAL_CHARACTERS } from '../data/charactersData';
import { GLOSSARY_TERMS } from '../data/glossaryData';
import { ALL_OT_STUDIES } from '../data/otStudies';
import { OT_GROUPS, type OTGroup } from '../data/otStudiesTypes';
import {
  getAtlasPlace,
  getRelatedCharactersForTerm,
  getRelatedStudiesForBook,
  getRelatedStudiesForCharacter,
  getRelatedStudiesForTerm,
  getRelatedTermsForCharacter,
  resolveRelatedCharacters,
  resolveRelatedTerms,
} from '../utils/bibleCrossRefs';
import { makeStudyActionKey, STUDY_XP_RULES, type StudyRewardRequest } from '../utils/studyXp';
import { ShareStudyButton } from './ShareStudyModal';
import { TeolearnState, TranslationId } from '../types/teolearn';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';

interface BibleLabModuleProps {
  state: TeolearnState;
  onBack: () => void;
  onSaveDiscovery: (studyId: string, title: string, note: string) => void;
  onStartSermon: (baseText: string, theme: string) => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenCharacter?: (characterId: string) => void;
  onOpenTerm?: (termId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenBookStudies?: (bookId: string, studyId?: string) => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
}

type LabToolMode = 'estudo' | 'comparar' | 'conexoes' | 'revisao';
type StudyWorkspaceTab = 'estruturado' | 'niveis' | 'arvore' | 'reflexao';
type ConnectionMode = 'livro' | 'personagem' | 'termo';
type QuizOutcome = 'correct' | 'wrong' | 'idk';

const OT_BOOKS_UNIQUE = Array.from(
  new Map(ALL_OT_STUDIES.map((s) => [s.bookId, { bookId: s.bookId, bookName: s.bookName, group: s.group }])).values()
);

function pickQuizBatch(group: 'Todos' | OTGroup, seed: number) {
  const pool = group === 'Todos' ? ALL_OT_STUDIES : ALL_OT_STUDIES.filter((s) => s.group === group);
  if (pool.length <= 5) return pool;
  const step = Math.max(1, Math.floor(pool.length / 5));
  const picked: typeof pool = [];
  const used = new Set<string>();
  for (let i = 0; i < 5; i++) {
    const idx = (seed * 7 + i * step) % pool.length;
    const item = pool[idx];
    if (!used.has(item.id)) {
      used.add(item.id);
      picked.push(item);
    }
  }
  return picked;
}

export const BibleLabModule: React.FC<BibleLabModuleProps> = ({
  state,
  onBack,
  onSaveDiscovery,
  onStartSermon,
  translation,
  glossaryPopovers,
  scripturePopovers,
  onOpenBibleChapter,
  onOpenCharacter,
  onOpenTerm,
  onOpenAtlasPlace,
  onOpenBookStudies,
  onCompleteStudyReward,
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
      onOpenBibleChapter={onOpenBibleChapter}
    />
  );

  // Top-level interactive tool mode
  const [toolMode, setToolMode] = useState<LabToolMode>('estudo');

  // Tool 1: Structured Study
  const [categoryFilter, setCategoryFilter] = useState<'all' | LabCategoryId>('all');
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'AT' | 'NT'>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<'Todas' | LabDifficulty>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCatalog, setShowCatalog] = useState(false);
  const [studyId, setStudyId] = useState(LAB_STUDIES[0].id);
  const [activeTab, setActiveTab] = useState<StudyWorkspaceTab>('estruturado');
  const [selectedBranchIdx, setSelectedBranchIdx] = useState(0);
  const [discoveryNote, setDiscoveryNote] = useState('');
  const [savedToast, setSavedToast] = useState('');

  // Tool 2: Passage Comparator
  const [compareLeftId, setCompareLeftId] = useState(LAB_STUDIES[0].id);
  const [compareRightId, setCompareRightId] = useState(
    LAB_STUDIES.find((s) => s.testament === 'AT')?.id ?? LAB_STUDIES[1].id
  );

  // Tool 3: Connections Explorer
  const [connMode, setConnMode] = useState<ConnectionMode>('livro');
  const [selectedBookId, setSelectedBookId] = useState(OT_BOOKS_UNIQUE[0]?.bookId ?? 'gen');
  const [selectedCharId, setSelectedCharId] = useState(
    BIBLICAL_CHARACTERS.find((c) => c.id === 'ch-abraao')?.id ?? BIBLICAL_CHARACTERS[0]?.id ?? ''
  );
  const [selectedTermId, setSelectedTermId] = useState(
    GLOSSARY_TERMS.find((t) => t.id === 'term-alianca')?.id ??
      GLOSSARY_TERMS.find((t) => Boolean(t.id))?.id ??
      ''
  );
  const [connSearch, setConnSearch] = useState('');

  // Tool 4: Practical Review Quiz (preserves "Não sei" separately!)
  const [quizGroup, setQuizGroup] = useState<'Todos' | OTGroup>('Todos');
  const [quizSeed, setQuizSeed] = useState(1);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizResults, setQuizResults] = useState<Record<string, { outcome: QuizOutcome; chosen?: number }>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const rewardedSet = useMemo(() => new Set(state.rewardedActionIds ?? []), [state.rewardedActionIds]);

  const filteredStudies = useMemo(
    () =>
      filterLabStudies(LAB_STUDIES, {
        category: categoryFilter,
        testament: testamentFilter,
        difficulty: difficultyFilter,
        query: searchQuery,
      }),
    [categoryFilter, testamentFilter, difficultyFilter, searchQuery]
  );

  const study = useMemo(() => {
    const exact = filteredStudies.find((s) => s.id === studyId);
    if (exact) return exact;
    return filteredStudies[0] ?? LAB_STUDIES[0];
  }, [filteredStudies, studyId]);

  const activeStudyIndex = useMemo(
    () => Math.max(0, filteredStudies.findIndex((s) => s.id === study.id)),
    [filteredStudies, study.id],
  );

  const branch = study.themeTree.branches[selectedBranchIdx] ?? study.themeTree.branches[0];

  const leftStudy = useMemo(
    () => LAB_STUDIES.find((s) => s.id === compareLeftId) ?? LAB_STUDIES[0],
    [compareLeftId]
  );
  const rightStudy = useMemo(
    () => LAB_STUDIES.find((s) => s.id === compareRightId) ?? LAB_STUDIES[1] ?? LAB_STUDIES[0],
    [compareRightId]
  );
  const sharedRefs = useMemo(() => {
    const leftBooks = new Set(leftStudy.connectedRefs.map((r) => r.split(' ')[0].toLowerCase()));
    return rightStudy.connectedRefs.filter((r) => leftBooks.has(r.split(' ')[0].toLowerCase()));
  }, [leftStudy, rightStudy]);

  const studyDone = rewardedSet.has(makeStudyActionKey('bible_lab', study.id));
  const compareKey = `cmp-${[leftStudy.id, rightStudy.id].sort().join('--')}`;
  const compareDone = rewardedSet.has(makeStudyActionKey('bible_lab', compareKey));

  const quizBatch = useMemo(() => pickQuizBatch(quizGroup, quizSeed), [quizGroup, quizSeed]);
  const currentQuizStudy = quizBatch[quizIdx] ?? quizBatch[0];
  const quizSummary = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let idk = 0;
    for (const st of quizBatch) {
      const r = quizResults[st.id];
      if (!r) continue;
      if (r.outcome === 'correct') correct += 1;
      else if (r.outcome === 'idk') idk += 1;
      else wrong += 1;
    }
    return { correct, wrong, idk, answered: correct + wrong + idk };
  }, [quizBatch, quizResults]);
  const quizRewardKey = `rev-${quizGroup.toLowerCase().replace(/\s+/g, '-')}-${quizSeed}`;
  const quizRewardDone = rewardedSet.has(makeStudyActionKey('bible_lab', quizRewardKey));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discoveryNote.trim()) return;
    onSaveDiscovery(study.id, `${study.reference} — ${study.title}`, discoveryNote.trim());
    setDiscoveryNote('');
    setSavedToast('Descoberta salva no seu caderno pessoal.');
    window.setTimeout(() => setSavedToast(''), 3500);
  };

  // Connections Explorer computed data
  const connBookStudies = useMemo(() => getRelatedStudiesForBook(selectedBookId), [selectedBookId]);
  const connBookChars = useMemo(
    () =>
      resolveRelatedCharacters(
        Array.from(new Set(connBookStudies.flatMap((s) => s.relatedCharacterIds)))
      ).slice(0, 14),
    [connBookStudies]
  );
  const connBookTerms = useMemo(
    () =>
      resolveRelatedTerms(
        Array.from(new Set(connBookStudies.flatMap((s) => s.relatedTermIds)))
      ).slice(0, 14),
    [connBookStudies]
  );
  const connBookPlaces = useMemo(
    () =>
      Array.from(new Set(connBookStudies.flatMap((s) => s.atlasPlaceIds ?? [])))
        .map((id) => getAtlasPlace(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 10),
    [connBookStudies]
  );

  const selectedChar = useMemo(
    () => BIBLICAL_CHARACTERS.find((c) => c.id === selectedCharId) ?? BIBLICAL_CHARACTERS[0],
    [selectedCharId]
  );
  const connCharStudies = useMemo(
    () => (selectedChar ? getRelatedStudiesForCharacter(selectedChar.id) : []),
    [selectedChar]
  );
  const connCharTerms = useMemo(
    () => (selectedChar ? getRelatedTermsForCharacter(selectedChar.id) : []),
    [selectedChar]
  );

  const termsWithId = useMemo(() => GLOSSARY_TERMS.filter((t) => Boolean(t.id)), []);
  const selectedTerm = useMemo(
    () => termsWithId.find((t) => t.id === selectedTermId) ?? termsWithId[0],
    [termsWithId, selectedTermId]
  );
  const connTermStudies = useMemo(
    () => (selectedTerm?.id ? getRelatedStudiesForTerm(selectedTerm.id) : []),
    [selectedTerm]
  );
  const connTermChars = useMemo(
    () => (selectedTerm ? getRelatedCharactersForTerm(selectedTerm) : []),
    [selectedTerm]
  );

  const filteredConnOptions = useMemo(() => {
    const q = connSearch.trim().toLowerCase();
    if (connMode === 'livro') {
      return OT_BOOKS_UNIQUE.filter((b) => !q || b.bookName.toLowerCase().includes(q) || b.group.toLowerCase().includes(q));
    }
    if (connMode === 'personagem') {
      return BIBLICAL_CHARACTERS.filter((c) => !q || c.name.toLowerCase().includes(q) || c.epithet.toLowerCase().includes(q));
    }
    return termsWithId.filter((t) => !q || t.term.toLowerCase().includes(q));
  }, [connMode, connSearch, termsWithId]);

  return (
    <div className="space-y-4">
      {/* Compact Header */}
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
            Laboratório Bíblico
          </h1>
          <InfoPopover
            title="Ferramentas Práticas de Estudo"
            body={`${LAB_STUDIES.length} estudos estruturados, comparador lado a lado de passagens, explorador de conexões (livros, personagens, termos e Atlas) e revisão prática conectada aos estudos do AT.`}
            align="left"
          />
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {LAB_STUDIES.length} estudos · 4 ferramentas
        </span>
      </div>

      {/* 4-Tool Mode Switcher */}
      <div
        role="tablist"
        aria-label="Ferramentas do Laboratório Bíblico"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2"
      >
        {(
          [
            { id: 'estudo', label: 'Estudo Estruturado', sub: `${LAB_STUDIES.length} passagens`, icon: FileText },
            { id: 'comparar', label: 'Comparar Passagens', sub: 'Lado a lado', icon: ArrowLeftRight },
            { id: 'conexoes', label: 'Conexões Bíblicas', sub: 'Livros · Termos · Atlas', icon: Network },
            { id: 'revisao', label: 'Revisão Prática', sub: 'Quiz com “Não sei”', icon: HelpCircle },
          ] as Array<{ id: LabToolMode; label: string; sub: string; icon: React.ComponentType<{ className?: string }> }>
        ).map((m) => {
          const Icon = m.icon;
          const active = toolMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setToolMode(m.id)}
              className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                active
                  ? 'bg-[#0C1829] text-white border-gold-400/70 shadow-sm'
                  : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400/60'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  active ? 'bg-gold-400/20 text-gold-300' : 'bg-gold-50 dark:bg-gold-500/10 text-gold-700 dark:text-gold-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className={`text-xs font-semibold truncate ${active ? 'text-white' : 'text-navy-900 dark:text-white'}`}>
                  {m.label}
                </div>
                <div className={`text-[10px] truncate ${active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                  {m.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ========================= TOOL 1: ESTUDO ESTRUTURADO ========================= */}
      {toolMode === 'estudo' && (
        <div className="space-y-4">
          {/* Focused Study Switcher Bar + Collapsible Catalog Drawer */}
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                data-testid="lab-toggle-catalog"
                onClick={() => setShowCatalog((v) => !v)}
                aria-expanded={showCatalog}
                className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 dark:text-gold-300 hover:underline cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {showCatalog
                    ? 'Ocultar catálogo'
                    : `Escolher outro estudo (${filteredStudies.length}/${LAB_STUDIES.length})`}
                </span>
                {showCatalog ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mr-1">
                  {filteredStudies.length > 0 ? `${activeStudyIndex + 1}/${filteredStudies.length}` : '0/0'}
                </span>
                <button
                  type="button"
                  disabled={activeStudyIndex <= 0}
                  onClick={() => {
                    const prev = filteredStudies[activeStudyIndex - 1];
                    if (prev) {
                      setStudyId(prev.id);
                      setSelectedBranchIdx(0);
                    }
                  }}
                  aria-label="Estudo anterior"
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-gold-400 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={activeStudyIndex >= filteredStudies.length - 1}
                  onClick={() => {
                    const next = filteredStudies[activeStudyIndex + 1];
                    if (next) {
                      setStudyId(next.id);
                      setSelectedBranchIdx(0);
                    }
                  }}
                  aria-label="Próximo estudo"
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-gold-400 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showCatalog && (
              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-3 animate-teolearn-fade">
                <div className="flex flex-wrap items-center gap-1.5">
                  {LAB_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryFilter(cat.id);
                        setSelectedBranchIdx(0);
                      }}
                      className={`px-3 py-1.5 min-h-[34px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        categoryFilter === cat.id
                          ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400 font-semibold'
                          : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-gold-400'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[190px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar livro, personagem, passagem ou tema..."
                      className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs"
                    />
                  </div>
                  <select
                    aria-label="Filtrar estudos por Testamento"
                    value={testamentFilter}
                    onChange={(e) => setTestamentFilter(e.target.value as 'ALL' | 'AT' | 'NT')}
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium"
                  >
                    <option value="ALL">AT + NT</option>
                    <option value="AT">Antigo Testamento</option>
                    <option value="NT">Novo Testamento</option>
                  </select>
                  <select
                    aria-label="Filtrar estudos por nível"
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value as 'Todas' | LabDifficulty)}
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium"
                  >
                    {LAB_DIFFICULTIES.map((diff) => (
                      <option key={diff} value={diff}>
                        {diff === 'Todas' ? 'Nível: Todos' : diff}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
                  {filteredStudies.map((st) => {
                    const active = st.id === study.id;
                    const done = rewardedSet.has(makeStudyActionKey('bible_lab', st.id));
                    const diff = getLabStudyDifficulty(st);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setStudyId(st.id);
                          setSelectedBranchIdx(0);
                          setShowCatalog(false);
                        }}
                        className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0C1829] text-white border-gold-400/60 shadow-sm'
                            : 'bg-slate-50/70 dark:bg-navy-950 border-slate-200 dark:border-slate-800 hover:border-gold-400/60'
                        }`}
                      >
                        <div className={`text-[11px] font-semibold flex items-center justify-between gap-1 ${active ? 'text-gold-300' : 'text-gold-700 dark:text-gold-300'}`}>
                          <span className="truncate">{st.reference}</span>
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] opacity-85 shrink-0">
                            {done && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                            {st.testament}
                          </span>
                        </div>
                        <div className={`text-xs font-semibold mt-0.5 line-clamp-1 ${active ? 'text-white' : 'text-navy-900 dark:text-slate-100'}`}>
                          {st.title}
                        </div>
                        <div className={`text-[10px] mt-0.5 truncate ${active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                          {st.categoryLabel} · {diff} · {st.readingMinutes} min
                        </div>
                      </button>
                    );
                  })}
                  {filteredStudies.length === 0 && (
                    <div className="sm:col-span-2 lg:col-span-3 text-xs text-slate-500 py-3 text-center">
                      Nenhum estudo corresponde a esta busca. Limpe os filtros para ver todos os {LAB_STUDIES.length} estudos.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Focal Verse Hero */}
          <section className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-7 border border-gold-400/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gold-300">
              <span className="font-semibold">
                {study.reference} · {study.categoryLabel} · {getLabStudyDifficulty(study)} · {study.readingMinutes} min
              </span>
              <span className="text-slate-300">{study.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}</span>
            </div>

            <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-white leading-snug">
              {study.title}
            </h2>

            <blockquote className="font-editorial text-lg sm:text-xl text-gold-100 leading-relaxed border-l-2 border-gold-400 pl-3.5">
              {study.focalVerse}
            </blockquote>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              {study.summary}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
              <div className="text-xs text-slate-200 [&_button]:text-amber-200 [&_button]:decoration-amber-400/70 [&_button:hover]:text-white [&_a]:text-amber-200">
                <span className="text-gold-300 font-semibold mr-1.5">Referências conectadas:</span>
                {rich(study.connectedRefs.join(' · '), false)}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onCompleteStudyReward && (
                  studyDone ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Estudo concluído
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onCompleteStudyReward({
                          category: 'bible_lab',
                          itemId: study.id,
                          title: `${study.reference} — ${study.title}`,
                          subtitle: `Laboratório Bíblico · ${study.categoryLabel}`,
                          verified: true,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-semibold text-xs cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Concluir estudo (+{STUDY_XP_RULES.bible_lab.defaultXp} XP)
                    </button>
                  )
                )}
                {onOpenBibleChapter && (
                  <button
                    type="button"
                    onClick={() => onOpenBibleChapter(study.chapterId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-white/25 hover:bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-gold-300" />
                    Ler capítulo
                  </button>
                )}
                <ShareStudyButton
                  variant="dark"
                  className="min-h-[40px]"
                  input={{
                    origin: 'laboratorio',
                    kicker: `${study.testament} · ${study.categoryLabel}`,
                    title: study.title,
                    quote: study.focalVerse,
                    reference: study.reference,
                    reflection: study.summary,
                    reflectionLabel: 'Síntese do laboratório',
                  }}
                />
                <button
                  type="button"
                  onClick={() => onStartSermon(study.reference, study.title)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 font-semibold text-xs cursor-pointer"
                >
                  <ScrollText className="w-3.5 h-3.5" />
                  Preparar esboço
                </button>
              </div>
            </div>
          </section>

          {/* Workspace Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-white/10 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'estruturado', label: 'Texto, Interpretação e Aplicação', icon: FileText },
                { id: 'niveis', label: '7 Níveis de Exegese', icon: Compass },
                { id: 'arvore', label: 'Árvore de Conexões', icon: GitBranch },
                { id: 'reflexao', label: 'Reflexão e Caderno', icon: NotebookPen },
              ] as Array<{ id: StudyWorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-white dark:bg-navy-900 shadow-sm text-navy-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'estruturado' && (
            <div className="grid md:grid-cols-2 gap-4 animate-teolearn-fade">
              <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-navy-900 dark:text-gold-300">
                  <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                  1. O que o Texto Bíblico afirma
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {rich(study.biblicalTextObservation)}
                </p>
              </article>

              <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-navy-900 dark:text-gold-300">
                  <Compass className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                  2. Contexto Histórico-Cultural
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {rich(study.historicalCulturalContext)}
                </p>
              </article>

              <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-navy-900 dark:text-gold-300">
                  <Sparkles className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                  3. Interpretação Teológica Fundamentada
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {rich(study.theologicalInterpretation)}
                </p>
              </article>

              <article className="bg-gold-50/60 dark:bg-gold-500/10 border border-gold-200/80 dark:border-gold-500/30 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-gold-900 dark:text-gold-200">
                  <Lightbulb className="w-4 h-4 text-gold-700 dark:text-gold-300" />
                  4. Aplicação Prática Equilibrada
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {rich(study.practicalApplication)}
                </p>
              </article>
            </div>
          )}

          {activeTab === 'niveis' && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl animate-teolearn-fade">
              {study.levels.map((lv) => (
                <div key={lv.level} className="p-4 sm:p-5 space-y-1">
                  <div className="text-xs font-mono text-gold-700 dark:text-gold-300 font-semibold">
                    0{lv.level}. {lv.name}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{rich(lv.content)}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'arvore' && (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 animate-teolearn-fade">
              <div>
                <h3 className="font-editorial text-xl font-semibold">Árvore de temas e conexões</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Toque em qualquer ramo para ver os desdobramentos temáticos e bíblicos da passagem.
                </p>
              </div>
              <div className="bg-slate-50 dark:bg-navy-950 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
                <div className="text-center mb-4">
                  <span className="inline-block px-4 py-2 rounded-lg bg-[#0C1829] dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm">
                    {study.themeTree.root}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {study.themeTree.branches.map((b, i) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => setSelectedBranchIdx(i)}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        selectedBranchIdx === i
                          ? 'border-gold-500 bg-gold-50 dark:bg-gold-500/15'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C30] hover:border-gold-400/60'
                      }`}
                    >
                      <div className="text-xs font-semibold text-navy-900 dark:text-white">{b.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        → {b.children.join(' · ')}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <strong className="text-navy-900 dark:text-gold-300">Ramo selecionado ({branch.label}):</strong>{' '}
                  {rich(branch.insight)}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reflexao' && (
            <div className="grid lg:grid-cols-12 gap-5 animate-teolearn-fade">
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                  <h3 className="font-editorial text-lg font-semibold flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                    Perguntas para reflexão pessoal ou em grupo
                  </h3>
                  <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 list-decimal pl-5">
                    {study.reflectionQuestions.map((q) => (
                      <li key={q} className="leading-relaxed">{q}</li>
                    ))}
                  </ol>
                </div>

                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                  <h3 className="font-editorial text-lg font-semibold flex items-center gap-2">
                    <Compass className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                    Orientações para aprofundamento
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {study.deepeningGuide.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold-500 mt-2 shrink-0" />
                        <span className="leading-relaxed">{rich(step)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <form
                  onSubmit={handleSave}
                  className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <label htmlFor="lab-note" className="block font-editorial text-lg font-semibold">
                    Caderno de descobertas
                  </label>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Suas anotações ficam salvas e vinculadas ao estudo <strong>{study.reference}</strong>.
                  </p>
                  <textarea
                    id="lab-note"
                    rows={4}
                    value={discoveryNote}
                    onChange={(e) => setDiscoveryNote(e.target.value)}
                    placeholder="Registre uma observação textual, pergunta ou aplicação pessoal..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-950 text-xs sm:text-sm"
                  />
                  {savedToast && (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{savedToast}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                  >
                    Salvar descoberta no caderno
                  </button>
                </form>

                {state.savedDiscoveries.length > 0 && (
                  <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
                    <h4 className="font-editorial text-base font-semibold">
                      Descobertas salvas ({state.savedDiscoveries.length})
                    </h4>
                    <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs max-h-60 overflow-y-auto pr-1">
                      {state.savedDiscoveries.map((d) => (
                        <li key={d.id} className="py-2.5 space-y-0.5">
                          <div className="font-semibold text-gold-700 dark:text-gold-300">{d.title}</div>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{d.note}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================= TOOL 2: COMPARADOR DE PASSAGENS ========================= */}
      {toolMode === 'comparar' && (
        <div className="space-y-4 animate-teolearn-fade">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-lg sm:text-xl font-semibold">Comparador de Passagens</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Coloque dois estudos lado a lado para perceber paralelos entre Antigo e Novo Testamento, contexto e aplicação.
                </p>
              </div>
              {onCompleteStudyReward && leftStudy.id !== rightStudy.id && (
                compareDone ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Comparação registrada
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onCompleteStudyReward({
                        category: 'bible_lab',
                        itemId: compareKey,
                        title: `Comparação: ${leftStudy.reference} × ${rightStudy.reference}`,
                        subtitle: 'Comparador de passagens no Laboratório',
                        verified: true,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Concluir comparação (+{STUDY_XP_RULES.bible_lab.defaultXp} XP)
                  </button>
                )
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>Passagem A</span>
                <select
                  aria-label="Selecionar primeira passagem para comparar"
                  value={compareLeftId}
                  onChange={(e) => setCompareLeftId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {LAB_STUDIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.testament}] {s.reference} — {s.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>Passagem B</span>
                <select
                  aria-label="Selecionar segunda passagem para comparar"
                  value={compareRightId}
                  onChange={(e) => setCompareRightId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs font-medium text-slate-800 dark:text-slate-100"
                >
                  {LAB_STUDIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.testament}] {s.reference} — {s.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {sharedRefs.length > 0 && (
              <div className="p-3 rounded-xl bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/80 dark:border-gold-500/30 text-xs text-gold-900 dark:text-gold-200">
                <strong>Livros/referências em ponte:</strong> {sharedRefs.join(' · ')}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {[leftStudy, rightStudy].map((item, idx) => (
              <article
                key={`${item.id}-${idx}`}
                className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
              >
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2.5">
                  <span className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                    {item.testament} · {item.reference} · {item.categoryLabel}
                  </span>
                  <h3 className="font-editorial text-xl font-semibold mt-0.5">{item.title}</h3>
                </div>
                <div className="space-y-2.5 text-xs leading-relaxed">
                  <div>
                    <strong className="text-navy-900 dark:text-gold-300 block mb-0.5">Observação textual</strong>
                    <p className="text-slate-700 dark:text-slate-200">{item.biblicalTextObservation}</p>
                  </div>
                  <div>
                    <strong className="text-navy-900 dark:text-gold-300 block mb-0.5">Contexto histórico-cultural</strong>
                    <p className="text-slate-700 dark:text-slate-200">{item.historicalCulturalContext}</p>
                  </div>
                  <div>
                    <strong className="text-navy-900 dark:text-gold-300 block mb-0.5">Interpretação teológica</strong>
                    <p className="text-slate-700 dark:text-slate-200">{item.theologicalInterpretation}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-gold-50/50 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25">
                    <strong className="text-gold-900 dark:text-gold-200 block mb-0.5">Aplicação prática</strong>
                    <p className="text-slate-800 dark:text-slate-100">{item.practicalApplication}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ========================= TOOL 3: EXPLORADOR DE CONEXÕES ========================= */}
      {toolMode === 'conexoes' && (
        <div className="space-y-4 animate-teolearn-fade">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div>
              <h2 className="font-editorial text-lg sm:text-xl font-semibold">Explorador de Conexões Bíblicas</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Navegue entre os {ALL_OT_STUDIES.length} estudos do AT, {BIBLICAL_CHARACTERS.length} personagens, {termsWithId.length} termos teológicos e localidades do Atlas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'livro', label: 'Por Livro do AT' },
                  { id: 'personagem', label: 'Por Personagem' },
                  { id: 'termo', label: 'Por Termo Teológico' },
                ] as Array<{ id: ConnectionMode; label: string }>
              ).map((tabItem) => (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => {
                    setConnMode(tabItem.id);
                    setConnSearch('');
                  }}
                  className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold border cursor-pointer ${
                    connMode === tabItem.id
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tabItem.label}
                </button>
              ))}
              <div className="relative flex-1 min-w-0 w-full sm:w-auto sm:min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={connSearch}
                  onChange={(e) => setConnSearch(e.target.value)}
                  placeholder="Filtrar lista..."
                  className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-xs"
                />
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {connMode === 'livro' &&
                (filteredConnOptions as typeof OT_BOOKS_UNIQUE).map((b) => (
                  <button
                    key={b.bookId}
                    type="button"
                    onClick={() => setSelectedBookId(b.bookId)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      selectedBookId === b.bookId
                        ? 'bg-gold-50 dark:bg-gold-500/20 border-gold-500 text-gold-900 dark:text-gold-200 font-semibold'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950'
                    }`}
                  >
                    {b.bookName}
                  </button>
                ))}
              {connMode === 'personagem' &&
                (filteredConnOptions as typeof BIBLICAL_CHARACTERS).slice(0, 45).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCharId(c.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      selectedCharId === c.id
                        ? 'bg-gold-50 dark:bg-gold-500/20 border-gold-500 text-gold-900 dark:text-gold-200 font-semibold'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              {connMode === 'termo' &&
                (filteredConnOptions as typeof termsWithId).slice(0, 45).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => t.id && setSelectedTermId(t.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      selectedTermId === t.id
                        ? 'bg-gold-50 dark:bg-gold-500/20 border-gold-500 text-gold-900 dark:text-gold-200 font-semibold'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950'
                    }`}
                  >
                    {t.term}
                  </button>
                ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Studies connected */}
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
              <h3 className="font-editorial text-lg font-semibold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-gold-600 dark:text-gold-300" />
                Estudos do AT conectados (
                {connMode === 'livro'
                  ? connBookStudies.length
                  : connMode === 'personagem'
                  ? connCharStudies.length
                  : connTermStudies.length}
                )
              </h3>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {(connMode === 'livro'
                  ? connBookStudies
                  : connMode === 'personagem'
                  ? connCharStudies
                  : connTermStudies
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    disabled={!onOpenBookStudies}
                    onClick={() => onOpenBookStudies?.(st.bookId, st.id)}
                    className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950/60 hover:border-gold-400 text-xs flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate text-slate-900 dark:text-white">{st.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{st.bookName} · {st.difficulty}</div>
                    </div>
                    <span className="text-[10px] font-semibold text-gold-700 dark:text-gold-300 shrink-0">{st.keyRef}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Entities connected */}
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              {connMode === 'livro' && (
                <>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> Personagens ({connBookChars.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {connBookChars.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          disabled={!onOpenCharacter}
                          onClick={() => onOpenCharacter?.(c.id)}
                          className="px-2.5 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 hover:border-gold-400 cursor-pointer disabled:cursor-default"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Termos teológicos ({connBookTerms.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {connBookTerms.map((t) => (
                        <button
                          key={t.id ?? t.term}
                          type="button"
                          disabled={!onOpenTerm || !t.id}
                          onClick={() => t.id && onOpenTerm?.(t.id)}
                          className="px-2.5 py-1 rounded-lg text-xs border border-gold-200 dark:border-gold-500/30 bg-gold-50/70 dark:bg-gold-500/10 text-gold-900 dark:text-gold-200 hover:border-gold-500 cursor-pointer disabled:cursor-default"
                        >
                          {t.term}
                        </button>
                      ))}
                    </div>
                  </div>
                  {connBookPlaces.length > 0 && (
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> Localidades no Atlas ({connBookPlaces.length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {connBookPlaces.map((pl) => (
                          <button
                            key={pl.id}
                            type="button"
                            disabled={!onOpenAtlasPlace}
                            onClick={() => onOpenAtlasPlace?.(pl.id)}
                            className="px-2.5 py-1 rounded-lg text-xs border border-sky-200 dark:border-sky-800/60 bg-sky-50 dark:bg-sky-950/35 text-sky-900 dark:text-sky-200 cursor-pointer disabled:cursor-default"
                          >
                            {pl.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {connMode === 'personagem' && selectedChar && (
                <>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-editorial text-xl font-semibold">{selectedChar.name}</h3>
                      {onOpenCharacter && (
                        <button
                          type="button"
                          onClick={() => onOpenCharacter(selectedChar.id)}
                          className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                        >
                          Abrir ficha →
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{selectedChar.epithet}</p>
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Termos ligados ({connCharTerms.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {connCharTerms.map((t) => (
                        <button
                          key={t.id ?? t.term}
                          type="button"
                          disabled={!onOpenTerm || !t.id}
                          onClick={() => t.id && onOpenTerm?.(t.id)}
                          className="px-2.5 py-1 rounded-lg text-xs border border-gold-200 dark:border-gold-500/30 bg-gold-50/70 dark:bg-gold-500/10 text-gold-900 dark:text-gold-200 cursor-pointer disabled:cursor-default"
                        >
                          {t.term}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {connMode === 'termo' && selectedTerm && (
                <>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-editorial text-xl font-semibold">{selectedTerm.term}</h3>
                      {onOpenTerm && selectedTerm.id && (
                        <button
                          type="button"
                          onClick={() => onOpenTerm(selectedTerm.id!)}
                          className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                        >
                          Abrir glossário →
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{selectedTerm.shortDef}</p>
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> Personagens relacionados ({connTermChars.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {connTermChars.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          disabled={!onOpenCharacter}
                          onClick={() => onOpenCharacter?.(c.id)}
                          className="px-2.5 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 cursor-pointer disabled:cursor-default"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================= TOOL 4: REVISÃO PRÁTICA ========================= */}
      {toolMode === 'revisao' && (
        <div className="max-w-3xl mx-auto space-y-4 animate-teolearn-fade">
          <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-lg sm:text-xl font-semibold">Revisão Prática do Antigo Testamento</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Responda com honestidade: usar <strong>“Não sei”</strong> registra sua dúvida separadamente dos erros, sem punir seu aprendizado.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizSeed((s) => s + 1);
                  setQuizIdx(0);
                  setQuizResults({});
                  setQuizFinished(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-gold-400 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Nova rodada
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {(['Todos', ...OT_GROUPS] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setQuizGroup(g);
                    setQuizIdx(0);
                    setQuizResults({});
                    setQuizFinished(false);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold border cursor-pointer ${
                    quizGroup === g
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
                      : 'bg-slate-50 dark:bg-navy-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {!quizFinished && currentQuizStudy && (() => {
            const ans = quizResults[currentQuizStudy.id];
            const q = currentQuizStudy.quickQuiz;
            return (
              <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-gold-700 dark:text-gold-300">
                    {currentQuizStudy.bookName} · {currentQuizStudy.keyRef}
                  </span>
                  <span className="font-mono tabular-nums">
                    Questão {quizIdx + 1} de {quizBatch.length}
                  </span>
                </div>

                <h3 className="font-editorial text-lg sm:text-xl font-semibold leading-snug">
                  {q.prompt}
                </h3>

                <div className="space-y-2">
                  {q.options.map((opt, idx) => {
                    const isPicked = ans?.chosen === idx;
                    const isRight = idx === q.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-navy-950 hover:border-gold-400';
                    if (ans) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200';
                      else if (isPicked && ans.outcome === 'wrong') cls = 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(ans)}
                        onClick={() => {
                          setQuizResults((prev) => ({
                            ...prev,
                            [currentQuizStudy.id]: {
                              outcome: idx === q.correctIndex ? 'correct' : 'wrong',
                              chosen: idx,
                            },
                          }));
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={Boolean(ans)}
                    onClick={() => {
                      setQuizResults((prev) => ({
                        ...prev,
                        [currentQuizStudy.id]: { outcome: 'idk' },
                      }));
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-xl border border-dashed text-xs font-semibold cursor-pointer disabled:cursor-default ${
                      ans?.outcome === 'idk'
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200'
                        : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    Não sei (marcar para revisão honesta)
                  </button>
                </div>

                {ans && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                    <div className={`font-semibold ${
                      ans.outcome === 'correct'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : ans.outcome === 'idk'
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}>
                      {ans.outcome === 'correct'
                        ? 'Resposta correta!'
                        : ans.outcome === 'idk'
                        ? 'Registrado como “Não sei” — ótimo passo de honestidade.'
                        : 'Quase lá — veja a explicação bíblica:'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{q.explanation}</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  {onOpenBookStudies ? (
                    <button
                      type="button"
                      onClick={() => onOpenBookStudies(currentQuizStudy.bookId, currentQuizStudy.id)}
                      className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
                    >
                      Abrir estudo completo →
                    </button>
                  ) : <span />}

                  {ans && (
                    <button
                      type="button"
                      onClick={() => {
                        if (quizIdx < quizBatch.length - 1) setQuizIdx((i) => i + 1);
                        else setQuizFinished(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                    >
                      {quizIdx < quizBatch.length - 1 ? 'Próxima questão →' : 'Ver resultado'}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {quizFinished && (
            <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-center">
              <h3 className="font-editorial text-2xl font-semibold">Resumo da Revisão</h3>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-300">{quizSummary.correct}</div>
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-200 font-medium">Acertos</div>
                </div>
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                  <div className="font-mono text-xl font-bold text-rose-700 dark:text-rose-300">{quizSummary.wrong}</div>
                  <div className="text-[11px] text-rose-800 dark:text-rose-200 font-medium">Erros</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                  <div className="font-mono text-xl font-bold text-amber-700 dark:text-amber-300">{quizSummary.idk}</div>
                  <div className="text-[11px] text-amber-800 dark:text-amber-200 font-medium">Não sei</div>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {onCompleteStudyReward && quizSummary.correct >= 3 && !quizRewardDone && (
                  <button
                    type="button"
                    onClick={() =>
                      onCompleteStudyReward({
                        category: 'bible_lab',
                        itemId: quizRewardKey,
                        title: `Revisão Prática (${quizGroup})`,
                        subtitle: `${quizSummary.correct} acertos · ${quizSummary.idk} “Não sei”`,
                        verified: true,
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Registrar conclusão (+{STUDY_XP_RULES.bible_lab.defaultXp} XP)
                  </button>
                )}
                {quizRewardDone && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Revisão registrada no progresso!
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setQuizSeed((s) => s + 1);
                    setQuizIdx(0);
                    setQuizResults({});
                    setQuizFinished(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                >
                  Fazer nova rodada
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
