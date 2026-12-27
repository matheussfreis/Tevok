import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getNextPendingQuickStudy,
  getQuickStudiesByTestament,
  getQuickStudyProgress,
  type QuickStudyItem,
  type QuickStudyTestament,
} from '../data/quickStudies';
import type { TranslationId } from '../types/teolearn';
import { RichBibleText } from './RichBibleText';

interface QuickStudiesModalProps {
  testament: QuickStudyTestament;
  completedMissionIds: readonly string[];
  translation: TranslationId;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  onCompleteQuickStudy: (study: QuickStudyItem) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
  onClose: () => void;
}

/**
 * Clean, distraction-free Quick Studies modal shared identically between
 * Escola Bíblica AT (50 estudos rápidos) and Escola Bíblica NT (50 estudos rápidos).
 * Always presents ONE study at a time with clear status, prev/next navigation,
 * and single verified XP completion.
 */
export const QuickStudiesModal: React.FC<QuickStudiesModalProps> = ({
  testament,
  completedMissionIds,
  translation,
  glossaryPopovers,
  scripturePopovers,
  onCompleteQuickStudy,
  onOpenBibleChapter,
  onClose,
}) => {
  const studies = useMemo(() => getQuickStudiesByTestament(testament), [testament]);
  const doneSet = useMemo(() => new Set(completedMissionIds ?? []), [completedMissionIds]);
  const progress = useMemo(
    () => getQuickStudyProgress(testament, completedMissionIds),
    [testament, completedMissionIds],
  );

  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    const nextPending = getNextPendingQuickStudy(testament, completedMissionIds);
    const idx = studies.findIndex((s) => s.id === nextPending.id);
    return idx >= 0 ? idx : 0;
  });
  const [justCompletedId, setJustCompletedId] = useState<string | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        setCurrentIdx((i) => Math.min(studies.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, studies.length]);

  const active = studies[currentIdx] ?? studies[0];
  if (!active) return null;

  const isCompleted = doneSet.has(active.id);
  const testamentLabel = testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento';
  const nextPending = getNextPendingQuickStudy(testament, completedMissionIds);
  const nextPendingIdx = studies.findIndex((s) => s.id === nextPending.id);
  const showJumpToPending = progress.pending > 0 && isCompleted && nextPendingIdx !== currentIdx;

  const handleComplete = () => {
    if (isCompleted) return;
    onCompleteQuickStudy(active);
    setJustCompletedId(active.id);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Estudos rápidos do ${testamentLabel}`}
      data-testid="quick-studies-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 backdrop-blur-xs p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0F1B2E] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-10 bg-[#0C1829] text-white px-5 py-4 border-b border-white/10 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-gold-300 tracking-wide">
                Estudos Rápidos · {testamentLabel}
              </div>
              <h2 className="font-editorial text-lg sm:text-xl font-semibold leading-snug">
                {progress.completed}/{progress.total} concluídos
                <span className="text-xs font-mono font-normal text-slate-300 ml-2">
                  ({progress.percent}%)
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar estudos rápidos"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(progress.completed > 0 ? 4 : 0, progress.percent)}%` }}
            />
          </div>
        </header>

        {/* Navigation Strip */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              aria-label="Estudo rápido anterior"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-semibold disabled:opacity-40 hover:border-gold-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Anterior
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 px-1.5">
              {active.number}/{studies.length}
            </span>
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.min(studies.length - 1, i + 1))}
              disabled={currentIdx >= studies.length - 1}
              aria-label="Próximo estudo rápido"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-semibold disabled:opacity-40 hover:border-gold-400 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              Próximo
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {showJumpToPending && (
            <button
              type="button"
              onClick={() => setCurrentIdx(nextPendingIdx)}
              className="text-xs font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer"
            >
              Ir para pendente (#{nextPending.number}) →
            </button>
          )}
        </div>

        {/* Focused Single Quick Study Content */}
        <article className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-gold-700 dark:text-gold-300">
              {active.category} · {active.bookName} · {active.estimatedMin} min
            </span>
            <span
              data-testid="quick-study-status"
              className={`inline-flex items-center gap-1 font-semibold ${
                isCompleted
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
                </>
              ) : (
                'Pendente'
              )}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-navy-950 dark:text-white leading-snug">
              {active.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
              {active.brief}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
            <div className="text-[11px] font-semibold text-navy-800 dark:text-gold-300 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                Referência central:{' '}
                <RichBibleText
                  text={active.keyRef}
                  translation={translation}
                  enableGlossary={false}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </span>
              {onOpenBibleChapter && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBibleChapter(active.chapterId);
                  }}
                  className="text-[11px] font-semibold text-gold-700 dark:text-gold-300 hover:underline cursor-pointer shrink-0"
                >
                  Ler capítulo →
                </button>
              )}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <RichBibleText
                text={active.content}
                translation={translation}
                enableGlossary={glossaryPopovers}
                enableScripture={scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter}
              />
            </p>
          </div>

          <div className="rounded-xl border border-gold-300/40 bg-gold-50/60 dark:bg-gold-500/10 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            <Compass className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-navy-900 dark:text-gold-200">
                Conexão bíblica:{' '}
              </span>
              <RichBibleText
                text={active.connectionNote}
                translation={translation}
                enableGlossary={glossaryPopovers}
                enableScripture={scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter}
              />
            </div>
          </div>

          {justCompletedId === active.id && isCompleted && (
            <div className="rounded-xl border border-emerald-300/60 dark:border-emerald-700/50 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 font-medium">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                Estudo rápido concluído! +{active.xpReward} XP registrados ({progress.completed}/{progress.total}).
              </span>
            </div>
          )}
        </article>

        {/* Bottom Action Bar */}
        <footer className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/50 dark:bg-white/[0.02]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132036] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer transition-colors"
          >
            Voltar à escola
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!isCompleted ? (
              <button
                type="button"
                data-testid="complete-quick-study-btn"
                onClick={handleComplete}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C1829] dark:bg-gold-400 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold hover:opacity-95 cursor-pointer transition-opacity"
              >
                <CheckCircle2 className="w-4 h-4" />
                Concluir estudo rápido (+{active.xpReward} XP)
              </button>
            ) : currentIdx < studies.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(studies.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gold-400 text-navy-950 text-xs sm:text-sm font-semibold hover:bg-gold-300 cursor-pointer transition-colors"
              >
                Próximo estudo rápido
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Estudo concluído
              </span>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
};
