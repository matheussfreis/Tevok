import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Eye, Loader2, ShieldCheck, X } from 'lucide-react';

export interface AdminSimulationModalProps {
  open: boolean;
  title: string;
  actionLabel: string;
  targetLabel: string;
  affectedFields: string[];
  xpBefore?: number;
  xpAfter?: number;
  xpDelta?: number;
  warnings?: string[];
  details?: string[];
  defaultReason?: string;
  requireReason?: boolean;
  busy?: boolean;
  confirmText?: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void | Promise<void>;
}

export const AdminSimulationModal: React.FC<AdminSimulationModalProps> = ({
  open,
  title,
  actionLabel,
  targetLabel,
  affectedFields,
  xpBefore,
  xpAfter,
  xpDelta,
  warnings = [],
  details = [],
  defaultReason = '',
  requireReason = true,
  busy = false,
  confirmText = 'Confirmar e aplicar',
  danger = false,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState(defaultReason);

  useEffect(() => {
    if (open) setReason(defaultReason);
  }, [open, defaultReason]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const canSubmit = !busy && (!requireReason || reason.trim().length >= 4);

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-[#08101C]/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0E1D33] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
      >
        <div className="px-5 py-4 bg-[#0C1829] text-white flex items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#C89E3C]/20 border border-[#C89E3C]/40 flex items-center justify-center shrink-0">
              <Eye className="w-4 h-4 text-[#DFB858]" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] uppercase tracking-wider text-[#DFB858] font-semibold block">
                Modo Simulação (Dry-Run)
              </span>
              <h3 className="text-sm font-semibold text-white truncate">{title}</h3>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Fechar simulação"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-xs text-slate-700 dark:text-slate-200">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Operação</span>
              <span className="font-semibold text-slate-900 dark:text-white">{actionLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Alvo</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[65%]">
                {targetLabel}
              </span>
            </div>
            {typeof xpBefore === 'number' && typeof xpAfter === 'number' && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Impacto em XP</span>
                <span className="font-mono tabular-nums font-semibold">
                  {xpBefore.toLocaleString('pt-BR')} → {xpAfter.toLocaleString('pt-BR')} XP{' '}
                  {typeof xpDelta === 'number' && xpDelta !== 0 && (
                    <span className={xpDelta > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      ({xpDelta > 0 ? `+${xpDelta}` : xpDelta})
                    </span>
                  )}
                </span>
              </div>
            )}
            <div className="pt-1 border-t border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 block mb-1">
                Escopos afetados (sem acesso a diários privados):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {affectedFields.map((f) => (
                  <span
                    key={f}
                    className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-[10px]"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {details.length > 0 && (
            <div className="space-y-1.5">
              <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                Resumo das alterações previstas
              </span>
              <ul className="space-y-1">
                {details.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {warnings.length > 0 && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 p-3 space-y-1 text-amber-950 dark:text-amber-100">
              {warnings.map((w, i) => (
                <div key={i} className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {requireReason && (
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-800 dark:text-slate-200">
                Justificativa auditável (obrigatória — mín. 4 caracteres)
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={240}
                placeholder="Ex.: Correção após erro de sincronização ou validação pela administração..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C89E3C]"
              />
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#0A1424] border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => void onConfirm(reason.trim())}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 ${
              danger
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-[#0C1829] hover:bg-[#132540] text-[#DFB858] dark:bg-[#C89E3C] dark:hover:bg-[#DFB858] dark:text-[#08101C]'
            }`}
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
