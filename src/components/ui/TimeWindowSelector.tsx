import React from 'react';
import { FilterStrip, FilterStripOption } from './FilterStrip';

export type TimeWindowKey = '7d' | '30d' | '90d' | 'todos';

const TIME_WINDOW_OPTIONS: ReadonlyArray<FilterStripOption<TimeWindowKey>> = [
  { id: '7d', label: '7 dias' },
  { id: '30d', label: '30 dias' },
  { id: '90d', label: '90 dias' },
  { id: 'todos', label: 'Todo período' },
];

export function filterByTimeWindow<T>(
  items: ReadonlyArray<T>,
  windowKey: TimeWindowKey,
  getDateIso: (item: T) => string | undefined,
  nowMs = Date.now(),
): T[] {
  if (windowKey === 'todos') return [...items];
  const days = windowKey === '7d' ? 7 : windowKey === '30d' ? 30 : 90;
  const cutoffMs = nowMs - days * 24 * 60 * 60 * 1000;
  return items.filter((item) => {
    const raw = getDateIso(item);
    if (!raw) return false;
    const ms = new Date(raw).getTime();
    return Number.isFinite(ms) && ms >= cutoffMs;
  });
}

interface TimeWindowSelectorProps {
  value: TimeWindowKey;
  onChange: (next: TimeWindowKey) => void;
  className?: string;
}

export const TimeWindowSelector: React.FC<TimeWindowSelectorProps> = ({
  value,
  onChange,
  className,
}) => (
  <FilterStrip
    ariaLabel="Período temporal"
    options={TIME_WINDOW_OPTIONS}
    value={value}
    onChange={onChange}
    className={className}
  />
);
