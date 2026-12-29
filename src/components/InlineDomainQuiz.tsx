import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { RichBibleText } from './RichBibleText';
import { calculateQuizXp } from '../engine/adaptiveEngine';
import { playSoundCue } from '../engine/soundEffects';
import { shuffleQuestionOptions } from '../utils/quizShuffle';
import { AnswerOutcome, QuizAttempt, QuizQuestion, TranslationId } from '../types/teolearn';

interface InlineDomainQuizProps {
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
  translation: TranslationId;
  glossaryPopovers: boolean;
  scripturePopovers: boolean;
  soundEffects: boolean;
  completedCount?: number;
  onRecordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>, question: QuizQuestion) => void;
  onCompleteSession: (correctCount: number, totalCount: number) => void;
  onOpenBibleChapter?: (chapterId: string) => void;
}

export const InlineDomainQuiz: React.FC<InlineDomainQuizProps> = ({
  title,
  subtitle,
  questions,
  translation,
  glossaryPopovers,
  scripturePopovers,
  soundEffects,
  completedCount = 0,
  onRecordAttempt,
  onCompleteSession,
  onOpenBibleChapter,
}) => {
  const [roundSeed, setRoundSeed] = useState(0);
  const activeSet = useMemo(() => {
    const size = Math.min(6, questions.length);
    if (size === 0) return [];
    const offset = (roundSeed * size) % questions.length;
    const rotated = [...questions.slice(offset), ...questions.slice(0, offset)];
    return rotated.slice(0, size);
  }, [questions, roundSeed]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<AnswerOutcome | null>(null);
  const [results, setResults] = useState<Array<{ q: QuizQuestion; outcome: AnswerOutcome }>>([]);
  const [done, setDone] = useState(false);

  const current = activeSet[idx];
  const shuffledPresentation = useMemo(() => {
    if (!current) return null;
    return shuffleQuestionOptions(current.options, current.correctIndex);
  }, [current, roundSeed, idx]);

  const handleAnswer = (chosen: number | null, res: AnswerOutcome) => {
    if (!current || outcome) return;
    setSelected(chosen);
    setOutcome(res);
    playSoundCue(res, soundEffects);
    setResults((prev) => [...prev, { q: current, outcome: res }]);
    onRecordAttempt(
      {
        questionId: current.id,
        category: current.category,
        competency: current.competency,
        outcome: res,
        selectedIndex: chosen,
        source: 'quiz',
      },
      current
    );
  };

  const handleNext = () => {
    if (idx + 1 < activeSet.length) {
      playSoundCue('step', soundEffects);
      setIdx((i) => i + 1);
      setSelected(null);
      setOutcome(null);
    } else {
      const correctCount = results.filter((r) => r.outcome === 'correct').length;
      playSoundCue('lesson_complete', soundEffects);
      onCompleteSession(correctCount, activeSet.length);
      setDone(true);
    }
  };

  const handleRestart = () => {
    setRoundSeed((s) => s + 1);
    setIdx(0);
    setSelected(null);
    setOutcome(null);
    setResults([]);
    setDone(false);
  };

  if (!current && !done) {
    return (
      <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-sm text-slate-500">
        Nenhuma questão disponível neste módulo.
      </div>
    );
  }

  if (done) {
    const correctCount = results.filter((r) => r.outcome === 'correct').length;
    const idkCount = results.filter((r) => r.outcome === 'idk').length;
    const wrongCount = results.filter((r) => r.outcome === 'wrong').length;
    const xpTotal = results.reduce((sum, r) => sum + calculateQuizXp(r.outcome, 'quiz'), 0);

    return (
      <div className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300 flex items-center justify-center">
          <Trophy className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-editorial text-2xl font-semibold">Quiz concluído!</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {title} · {completedCount + 1} sessões realizadas
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
            <div className="text-xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">{correctCount}</div>
            <div className="text-[11px] text-emerald-800 dark:text-emerald-200">Acertos</div>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
            <div className="text-xl font-bold text-rose-700 dark:text-rose-300 tabular-nums">{wrongCount}</div>
            <div className="text-[11px] text-rose-800 dark:text-rose-200">Erros</div>
          </div>
          <div className="p-3 rounded-xl bg-gold-50 dark:bg-gold-500/15 border border-gold-200 dark:border-gold-500/30">
            <div className="text-xl font-bold text-gold-700 dark:text-gold-300 tabular-nums">{idkCount}</div>
            <div className="text-[11px] text-gold-800 dark:text-gold-200">Não sei</div>
          </div>
        </div>

        <p className="text-sm font-semibold text-gold-700 dark:text-gold-300">+{xpTotal} XP ganhos nesta prática</p>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Fazer nova rodada
        </button>
      </div>
    );
  }

  const pct = Math.round(((idx + (outcome ? 1 : 0)) / activeSet.length) * 100);

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-gold-700 dark:text-gold-300">{title}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {idx + 1} / {activeSet.length} · {current.difficulty}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-gold-500 transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <h3 className="font-editorial text-lg sm:text-xl font-medium leading-snug">
        <RichBibleText
          text={current.prompt}
          translation={translation}
          enableGlossary={glossaryPopovers}
          enableScripture={scripturePopovers}
          onOpenBibleChapter={onOpenBibleChapter}
        />
      </h3>

      <div className="space-y-2">
        {(shuffledPresentation?.options ?? []).map((item) => {
          const isChosen = selected === item.originalIndex;
          const isRight = item.isCorrect;
          let cls = 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5';
          if (outcome) {
            if (isRight) cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
            else if (isChosen && !isRight) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
            else cls = 'border-slate-200 dark:border-slate-800 opacity-60';
          }
          return (
            <button
              key={`${current.id}-opt-${item.originalIndex}`}
              type="button"
              disabled={Boolean(outcome)}
              onClick={() => handleAnswer(item.originalIndex, isRight ? 'correct' : 'wrong')}
              className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm min-h-[46px] flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
            >
              <span className="min-w-0 break-words">{item.text}</span>
              {outcome && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              {outcome && isChosen && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
            </button>
          );
        })}

        <button
          type="button"
          disabled={Boolean(outcome)}
          onClick={() => handleAnswer(null, 'idk')}
          className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium min-h-[46px] flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-default ${
            outcome === 'idk'
              ? 'border-gold-500 bg-gold-50 dark:bg-gold-500/15 text-gold-900 dark:text-gold-200'
              : 'border-dashed border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-gold-600 dark:text-gold-400 shrink-0" />
          NÃO SEI
        </button>
      </div>

      {outcome && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-700 space-y-2.5">
          <div className="text-xs sm:text-sm font-semibold">
            {outcome === 'correct' && 'Acertou — resposta fundamentada'}
            {outcome === 'wrong' && 'Resposta incorreta — revisão agendada'}
            {outcome === 'idk' && 'Registrado como “Não sei” — revisão agendada'}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              {' · '}
              <RichBibleText
                text={current.reference}
                translation={translation}
                enableGlossary={false}
                enableScripture={scripturePopovers}
                onOpenBibleChapter={onOpenBibleChapter}
              />
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
            <RichBibleText
              text={current.explanation}
              translation={translation}
              enableGlossary={glossaryPopovers}
              enableScripture={scripturePopovers}
              onOpenBibleChapter={onOpenBibleChapter}
            />
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            {current.contextualization}
          </p>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 font-semibold text-xs cursor-pointer"
            >
              {idx + 1 < activeSet.length ? 'Próxima questão' : 'Ver resultado'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
