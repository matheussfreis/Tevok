import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import type { StudyVerificationCheck, StudyXpCategory } from '../utils/studyXp';

interface StudyVerificationBarProps {
  category: StudyXpCategory;
  itemId: string;
  title: string;
  xpAmount: number;
  isCompleted: boolean;
  check: StudyVerificationCheck;
  onConfirmStudy: () => void;
  compact?: boolean;
}

/**
 * Shared anti-farming study completion gate.
 * Users can freely open and re-read items at any time without gaining duplicate XP.
 * To claim XP the first time, the user opens the quick confirmation question and
 * answers correctly — verifying genuine reading engagement.
 */
export const StudyVerificationBar: React.FC<StudyVerificationBarProps> = ({
  category,
  itemId,
  xpAmount,
  isCompleted,
  check,
  onConfirmStudy,
  compact = false,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'none' | 'wrong'>('none');

  // Reset local verification UI when user navigates to another item
  useEffect(() => {
    setExpanded(false);
    setSelectedIdx(null);
    setFeedback('none');
  }, [category, itemId]);

  if (isCompleted) {
    return (
      <div
        data-testid={`study-completed-${category}-${itemId}`}
        className={`rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-xs'
        } flex items-center justify-between gap-2 text-emerald-800 dark:text-emerald-200`}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Estudo concluído</span>
        </span>
        <span className="text-[11px] opacity-85">Revisão livre</span>
      </div>
    );
  }

  return (
    <div
      data-testid={`study-gate-${category}-${itemId}`}
      className={`rounded-xl border border-gold-300/60 dark:border-gold-500/30 bg-gold-50/60 dark:bg-gold-500/10 ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 space-y-3'
      }`}
    >
      {!expanded ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-700 dark:text-slate-200">
            <span className="font-semibold text-navy-900 dark:text-gold-200">
              Registrar estudo
            </span>{' '}
            <span className="text-slate-500 dark:text-slate-400">
              · confirmação rápida vale +{xpAmount} XP
            </span>
          </div>
          <button
            type="button"
            data-testid={`study-start-${category}-${itemId}`}
            onClick={() => setExpanded(true)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold hover:opacity-95 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Confirmar leitura (+{xpAmount} XP)</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-1.5 text-xs font-semibold text-navy-900 dark:text-gold-200">
              <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-gold-600 dark:text-gold-300" />
              <span>{check.prompt}</span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="text-[11px] text-slate-500 hover:underline shrink-0 cursor-pointer"
            >
              Fechar
            </button>
          </div>

          <div className="grid gap-1.5">
            {check.options.map((opt, idx) => {
              const isPickedWrong = feedback === 'wrong' && selectedIdx === idx;
              return (
                <button
                  key={`${idx}-${opt}`}
                  type="button"
                  data-testid={`study-option-${category}-${idx}`}
                  onClick={() => {
                    setSelectedIdx(idx);
                    if (idx === check.correctIndex) {
                      setFeedback('none');
                      onConfirmStudy();
                    } else {
                      setFeedback('wrong');
                    }
                  }}
                  className={`w-full text-left min-h-[38px] px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    isPickedWrong
                      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
                      : 'bg-white dark:bg-[#0F1B2E] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-gold-400'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {feedback === 'wrong' && (
            <p className="text-[11px] text-rose-700 dark:text-rose-300 font-medium">
              Revise o texto acima e tente novamente para validar o estudo.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
