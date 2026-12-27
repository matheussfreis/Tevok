import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Layers,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import {
  getNextNTLesson,
  getNTLessonsByGroup,
  NT_CURRICULUM,
  NT_GROUPS,
  NTGroup,
  NTLesson,
} from '../data/ntCurriculumData';
import { AT_PREVIEW_SECTIONS } from '../data/atPreviewData';
import { NT_MISSIONS } from '../data/ntMissionsData';
import { computeRetentionProfile } from '../engine/adaptiveEngine';
import { playSoundCue } from '../engine/soundEffects';
import { AnswerOutcome, TeolearnState } from '../types/teolearn';
import { isContentSavedInState, type SaveContentInput } from '../utils/savedItems';
import { ArrowCarousel } from './ArrowCarousel';
import { InfoPopover } from './InfoPopover';
import { RichBibleText } from './RichBibleText';
import { StepLessonPlayer } from './StepLessonPlayer';

interface BibleSchoolModuleProps {
  state: TeolearnState;
  initialUnitId?: string;
  initialStepIdx?: number;
  onBack: () => void;
  onCompleteUnit: (unitId: string) => void;
  onCompleteNTLesson: (lesson: NTLesson, outcome: AnswerOutcome) => void;
  onCompleteMission?: (missionId: string, xpReward: number) => void;
  onToggleSound: () => void;
  onOpenBibleChapter: (chapterId: string) => void;
  onOpenBibleChapterFromLesson?: (chapterId: string, lessonId: string, stepIdx: number) => void;
  onCloseLessonPreset?: () => void;
  onStartUnitQuiz: (category: string) => void;
  onOpenSettings: () => void;
  onToggleATInterest?: (groupId: string) => void;
  onToggleSaveContent?: (input: SaveContentInput) => boolean;
}

