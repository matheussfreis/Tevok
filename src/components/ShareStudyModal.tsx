import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ModalShell } from './ui/ModalShell';
import { InteractiveIconButton } from './ui/InteractiveIconButton';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Link2,
  Pencil,
  RotateCcw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  applyDraftPreset,
  composeShareCard,
  createShareStudioDraft,
  getShareFormatDef,
  getShareTemplateDef,
  isShareDraftModified,
  resetShareDraft,
  SHARE_FORMATS,
  SHARE_TEMPLATES,
  toggleDraftFeaturedAchievement,
  toggleDraftField,
  toggleDraftMetric,
  toggleDraftProfilePhoto,
  toggleDraftProfileRanking,
  toggleDraftProfileXp,
  updateDraftFieldText,
  type ShareCardInput,
  type ShareFieldKey,
  type ShareFormatId,
  type ShareOutputMode,
  type ShareStudioDraft,
  type ShareTemplateId,
} from '../utils/shareCardModel';
import {
  copyPlainText,
  copyShareCardImageToClipboard,
  copyShareCardLink,
  detectShareCapabilities,
  downloadShareCardPng,
  renderShareCardDataUrlAsync,
  triggerSmartShare,
  triggerTextOnlyShare,
} from '../utils/shareCardCanvas';

type StudioStep = 'content' | 'visual' | 'share';

const STUDIO_STEPS: ReadonlyArray<{
  id: StudioStep;
  num: string;
  label: string;
  shortLabel: string;
}> = [
  { id: 'content', num: '1', label: 'Conteúdo', shortLabel: 'Conteúdo' },
  { id: 'visual', num: '2', label: 'Formato & Modelo', shortLabel: 'Visual' },
  { id: 'share', num: '3', label: 'Compartilhar', shortLabel: 'Enviar' },
];

interface ShareStudyModalProps {
  open: boolean;
  input: ShareCardInput;
  onClose: () => void;
}

