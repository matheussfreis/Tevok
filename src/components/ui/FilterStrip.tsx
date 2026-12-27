import React from 'react';

export interface FilterStripOption<T extends string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ComponentType<{ className?: string }>;
}

interface FilterStripProps<T extends string> {
  options: ReadonlyArray<FilterStripOption<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Reusable horizontally scrollable filter bar following Tevok's Navy & Gold aesthetic.
 * Prevents horizontal overflow on narrow mobile screens while maintaining crisp hit targets.
 */
export function FilterStrip<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'Filtros',
  className = '',
}: FilterStripProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin ${className}`}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 border ${
              active
                ? 'bg-[#C89E3C] text-[#08101C] border-[#C89E3C]'
                : 'bg-white dark:bg-[#0E1D33] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-[#C89E3C]/50'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  active ? 'text-[#08101C]/80' : 'text-slate-400 dark:text-slate-400'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
