import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import {
  buildShareCardPayload,
  type ShareCardInput,
} from '../utils/shareCardModel';
import {
  canUseNativeShare,
  copyShareCardText,
  downloadShareCardPng,
  renderShareCardDataUrl,
  triggerSmartShare,
} from '../utils/shareCardCanvas';

interface ShareStudyModalProps {
  open: boolean;
  input: ShareCardInput;
  onClose: () => void;
}

export const ShareStudyModal: React.FC<ShareStudyModalProps> = ({ open, input, onClose }) => {
  const payload = useMemo(() => buildShareCardPayload(input), [input]);
  const [aspect, setAspect] = useState<'square' | 'portrait'>(payload.aspect);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setAspect(payload.aspect);
  }, [payload.aspect, open]);

  useEffect(() => {
    if (!open) return;
    setFeedback(null);
    const dataUrl = renderShareCardDataUrl(payload, { aspectOverride: aspect });
    setPreviewUrl(dataUrl);
  }, [open, payload, aspect]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const nativeShareAvailable = canUseNativeShare();

  const handleNativeShare = async () => {
    setBusy(true);
    try {
      const res = await triggerSmartShare(payload, { aspectOverride: aspect });
      if (res.status === 'shared_image') setFeedback('Card compartilhado com sucesso.');
      else if (res.status === 'shared_text') setFeedback('Texto compartilhado com sucesso.');
      else if (res.status === 'downloaded_image') setFeedback('Imagem PNG salva no dispositivo.');
      else if (res.status === 'copied_text') setFeedback('Texto copiado para a área de transferência.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async () => {
    setBusy(true);
    try {
      const ok = await downloadShareCardPng(payload, { aspectOverride: aspect });
      setFeedback(ok ? 'Imagem PNG baixada com sucesso.' : 'Não foi possível salvar a imagem.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyText = async () => {
    const ok = await copyShareCardText(payload);
    setFeedback(ok ? 'Texto copiado.' : 'Não foi possível copiar o texto.');
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Compartilhar estudo do Tevok"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Compartilhar estudo
            </p>
            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white truncate">
              {payload.moduleLabel}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar compartilhamento"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview + Format Switch */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Formato do card
            </span>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => setAspect('square')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  aspect === 'square'
                    ? 'bg-slate-900 text-amber-300 dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Quadrado (1:1)
              </button>
              <button
                type="button"
                onClick={() => setAspect('portrait')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  aspect === 'portrait'
                    ? 'bg-slate-900 text-amber-300 dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Vertical (4:5)
              </button>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0C1829] flex items-center justify-center">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`Card visual de ${payload.moduleLabel}`}
                className="w-full max-h-[46vh] object-contain block"
              />
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                Preparando card…
              </div>
            )}
          </div>

          {feedback && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 rounded-xl px-3.5 py-2.5">
              <Check className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* Action buttons — minimum 44px touch height for Android/mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {nativeShareAvailable ? (
              <button
                type="button"
                onClick={handleNativeShare}
                disabled={busy}
                className="sm:col-span-3 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0C1829] hover:bg-[#132540] text-[#F7E5AE] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                <Share2 className="w-4 h-4" />
                Compartilhar agora
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleDownload}
              disabled={busy}
              className={`${
                nativeShareAvailable ? 'sm:col-span-2' : 'sm:col-span-2'
              } min-h-[46px] px-4 py-2.5 rounded-xl ${
                nativeShareAvailable
                  ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                  : 'bg-[#0C1829] hover:bg-[#132540] text-[#F7E5AE]'
              } font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60`}
            >
              <Download className="w-4 h-4" />
              Baixar imagem PNG
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              disabled={busy}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Copy className="w-4 h-4" />
              Copiar texto
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

interface ShareStudyButtonProps {
  input: ShareCardInput;
  variant?: 'ghost' | 'dark' | 'outline' | 'icon';
  label?: string;
  className?: string;
}

export const ShareStudyButton: React.FC<ShareStudyButtonProps> = ({
  input,
  variant = 'outline',
  label = 'Compartilhar',
  className = '',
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
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        title={label}
        aria-label={label}
        className={`inline-flex items-center gap-1.5 transition-colors shrink-0 ${variantClasses[variant]} ${className}`}
      >
        <Share2 className="w-4 h-4 shrink-0" />
        {variant !== 'icon' && <span>{label}</span>}
      </button>
      <ShareStudyModal open={open} input={input} onClose={() => setOpen(false)} />
    </>
  );
};