export const ShareStudyModal: React.FC<ShareStudyModalProps> = ({ open, input, onClose }) => {
  const [step, setStep] = useState<StudioStep>('content');
  const [draft, setDraft] = useState<ShareStudioDraft>(() => createShareStudioDraft(input));
  const [editingField, setEditingField] = useState<ShareFieldKey | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'info'; message: string } | null>(
    null,
  );
  const [showDescriptionPreview, setShowDescriptionPreview] = useState(false);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  // Reset scroll position to top cleanly whenever switching studio steps
  useEffect(() => {
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [step, open]);

  // Re-initialize a fresh non-destructive draft whenever modal opens with new content
  useEffect(() => {
    if (!open) return;
    setDraft(createShareStudioDraft(input));
    setStep('content');
    setEditingField(null);
    setFeedback(null);
    setShowDescriptionPreview(false);
  }, [open, input]);

  const composed = useMemo(() => composeShareCard(draft), [draft]);
  const formatDef = useMemo(() => getShareFormatDef(draft.format), [draft.format]);
  const templateDef = useMemo(() => getShareTemplateDef(draft.templateId), [draft.templateId]);
  const isModified = useMemo(() => isShareDraftModified(draft), [draft]);
  const capabilities = useMemo(() => detectShareCapabilities(), []);

  // Re-render faithful local Canvas PNG whenever composed draft changes while modal is open
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void renderShareCardDataUrlAsync(composed).then((url) => {
        if (!cancelled) {
          setPreviewUrl(url);
        }
      });
    }, 24);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, composed]);

  // Escape key closes modal cleanly
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const activeFieldsCount = draft.fields.filter((f) => f.enabled).length;

  const handleToggleField = (key: ShareFieldKey) => {
    setDraft((prev) => toggleDraftField(prev, key));
    setFeedback(null);
  };

  const handleToggleMetric = (metricId: string) => {
    setDraft((prev) => toggleDraftMetric(prev, metricId));
    setFeedback(null);
  };

  const handleEditField = (key: ShareFieldKey, val: string) => {
    setDraft((prev) => updateDraftFieldText(prev, key, val));
  };

  const handleApplyPreset = (presetId: string) => {
    setDraft((prev) => applyDraftPreset(prev, presetId));
    setFeedback(null);
  };

  const handleReset = () => {
    setDraft((prev) => resetShareDraft(prev));
    setEditingField(null);
    setFeedback({ tone: 'info', message: 'Conteúdo original restaurado.' });
  };

  const handleFormatChange = (format: ShareFormatId) => {
    setDraft((prev) => ({ ...prev, format }));
    setFeedback(null);
  };

  const handleTemplateChange = (templateId: ShareTemplateId) => {
    setDraft((prev) => ({ ...prev, templateId }));
    setFeedback(null);
  };

  const handleOutputModeChange = (outputMode: ShareOutputMode) => {
    setDraft((prev) => ({ ...prev, outputMode }));
    setFeedback(null);
  };

  const handleToggleIncludeDescription = () => {
    setDraft((prev) => ({ ...prev, includeDescription: !prev.includeDescription }));
    setFeedback(null);
  };

  const handleToggleProfilePhoto = () => {
    setDraft((prev) => toggleDraftProfilePhoto(prev));
    setFeedback(null);
  };

  const handleToggleProfileXp = () => {
    setDraft((prev) => toggleDraftProfileXp(prev));
    setFeedback(null);
  };

  const handleToggleProfileRanking = () => {
    setDraft((prev) => toggleDraftProfileRanking(prev));
    setFeedback(null);
  };

  const handleToggleFeaturedAchievement = (achievementId: string) => {
    setDraft((prev) => toggleDraftFeaturedAchievement(prev, achievementId));
    setFeedback(null);
  };

  const handleShareImage = async () => {
    setBusy(true);
    try {
      const res = await triggerSmartShare(composed);
      switch (res.status) {
        case 'shared_image_only':
          setFeedback({ tone: 'success', message: 'Imagem compartilhada com sucesso.' });
          break;
        case 'shared_image_with_description':
          setFeedback({
            tone: 'success',
            message: 'Imagem e descrição enviadas pelo menu de compartilhamento.',
          });
          break;
        case 'shared_image_description_copied':
          setFeedback({
            tone: 'info',
            message: res.descriptionCopied
              ? 'Imagem compartilhada. Como este app não aceitou texto junto, a descrição foi copiada para você colar.'
              : 'Imagem compartilhada. Use "Copiar descrição" abaixo se quiser colar o texto junto.',
          });
          break;
        case 'downloaded_image':
          setFeedback({
            tone: 'success',
            message: 'Imagem PNG salva no dispositivo. Pronta para enviar no WhatsApp ou Instagram.',
          });
          break;
        case 'downloaded_image_description_copied':
          setFeedback({
            tone: 'success',
            message: res.descriptionCopied
              ? 'Imagem PNG salva e descrição copiada para a área de transferência.'
              : 'Imagem PNG salva no dispositivo.',
          });
          break;
        case 'copied_text':
          setFeedback({ tone: 'info', message: 'Texto copiado para a área de transferência.' });
          break;
        case 'cancelled':
          break;
        default:
          break;
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadPng = async () => {
    setBusy(true);
    try {
      const ok = await downloadShareCardPng(composed);
      if (ok && draft.includeDescription) {
        const copied = await copyPlainText(composed.companionDescription);
        setFeedback({
          tone: 'success',
          message: copied
            ? 'PNG baixado e descrição copiada para colar na legenda.'
            : 'Imagem PNG baixada com sucesso.',
        });
      } else {
        setFeedback({
          tone: ok ? 'success' : 'info',
          message: ok ? 'Imagem PNG baixada com sucesso.' : 'Não foi possível salvar a imagem.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleShareText = async () => {
    setBusy(true);
    try {
      const res = await triggerTextOnlyShare(composed);
      if (res.status === 'shared_text') {
        setFeedback({ tone: 'success', message: 'Texto compartilhado com sucesso.' });
      } else if (res.status === 'copied_text') {
        setFeedback({ tone: 'success', message: 'Texto copiado para a área de transferência.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyText = async () => {
    const ok = await copyPlainText(composed.copyableText);
    setFeedback({
      tone: ok ? 'success' : 'info',
      message: ok ? 'Texto copiado. Pronto para colar no WhatsApp ou mensagens.' : 'Não foi possível copiar.',
    });
  };

  const handleCopyImage = async () => {
    setBusy(true);
    try {
      const ok = await copyShareCardImageToClipboard(composed);
      setFeedback({
        tone: ok ? 'success' : 'info',
        message: ok
          ? 'Imagem copiada para a área de transferência. Cole direto no WhatsApp ou editor.'
          : 'Este navegador não permitiu copiar a imagem diretamente. Use "Baixar PNG".',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyShareCardLink(composed);
    setFeedback({
      tone: ok ? 'success' : 'info',
      message: ok
        ? `Link oficial (${composed.displayHost}) copiado para a área de transferência.`
        : 'Não foi possível copiar o link.',
    });
  };

  const getPreviewAspectClass = (compact: boolean) => {
    if (draft.format === 'stories') {
      return compact
        ? 'aspect-[9/16] max-w-[148px] sm:max-w-[215px]'
        : 'aspect-[9/16] max-w-[215px] sm:max-w-[235px]';
    }
    if (draft.format === 'feed') {
      return compact
        ? 'aspect-[4/5] max-w-[205px] sm:max-w-[280px]'
        : 'aspect-[4/5] max-w-[280px] sm:max-w-[320px]';
    }
    return compact
      ? 'aspect-square max-w-[215px] sm:max-w-[300px]'
      : 'aspect-square max-w-[300px] sm:max-w-[340px]';
  };

  const renderPreviewStage = (compact = false) => (
    <div
      data-testid="share-preview-stage"
      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-[#08101E] flex flex-col items-center justify-center ${
        compact ? 'p-2.5' : 'p-4 sm:p-5'
      }`}
    >
      {draft.outputMode === 'text' && step === 'share' ? (
        <div
          data-testid="share-text-preview"
          className="w-full max-w-md rounded-xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-700 p-4 text-left shadow-sm max-h-[42vh] overflow-y-auto"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-2">
            Prévia do texto para mensagens
          </p>
          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-100">
            {composed.copyableText}
          </pre>
        </div>
      ) : (
        <div
          className={`w-full mx-auto ${getPreviewAspectClass(compact)} rounded-xl overflow-hidden shadow-lg ring-1 ring-black/10 dark:ring-white/10 bg-[#0C1829] flex items-center justify-center transition-all duration-200`}
        >
          {previewUrl ? (
            <img
              data-testid="share-preview-image"
              src={previewUrl}
              alt={`Prévia visual ${formatDef.label} — ${templateDef.name}`}
              className="w-full h-full object-contain block"
            />
          ) : (
            <span className="text-xs text-slate-400">Preparando prévia…</span>
          )}
        </div>
      )}

      <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 text-center">
        {draft.outputMode === 'text' && step === 'share'
          ? `Texto limpo · ${composed.copyableText.length} caracteres`
          : `${formatDef.label} · ${formatDef.ratioLabel} · ${templateDef.shortName}`}
      </p>
    </div>
  );

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      bare
      testId="share-studio-modal"
      ariaLabel={`Editor de compartilhamento — ${draft.moduleLabel}`}
      maxWidthClass="max-w-4xl"
      minZIndex={120}
      panelClassName="bg-white dark:bg-[#0D1729] rounded-2xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl pb-safe"
    >
      {/* Top Studio Bar */}
      <header className="px-4 sm:px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 truncate">
            Estúdio de Compartilhamento
          </p>
          <h2 className="font-editorial text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate">
            {draft.kicker || draft.moduleLabel}
          </h2>
        </div>

        <InteractiveIconButton
          label="Fechar editor de compartilhamento"
          tooltipPlacement="bottom"
          onClick={onClose}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </InteractiveIconButton>
      </header>

        {/* Progressive Step Bar (3 clean steps — never dumping all controls at once) */}
        <nav
          aria-label="Etapas do editor de compartilhamento"
          className="px-4 sm:px-6 py-2 bg-slate-50/80 dark:bg-white/[0.02] border-b border-slate-100 dark:border-slate-800 shrink-0"
        >
          <div className="grid grid-cols-3 gap-1.5">
            {STUDIO_STEPS.map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  data-testid={`share-step-${s.id}`}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => setStep(s.id)}
                  className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0C1829] text-[#F7E5AE] dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-amber-400/20 text-[#F7E5AE] dark:bg-slate-950/15 dark:text-slate-950'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s.num}
                  </span>
                  <span className="sm:hidden">{s.shortLabel}</span>
                  <span className="hidden sm:inline truncate">{s.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Responsive Main Body: 2 columns on desktop (sticky live preview + progressive controls), single clean flow on mobile */}
        <div ref={bodyScrollRef} className="flex-1 min-h-0 overflow-y-auto">
          <div className="p-4 sm:p-6 md:grid md:grid-cols-12 md:gap-6 md:items-start">
            {/* Desktop Live Preview Column */}
            <div className="hidden md:block md:col-span-5 md:sticky md:top-0 space-y-3">
              {renderPreviewStage()}
            </div>

            {/* Progressive Step Panel */}
            <div className="md:col-span-7 space-y-4">
              {/* STEP 1: CONTENT SELECTION & LIGHT EDITING */}
              {step === 'content' && (
                <section data-testid="share-panel-content" className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <SlidersHorizontal className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        Escolha o que incluir
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Ative apenas os elementos reais deste conteúdo. Suas edições não alteram o estudo original.
                      </p>
                    </div>
                    {isModified && (
                      <button
                        type="button"
                        data-testid="share-reset-original"
                        onClick={handleReset}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restaurar
                      </button>
                    )}
                  </div>

                  {/* Contextual Quick Presets for this Module */}
                  {draft.presets.length > 1 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Combinações rápidas
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {draft.presets.map((preset) => {
                          const active = draft.activePresetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              data-testid={`share-preset-${preset.id}`}
                              onClick={() => handleApplyPreset(preset.id)}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#0C1829] text-[#F7E5AE] border-[#0C1829] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400/70'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Toggleable & Inline-Editable Real Fields */}
                  <div className="space-y-2">
                    {draft.fields.map((field) => {
                      const isOnlyActive = field.enabled && activeFieldsCount <= 1;
                      const isEditing = editingField === field.key;
                      const fieldChanged = field.value !== field.originalValue;
                      return (
                        <div
                          key={field.key}
                          className={`rounded-2xl border transition-colors ${
                            field.enabled
                              ? 'bg-white dark:bg-[#111E34] border-slate-200 dark:border-slate-700'
                              : 'bg-slate-50/70 dark:bg-white/[0.02] border-slate-200/60 dark:border-slate-800/80 opacity-75'
                          }`}
                        >
                          <div className="p-3 flex items-start gap-3">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={field.enabled}
                              disabled={isOnlyActive}
                              data-testid={`share-field-toggle-${field.key}`}
                              onClick={() => handleToggleField(field.key)}
                              aria-label={`${field.enabled ? 'Remover' : 'Incluir'} ${field.label}`}
                              className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                                field.enabled
                                  ? 'bg-[#0C1829] border-[#0C1829] text-[#F7E5AE] dark:bg-amber-400 dark:border-amber-400 dark:text-slate-950'
                                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                              }`}
                            >
                              {field.enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                  {field.label}
                                  {fieldChanged && (
                                    <span className="ml-1.5 font-normal text-[11px] text-amber-700 dark:text-amber-300">
                                      · editado
                                    </span>
                                  )}
                                </span>

                                {field.editable && field.enabled && (
                                  <button
                                    type="button"
                                    data-testid={`share-field-edit-${field.key}`}
                                    onClick={() =>
                                      setEditingField((cur) => (cur === field.key ? null : field.key))
                                    }
                                    className="min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/10 inline-flex items-center gap-1 cursor-pointer shrink-0"
                                  >
                                    <Pencil className="w-3 h-3" />
                                    {isEditing ? 'Concluir' : 'Editar'}
                                  </button>
                                )}
                              </div>

                              {!isEditing && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1 leading-relaxed">
                                  {field.value}
                                </p>
                              )}
                            </div>
                          </div>

                          {isEditing && field.enabled && (
                            <div className="px-3 pb-3 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-2">
                              <textarea
                                data-testid={`share-field-textarea-${field.key}`}
                                value={field.value}
                                onChange={(e) => handleEditField(field.key, e.target.value)}
                                maxLength={field.maxLength}
                                rows={3}
                                aria-label={`Editar ${field.label}`}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1324] px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-400/60"
                              />
                              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                                <span>Alteração válida somente para este compartilhamento</span>
                                <span className="font-mono tabular-nums">
                                  {field.value.length}/{field.maxLength}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Toggleable Public Metrics (Profile, Ranking, Achievement, Progress cards) */}
                  {draft.visualData.metrics.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Indicadores exibidos no cartão
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {draft.visualData.metrics.map((metric) => (
                          <button
                            key={metric.id}
                            type="button"
                            role="checkbox"
                            aria-checked={metric.enabled}
                            data-testid={`share-metric-${metric.id}`}
                            onClick={() => handleToggleMetric(metric.id)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              metric.enabled
                                ? 'bg-[#0C1829] text-[#F7E5AE] border-[#0C1829] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400/70'
                            }`}
                          >
                            {metric.enabled && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            <span>{metric.label}:</span>
                            <span className="font-mono tabular-nums opacity-90">{metric.value}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Profile Card Customization Controls (non-destructive; never edits the real profile) */}
                  {draft.visualKind === 'profile' && (
                    <div
                      data-testid="share-profile-controls"
                      className="space-y-3 pt-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-white/[0.02] p-3.5"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Elementos do cartão de perfil
                        </span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Personalize apenas a prévia deste cartão — seu perfil real não é alterado.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {Boolean(draft.visualData.avatarPhotoUrl) && (
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={draft.includeProfilePhoto}
                            data-testid="share-toggle-profile-photo"
                            onClick={handleToggleProfilePhoto}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              draft.includeProfilePhoto
                                ? 'bg-[#0C1829] text-[#F7E5AE] border-[#0C1829] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400/70'
                            }`}
                          >
                            {draft.includeProfilePhoto && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            <span>Exibir foto</span>
                          </button>
                        )}

                        {Boolean(draft.visualData.xpLabel) && (
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={draft.showProfileXp}
                            data-testid="share-toggle-profile-xp"
                            onClick={handleToggleProfileXp}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              draft.showProfileXp
                                ? 'bg-[#0C1829] text-[#F7E5AE] border-[#0C1829] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400/70'
                            }`}
                          >
                            {draft.showProfileXp && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            <span>Exibir XP e barra de progresso</span>
                          </button>
                        )}

                        {Boolean(draft.visualData.positionNumber && draft.visualData.positionLabel) && (
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={draft.showProfileRanking}
                            data-testid="share-toggle-profile-ranking"
                            onClick={handleToggleProfileRanking}
                            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              draft.showProfileRanking
                                ? 'bg-[#0C1829] text-[#F7E5AE] border-[#0C1829] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400/70'
                            }`}
                          >
                            {draft.showProfileRanking && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                            <span>Exibir posição no ranking (#{draft.visualData.positionNumber})</span>
                          </button>
                        )}
                      </div>

                      {draft.visualData.items.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            Conquistas em destaque neste cartão ({draft.selectedAchievementIds.length}/
                            {Math.min(4, draft.visualData.items.length)})
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {draft.visualData.items.slice(0, 4).map((ach) => {
                              const checked = draft.selectedAchievementIds.includes(ach.id);
                              return (
                                <button
                                  key={ach.id}
                                  type="button"
                                  role="checkbox"
                                  aria-checked={checked}
                                  data-testid={`share-toggle-achievement-${ach.id}`}
                                  onClick={() => handleToggleFeaturedAchievement(ach.id)}
                                  className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                    checked
                                      ? 'bg-[#0C1829] text-[#F7E5AE] border-[#0C1829] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400/70'
                                  }`}
                                >
                                  {checked && <Check className="w-3 h-3 stroke-[3]" />}
                                  <span className="truncate max-w-[180px]">{ach.title}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Opt-in profile photo toggle for Ranking cards */}
                  {draft.visualKind === 'ranking' && Boolean(draft.visualData.avatarPhotoUrl) && (
                    <div className="space-y-2 pt-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Foto de perfil
                      </span>
                      <div>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={draft.includeProfilePhoto}
                          data-testid="share-toggle-profile-photo"
                          onClick={handleToggleProfilePhoto}
                          className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                            draft.includeProfilePhoto
                              ? 'bg-[#0C1829] text-[#F7E5AE] border-[#0C1829] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400/70'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              draft.includeProfilePhoto
                                ? 'border-amber-300 dark:border-slate-950'
                                : 'border-slate-400 dark:border-slate-500'
                            }`}
                          >
                            {draft.includeProfilePhoto && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span>Incluir foto de perfil</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Honest privacy note for profile visual cards */}
                  {draft.visualKind === 'profile' && !draft.visualData.hasDirectPublicRoute && (
                    <div className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-white/[0.02] px-3 py-2.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        Compartilhamento seguro como cartão visual com o link oficial ({composed.displayHost}). E-mail,
                        UID, diário pessoal, histórico privado e tradição religiosa nunca são incluídos automaticamente.
                      </span>
                    </div>
                  )}
                </section>
              )}

              {/* STEP 2: VISUAL FORMAT (3) & OFFICIAL TEMPLATES (4) */}
              {step === 'visual' && (
                <section data-testid="share-panel-visual" className="space-y-5">
                  {/* Mobile live preview directly above selectors */}
                  <div className="md:hidden">{renderPreviewStage(true)}</div>

                  {/* 3 Official Formats */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Formato da imagem
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      {SHARE_FORMATS.map((fmt) => {
                        const active = draft.format === fmt.id;
                        return (
                          <button
                            key={fmt.id}
                            type="button"
                            data-testid={`share-format-${fmt.id}`}
                            aria-pressed={active}
                            onClick={() => handleFormatChange(fmt.id)}
                            className={`min-h-[74px] p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                              active
                                ? 'bg-[#0C1829] text-white border-amber-400 shadow-sm'
                                : 'bg-white dark:bg-[#111E34] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-amber-400/70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`text-xs font-bold ${
                                  active ? 'text-[#F7E5AE]' : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {fmt.shortLabel}
                              </span>
                              {/* Minimal proportional aspect glyph */}
                              <span
                                aria-hidden="true"
                                className={`border rounded-[3px] shrink-0 ${
                                  active
                                    ? 'border-[#F7E5AE] bg-amber-400/20'
                                    : 'border-slate-400 dark:border-slate-500'
                                } ${
                                  fmt.id === 'square'
                                    ? 'w-4 h-4'
                                    : fmt.id === 'stories'
                                      ? 'w-3 h-5'
                                      : 'w-3.5 h-4'
                                }`}
                              />
                            </div>
                            <div className="mt-1.5">
                              <div className="text-[11px] font-semibold leading-tight">
                                {fmt.id === 'square'
                                  ? 'Quadrado'
                                  : fmt.id === 'stories'
                                    ? 'Stories'
                                    : 'Feed IG'}
                              </div>
                              <div
                                className={`text-[10px] font-mono tabular-nums ${
                                  active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {fmt.ratioLabel}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDef.bestFor}
                    </p>
                  </div>

                  {/* 4 Official Tevok Templates */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      Modelo visual do Tevok
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SHARE_TEMPLATES.map((tpl) => {
                        const active = draft.templateId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            data-testid={`share-template-${tpl.id}`}
                            aria-pressed={active}
                            onClick={() => handleTemplateChange(tpl.id)}
                            className={`min-h-[68px] p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                              active
                                ? 'bg-[#0C1829]/5 dark:bg-amber-400/10 border-amber-500 ring-1 ring-amber-400/50'
                                : 'bg-white dark:bg-[#111E34] border-slate-200 dark:border-slate-700 hover:border-amber-400/70'
                            }`}
                          >
                            {/* Mini Visual Swatch */}
                            <div
                              aria-hidden="true"
                              className="w-11 h-11 rounded-xl border border-black/15 dark:border-white/15 shrink-0 flex flex-col items-center justify-center gap-1 p-1.5"
                              style={{ backgroundColor: tpl.swatchBg }}
                            >
                              <span
                                className="w-5 h-0.5 rounded-full"
                                style={{ backgroundColor: tpl.swatchAccent }}
                              />
                              <span
                                className="w-6 h-1 rounded-full opacity-90"
                                style={{ backgroundColor: tpl.swatchInk }}
                              />
                              <span
                                className="w-4 h-0.5 rounded-full opacity-60"
                                style={{ backgroundColor: tpl.swatchInk }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between gap-1">
                                <span className="truncate">{tpl.name}</span>
                                {active && (
                                  <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                                {tpl.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              )}

              {/* STEP 3: PREVIEW, MODE (IMAGE VS TEXT), OPTIONAL DESCRIPTION & SHARE ACTIONS */}
              {step === 'share' && (
                <section data-testid="share-panel-share" className="space-y-4">
                  {/* Output Mode Toggle: Imagem pronta vs Texto copiável */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
                    <button
                      type="button"
                      data-testid="share-mode-image"
                      aria-pressed={draft.outputMode === 'image'}
                      onClick={() => handleOutputModeChange('image')}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        draft.outputMode === 'image'
                          ? 'bg-white dark:bg-[#0C1829] text-slate-900 dark:text-[#F7E5AE] shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <ImageIcon className="w-4 h-4" />
                      Imagem pronta (PNG)
                    </button>
                    <button
                      type="button"
                      data-testid="share-mode-text"
                      aria-pressed={draft.outputMode === 'text'}
                      onClick={() => handleOutputModeChange('text')}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        draft.outputMode === 'text'
                          ? 'bg-white dark:bg-[#0C1829] text-slate-900 dark:text-[#F7E5AE] shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                      Texto copiável
                    </button>
                  </div>

                  {/* Mobile Faithful Preview */}
                  <div className="md:hidden">{renderPreviewStage()}</div>

                  {/* Companion Description Checkbox (STRICTLY UNCHECKED BY DEFAULT) */}
                  {draft.outputMode === 'image' && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-white/[0.02] p-3.5 space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer select-none min-h-[36px]">
                        <input
                          type="checkbox"
                          data-testid="share-include-description"
                          checked={draft.includeDescription}
                          onChange={handleToggleIncludeDescription}
                          className="mt-1 w-4 h-4 rounded accent-[#0C1829] dark:accent-amber-400 cursor-pointer shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white block">
                            Incluir descrição junto com a imagem
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed block mt-0.5">
                            {draft.includeDescription
                              ? 'O texto será enviado junto quando o aplicativo de destino permitir. Em Status do WhatsApp, Stories ou navegadores que enviam apenas a imagem, o texto também fica pronto para colar.'
                              : 'Desmarcado por padrão: a arte já reúne os elementos escolhidos e apenas a imagem PNG será compartilhada.'}
                          </span>
                        </div>
                      </label>

                      {draft.includeDescription && (
                        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setShowDescriptionPreview((v) => !v)}
                              className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                            >
                              {showDescriptionPreview
                                ? 'Ocultar texto da descrição'
                                : 'Ver texto que acompanhará a imagem'}
                            </button>
                            <button
                              type="button"
                              onClick={handleCopyText}
                              className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              Copiar descrição
                            </button>
                          </div>
                          {showDescriptionPreview && (
                            <pre className="whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1729] border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 max-h-32 overflow-y-auto">
                              {composed.companionDescription}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Honest Platform Guidance + Feedback */}
                  {feedback && (
                    <div
                      data-testid="share-feedback-banner"
                      className={`flex items-start gap-2 text-xs font-medium rounded-xl px-3.5 py-2.5 border ${
                        feedback.tone === 'success'
                          ? 'text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50'
                          : 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Check className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{feedback.message}</span>
                    </div>
                  )}

                  {/* Share Actions */}
                  {draft.outputMode === 'image' ? (
                    <div className="space-y-2.5">
                      {capabilities.nativeShare && (
                        <button
                          type="button"
                          data-testid="share-native-image-btn"
                          onClick={handleShareImage}
                          disabled={busy}
                          className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0C1829] hover:bg-[#142744] dark:bg-amber-400 dark:hover:bg-amber-300 text-[#F7E5AE] dark:text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Share2 className="w-4 h-4" />
                          {draft.includeDescription
                            ? 'Compartilhar imagem e descrição'
                            : 'Compartilhar imagem agora'}
                        </button>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          data-testid="share-download-png-btn"
                          onClick={handleDownloadPng}
                          disabled={busy}
                          className={`min-h-[46px] px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 ${
                            capabilities.nativeShare
                              ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                              : 'bg-[#0C1829] hover:bg-[#142744] dark:bg-amber-400 dark:hover:bg-amber-300 text-[#F7E5AE] dark:text-slate-950'
                          }`}
                        >
                          <Download className="w-4 h-4" />
                          Baixar PNG ({formatDef.shortLabel})
                        </button>

                        {capabilities.clipboardImage ? (
                          <button
                            type="button"
                            data-testid="share-copy-image-btn"
                            onClick={handleCopyImage}
                            disabled={busy}
                            className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <ImageIcon className="w-4 h-4" />
                            Copiar imagem
                          </button>
                        ) : (
                          <button
                            type="button"
                            data-testid="share-copy-text-btn"
                            onClick={handleCopyText}
                            disabled={busy}
                            className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <Copy className="w-4 h-4" />
                            Copiar texto
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {capabilities.clipboardImage && (
                          <button
                            type="button"
                            data-testid="share-copy-text-btn"
                            onClick={handleCopyText}
                            disabled={busy}
                            className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Copiar texto
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid="share-copy-link-btn"
                          onClick={handleCopyLink}
                          disabled={busy}
                          className={`${
                            capabilities.clipboardImage ? '' : 'col-span-2'
                          } min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60`}
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          Copiar link ({composed.displayHost})
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        Destinos compatíveis: WhatsApp (conversas e Status), Stories do Instagram e
                        demais apps instalados via menu nativo do dispositivo ou salvando o PNG.
                        {draft.format !== 'stories' && (
                          <>
                            {' '}
                            <button
                              type="button"
                              onClick={() => handleFormatChange('stories')}
                              className="font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                            >
                              Trocar para Stories (9:16)
                            </button>
                          </>
                        )}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        data-testid="share-copy-text-primary-btn"
                        onClick={handleCopyText}
                        disabled={busy}
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0C1829] hover:bg-[#142744] dark:bg-amber-400 dark:hover:bg-amber-300 text-[#F7E5AE] dark:text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Copy className="w-4 h-4" />
                        Copiar texto pronto
                      </button>

                      {capabilities.nativeShare && (
                        <button
                          type="button"
                          data-testid="share-native-text-btn"
                          onClick={handleShareText}
                          disabled={busy}
                          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Share2 className="w-4 h-4" />
                          Enviar texto pelo menu do celular
                        </button>
                      )}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Navigation Bar (Natural Thumb Zone on Mobile) */}
        <footer className="px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-[#0D1729]/95 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0">
          {step === 'content' ? (
            <>
              <button
                type="button"
                onClick={() => setStep('share')}
                className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                Pular para compartilhar
              </button>
              <button
                type="button"
                data-testid="share-next-visual"
                onClick={() => setStep('visual')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0C1829] dark:bg-amber-400 text-[#F7E5AE] dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Formato e modelo
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          ) : step === 'visual' ? (
            <>
              <button
                type="button"
                onClick={() => setStep('content')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Conteúdo
              </button>
              <button
                type="button"
                data-testid="share-next-share"
                onClick={() => setStep('share')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0C1829] dark:bg-amber-400 text-[#F7E5AE] dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                Prévia e compartilhar
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep('visual')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Ajustar visual
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                Fechar
              </button>
            </>
          )}
        </footer>
    </ModalShell>
  );
};

interface ShareStudyButtonProps {
  input: ShareCardInput;
  variant?: 'ghost' | 'dark' | 'outline' | 'icon';
  label?: string;
  description?: string;
  className?: string;
  testId?: string;
}

export const ShareStudyButton: React.FC<ShareStudyButtonProps> = ({
  input,
  variant = 'outline',
  label = 'Compartilhar',
  description,
  className = '',
  testId,
}) => {
  const [open, setOpen] = useState(false);

  const variantClasses: Record<NonNullable<ShareStudyButtonProps['variant']>, string> = {
    ghost:
      'min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white',
    dark:
      'min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-amber-200 bg-white/10 hover:bg-white/15 border border-white/15',
    outline:
      'min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400/60 hover:text-slate-900 dark:hover:text-white',
    icon:
      'w-10 h-10 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white justify-center',
  };

  return (
    <>
      {variant === 'icon' ? (
        <InteractiveIconButton
          data-testid={testId}
          label={label}
          description={description}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
          className={`inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer ${variantClasses.icon} ${className}`}
        >
          <Share2 className="w-4 h-4 shrink-0" />
        </InteractiveIconButton>
      ) : (
        <button
          type="button"
          data-testid={testId}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
          title={label}
          aria-label={label}
          className={`inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${variantClasses[variant]} ${className}`}
        >
          <Share2 className="w-4 h-4 shrink-0" />
          <span>{label}</span>
        </button>
      )}
      <ShareStudyModal open={open} input={input} onClose={() => setOpen(false)} />
    </>
  );
};
