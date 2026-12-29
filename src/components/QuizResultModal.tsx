import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { AnswerOutcome, QuizQuestion, TranslationId } from '../types/teolearn';
import { RichBibleText } from './RichBibleText';
import { ShareStudyButton } from './ShareStudyModal';
import { buildQuizResultShareInput } from '../utils/shareBuilders';

export interface QuizSessionItem {
  question: QuizQuestion;
  outcome: AnswerOutcome;
}

interface QuizResultModalProps {
  open: boolean;
  title?: string;
  items: QuizSessionItem[];
  xpEarned: number;
  retentionNote?: string;
  translation?: TranslationId;
  enableGlossary?: boolean;
  enableScripture?: boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
  onClose: () => void;
  onNewQuiz: () => void;
  onReviewErrors: () => void;
  onGoWeakPoints: () => void;
}

export const QuizResultModal: React.FC<QuizResultModalProps> = ({
  open,
  title = 'Resultado do Desafio',
  items,
  xpEarned,
  retentionNote,
  translation = 'kja',
  enableGlossary = true,
  enableScripture = true,
  onOpenBibleChapter,
  onClose,
  onNewQuiz,
  onReviewErrors,
  onGoWeakPoints,
}) => {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('teolearn-modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const total = items.length;
  const correct = items.filter((i) => i.outcome === 'correct').length;
  const wrong = items.filter((i) => i.outcome === 'wrong').length;
  const idk = items.filter((i) => i.outcome === 'idk').length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const answeredWithoutIdk = correct + wrong;
  const precisionAnswered =
    answeredWithoutIdk > 0 ? Math.round((correct / answeredWithoutIdk) * 100) : null;

  const weakCategories = Array.from(
    new Set(
      items
        .filter((i) => i.outcome === 'wrong' || i.outcome === 'idk')
        .map((i) => i.question.category)
    )
  );

  const verdict =
    accuracy >= 85
      ? 'Domínio sólido nesta sessão'
      : accuracy >= 60
      ? 'Bom avanço — continue revisando'
      : idk > wrong
      ? 'Excelente honestidade — temas marcados para aprender'
      : 'Bom ponto de partida — revise com calma';

  const recommendationText =
    wrong > 0 && idk > 0
      ? `Você registrou ${wrong} erro(s) e ${idk} "Não sei". Comece corrigindo os itens pendentes com explicação guiada.`
      : wrong > 0
      ? `Revisar os ${wrong} ponto(s) incorreto(s) agora ajuda a consolidar o entendimento bíblico.`
      : idk > 0
      ? `Suas ${idk} marcação(ões) "Não sei" foram separadas de erros e estão prontas para estudo orientado.`
      : 'Nenhum erro nesta sessão! Você pode avançar para um novo livro ou subir o nível no Quiz Automático.';

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed z-50 inset-x-3 bottom-3 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden pb-safe"
      >
        <div className="shrink-0 px-4 sm:px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0C1829] dark:bg-gold-400/20 text-gold-300 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-gold-700 dark:text-gold-300">
                {title}
              </p>
              <h3 className="font-editorial text-lg sm:text-xl font-semibold leading-tight">
                {accuracy}% · {verdict}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <ShareStudyButton
              input={buildQuizResultShareInput({
                title,
                correct,
                total,
                idk,
                xpEarned,
                verdict,
              })}
              variant="icon"
              label="Compartilhar resultado do desafio"
              testId="quiz-result-share-btn"
              className="!w-10 !h-10 border border-slate-200 dark:border-slate-700"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar resultado"
              className="shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3.5">
          {/* Honest 3-way split */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-2 sm:p-3 text-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
              <div className="text-lg sm:text-xl font-semibold tabular-nums text-emerald-800 dark:text-emerald-300">{correct}</div>
              <div className="text-[10px] sm:text-[11px] text-emerald-700 dark:text-emerald-400">Corretas</div>
            </div>
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 p-2 sm:p-3 text-center">
              <XCircle className="w-4 h-4 text-rose-600 mx-auto mb-1" />
              <div className="text-lg sm:text-xl font-semibold tabular-nums text-rose-800 dark:text-rose-300">{wrong}</div>
              <div className="text-[10px] sm:text-[11px] text-rose-700 dark:text-rose-400">Erradas</div>
            </div>
            <div className="rounded-xl bg-gold-50 dark:bg-gold-500/15 border border-gold-200 dark:border-gold-500/30 p-2 sm:p-3 text-center">
              <HelpCircle className="w-4 h-4 text-gold-600 mx-auto mb-1" />
              <div className="text-lg sm:text-xl font-semibold tabular-nums text-gold-800 dark:text-gold-200">{idk}</div>
              <div className="text-[10px] sm:text-[11px] text-gold-700 dark:text-gold-300">Não sei</div>
            </div>
          </div>

          {idk > 0 && precisionAnswered !== null && (
            <div className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-slate-800">
              <span>Precisão nas questões respondidas (excluindo “Não sei”):</span>
              <strong className="font-mono tabular-nums text-navy-900 dark:text-gold-300">{precisionAnswered}%</strong>
            </div>
          )}

          {/* XP + Recommendation */}
          <div className="rounded-xl bg-[#0C1829] text-white p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300">
                <Sparkles className="w-3.5 h-3.5" />
                Próximo passo recomendado
              </span>
              <span className="font-mono text-sm font-semibold text-gold-300 shrink-0 tabular-nums">
                +{xpEarned} XP
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {retentionNote ?? recommendationText}
            </p>
          </div>

          {/* Weak categories */}
          {weakCategories.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <AlertTriangle className="w-3.5 h-3.5 text-gold-600" />
                Temas enviados para revisão
              </div>
              <div className="flex flex-wrap gap-1.5">
                {weakCategories.map((c) => (
                  <span
                    key={c}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Item preview */}
          {items.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Resumo por questão ({items.length})
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3">
                {items.map((it, idx) => (
                  <div
                    key={`${it.question.id}-${idx}`}
                    className="flex items-center justify-between gap-2 text-xs py-2"
                  >
                    <span className="min-w-0 leading-snug break-words text-slate-700 dark:text-slate-200">
                      <strong className="font-mono mr-1">{idx + 1}.</strong>
                      <RichBibleText
                        text={it.question.reference}
                        translation={translation}
                        enableGlossary={false}
                        enableScripture={enableScripture}
                        onOpenBibleChapter={onOpenBibleChapter}
                      />
                      {' · '}{it.question.category}
                    </span>
                    <span
                      className={`shrink-0 font-semibold ${
                        it.outcome === 'correct'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : it.outcome === 'wrong'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-gold-700 dark:text-gold-300'
                      }`}
                    >
                      {it.outcome === 'correct' ? 'Acerto' : it.outcome === 'wrong' ? 'Erro' : 'Não sei'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="shrink-0 px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0F1B2E] grid sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onNewQuiz}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Novo Quiz Automático
          </button>
          {wrong > 0 || idk > 0 ? (
            <button
              type="button"
              onClick={onGoWeakPoints}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl border border-gold-400/70 text-navy-900 dark:text-gold-200 text-xs font-semibold hover:bg-gold-50 dark:hover:bg-gold-500/10 cursor-pointer"
            >
              Revisar Pontos Fracos
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onReviewErrors}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
            >
              Voltar para a Central
            </button>
          )}
        </div>
      </div>
    </>,
    document.body
  );
};
