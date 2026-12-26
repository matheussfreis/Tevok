import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronUp, Compass, HelpCircle, RotateCcw, X } from 'lucide-react';
import { SuspendedActivity } from '../services/suspendedActivities';

interface SuspendedActivityDockProps {
  activities: SuspendedActivity[];
  isConcentration?: boolean;
  onResume: (activity: SuspendedActivity) => void;
  onDismiss: (activityId: string) => void;
}

function getActivityIcon(kind: SuspendedActivity['kind']) {
  switch (kind) {
    case 'quiz':
      return HelpCircle;
    case 'bible':
      return BookOpen;
    case 'study':
    default:
      return Compass;
  }
}

/**
 * Compact floating return button positioned on the bottom-left immediately above
 * the mobile bottom navigation bar (never colliding with the right-side back-to-top button).
 * When 1 activity is suspended: clicking jumps straight back with full context preserved.
 * When 2+ activities are suspended: shows a compact switcher popover so there is never
 * more than one floating control competing for attention.
 */
export const SuspendedActivityDock: React.FC<SuspendedActivityDockProps> = ({
  activities,
  isConcentration = false,
  onResume,
  onDismiss,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (activities.length <= 1 && menuOpen) {
      setMenuOpen(false);
    }
  }, [activities.length, menuOpen]);

  if (activities.length === 0) return null;

  const primary = activities[0];
  const extraCount = activities.length - 1;
  const PrimaryIcon = getActivityIcon(primary.kind);

  return (
    <div
      ref={dockRef}
      data-testid="suspended-activity-dock"
      className={`fixed bottom-[4.75rem] lg:bottom-6 z-30 flex flex-col items-start gap-2 animate-teolearn-fade ${
        isConcentration ? 'left-4' : 'left-4 lg:left-[17.5rem]'
      }`}
    >
      {/* Compact upward switcher when multiple activities are suspended */}
      {menuOpen && activities.length > 1 && (
        <div
          role="dialog"
          aria-label="Atividades em andamento"
          data-testid="suspended-activity-menu"
          className="w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0F1E33]/96 backdrop-blur-md border border-slate-700/80 shadow-2xl p-2 space-y-1 text-white"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Atividades suspensas
          </div>
          {activities.map((item) => {
            const Icon = getActivityIcon(item.kind);
            return (
              <div
                key={item.id}
                className="flex items-center gap-1 rounded-xl hover:bg-white/[0.06] transition-colors pr-1"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onResume(item);
                  }}
                  className="flex-1 min-w-0 flex items-center gap-2.5 px-2.5 py-2 text-left cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-lg bg-gold-400/15 text-gold-300 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-white leading-snug truncate">
                      {item.title}
                    </span>
                    {item.subtitle && (
                      <span className="block text-[11px] text-slate-400 leading-snug truncate">
                        {item.subtitle}
                      </span>
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDismiss(item.id)}
                  aria-label={`Descartar ${item.title}`}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Primary compact return pill */}
      <div className="inline-flex items-center rounded-full bg-[#0F1E33]/95 dark:bg-[#111C30]/95 backdrop-blur-md border border-gold-400/45 shadow-xl overflow-hidden">
        <button
          type="button"
          onClick={() => onResume(primary)}
          data-testid="suspended-return-btn"
          className="inline-flex items-center gap-2 pl-3 pr-2.5 py-2 min-h-[38px] text-xs font-semibold text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-gold-300 shrink-0" />
          <PrimaryIcon className="w-3.5 h-3.5 text-slate-300 hidden sm:inline shrink-0" />
          <span className="whitespace-nowrap">{primary.returnLabel}</span>
        </button>

        {extraCount > 0 && (
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={`Ver mais ${extraCount} atividade(s) suspensa(s)`}
            aria-expanded={menuOpen}
            className="inline-flex items-center gap-0.5 px-2.5 py-2 min-h-[38px] border-l border-white/10 text-[11px] font-mono font-semibold text-gold-300 hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <span>+{extraCount}</span>
            <ChevronUp className={`w-3 h-3 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>
        )}

        {extraCount === 0 && (
          <button
            type="button"
            onClick={() => onDismiss(primary.id)}
            aria-label={`Fechar atalho ${primary.returnLabel}`}
            className="w-8 min-h-[38px] flex items-center justify-center border-l border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
