import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { RichBibleText } from './RichBibleText';
import {
  toCanonicalGiftQuizQuestion,
  type GiftQuizFocus,
  type GiftQuizQuestion,
} from '../data/giftsThemesTypes';
import type { QuizAttempt, QuizQuestion, TranslationId } from '../types/teolearn';

interface GiftsStepQuizProps {
  contextTitle: string;
  questions: GiftQuizQuestion[];
  savedAnswers: Record<string, number | 'idk'>;
  onSelectAnswer: (
    question: GiftQuizQuestion,
    answer: number | 'idk',
    canonicalQuestion: QuizQuestion,
    attempt: Omit<QuizAttempt, 'id' | 'timestamp'>,
  ) => void;
  onResetAnswers?: () => void;
  translation?: TranslationId;
  glossaryPopovers?: boolean;
  scripturePopovers?: boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
}

const FOCUS_LABELS: Record<GiftQuizFocus, string> = {
  interpretacao: 'Interpretação bíblica',
  aplicacao: 'Propósito e aplicação',
  discernimento: 'Discernimento',
};

export const GiftsStepQuiz: React.FC<GiftsStepQuizProps> = ({
  contextTitle,
  questions,
  savedAnswers,
  onSelectAnswer,
  onResetAnswers,
  translation,
  glossaryPopovers,
  scripturePopovers,
  onOpenBibleChapter,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(() => {
    const firstUnanswered = questions.findIndex((q) => savedAnswers[q.id] === undefined);
    return firstUnanswered >= 0 ? firstUnanswered : 0;
  });

  const safeIdx = Math.max(0, Math.min(questions.length - 1, activeIdx));
  const currentQ = questions[safeIdx];
  if (!currentQ) return null;

  const answeredCount = questions.filter((q) => savedAnswers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => savedAnswers[q.id] === q.correctIndex).length;
  const idkCount = questions.filter((q) => savedAnswers[q.id] === 'idk').length;
  const wrongCount = answeredCount - correctCount - idkCount;

  const selected = savedAnswers[currentQ.id];
  const isAnswered = selected !== undefined;
  const isCorrect = selected === currentQ.correctIndex;
  const isIdk = selected === 'idk';

  const handleChoose = (choice: number | 'idk') => {
    if (isAnswered) return;
    const canonical = toCanonicalGiftQuizQuestion(contextTitle, currentQ);
    const outcome =
      choice === 'idk' ? 'idk' : choice === currentQ.correctIndex ? 'correct' : 'wrong';
    onSelectAnswer(currentQ, choice, canonical, {
      questionId: canonical.id,
      category: canonical.category,
      competency: canonical.competency,
      outcome,
      selectedIndex: choice === 'idk' ? null : choice,
      source: 'quiz',
    });
  };

  return (
    <div className="space-y-4" data-testid="gifts-step-quiz">
      {/* Compact question selector bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Questão <span className="font-bold text-navy-900 dark:text-white">{safeIdx + 1}</span> de{' '}
          {questions.length} · <span className="text-gold-700 dark:text-gold-300">{FOCUS_LABELS[currentQ.focus]}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {questions.map((q, idx) => {
            const ans = savedAnswers[q.id];
            const dotClass =
              ans === undefined
                ? idx === safeIdx
                  ? 'border-navy-900 dark:border-gold-400 bg-navy-900/10 dark:bg-gold-400/20 text-navy-900 dark:text-gold-200'
                  : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                : ans === q.correctIndex
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : ans === 'idk'
                ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                : 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Ir para questão ${idx + 1}`}
                className={`w-9 h-9 rounded-lg border text-xs font-bold tabular-nums transition cursor-pointer ${dotClass} ${
                  idx === safeIdx ? 'ring-2 ring-gold-400/50' : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Prompt */}
      <div className="space-y-3">
        <p className="text-base sm:text-lg font-semibold text-navy-900 dark:text-white leading-snug">
          {currentQ.prompt}
        </p>

        {/* Options */}
        <div className="space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selected === idx;
            const isRightOption = idx === currentQ.correctIndex;
            let stateClasses =
              'bg-white dark:bg-[#111D32] border-slate-200 dark:border-slate-700 hover:border-gold-500 dark:hover:border-gold-400 text-slate-800 dark:text-slate-100';

            if (isAnswered) {
              if (isRightOption) {
                stateClasses =
                  'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-950 dark:text-emerald-100';
              } else if (isSelected && !isRightOption) {
                stateClasses =
                  'bg-rose-50 dark:bg-rose-950/35 border-rose-500 text-rose-950 dark:text-rose-100';
              } else {
                stateClasses =
                  'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-400';
              }
            }

            return (
              <button
                key={`${currentQ.id}-${idx}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(idx)}
                data-testid={`gift-quiz-opt-${idx}`}
                className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border transition flex items-start gap-3 cursor-pointer disabled:cursor-default ${stateClasses}`}
              >
                <span className="w-6 h-6 rounded-md border border-current/25 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-sm leading-relaxed whitespace-normal break-words flex-1 min-w-0">
                  {opt}
                </span>
                {isAnswered && isRightOption && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                )}
                {isAnswered && isSelected && !isRightOption && (
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explicit "Não sei" button (recorded separately from wrong answers!) */}
        {!isAnswered && (
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleChoose('idk')}
              data-testid="gift-quiz-idk-btn"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 hover:bg-amber-100/80 dark:hover:bg-amber-950/45 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>Não sei — quero aprender agora</span>
            </button>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              “Não sei” é registrado separadamente de erro e reforçado na Revisão.
            </span>
          </div>
        )}

        {/* Explanatory feedback for EVERY answer */}
        {isAnswered && (
          <div
            data-testid="gift-quiz-feedback"
            className={`rounded-xl border p-4 space-y-2 ${
              isCorrect
                ? 'bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/70'
                : isIdk
                ? 'bg-amber-50/80 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/70'
                : 'bg-rose-50/80 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-white">
                {isCorrect
                  ? 'Resposta correta'
                  : isIdk
                  ? 'Marcado como “Não sei” — ótimo momento para consolidar'
                  : 'Resposta incorreta — veja a base bíblica'}
              </div>
              <span className="text-xs font-medium text-gold-700 dark:text-gold-300">
                <RichBibleText
                  text={currentQ.reference}
                  translation={translation}
                  enableGlossary={glossaryPopovers}
                  enableScripture={scripturePopovers}
                  onOpenBibleChapter={onOpenBibleChapter}
                />
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <RichBibleText
                text={currentQ.explanation}
                translation={translation}
                enableGlossary={glossaryPopovers}
                enableScripture={scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter}
              />
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
              {currentQ.contextualization}
            </p>

            {safeIdx < questions.length - 1 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveIdx(safeIdx + 1)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold hover:opacity-95 transition cursor-pointer"
                >
                  Próxima questão ({safeIdx + 2}/{questions.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Summary bar once all questions are answered */}
      {answeredCount === questions.length && (
        <div
          data-testid="gifts-quiz-summary"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0D1729] p-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            <span className="font-semibold text-navy-900 dark:text-white">Avaliação concluída:</span>{' '}
            {correctCount} {correctCount === 1 ? 'acerto' : 'acertos'} · {idkCount} “Não sei” · {wrongCount}{' '}
            {wrongCount === 1 ? 'erro' : 'erros'}
          </div>
          {onResetAnswers && (
            <button
              type="button"
              onClick={() => {
                onResetAnswers();
                setActiveIdx(0);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Refazer revisão</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
