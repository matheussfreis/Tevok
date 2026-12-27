import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, ChevronDown, Volume2, VolumeX, X } from 'lucide-react';

interface LessonPlayerShellProps {
  testId: string;
  progressPct: number;
  stepCounterLabel: string;
  closeAriaLabel: string;
  soundEffects?: boolean;
  onToggleSound?: () => void;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
  stageKey: string;
}

/**
 * Unified full-screen distraction-free player shell shared by both
 * Escola Bíblica AT and Escola Bíblica NT ("a profundidade do AT com a experiência de uso do NT").
 */
export const LessonPlayerShell: React.FC<LessonPlayerShellProps> = ({
  testId,
  progressPct,
  stepCounterLabel,
  closeAriaLabel,
  soundEffects = false,
  onToggleSound,
  onClose,
  children,
  footer,
  stageKey,
}) => {
  const content = (
    <div
      data-testid={testId}
      className="fixed inset-0 z-40 h-[100dvh] w-screen bg-[#F7F8FB] dark:bg-[#08101E] text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden"
    >
      {/* Compact Top Progress Header */}
      <header className="h-14 px-4 sm:px-6 flex items-center gap-3 max-w-2xl w-full mx-auto shrink-0 border-b border-slate-200/70 dark:border-white/5">
        <button
          type="button"
          onClick={onClose}
          aria-label={closeAriaLabel}
          className="w-9 h-9 -ml-1 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 flex items-center gap-2.5 min-w-0">
          <div className="flex-1 h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold-500 dark:bg-gold-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(4, Math.min(100, progressPct))}%` }}
            />
          </div>
          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
            {stepCounterLabel}
          </span>
        </div>

        {onToggleSound ? (
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEffects ? 'Silenciar efeitos sonoros' : 'Ativar efeitos sonoros'}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10 shrink-0 cursor-pointer"
          >
            {soundEffects ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        ) : (
          <div className="w-9 h-9 shrink-0" aria-hidden="true" />
        )}
      </header>

      {/* Main Centered Single-Card Stage */}
      <main className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-5 pb-28">
        <div
          key={stageKey}
          className="max-w-xl w-full mx-auto space-y-4 animate-teolearn-fade"
        >
          {children}
        </div>
      </main>

      {/* Sticky Bottom Action Bar */}
      <footer className="shrink-0 bg-white/95 dark:bg-[#0C1829]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-xl mx-auto flex items-center gap-2.5">{footer}</div>
      </footer>
    </div>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
};

interface LessonStepFooterProps {
  canGoBack: boolean;
  canContinue: boolean;
  continueLabel: string;
  onBack: () => void;
  onContinue: () => void;
}

export const LessonStepFooter: React.FC<LessonStepFooterProps> = ({
  canGoBack,
  canContinue,
  continueLabel,
  onBack,
  onContinue,
}) => (
  <>
    {canGoBack && (
      <button
        type="button"
        onClick={onBack}
        aria-label="Etapa anterior"
        className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 shrink-0 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
    )}
    <button
      type="button"
      disabled={!canContinue}
      onClick={onContinue}
      className={`flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold transition-all min-h-[48px] cursor-pointer ${
        canContinue
          ? 'bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 shadow-sm hover:opacity-95'
          : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
      }`}
    >
      {continueLabel}
      {canContinue && <ArrowRight className="w-4 h-4" />}
    </button>
  </>
);

interface CollapsibleDepthDrawerProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/**
 * Collapsible secondary/advanced context panel — collapsed by default
 * so primary study stages remain calm, uncluttered, and easy to read.
 */
export const CollapsibleDepthDrawer: React.FC<CollapsibleDepthDrawerProps> = ({
  title,
  subtitle,
  defaultOpen = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-white/[0.03] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-100/80 dark:hover:bg-white/[0.04] transition-colors"
      >
        <div className="min-w-0">
          <div className="text-xs font-semibold text-navy-900 dark:text-gold-300">{title}</div>
          {subtitle && !open && (
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {subtitle}
            </div>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-200/70 dark:border-slate-800 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed animate-teolearn-fade">
          {children}
        </div>
      )}
    </div>
  );
};
