import React, { useEffect, useState } from 'react';
import { CheckCircle2, Star, X } from 'lucide-react';
import {
  APP_REVIEW_REASONS,
  MAX_APP_REVIEW_REASONS,
  type AppReviewReasonId,
  type AppReviewRecord,
} from '../utils/qualityFeedback';
import {
  fetchMyAppReview,
  recordAppReviewPromptEvent,
  saveMyAppReview,
} from '../services/qualityFeedbackService';

interface AppReviewModalProps {
  open: boolean;
  mode: 'prompt' | 'manual';
  ownerUid: string | null;
  reviewerName: string;
  onClose: () => void;
  onSnooze?: () => void;
  onDismissForever?: () => void;
  onRated?: (review: AppReviewRecord) => void;
}

const STAR_NEUTRAL_LABELS: Record<number, string> = {
  0: '0 de 5',
  1: '1 de 5',
  2: '2 de 5',
  3: '3 de 5',
  4: '4 de 5',
  5: '5 de 5',
};

export const AppReviewModal: React.FC<AppReviewModalProps> = ({
  open,
  mode,
  ownerUid,
  reviewerName,
  onClose,
  onSnooze,
  onDismissForever,
  onRated,
}) => {
  const [stars, setStars] = useState<number | null>(null);
  const [reasons, setReasons] = useState<AppReviewReasonId[]>([]);
  const [comment, setComment] = useState('');
  const [existingReview, setExistingReview] = useState<AppReviewRecord | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedDone, setSavedDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSavedDone(false);
    setError(null);
    if (!ownerUid) return;
    setLoadingExisting(true);
    void fetchMyAppReview(ownerUid)
      .then((rev) => {
        setExistingReview(rev);
        if (rev) {
          setStars(rev.stars);
          setReasons([...rev.reasons]);
          setComment(rev.comment);
        } else {
          setStars(null);
          setReasons([]);
          setComment('');
        }
      })
      .finally(() => setLoadingExisting(false));
  }, [open, ownerUid]);

  if (!open) return null;

  const toggleReason = (id: AppReviewReasonId) => {
    setReasons((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX_APP_REVIEW_REASONS) return prev;
      return [...prev, id];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!ownerUid) {
      setError('Faça login para registrar sua avaliação.');
      return;
    }
    if (stars === null) {
      setError('Escolha uma nota de 0 a 5 para enviar sua avaliação.');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveMyAppReview({
        uid: ownerUid,
        reviewerName,
        stars,
        reasons,
        comment,
        existingCreatedAtIso: existingReview?.createdAtIso,
      });
      await recordAppReviewPromptEvent(ownerUid, 'rated');
      setExistingReview(saved);
      setSavedDone(true);
      onRated?.(saved);
    } catch {
      setError('Não foi possível registrar sua avaliação agora. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleSnooze = () => {
    if (ownerUid) void recordAppReviewPromptEvent(ownerUid, 'snoozed');
    onSnooze?.();
    onClose();
  };

  const handleDismissForever = () => {
    if (ownerUid) void recordAppReviewPromptEvent(ownerUid, 'dismissed');
    onDismissForever?.();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-review-modal-title"
      data-testid="app-review-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-3 sm:p-5"
    >
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0B1626] border border-slate-200 dark:border-[#C89E3C]/25 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-start justify-between gap-3 bg-slate-50/80 dark:bg-[#091220]">
          <div>
            <h2
              id="app-review-modal-title"
              className="text-base font-bold text-slate-900 dark:text-white tracking-tight"
            >
              Avalie sua experiência no Tevok
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Sua opinião honesta ajuda a priorizar melhorias reais — sem pressão e sem recompensas vinculadas.
            </p>
          </div>
          <button
            type="button"
            onClick={mode === 'prompt' ? handleSnooze : onClose}
            aria-label="Fechar avaliação do aplicativo"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {savedDone ? (
            <div className="py-4 text-center space-y-3" data-testid="app-review-success">
              <CheckCircle2 className="w-9 h-9 mx-auto text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Obrigado por compartilhar sua percepção
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                Sua avaliação foi registrada com segurança e será considerada nas próximas melhorias do Tevok.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] px-5 rounded-xl bg-[#0F2442] dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer"
              >
                Concluir
              </button>
            </div>
          ) : loadingExisting ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Carregando sua avaliação...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Neutral 0-5 Rating selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Nota geral (0 a 5)
                  </span>
                  {stars !== null && (
                    <span className="font-mono text-[11px] font-semibold text-[#9A7116] dark:text-[#DFB858]">
                      {STAR_NEUTRAL_LABELS[stars]}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {[0, 1, 2, 3, 4, 5].map((value) => {
                    const selected = stars === value;
                    const filledStar = stars !== null && value > 0 && value <= stars;
                    return (
                      <button
                        key={value}
                        type="button"
                        data-testid={`app-review-star-${value}`}
                        onClick={() => setStars(value)}
                        className={`min-h-[44px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-xs font-semibold cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#C89E3C] bg-[#C89E3C]/15 text-[#9A7116] dark:text-[#DFB858]'
                            : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/50'
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            filledStar
                              ? 'fill-[#C89E3C] text-[#C89E3C]'
                              : 'text-slate-400'
                          }`}
                        />
                        <span className="tabular-nums">{value}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Balanced Reasons (max 3) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Principais motivos{' '}
                    <span className="font-normal text-slate-400">
                      (opcional, até {MAX_APP_REVIEW_REASONS})
                    </span>
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {reasons.length}/{MAX_APP_REVIEW_REASONS}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {APP_REVIEW_REASONS.map((opt) => {
                    const active = reasons.includes(opt.id);
                    const disabled = !active && reasons.length >= MAX_APP_REVIEW_REASONS;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleReason(opt.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          active
                            ? 'border-[#C89E3C] bg-[#C89E3C]/15 text-[#9A7116] dark:text-[#DFB858]'
                            : 'border-slate-200 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-[#C89E3C]/45'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Comment */}
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Comentário adicional <span className="font-normal text-slate-400">(opcional)</span>
                </span>
                <textarea
                  rows={3}
                  maxLength={800}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="O que funciona bem para você e o que pode ser melhorado?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C] resize-y"
                />
              </label>

              {error && (
                <p className="text-xs text-rose-600 dark:text-rose-300 font-medium">{error}</p>
              )}

              <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                {mode === 'prompt' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSnooze}
                      data-testid="app-review-snooze-btn"
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      Avaliar depois
                    </button>
                    <button
                      type="button"
                      onClick={handleDismissForever}
                      data-testid="app-review-dismiss-btn"
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      Não perguntar novamente
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[38px] px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Fechar
                  </button>
                )}

                <button
                  type="submit"
                  disabled={saving || stars === null}
                  data-testid="app-review-submit-btn"
                  className="min-h-[40px] px-5 rounded-xl bg-[#0F2442] hover:bg-[#17345E] dark:bg-[#C89E3C] dark:hover:bg-[#DFB858] text-white dark:text-[#08101C] text-xs font-bold cursor-pointer disabled:opacity-55"
                >
                  {saving
                    ? 'Enviando...'
                    : existingReview
                      ? 'Atualizar avaliação'
                      : 'Enviar avaliação'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
