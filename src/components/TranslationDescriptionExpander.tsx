import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface TranslationDescriptionExpanderProps {
  text: string;
  expanded: boolean;
  onToggle: () => void;
  className?: string;
  buttonClassName?: string;
}

/**
 * Displays a compact translation description with an individual per-item toggle.
 * Preserves the full original description verbatim with zero editing or summarizing.
 */
export const TranslationDescriptionExpander: React.FC<TranslationDescriptionExpanderProps> = ({
  text,
  expanded,
  onToggle,
  className = 'text-xs text-slate-300 leading-relaxed',
  buttonClassName = 'text-[11px] font-medium text-amber-300 hover:text-amber-200',
}) => {
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const [needsToggle, setNeedsToggle] = useState<boolean>(text.length > 90);

  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;

    const measure = () => {
      const overflows = el.scrollHeight > el.clientHeight + 2;
      setNeedsToggle(overflows || text.length > 105);
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <div className="space-y-1">
      <div
        className={`transition-all duration-200 ease-out overflow-hidden ${
          expanded ? 'opacity-100' : 'opacity-95'
        }`}
      >
        <p
          ref={textRef}
          className={`${className} break-words ${expanded ? '' : 'line-clamp-2'}`}
        >
          {text}
        </p>
      </div>
      {(needsToggle || expanded) && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          aria-expanded={expanded}
          className={`inline-flex items-center gap-1 pt-0.5 transition-colors cursor-pointer ${buttonClassName}`}
        >
          <span>{expanded ? 'Recolher' : 'Ver descrição completa'}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>
      )}
    </div>
  );
};
