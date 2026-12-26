import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  FileText,
  GitBranch,
  HelpCircle,
  Lightbulb,
  NotebookPen,
  ScrollText,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  filterLabStudies,
  LAB_CATEGORIES,
  LAB_STUDIES,
  LabCategoryId,
} from '../data/bibleLabData';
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
}

type StudyWorkspaceTab = 'estruturado' | 'niveis' | 'arvore' | 'reflexao';

export const BibleLabModule: React.FC<BibleLabModuleProps> = ({
  state,
  onBack,
  onSaveDiscovery,
  onStartSermon,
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
      onOpenBibleChapter={onOpenBibleChapter}
    />
  );

  const [categoryFilter, setCategoryFilter] = useState<'all' | LabCategoryId>('all');
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'AT' | 'NT'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [studyId, setStudyId] = useState(LAB_STUDIES[0].id);
  const [activeTab, setActiveTab] = useState<StudyWorkspaceTab>('estruturado');
  const [selectedBranchIdx, setSelectedBranchIdx] = useState(0);
  const [discoveryNote, setDiscoveryNote] = useState('');
  const [savedToast, setSavedToast] = useState('');

  const filteredStudies = useMemo(
    () =>
      filterLabStudies(LAB_STUDIES, {
        category: categoryFilter,
        testament: testamentFilter,
        query: searchQuery,
      }),
    [categoryFilter, testamentFilter, searchQuery]
  );

  const study = useMemo(() => {
    const exact = filteredStudies.find((s) => s.id === studyId);
    if (exact) return exact;
    return filteredStudies[0] ?? LAB_STUDIES[0];
  }, [filteredStudies, studyId]);

  const branch = study.themeTree.branches[selectedBranchIdx] ?? study.themeTree.branches[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discoveryNote.trim()) return;
    onSaveDiscovery(study.id, `${study.reference} — ${study.title}`, discoveryNote.trim());
    setDiscoveryNote('');
    setSavedToast('Descoberta salva no seu caderno pessoal.');
    window.setTimeout(() => setSavedToast(''), 3500);
  };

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
            title="Estudo Estruturado, Contexto e Aplicação"
            body={`${LAB_STUDIES.length} estudos bíblicos aprofundados que separam claramente o que o texto afirma, seu contexto histórico-cultural, a interpretação teológica e a aplicação prática.`}
            align="left"
          />
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {filteredStudies.length} de {LAB_STUDIES.length} estudos
        </span>
      </div>

      {/* Discovery Filter Bar (Categories + Testament + Search) */}
      <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {LAB_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategoryFilter(cat.id);
                setSelectedBranchIdx(0);
              }}
              className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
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
          <div className="relative flex-1 min-w-[200px]">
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
        </div>

        {/* Compact Horizontal / Scrollable Study Picker */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filteredStudies.map((st) => {
            const active = st.id === study.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setStudyId(st.id);
                  setSelectedBranchIdx(0);
                }}
                className={`shrink-0 w-56 text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0C1829] text-white border-gold-400/60 shadow-sm'
                    : 'bg-slate-50/70 dark:bg-navy-950 border-slate-200 dark:border-slate-800 hover:border-gold-400/60'
                }`}
              >
                <div className={`text-[11px] font-semibold flex items-center justify-between gap-1 ${active ? 'text-gold-300' : 'text-gold-700 dark:text-gold-300'}`}>
                  <span className="truncate">{st.reference}</span>
                  <span className="font-mono text-[10px] opacity-80">{st.testament}</span>
                </div>
                <div className={`text-xs font-semibold mt-0.5 line-clamp-1 ${active ? 'text-white' : 'text-navy-900 dark:text-slate-100'}`}>
                  {st.title}
                </div>
                <div className={`text-[11px] mt-0.5 truncate ${active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                  {st.categoryLabel} · {st.readingMinutes} min
                </div>
              </button>
            );
          })}
          {filteredStudies.length === 0 && (
            <div className="text-xs text-slate-500 py-2">
              Nenhum estudo corresponde a esta busca. Limpe os filtros para ver todos os {LAB_STUDIES.length} estudos.
            </div>
          )}
        </div>
      </div>

      {/* Focal Verse Hero */}
      <section className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-7 border border-gold-400/20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gold-300">
          <span className="font-semibold">
            {study.reference} · {study.categoryLabel} · {study.readingMinutes} min de estudo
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
            {onOpenBibleChapter && (
              <button
                type="button"
                onClick={() => onOpenBibleChapter(study.chapterId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-white/25 hover:bg-white/10 text-white text-xs font-semibold cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-gold-300" />
                Ler capítulo na Bíblia
              </button>
            )}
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

      {/* TAB 1: Explicit Separation of Biblical Text, Context, Interpretation, and Application */}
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

      {/* TAB 2: 7 Exegesis Levels */}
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

      {/* TAB 3: Interactive Theme Tree */}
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

      {/* TAB 4: Reflection Questions, Deepening Guide & Personal Notebook */}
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
                Suas anotações ficam salvas neste dispositivo e vinculadas ao estudo <strong>{study.reference}</strong>.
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
  );
};
