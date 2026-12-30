import React, { useMemo, useState } from 'react';
import { Download, RefreshCw, Search, Star } from 'lucide-react';
import {
  APP_REVIEW_REASONS,
  computeAppReviewsAnalytics,
  type AppReviewRecord,
} from '../../utils/qualityFeedback';
import { buildPublicUserHandle } from '../../services/adminManagementService';

interface AdminQualityReviewsTabProps {
  reviews: AppReviewRecord[];
  promptedUsersCount: number;
  loading: boolean;
  onRefresh: () => void;
}

function formatDateBr(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const REASON_LABELS = new Map(APP_REVIEW_REASONS.map((r) => [r.id, r.label]));

export const AdminQualityReviewsTab: React.FC<AdminQualityReviewsTabProps> = ({
  reviews,
  promptedUsersCount,
  loading,
  onRefresh,
}) => {
  const [starFilter, setStarFilter] = useState<'all' | 0 | 1 | 2 | 3 | 4 | 5>('all');
  const [search, setSearch] = useState('');

  const analytics = useMemo(
    () => computeAppReviewsAnalytics(reviews, promptedUsersCount),
    [reviews, promptedUsersCount],
  );

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (starFilter !== 'all' && r.stars !== starFilter) return false;
      if (!q) return true;
      return (
        r.comment.toLowerCase().includes(q) ||
        r.reviewerName.toLowerCase().includes(q) ||
        r.reasons.some((id) => (REASON_LABELS.get(id) ?? id).toLowerCase().includes(q))
      );
    });
  }, [reviews, starFilter, search]);

  const handleExport = (format: 'csv' | 'json') => {
    const today = new Date().toISOString().slice(0, 10);
    if (format === 'json') {
      downloadFile(
        `tevok-avaliacoes-app-${today}.json`,
        JSON.stringify({ analytics, reviews: filteredReviews }, null, 2),
        'application/json;charset=utf-8',
      );
      return;
    }
    const header = ['usuario', 'nota_0_5', 'motivos', 'comentario', 'versao', 'atualizado_em'];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      header.join(','),
      ...filteredReviews.map((r) =>
        [
          buildPublicUserHandle(r.uid),
          String(r.stars),
          r.reasons.map((id) => REASON_LABELS.get(id) ?? id).join('; '),
          r.comment,
          r.appVersion,
          r.updatedAtIso,
        ]
          .map(escape)
          .join(','),
      ),
    ];
    downloadFile(
      `tevok-avaliacoes-app-${today}.csv`,
      lines.join('\n'),
      'text/csv;charset=utf-8',
    );
  };

  return (
    <div className="space-y-5" data-testid="admin-quality-reviews-tab">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-[#C89E3C]" />
            Avaliações Gerais do Aplicativo
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Média geral 0–5, distribuição real, principais motivos positivos e críticos, evolução mensal e taxa de participação.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#C89E3C]" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('json')}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#C89E3C]" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-[#0C1829] text-[#DFB858] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4">
          <span className="text-[11px] text-slate-500">Nota média geral (0–5)</span>
          <div className="text-2xl font-bold tabular-nums text-[#9A7116] dark:text-[#DFB858] mt-1">
            {analytics.averageStars !== null
              ? `${analytics.averageStars.toFixed(2).replace('.', ',')} ★`
              : 'INDISPONÍVEL'}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4">
          <span className="text-[11px] text-slate-500">Total de avaliadores</span>
          <div className="text-2xl font-bold tabular-nums mt-1">{analytics.totalReviews}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4">
          <span className="text-[11px] text-slate-500">Comentários recebidos</span>
          <div className="text-2xl font-bold tabular-nums mt-1">{analytics.commentsCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4">
          <span className="text-[11px] text-slate-500">Taxa de participação</span>
          <div className="text-2xl font-bold tabular-nums mt-1">
            {analytics.participationRatePercent !== null
              ? `${analytics.participationRatePercent.toFixed(1).replace('.', ',')}%`
              : 'INDISPONÍVEL'}
          </div>
          <span className="text-[10px] text-slate-400">
            {analytics.promptedUsersCount !== null
              ? `${analytics.totalReviews} de ${analytics.promptedUsersCount} convidados`
              : 'Sem base de convites registrada'}
          </span>
        </div>
      </div>

      {/* Distribution + Top Reasons */}
      <div className="grid lg:grid-cols-2 gap-4 text-xs">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Distribuição das notas (0 a 5)
          </h3>
          <div className="space-y-2">
            {([5, 4, 3, 2, 1, 0] as const).map((star) => {
              const count = analytics.distribution[star];
              const pct =
                analytics.totalReviews > 0 ? Math.round((count / analytics.totalReviews) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="w-10 font-mono font-semibold tabular-nums">{star} ★</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C89E3C]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono tabular-nums text-slate-500">
                    {count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Motivos mais mencionados
          </h3>
          {analytics.topReasons.length === 0 ? (
            <p className="text-slate-500">Ainda não há motivos registrados nas avaliações.</p>
          ) : (
            <div className="space-y-2">
              {analytics.topReasons.map((reason) => (
                <div
                  key={reason.id}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        reason.sentiment === 'positivo'
                          ? 'bg-emerald-500'
                          : reason.sentiment === 'critico'
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                      }`}
                    />
                    <span className="truncate font-medium">{reason.label}</span>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                    {reason.count} ({reason.sharePercent}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Evolution */}
      {analytics.timelineByMonth.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-2.5 text-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Evolução mensal das avaliações
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
            {analytics.timelineByMonth.map((m) => (
              <div
                key={m.monthKey}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800"
              >
                <div className="font-mono text-[11px] text-slate-400">{m.monthKey}</div>
                <div className="text-sm font-bold tabular-nums text-[#9A7116] dark:text-[#DFB858] mt-0.5">
                  {m.avgStars.toFixed(2).replace('.', ',')} ★
                </div>
                <div className="text-[10px] text-slate-500">{m.count} avaliação(ões)</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comments & Individual Reviews Feed */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Avaliações e comentários ({filteredReviews.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar comentários..."
                className="min-h-[34px] pl-8 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] text-xs"
              />
            </div>
            <select
              value={String(starFilter)}
              onChange={(e) =>
                setStarFilter(
                  e.target.value === 'all'
                    ? 'all'
                    : (Number(e.target.value) as 0 | 1 | 2 | 3 | 4 | 5),
                )
              }
              className="min-h-[34px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1424] text-xs"
            >
              <option value="all">Todas as notas</option>
              {[5, 4, 3, 2, 1, 0].map((s) => (
                <option key={s} value={s}>
                  {s} estrela{s === 1 ? '' : 's'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <p className="text-slate-500 py-4 text-center">
            Nenhuma avaliação registrada para os filtros atuais.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
            {filteredReviews.map((rev) => (
              <article
                key={rev.uid}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-lg bg-[#C89E3C]/15 text-[#9A7116] dark:text-[#DFB858] font-bold tabular-nums">
                      {rev.stars}/5 ★
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {rev.reviewerName}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {buildPublicUserHandle(rev.uid)}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    v{rev.appVersion} · {formatDateBr(rev.updatedAtIso)}
                  </span>
                </div>
                {rev.reasons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {rev.reasons.map((id) => (
                      <span
                        key={id}
                        className="px-2 py-0.5 rounded-md bg-white dark:bg-[#0E1D33] border border-slate-200 dark:border-slate-700 text-[11px]"
                      >
                        {REASON_LABELS.get(id) ?? id}
                      </span>
                    ))}
                  </div>
                )}
                {rev.comment && (
                  <p className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {rev.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
