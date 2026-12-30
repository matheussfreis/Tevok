/**
 * TEVOK v0.6.2 — Aba Confiabilidade de Dados (Seção 4 da Atualização Estratégica)
 *
 * Apresenta objetivamente as 7 dimensões obrigatórias de confiabilidade:
 * 1. Integridade de eventos
 * 2. Consistência de indicadores
 * 3. Cobertura histórica
 * 4. Atualização dos dados
 * 5. Disponibilidade de integrações
 * 6. Quantidade de registros inconsistentes
 * 7. Quantidade de indicadores sem amostra suficiente
 */

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  type DataReliabilitySummary,
} from '../../utils/adminDataReliability';
import { type ReliabilityStatus } from '../../utils/analyticsAggregation';

interface AdminDataReliabilityTabProps {
  reliability: DataReliabilitySummary;
  onRefresh: () => void;
  onExportReliabilityReport: (format: 'pdf' | 'xlsx' | 'csv' | 'json') => void;
  isLoading?: boolean;
}

const STATUS_STYLE: Record<
  ReliabilityStatus,
  { border: string; bg: string; text: string; icon: React.ReactNode }
> = {
  confiavel: {
    border: 'border-emerald-200 dark:border-emerald-800/70',
    bg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
    text: 'text-emerald-800 dark:text-emerald-300',
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
  },
  limitado: {
    border: 'border-amber-200 dark:border-amber-800/70',
    bg: 'bg-amber-50/70 dark:bg-amber-950/30',
    text: 'text-amber-800 dark:text-amber-300',
    icon: <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />,
  },
  inconsistente: {
    border: 'border-rose-200 dark:border-rose-800/70',
    bg: 'bg-rose-50/70 dark:bg-rose-950/30',
    text: 'text-rose-800 dark:text-rose-300',
    icon: <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />,
  },
  indisponivel: {
    border: 'border-slate-200 dark:border-slate-700',
    bg: 'bg-slate-50 dark:bg-slate-800/60',
    text: 'text-slate-700 dark:text-slate-300',
    icon: <XCircle className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />,
  },
};

export const AdminDataReliabilityTab: React.FC<AdminDataReliabilityTabProps> = ({
  reliability,
  onRefresh,
  onExportReliabilityReport,
  isLoading = false,
}) => {
  const overallStyle = STATUS_STYLE[reliability.overallStatus];

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="h-5 w-5 text-[#C89E3C]" />
            Confiabilidade e Integridade dos Dados
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Avaliação objetiva em 7 dimensões. Dados legados v1 são preservados sem mutação; inconsistências nunca são mascaradas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Reavaliar agora
          </button>
          <button
            type="button"
            onClick={() => onExportReliabilityReport('xlsx')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C1829] text-[#DFB858] px-3 py-1.5 text-xs font-semibold hover:bg-[#132540] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar XLSX
          </button>
          <button
            type="button"
            onClick={() => onExportReliabilityReport('pdf')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            PDF
          </button>
        </div>
      </div>

      {/* Overall Status Strip */}
      <div className={`rounded-2xl border p-4 ${overallStyle.border} ${overallStyle.bg}`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            {overallStyle.icon}
            <div>
              <p className={`text-sm font-bold ${overallStyle.text}`}>
                Estado Geral da Base: {reliability.overallLabel}
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                {reliability.overallSummary}
              </p>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            Avaliado em {new Date(reliability.generatedAtIso).toLocaleString('pt-BR')}
          </div>
        </div>
      </div>

      {/* Compact Numeric KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Registros v2 vs Legado v1
          </p>
          <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {reliability.v2RowsCount} <span className="text-xs font-normal text-slate-500">v2</span>{' '}
            · {reliability.legacyRowsCount}{' '}
            <span className="text-xs font-normal text-slate-500">v1</span>
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Registros inconsistentes
          </p>
          <p
            className={`text-lg font-bold tabular-nums mt-1 ${
              reliability.inconsistentRecordsCount > 0
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {reliability.inconsistentRecordsCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Módulos inconsistentes
          </p>
          <p
            className={`text-lg font-bold tabular-nums mt-1 ${
              reliability.inconsistentModulesCount > 0
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {reliability.inconsistentModulesCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Indicadores sem amostra (n &lt; 5)
          </p>
          <p
            className={`text-lg font-bold tabular-nums mt-1 ${
              reliability.insufficientSampleIndicatorsCount > 0
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {reliability.insufficientSampleIndicatorsCount}
          </p>
        </div>
      </div>

      {/* 7 Dimensions Audit Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Diagnóstico das 7 Dimensões de Confiabilidade
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Confiável: {reliability.countsByStatus.confiavel} · Limitado:{' '}
            {reliability.countsByStatus.limitado} · Inconsistente:{' '}
            {reliability.countsByStatus.inconsistente} · Indisponível:{' '}
            {reliability.countsByStatus.indisponivel}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {reliability.dimensions.map((dim) => {
            const st = STATUS_STYLE[dim.status];
            return (
              <div key={dim.id} className="p-4 space-y-2">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    {st.icon}
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {dim.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                      {dim.metricSummary}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${st.border} ${st.bg} ${st.text}`}
                    >
                      {dim.statusLabel}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 p-2.5">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                      Causa objetiva
                    </span>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {dim.cause}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 p-2.5">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                      Ação de correção sugerida
                    </span>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      {dim.suggestedFix}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