export const BibleSchoolModule: React.FC<BibleSchoolModuleProps> = ({
  state,
  initialUnitId,
  initialStepIdx,
  onBack,
  onCompleteNTLesson,
  onCompleteMission,
  onToggleSound,
  onOpenBibleChapter,
  onOpenBibleChapterFromLesson,
  onCloseLessonPreset,
  onOpenSettings,
  onToggleATInterest,
  onToggleSaveContent,
}) => {
  const initialLesson = useMemo(() => {
    if (initialUnitId?.startsWith('nt-')) {
      return NT_CURRICULUM.find((l) => l.id === initialUnitId) ?? null;
    }
    return null;
  }, [initialUnitId]);

  const [selectedGroup, setSelectedGroup] = useState<NTGroup>(initialLesson?.group ?? 'Evangelhos');
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [activeLesson, setActiveLesson] = useState<NTLesson | null>(initialLesson);
  const [activeStepIdx, setActiveStepIdx] = useState<number | undefined>(initialStepIdx);

  // Friction toggles: keep next-lesson focus card uncluttered
  const [showCurriculum, setShowCurriculum] = useState(false);
  const [showMissions, setShowMissions] = useState(false);
  const [showATPreview, setShowATPreview] = useState(false);

  useEffect(() => {
    if (initialLesson) {
      setSelectedGroup(initialLesson.group);
      setActiveLesson(initialLesson);
      setActiveStepIdx(initialStepIdx);
    }
  }, [initialLesson, initialStepIdx]);

  const retention = useMemo(
    () => computeRetentionProfile(state.attempts, state.reviews, state.preferences.lessonPace),
    [state.attempts, state.reviews, state.preferences.lessonPace]
  );

  const groupLessonsAll = useMemo(() => getNTLessonsByGroup(selectedGroup), [selectedGroup]);
  const booksInGroup = useMemo(() => {
    const seen = new Map<string, { bookId: string; bookName: string; done: number; total: number }>();
    for (const l of groupLessonsAll) {
      const existing = seen.get(l.bookId);
      const isDone = state.completedUnitIds.includes(l.id) ? 1 : 0;
      if (existing) {
        existing.done += isDone;
        existing.total += 1;
      } else {
        seen.set(l.bookId, { bookId: l.bookId, bookName: l.bookName, done: isDone, total: 1 });
      }
    }
    return Array.from(seen.values());
  }, [groupLessonsAll, state.completedUnitIds]);

  const lessons = useMemo(
    () =>
      selectedBookId === 'all'
        ? groupLessonsAll
        : groupLessonsAll.filter((l) => l.bookId === selectedBookId),
    [groupLessonsAll, selectedBookId]
  );
  const completedNTCount = NT_CURRICULUM.filter((l) => state.completedUnitIds.includes(l.id)).length;
  const ntPct = Math.round((completedNTCount / NT_CURRICULUM.length) * 100);
  const nextLesson = getNextNTLesson(state.completedUnitIds);
  const lessonsPerBook = Math.round(NT_CURRICULUM.length / 27);

  const nextAfterActive = useMemo(() => {
    if (!activeLesson) return undefined;
    const idx = NT_CURRICULUM.findIndex((l) => l.id === activeLesson.id);
    return idx >= 0 ? NT_CURRICULUM[idx + 1] : undefined;
  }, [activeLesson]);

  if (activeLesson) {
    return (
      <StepLessonPlayer
        lesson={activeLesson}
        mode={retention.lessonMode}
        initialStepIdx={activeStepIdx}
        translation={state.preferences.defaultTranslation}
        glossaryPopovers={state.preferences.glossaryPopovers}
        scripturePopovers={state.preferences.scripturePopovers}
        soundEffects={state.preferences.soundEffects}
        nextLessonTitle={nextAfterActive?.bookName}
        onToggleSound={onToggleSound}
        onOpenBibleChapter={onOpenBibleChapter}
        onOpenBibleChapterFromLesson={onOpenBibleChapterFromLesson}
        onComplete={(lesson, outcome) => onCompleteNTLesson(lesson, outcome)}
        onNextLesson={
          nextAfterActive
            ? () => {
                setSelectedGroup(nextAfterActive.group);
                setActiveStepIdx(undefined);
                setActiveLesson(nextAfterActive);
              }
            : undefined
        }
        onClose={() => {
          setActiveLesson(null);
          setActiveStepIdx(undefined);
          onCloseLessonPreset?.();
        }}
      />
    );
  }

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
            Escola Bíblica (NT)
          </h1>
          <InfoPopover
            title="Por que começamos pelo Novo Testamento?"
            body={`27 livros com ${lessonsPerBook} lições cada (${NT_CURRICULUM.length} lições). Jesus cumpriu a Lei e inaugurou a Nova Aliança — compreender o NT ilumina toda a Escritura.`}
            footer={`Ritmo atual: ${retention.label}. ${retention.reason}`}
            align="left"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {completedNTCount}/{NT_CURRICULUM.length} · {ntPct}%
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-medium hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{retention.lessonMode === 'micro' ? 'Micro' : 'Completo'}</span>
          </button>
        </div>
      </div>

      {/* Primary Calm Focus Card: Next Step */}
      <section className="bg-[#0C1829] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-gold-300 font-medium">
            Próximo passo · {nextLesson.group} ·{' '}
            {retention.lessonMode === 'micro'
              ? `${nextLesson.estimatedMicroMin} min (curta)`
              : `${nextLesson.estimatedFullMin} min`}
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold">
            {nextLesson.order}. {nextLesson.bookName}: {nextLesson.title}
          </h2>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden max-w-xs mt-2">
            <div
              className="h-full bg-gold-400 rounded-full transition-all"
              style={{ width: `${Math.max(4, ntPct)}%` }}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onToggleSaveContent && (() => {
            const isSavedNext = isContentSavedInState(state, 'estudo', nextLesson.id);
            return (
              <button
                type="button"
                onClick={() =>
                  onToggleSaveContent({
                    category: 'estudo',
                    sourceId: nextLesson.id,
                    title: `${nextLesson.bookName}: ${nextLesson.title}`,
                    subtitle: `${nextLesson.group} · ${nextLesson.keyRef}`,
                    reference: nextLesson.keyRef,
                    excerpt: nextLesson.subtitle,
                    moduleId: 'escola',
                    targetId: nextLesson.id,
                  })
                }
                aria-pressed={isSavedNext}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-3.5 rounded-xl border text-xs font-semibold min-h-[48px] cursor-pointer transition-colors ${
                  isSavedNext
                    ? 'bg-gold-400/20 border-gold-300 text-gold-200'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSavedNext ? 'fill-current' : ''}`} />
                {isSavedNext ? 'Salvo' : 'Salvar'}
              </button>
            );
          })()}
          <button
            type="button"
            onClick={() => {
              playSoundCue('tap', state.preferences.soundEffects);
              setActiveLesson(nextLesson);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gold-400 text-navy-950 font-semibold text-sm shrink-0 hover:bg-gold-300 transition-colors min-h-[48px] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Estudar agora
          </button>
        </div>
      </section>

      {/* Progressive Disclosure Friction Bar */}
      <div className="grid sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => setShowCurriculum((v) => !v)}
          aria-expanded={showCurriculum}
          className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
            showCurriculum
              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
              : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
          }`}
        >
          <span>Escolher livro ou aula ({NT_CURRICULUM.length})</span>
          <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showCurriculum ? 'rotate-180' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => setShowMissions((v) => !v)}
          aria-expanded={showMissions}
          className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
            showMissions
              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
              : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
          }`}
        >
          <span>Missões rápidas ({(state.completedMissionIds ?? []).length}/{NT_MISSIONS.length})</span>
          <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showMissions ? 'rotate-180' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => setShowATPreview((v) => !v)}
          aria-expanded={showATPreview}
          className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
            showATPreview
              ? 'bg-navy-900 text-white border-navy-900 dark:bg-gold-400 dark:text-navy-950 dark:border-gold-400'
              : 'bg-white dark:bg-[#111C30] border-slate-200 dark:border-slate-800 hover:border-gold-400'
          }`}
        >
          <span>Antigo Testamento (em breve)</span>
          <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${showATPreview ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Collapsible NT Curriculum Selector */}
      {showCurriculum && (
        <div className="space-y-4 animate-fadeIn">
          {/* Scroll-safe Group Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {NT_GROUPS.map((group) => {
              const groupLessons = getNTLessonsByGroup(group);
              const done = groupLessons.filter((l) => state.completedUnitIds.includes(l.id)).length;
              const active = selectedGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => {
                    playSoundCue('toggle', state.preferences.soundEffects);
                    setSelectedGroup(group);
                    setSelectedBookId('all');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors shrink-0 flex items-center gap-2 cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white dark:bg-gold-400 dark:text-navy-950'
                      : 'bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{group}</span>
                  <span className={`font-mono tabular-nums ${active ? 'opacity-80' : 'text-slate-400'}`}>
                    {done}/{groupLessons.length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Book Filter inside selected group (especially helpful for Cartas Paulinas / Gerais) */}
          {booksInGroup.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
              <button
                type="button"
                onClick={() => {
                  playSoundCue('toggle', state.preferences.soundEffects);
                  setSelectedBookId('all');
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selectedBookId === 'all'
                    ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-300 border border-gold-300 dark:border-gold-500/40'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-transparent'
                }`}
              >
                Todos os livros ({groupLessonsAll.length})
              </button>
              {booksInGroup.map((b) => {
                const active = selectedBookId === b.bookId;
                return (
                  <button
                    key={b.bookId}
                    type="button"
                    onClick={() => {
                      playSoundCue('toggle', state.preferences.soundEffects);
                      setSelectedBookId(b.bookId);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-gold-100 dark:bg-gold-500/20 text-gold-800 dark:text-gold-300 border border-gold-300 dark:border-gold-500/40'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-transparent'
                    }`}
                  >
                    {b.bookName} <span className="font-mono opacity-75">{b.done}/{b.total}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Focused Lesson Arrow Carousel for the selected NT group / book */}
          <ArrowCarousel
            key={`${selectedGroup}-${selectedBookId}`}
            items={lessons}
            ariaLabel={`Lições de ${selectedGroup}`}
            title={
              selectedBookId === 'all'
                ? selectedGroup
                : booksInGroup.find((b) => b.bookId === selectedBookId)?.bookName ?? selectedGroup
            }
            subtitle={`${lessonsPerBook} lições por livro · use ← / → para navegar`}
            renderItem={(lesson) => {
              const done = state.completedUnitIds.includes(lesson.id);
              const duration =
                retention.lessonMode === 'micro' ? lesson.estimatedMicroMin : lesson.estimatedFullMin;
              const sameBookLessons = groupLessonsAll.filter((l) => l.bookId === lesson.bookId);
              const lessonNumInBook = sameBookLessons.findIndex((l) => l.id === lesson.id) + 1;
              return (
                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded-md bg-gold-100/80 dark:bg-gold-500/15 text-gold-800 dark:text-gold-300 font-semibold">
                        Aula {lessonNumInBook}/{sameBookLessons.length}
                      </span>
                      <span>
                        Livro {String(lesson.order).padStart(2, '0')} ·{' '}
                        <RichBibleText
                          text={lesson.keyRef}
                          translation={state.preferences.defaultTranslation}
                          enableGlossary={false}
                          enableScripture={state.preferences.scripturePopovers}
                          onOpenBibleChapter={onOpenBibleChapter}
                        />{' '}
                        · {duration} min
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold">
                      {lesson.bookName} — {lesson.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <RichBibleText
                        text={lesson.subtitle}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary={state.preferences.glossaryPopovers}
                        enableScripture={state.preferences.scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {onToggleSaveContent && (() => {
                      const isSavedLesson = isContentSavedInState(state, 'estudo', lesson.id);
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveContent({
                              category: 'estudo',
                              sourceId: lesson.id,
                              title: `${lesson.bookName} — ${lesson.title}`,
                              subtitle: `${lesson.group} · ${lesson.keyRef}`,
                              reference: lesson.keyRef,
                              excerpt: lesson.subtitle,
                              moduleId: 'escola',
                              targetId: lesson.id,
                            })
                          }
                          aria-pressed={isSavedLesson}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            isSavedLesson
                              ? 'bg-gold-50 dark:bg-gold-500/15 border-gold-400 text-gold-800 dark:text-gold-200'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gold-400'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSavedLesson ? 'fill-current' : ''}`} />
                          {isSavedLesson ? 'Salvo' : 'Salvar'}
                        </button>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => {
                        playSoundCue('tap', state.preferences.soundEffects);
                        setActiveLesson(lesson);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {done ? 'Revisar lição' : 'Estudar agora'}
                    </button>
                  </div>
                </div>
              );
            }}
          />
        </div>
      )}

      {/* Collapsible Missões do Novo Testamento */}
      {showMissions && (
        <div className="animate-fadeIn">
          <ArrowCarousel
            items={NT_MISSIONS}
            ariaLabel="Missões do Novo Testamento"
            title={`Missões do NT (${(state.completedMissionIds ?? []).length}/${NT_MISSIONS.length})`}
            subtitle="Use as setas para percorrer objetivos rápidos"
            renderItem={(m) => {
              const done = (state.completedMissionIds ?? []).includes(m.id);
              return (
                <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-medium text-gold-700 dark:text-gold-300">
                      {m.group} ·{' '}
                      <RichBibleText
                        text={m.reference}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary={false}
                        enableScripture={state.preferences.scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />{' '}
                      · {m.durationMin} min
                    </div>
                    <h3 className="font-editorial text-lg font-semibold leading-snug">{m.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <RichBibleText
                        text={m.objective}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary={state.preferences.glossaryPopovers}
                        enableScripture={state.preferences.scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                  </div>
                  <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 sm:min-w-[155px]">
                    <button
                      type="button"
                      onClick={() => {
                        if (m.targetChapterId) onOpenBibleChapter(m.targetChapterId);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Abrir passagem
                    </button>
                    {onCompleteMission && (
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => onCompleteMission(m.id, m.xpReward)}
                        className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer ${
                          done
                            ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300'
                            : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {done ? 'Concluída' : `Marcar (+${Math.min(m.xpReward, 12)} XP)`}
                      </button>
                    )}
                  </div>
                </div>
              );
            }}
          />
        </div>
      )}

      {/* Collapsible Antigo Testamento — Disponível em breve */}
      {showATPreview && (
        <section className="pt-2 space-y-3 animate-fadeIn">
          <ArrowCarousel
            items={AT_PREVIEW_SECTIONS}
            ariaLabel="Prévia do Antigo Testamento disponível em breve"
            title="Antigo Testamento — Disponível em breve"
            subtitle="Nosso foco atual é concluir o Novo Testamento. Veja o que está sendo preparado:"
            renderItem={(sec) => {
              const interested = (state.interestedATGroups ?? []).includes(sec.id);
              return (
                <div className="bg-slate-50/80 dark:bg-[#0F1B2E] border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-gold-100 dark:bg-gold-900/40 text-gold-800 dark:text-gold-300 font-semibold">
                        {sec.badge}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {sec.range} · {sec.booksCount} livros · {sec.plannedLessons} lições planejadas
                      </span>
                    </div>
                    <h3 className="font-editorial text-xl font-semibold">{sec.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <RichBibleText
                        text={sec.summary}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary={state.preferences.glossaryPopovers}
                        enableScripture={state.preferences.scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                    <p className="text-[11px] text-navy-800 dark:text-gold-300/90">
                      <strong>Ponte com Jesus:</strong>{' '}
                      <RichBibleText
                        text={sec.bridgeToJesus}
                        translation={state.preferences.defaultTranslation}
                        enableGlossary={state.preferences.glossaryPopovers}
                        enableScripture={state.preferences.scripturePopovers}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                    </p>
                  </div>
                  {onToggleATInterest && (
                    <button
                      type="button"
                      onClick={() => onToggleATInterest(sec.id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                        interested
                          ? 'bg-emerald-600 text-white'
                          : 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950'
                      }`}
                    >
                      {interested ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
                      {interested ? 'Aviso ativado' : 'Quero ser avisado'}
                    </button>
                  )}
                </div>
              );
            }}
          />
        </section>
      )}

      {/* Subtle shortcut to read Bible */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" />
          Todos os versículos e termos difíceis podem ser tocados para abrir explicação.
        </span>
        <button
          type="button"
          onClick={() => onOpenBibleChapter(nextLesson.chapterId)}
          className="inline-flex items-center gap-1.5 font-semibold text-navy-800 dark:text-gold-300 hover:underline"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Abrir {nextLesson.bookName} na Bíblia →
        </button>
      </div>
    </div>
  );
};
