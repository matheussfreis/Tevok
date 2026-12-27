import React, { useMemo, useState } from 'react';
import {
  AnalyticsCategoryBreakdown,
  PlatformTimelinePoint,
} from '../../utils/analyticsAggregation';

interface AdminTrendChartProps {
  data: PlatformTimelinePoint[];
  height?: number;
}

export const AdminTrendChart: React.FC<AdminTrendChartProps> = ({
  data,
  height = 220,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const visible = useMemo(() => data.slice(-30), [data]);
  const maxVal = useMemo(() => {
    const m = Math.max(
      1,
      ...visible.map((p) => Math.max(p.opens, p.completes, p.activeUsers)),
    );
    return m;
  }, [visible]);

  if (visible.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Sem pontos diários de analytics registrados neste período.
      </div>
    );
  }

  const width = 680;
  const padX = 28;
  const padTop = 18;
  const padBottom = 28;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const toX = (idx: number) =>
    visible.length === 1
      ? padX + innerW / 2
      : padX + (idx / (visible.length - 1)) * innerW;
  const toY = (val: number) => padTop + innerH - (val / maxVal) * innerH;

  const opensPoints = visible.map((p, i) => `${toX(i).toFixed(1)},${toY(p.opens).toFixed(1)}`).join(' ');
  const completesPoints = visible
    .map((p, i) => `${toX(i).toFixed(1)},${toY(p.completes).toFixed(1)}`)
    .join(' ');
  const areaPath =
    visible.length > 0
      ? `M ${toX(0).toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${visible
          .map((p, i) => `${toX(i).toFixed(1)} ${toY(p.opens).toFixed(1)}`)
          .join(' L ')} L ${toX(visible.length - 1).toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const activePoint = hoverIdx !== null ? visible[hoverIdx] : visible[visible.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C89E3C]" />
            Aberturas
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Conclusões
          </span>
        </div>
        {activePoint && (
          <div className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
            {activePoint.dateKey.slice(5).split('-').reverse().join('/')} ·{' '}
            <strong className="text-[#9E781E] dark:text-[#DFB858]">
              {activePoint.opens} aberturas
            </strong>{' '}
            ·{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">
              {activePoint.completes} conclusões
            </strong>{' '}
            · {activePoint.activeUsers} usuário(s)
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Gráfico de tendência diária de aberturas e conclusões"
        >
          <defs>
            <linearGradient id="tevokGoldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C89E3C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#C89E3C" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + innerH * (1 - ratio);
            const val = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeDasharray="3 3"
                />
                <text
                  x={padX - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[9px] font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill="url(#tevokGoldArea)" />}

          <polyline
            fill="none"
            stroke="#C89E3C"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={opensPoints}
          />
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={completesPoints}
          />

          {visible.map((p, i) => {
            const cx = toX(i);
            const showLabel =
              visible.length <= 10 ||
              i === 0 ||
              i === visible.length - 1 ||
              i % Math.ceil(visible.length / 6) === 0;
            return (
              <g
                key={p.dateKey}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={cx - 10}
                  y={padTop}
                  width="20"
                  height={innerH}
                  fill="transparent"
                />
                <circle
                  cx={cx}
                  cy={toY(p.opens)}
                  r={hoverIdx === i ? 4.5 : 2.5}
                  fill="#C89E3C"
                />
                <circle
                  cx={cx}
                  cy={toY(p.completes)}
                  r={hoverIdx === i ? 4 : 2.2}
                  fill="#10B981"
                />
                {showLabel && (
                  <text
                    x={cx}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px] font-mono"
                  >
                    {p.dateKey.slice(5).split('-').reverse().join('/')}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

interface AdminHorizontalBarChartProps {
  items: Array<{ id: string; label: string; value: number; secondary?: string }>;
  emptyText?: string;
}

export const AdminHorizontalBarChart: React.FC<AdminHorizontalBarChartProps> = ({
  items,
  emptyText = 'Sem dados disponíveis para exibir.',
}) => {
  if (items.length === 0) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
        {emptyText}
      </p>
    );
  }
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const pct = Math.max(3, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.id} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                {item.label}
              </span>
              <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                {item.value.toLocaleString('pt-BR')}
                {item.secondary ? ` · ${item.secondary}` : ''}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0C1829] to-[#C89E3C] dark:from-[#C89E3C] dark:to-[#DFB858] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface AdminFunnelChartProps {
  opens: number;
  starts: number;
  completes: number;
  abandons: number;
}

export const AdminFunnelChart: React.FC<AdminFunnelChartProps> = ({
  opens,
  starts,
  completes,
  abandons,
}) => {
  const base = Math.max(1, opens, starts, completes);
  const steps = [
    { label: '1. Aberturas de módulo', value: opens, color: 'bg-[#0C1829] dark:bg-sky-500' },
    { label: '2. Atividades iniciadas', value: starts, color: 'bg-[#C89E3C]' },
    { label: '3. Atividades concluídas', value: completes, color: 'bg-emerald-600 dark:bg-emerald-500' },
    { label: '4. Abandonos registrados', value: abandons, color: 'bg-rose-500' },
  ];

  return (
    <div className="space-y-3">
      {steps.map((step) => {
        const pctOfOpens = opens > 0 ? Math.round((step.value / opens) * 100) : 0;
        const barW = step.value === 0 ? 0 : Math.max(4, Math.round((step.value / base) * 100));
        return (
          <div key={step.label} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">{step.label}</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300">
                {step.value.toLocaleString('pt-BR')} ({pctOfOpens}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className={`h-full rounded-full ${step.color}`} style={{ width: `${barW}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const AdminCategoryBreakdownChart: React.FC<{
  categories: AnalyticsCategoryBreakdown[];
}> = ({ categories }) => {
  if (categories.length === 0) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
        Nenhuma categoria com atividade no período selecionado.
      </p>
    );
  }
  return (
    <div className="space-y-2.5">
      {categories.map((cat) => (
        <div key={cat.category} className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {cat.category}{' '}
              <span className="text-[11px] text-slate-400">({cat.modulesCount} mód.)</span>
            </span>
            <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300">
              {cat.opens} sessões · {cat.sharePercent}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C89E3C]"
              style={{ width: `${Math.max(3, cat.sharePercent)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
