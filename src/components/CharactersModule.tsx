import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  GitBranch,
  Heart,
  MapPin,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  BIBLICAL_CHARACTERS,
  BiblicalCharacter,
  CHARACTER_GROUPS,
  CharacterGroup,
} from '../data/charactersData';
import { TeolearnState } from '../types/teolearn';
import {
  getRelatedStudiesForCharacter,
  getRelatedTermsForCharacter,
  resolveRelatedCharacters,
} from '../utils/bibleCrossRefs';
import { isContentSavedInState, SaveContentInput } from '../utils/savedItems';
import {
  canonicalizeStudiedCharacterIds,
  isCharacterStudied,
  STANDARD_CHARACTER_XP,
} from '../utils/characterProgress';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { KnowledgeNetworkPanel } from './KnowledgeNetworkPanel';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';

type BioTab = 'visao' | 'genealogia' | 'lugares' | 'personalidade';

interface CharactersModuleProps {
  state: TeolearnState;
  initialCharId?: string | null;
  onBack: () => void;
  onMarkStudied: (character: BiblicalCharacter) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenTerm?: (termIdOrName: string) => void;
  onOpenBookStudies?: (bookId: string, studyId?: string) => void;
}

export const CharactersModule: React.FC<CharactersModuleProps> = ({
  state,
  initialCharId,
  onBack,
  onMarkStudied,
  onToggleSaveContent,
  onOpenBibleChapter,
  onOpenAtlasPlace,
  onOpenTerm,
  onOpenBookStudies,
}) => {
  const [query, setQuery] = useState('');
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'NT' | 'AT'>('ALL');
  const [groupFilter, setGroupFilter] = useState<'Todas' | CharacterGroup>('Todas');
  const [selected, setSelected] = useState<BiblicalCharacter | null>(() =>
    initialCharId ? BIBLICAL_CHARACTERS.find((c) => c.id === initialCharId) ?? null : null
  );
  const [bioTab, setBioTab] = useState<BioTab>('visao');
  const [carouselIdx, setCarouselIdx] = useState(0);

  const studiedCount = useMemo(
    () => canonicalizeStudiedCharacterIds(state.studiedCharacterIds).ids.length,
    [state.studiedCharacterIds],
  );

  useEffect(() => {
    if (initialCharId) {
      const found = BIBLICAL_CHARACTERS.find((c) => c.id === initialCharId);
      if (found) setSelected(found);
    }
  }, [initialCharId]);

  useEffect(() => {
    if (!selected) return;
    setBioTab('visao');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIBLICAL_CHARACTERS.filter((c) => {
      if (testamentFilter !== 'ALL' && c.testament !== testamentFilter) return false;
      if (groupFilter !== 'Todas' && c.group !== groupFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.epithet.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        (c.nameMeaning ?? '').toLowerCase().includes(q) ||
        (c.genealogy ?? '').toLowerCase().includes(q) ||
        (c.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, testamentFilter, groupFilter]);

  const openChapter = (cid: string) => {
    setSelected(null);
    onOpenBibleChapter(cid);
  };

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
            Personagens ({BIBLICAL_CHARACTERS.length})
          </h1>
          <InfoPopover
            title="Perfis bíblicos completos"
            body={`Genealogia, família, datas, lugares no Atlas, personalidade e intenções — ${studiedCount} de ${BIBLICAL_CHARACTERS.length} estudados.`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-white/10 rounded-xl p-1">
          {(['ALL', 'NT', 'AT'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTestamentFilter(t);
                setCarouselIdx(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                testamentFilter === t
                  ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t === 'ALL' ? 'Todos' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Category Chips */}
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
            placeholder="Buscar personagem (ex.: Pedro, Paulo, Abraão, Davi, Rute, Ester...)"
            aria-label="Buscar personagem bíblico"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setGroupFilter('Todas');
              setCarouselIdx(0);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              groupFilter === 'Todas'
                ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Todas ({BIBLICAL_CHARACTERS.length})
          </button>
          {CHARACTER_GROUPS.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => {
                setGroupFilter(grp);
                setCarouselIdx(0);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                groupFilter === grp
                  ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                  : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>
      </div>

      {/* Swipeable Carousel */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
          Nenhum personagem encontrado para “{query}”.
        </div>
      ) : (
        <ArrowCarousel
          items={filtered}
          controlledIndex={carouselIdx}
          onIndexChange={setCarouselIdx}
          ariaLabel="Personagens bíblicos"
          title={groupFilter === 'Todas' ? 'Histórias que transformam' : groupFilter}
          subtitle={`${filtered.length} personagens`}
          renderItem={(ch) => {
            const done = isCharacterStudied(state, ch);
            return (
              <article className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="bg-[#0C1829] text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-[11px] font-medium text-gold-300 flex flex-wrap items-center gap-2">
                      <span>{ch.testament} · {ch.category} · {ch.period}</span>
                      {ch.comingSoonDeep && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 text-gold-200">
                          <Clock className="w-3 h-3" /> AT
                        </span>
                      )}
                    </div>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight flex items-center gap-2">
                      {ch.name}
                      {done && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-xl">{ch.epithet}</p>
                  </div>
                  <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 sm:min-w-[170px]">
                    <button
                      type="button"
                      onClick={() => setSelected(ch)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-950 text-xs font-semibold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Ver biografia completa
                    </button>
                    <span className="text-[11px] text-center text-slate-300">
                      {done ? 'Estudo concluído' : `+${STANDARD_CHARACTER_XP} XP ao concluir`}
                    </span>
                  </div>
                </div>

                {/* Quick Interactive Jumps directly on card */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(ch);
                      setBioTab('genealogia');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-gold-100 dark:hover:bg-gold-500/20 cursor-pointer"
                  >
                    <GitBranch className="w-3 h-3 text-gold-600 dark:text-gold-300" />
                    Genealogia & Família
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(ch);
                      setBioTab('lugares');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-gold-100 dark:hover:bg-gold-500/20 cursor-pointer"
                  >
                    <MapPin className="w-3 h-3 text-gold-600 dark:text-gold-300" />
                    Por onde passou ({ch.places?.length ?? 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(ch);
                      setBioTab('personalidade');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-gold-100 dark:hover:bg-gold-500/20 cursor-pointer"
                  >
                    <Heart className="w-3 h-3 text-gold-600 dark:text-gold-300" />
                    Personalidade & Intenções
                  </button>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <div className="text-xs text-gold-700 dark:text-gold-300">
                    <strong className="mr-1.5">Passagens:</strong>
                    <RichBibleText
                      text={ch.keyRefs}
                      translation={state.preferences.defaultTranslation}
                      enableGlossary={false}
                      enableScripture={state.preferences.scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </div>
                  <p>
                    <RichBibleText
                      text={ch.summary}
                      translation={state.preferences.defaultTranslation}
                      enableGlossary={state.preferences.glossaryPopovers}
                      enableScripture={state.preferences.scripturePopovers}
                      onOpenBibleChapter={onOpenBibleChapter}
                    />
                  </p>
                </div>
              </article>
            );
          }}
        />
      )}

      {/* Character Detail Portal Modal — STICKY HEADER & FOOTER so X is ALWAYS visible */}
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
              aria-label={`Estudo de ${selected.name}`}
              className="fixed z-50 inset-x-3 bottom-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-xl max-h-[86vh] flex flex-col rounded-3xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
            >
              {/* Sticky Header */}
              <div className="shrink-0 flex items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30]">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] font-medium text-gold-700 dark:text-gold-300">
                    {selected.testament} · {selected.category} · {selected.period}
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-tight break-words">
                    {selected.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{selected.epithet}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onToggleSaveContent && (() => {
                    const isSaved = isContentSavedInState(state, 'personagem', selected.id);
                    return (
                      <button
                        type="button"
                        aria-pressed={isSaved}
                        onClick={() =>
                          onToggleSaveContent({
                            category: 'personagem',
                            sourceId: selected.id,
                            title: selected.name,
                            subtitle: selected.epithet,
                            excerpt: selected.summary,
                            reference: selected.keyRefs,
                            moduleId: 'personagens',
                            targetId: selected.id,
                            chapterId: selected.chapterId,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                          isSaved
                            ? 'border-gold-400 bg-gold-50 dark:bg-gold-500/15 text-gold-800 dark:text-gold-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        <span>{isSaved ? 'Salvo' : 'Salvar'}</span>
                      </button>
                    );
                  })()}
                  <ShareStudyButton
                    variant="icon"
                    label={`Compartilhar ${selected.name}`}
                    input={{
                      origin: 'personagens',
                      kicker: `${selected.testament} · ${selected.category}`,
                      title: selected.name,
                      quote: selected.epithet,
                      reference: selected.keyRefs,
                      reflection: selected.mainLesson || selected.summary,
                      reflectionLabel: 'Lição de sua história',
                      extraText: selected.mainLesson ? selected.summary : undefined,
                      extraLabel: 'Resumo biográfico',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Fechar estudo do personagem"
                    className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sticky Tab Bar */}
              <div className="shrink-0 flex gap-1 px-4 sm:px-6 py-2.5 bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
                {[
                  { id: 'visao' as const, label: 'Visão Geral' },
                  { id: 'genealogia' as const, label: 'Genealogia & Família' },
                  { id: 'lugares' as const, label: 'Vida & Lugares' },
                  { id: 'personalidade' as const, label: 'Personalidade' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setBioTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      bioTab === t.id
                        ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
                <div className="text-xs text-gold-800 dark:text-gold-200 bg-gold-50 dark:bg-gold-500/10 border border-gold-200 dark:border-gold-500/30 rounded-xl px-3.5 py-2.5">
                  <strong className="mr-1.5">Passagens-chave:</strong>
                  <RichBibleText
                    text={selected.keyRefs}
                    translation={state.preferences.defaultTranslation}
                    enableGlossary={state.preferences.glossaryPopovers}
                    enableScripture={state.preferences.scripturePopovers}
                    onOpenBibleChapter={openChapter}
                  />
                </div>

                {bioTab === 'visao' && (
                  <div className="space-y-4">
                    {selected.nameMeaning && (
                      <div className="text-xs rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 px-3.5 py-2.5">
                        <strong className="text-navy-900 dark:text-gold-300 mr-1">Significado do nome:</strong>
                        {selected.nameMeaning}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        História e papel bíblico
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        <RichBibleText
                          text={selected.story}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={state.preferences.glossaryPopovers}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={openChapter}
                        />
                      </p>
                    </div>

                    {selected.mainEvents && selected.mainEvents.length > 0 && (
                      <div className="space-y-1.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Principais acontecimentos
                        </h3>
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                          {selected.mainEvents.map((ev) => (
                            <li key={ev} className="pl-3 border-l-2 border-gold-400/70">{ev}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selected.theologicalImportance && (
                      <div className="rounded-xl bg-navy-50/70 dark:bg-white/[0.04] border border-navy-200/60 dark:border-slate-700 p-3.5 text-xs space-y-1">
                        <div className="font-semibold text-navy-900 dark:text-gold-300">
                          Importância histórica e teológica
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                          {selected.theologicalImportance}
                        </p>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/50 p-3.5 space-y-1.5">
                        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          Pontos fortes
                        </div>
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                          {selected.strengths.map((s) => (
                            <li key={s}>• {s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-3.5 space-y-1.5">
                        <div className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                          Lição principal
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          {selected.mainLesson}
                        </p>
                      </div>
                    </div>

                    {selected.warning && (
                      <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 p-3 text-xs text-rose-900 dark:text-rose-200">
                        <strong>Alerta para nossa vida:</strong> {selected.warning}
                      </div>
                    )}

                    {/* Cross-module Connections */}
                    {(() => {
                      const relatedChars = resolveRelatedCharacters(selected.relatedCharacterIds).filter(
                        (c) => c.id !== selected.id
                      );
                      const relatedStudies = getRelatedStudiesForCharacter(selected.id).slice(0, 6);
                      const relatedTerms = getRelatedTermsForCharacter(selected.id).slice(0, 8);
                      if (
                        relatedChars.length === 0 &&
                        relatedStudies.length === 0 &&
                        relatedTerms.length === 0
                      ) {
                        return null;
                      }
                      return (
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                          {relatedChars.length > 0 && (
                            <div className="space-y-1.5">
                              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Personagens relacionados
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {relatedChars.map((rc) => (
                                  <button
                                    key={rc.id}
                                    type="button"
                                    onClick={() => setSelected(rc)}
                                    className="px-2.5 py-1 rounded-lg border border-gold-300/70 dark:border-gold-500/30 bg-gold-50/70 dark:bg-gold-500/10 text-xs font-semibold text-navy-900 dark:text-gold-200 hover:border-gold-400 cursor-pointer"
                                  >
                                    {rc.name}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {relatedTerms.length > 0 && onOpenTerm && (
                            <div className="space-y-1.5">
                              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Termos teológicos relacionados
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {relatedTerms.map((term) => (
                                  <button
                                    key={term.id ?? term.term}
                                    type="button"
                                    onClick={() => {
                                      setSelected(null);
                                      onOpenTerm(term.id ?? term.term);
                                    }}
                                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950/60 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-gold-400 cursor-pointer"
                                  >
                                    {term.term}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {relatedStudies.length > 0 && onOpenBookStudies && (
                            <div className="space-y-1.5">
                              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Estudos relacionados ({getRelatedStudiesForCharacter(selected.id).length})
                              </h3>
                              <div className="grid sm:grid-cols-2 gap-1.5">
                                {relatedStudies.map((st) => (
                                  <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => {
                                      setSelected(null);
                                      onOpenBookStudies(st.bookId, st.id);
                                    }}
                                    className="text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 bg-slate-50/70 dark:bg-white/[0.03] cursor-pointer"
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
                  </div>
                )}

                {bioTab === 'genealogia' && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
                      <div className="text-xs font-semibold text-navy-900 dark:text-gold-300 flex items-center gap-1.5">
                        <GitBranch className="w-3.5 h-3.5" />
                        Genealogia & Origem
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <RichBibleText
                          text={selected.genealogy ?? 'Genealogia não detalhada na Escritura.'}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={state.preferences.glossaryPopovers}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={openChapter}
                        />
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
                      <div className="text-xs font-semibold text-navy-900 dark:text-gold-300 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        Cônjuge & Família
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <RichBibleText
                          text={selected.spouseFamily ?? 'Não há registro de cônjuge ou filhos na Bíblia.'}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={state.preferences.glossaryPopovers}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={openChapter}
                        />
                      </p>
                    </div>
                  </div>
                )}

                {bioTab === 'lugares' && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-4 space-y-1">
                      <div className="text-xs font-semibold text-navy-900 dark:text-gold-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Nascimento / Morte (aprox.)
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {selected.lifespan ?? selected.period}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Por onde passou
                      </div>
                      {!selected.places || selected.places.length === 0 ? (
                        <p className="text-xs text-slate-500">Lugares específicos não detalhados para este personagem.</p>
                      ) : (
                        <div className="space-y-2">
                          {selected.places.map((pl) => (
                            <div
                              key={pl.name}
                              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-navy-950 dark:text-white flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300 shrink-0" />
                                  {pl.name}
                                </div>
                                {pl.note && (
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    <RichBibleText
                                      text={pl.note}
                                      translation={state.preferences.defaultTranslation}
                                      enableGlossary={false}
                                      enableScripture={state.preferences.scripturePopovers}
                                      onOpenBibleChapter={openChapter}
                                    />
                                  </div>
                                )}
                              </div>
                              {pl.placeId && onOpenAtlasPlace && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelected(null);
                                    onOpenAtlasPlace(pl.placeId!);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-200 text-[11px] font-semibold hover:opacity-90 shrink-0 cursor-pointer"
                                >
                                  Ver no Atlas →
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {bioTab === 'personalidade' && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
                      <div className="text-xs font-semibold text-navy-900 dark:text-gold-300">
                        Personalidade & Temperamento
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {selected.personality ?? 'Personalidade revelada nas escolhas narradas no texto bíblico.'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-gold-50/70 dark:bg-gold-500/10 border border-gold-200/70 dark:border-gold-500/25 p-4 space-y-1.5">
                      <div className="text-xs font-semibold text-gold-800 dark:text-gold-300">
                        Intenções & Motivações centrais
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {selected.intentions ?? selected.mainLesson}
                      </p>
                    </div>
                  </div>
                )}

                <KnowledgeNetworkPanel
                  entityName={selected.name}
                  refsText={selected.keyRefs}
                  onNavigate={(mod, id) => {
                    if (mod === 'atlas' && onOpenAtlasPlace) {
                      setSelected(null);
                      onOpenAtlasPlace(id);
                    } else if (mod === 'termos' && onOpenTerm) {
                      setSelected(null);
                      onOpenTerm(id);
                    } else if (mod === 'escola_at' && onOpenBookStudies) {
                      setSelected(null);
                      onOpenBookStudies(id);
                    }
                  }}
                />
              </div>

              {/* Sticky Footer */}
              <div className="shrink-0 grid sm:grid-cols-2 gap-2.5 px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C30]">
                {(() => {
                  const selectedDone = isCharacterStudied(state, selected);
                  return (
                    <button
                      type="button"
                      data-testid="character-complete-btn"
                      disabled={selectedDone}
                      onClick={() => {
                        if (selectedDone) return;
                        onMarkStudied(selected);
                      }}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                        selectedDone
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 cursor-default'
                          : 'bg-navy-900 hover:bg-navy-800 dark:bg-gold-400 dark:hover:bg-gold-300 text-white dark:text-navy-950 cursor-pointer'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {selectedDone
                        ? 'Estudo concluído'
                        : `Concluir estudo (+${STANDARD_CHARACTER_XP} XP)`}
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => openChapter(selected.chapterId)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  Ler capítulo base
                </button>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
};
