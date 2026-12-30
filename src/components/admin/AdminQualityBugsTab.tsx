import React, { useEffect, useMemo, useState } from 'react';
import {
  Bug,
  Download,
  Lock,
  RefreshCw,
  Save,
  Search,
  Send,
} from 'lucide-react';
import {
  BUG_CATEGORY_LABELS,
  BUG_MODULE_OPTIONS,
  BUG_STATUS_LABELS,
  PRIORITY_LABELS,
  computeBugReportsAnalytics,
  formatDurationHoursLabel,
  type AdminInternalNoteRecord,
  type BugReportRecord,
  type BugReportStatus,
  type QualityPriority,
} from '../../utils/qualityFeedback';
import {
  addBugInternalNoteAdmin,
  listBugInternalNotesAdmin,
  updateBugReportAdmin,
} from '../../services/qualityFeedbackService';
import { buildPublicUserHandle } from '../../services/adminManagementService';

interface AdminQualityBugsTabProps {
  reports: BugReportRecord[];
  loading: boolean;
  canManage: boolean;
  actorUid: string | null;
  actorName: string;
  onRefresh: () => void;
  onReportUpdated: (updated: BugReportRecord) => void;
}

const STATUS_BADGE: Record<BugReportStatus, string> = {
  novo: 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700',
  em_analise: 'bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-700',
  em_correcao: 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700',
  resolvido: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700',
  nao_reproduzido: 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15',
};

const PRIORITY_BADGE: Record<QualityPriority, string> = {
  baixa: 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/10',
  media: 'text-amber-800 dark:text-amber-200 bg-amber-100/80 dark:bg-amber-950/40',
  alta: 'text-orange-800 dark:text-orange-200 bg-orange-100/80 dark:bg-orange-950/40',
  critica: 'text-rose-800 dark:text-rose-200 bg-rose-100/80 dark:bg-rose-950/50',
};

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

function downloadTextFile(filename: string, content: string, mime: string) {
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

export const AdminQualityBugsTab: React.FC<AdminQualityBugsTabProps> = ({
  reports,
  loading,
  canManage,
  actorUid,
  actorName,
  onRefresh,
  onReportUpdated,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | BugReportStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | QualityPriority>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [editStatus, setEditStatus] = useState<BugReportStatus>('novo');
  const [editPriority, setEditPriority] = useState<QualityPriority>('media');
  const [editPublicNote, setEditPublicNote] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editFeedback, setEditFeedback] = useState<string | null>(null);

  const [internalNotes, setInternalNotes] = useState<AdminInternalNoteRecord[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [newNoteBody, setNewNoteBody] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const analytics = useMemo(() => computeBugReportsAnalytics(reports), [reports]);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && r.priority !== priorityFilter) return false;
      if (moduleFilter !== 'all' && r.module !== moduleFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.reporterName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      );
    });
  }, [reports, statusFilter, priorityFilter, moduleFilter, search]);

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedId) ?? filteredReports[0] ?? null,
    [reports, selectedId, filteredReports],
  );

  useEffect(() => {
    if (!selectedReport) {
      setInternalNotes([]);
      return;
    }
    setEditStatus(selectedReport.status);
    setEditPriority(selectedReport.priority);
    setEditPublicNote(selectedReport.publicResolutionNote);
    setEditFeedback(null);

    setLoadingNotes(true);
    void listBugInternalNotesAdmin(selectedReport.id)
      .then((notes) => setInternalNotes(notes))
      .catch(() => setInternalNotes([]))
      .finally(() => setLoadingNotes(false));
  }, [selectedReport?.id]);

  const handleSaveTriage = async () => {
    if (!selectedReport || !actorUid || !canManage) return;
    setSavingEdit(true);
    setEditFeedback(null);
    try {
      await updateBugReportAdmin({
        reportId: selectedReport.id,
        status: editStatus,
        priority: editPriority,
        publicResolutionNote: editPublicNote,
        actorUid,
        actorName,
        previousResolvedAtIso: selectedReport.resolvedAtIso,
      });
      const nowIso = new Date().toISOString();
      onReportUpdated({
        ...selectedReport,
        status: editStatus,
        priority: editPriority,
        publicResolutionNote: editPublicNote.trim(),
        updatedAtIso: nowIso,
        resolvedAtIso:
          editStatus === 'resolvido' ? selectedReport.resolvedAtIso || nowIso : null,
        lastUpdatedByUid: actorUid,
        lastUpdatedByName: actorName,
      });
      setEditFeedback('Status e retorno atualizados com sucesso.');
    } catch {
      setEditFeedback('Erro ao salvar alterações do reporte.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddInternalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !actorUid || !canManage || !newNoteBody.trim()) return;
    setSavingNote(true);
    try {
      const note = await addBugInternalNoteAdmin({
        reportId: selectedReport.id,
        authorUid: actorUid,
        authorName: actorName,
        body: newNoteBody,
      });
      setInternalNotes((prev) => [note, ...prev]);
      setNewNoteBody('');
    } finally {
      setSavingNote(false);
    }
  };

  const handleExport = (format: 'csv' | 'json') => {
    const today = new Date().toISOString().slice(0, 10);
    if (format === 'json') {
      downloadTextFile(
        `tevok-bugs-${today}.json`,
        JSON.stringify({ analytics, reports: filteredReports }, null, 2),
        'application/json;charset=utf-8',
      );
      return;
    }
    const header = [
      'id',
      'status',
      'prioridade',
      'modulo',
      'categoria',
      'titulo',
      'usuario',
      'versao',
      'criado_em',
      'resolvido_em',
    ];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      header.join(','),
      ...filteredReports.map((r) =>
        [
          r.id,
          r.status,
          r.priority,
          r.module,
          r.category,
          r.title,
          buildPublicUserHandle(r.ownerUid),
          r.technicalMeta.appVersion,
          r.createdAtIso,
          r.resolvedAtIso ?? '',
        ]
          .map((x) => escape(String(x)))
          .join(','),
      ),
    ];
    downloadTextFile(`tevok-bugs-${today}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-5" data-testid="admin-quality-bugs-tab">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bug className="w-5 h-5 text-[#C89E3C]" />
            Gestão de Reportes de Bugs
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Triagem técnica real com notas internas estritamente isoladas da visão do usuário.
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

      {/* Real KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4">
          <span className="text-[11px] font-medium text-slate-500">Total de reportes</span>
          <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
            {analytics.total}
          </div>
        </div>
        <div className="rounded-2xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 p-4">
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            Novos pendentes
          </span>
          <div className="text-2xl font-bold tabular-nums text-amber-900 dark:text-amber-100 mt-1">
            {analytics.newPendingCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4">
          <span className="text-[11px] font-medium text-slate-500">Em aberto</span>
          <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
            {analytics.openActiveCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4">
          <span className="text-[11px] font-medium text-slate-500">Resolvidos</span>
          <div className="text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300 mt-1">
            {analytics.resolvedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 col-span-2 lg:col-span-1">
          <span className="text-[11px] font-medium text-slate-500">Tempo médio resolução</span>
          <div className="text-lg font-bold tabular-nums text-slate-900 dark:text-white mt-1.5">
            {formatDurationHoursLabel(analytics.avgResolutionHours)}
          </div>
          <span className="text-[10px] text-slate-400">
            Amostra real: {analytics.resolvedSampleSize}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, descrição, protocolo..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | BugReportStatus)}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="all">Todos os status</option>
          {(Object.keys(BUG_STATUS_LABELS) as BugReportStatus[]).map((st) => (
            <option key={st} value={st}>
              {BUG_STATUS_LABELS[st]} ({analytics.byStatus[st]})
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as 'all' | QualityPriority)}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="all">Todas prioridades</option>
          {(Object.keys(PRIORITY_LABELS) as QualityPriority[]).map((pr) => (
            <option key={pr} value={pr}>
              {PRIORITY_LABELS[pr]} ({analytics.byPriority[pr]})
            </option>
          ))}
        </select>
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="all">Todos os módulos</option>
          {BUG_MODULE_OPTIONS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Two-column Workspace: Queue + Selected Detail */}
      <div className="grid lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between">
            <span>Fila de reportes</span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {filteredReports.length} exibidos
            </span>
          </div>
          {filteredReports.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Nenhum reporte corresponde aos filtros atuais.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
              {filteredReports.map((r) => {
                const active = selectedReport?.id === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`w-full text-left p-3.5 transition-colors cursor-pointer space-y-1.5 ${
                      active
                        ? 'bg-[#C89E3C]/10 border-l-2 border-l-[#C89E3C]'
                        : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                        {r.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${STATUS_BADGE[r.status]}`}
                      >
                        {BUG_STATUS_LABELS[r.status]}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className={`px-1.5 py-0.5 rounded font-semibold text-[10px] ${PRIORITY_BADGE[r.priority]}`}>
                        {PRIORITY_LABELS[r.priority]}
                      </span>
                      <span className="truncate">
                        {BUG_MODULE_OPTIONS.find((m) => m.id === r.module)?.label ?? r.module}
                      </span>
                      <span className="text-slate-400">· {formatDateBr(r.createdAtIso)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {!selectedReport ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-8 text-center text-xs text-slate-500">
              Selecione um reporte à esquerda para inspecionar metadados técnicos e gerenciar o status.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedReport.title}
                    </h3>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {selectedReport.reporterName} ({buildPublicUserHandle(selectedReport.ownerUid)}) ·{' '}
                      <span className="font-mono">#{selectedReport.id}</span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold ${STATUS_BADGE[selectedReport.status]}`}
                  >
                    {BUG_STATUS_LABELS[selectedReport.status]}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="font-semibold text-slate-700 dark:text-slate-200">
                    Descrição do usuário ({BUG_CATEGORY_LABELS[selectedReport.category]})
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {selectedReport.description}
                  </p>
                  {selectedReport.evidenceNote && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 block mb-0.5">
                        Passos / evidência textual:
                      </span>
                      <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                        {selectedReport.evidenceNote}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Versão</span>
                    <span className="font-mono font-semibold">v{selectedReport.technicalMeta.appVersion}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Viewport</span>
                    <span className="font-mono font-semibold">{selectedReport.technicalMeta.viewport}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Ambiente</span>
                    <span className="font-semibold truncate block">{selectedReport.technicalMeta.platformSummary}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Criado em</span>
                    <span className="font-semibold">{formatDateBr(selectedReport.createdAtIso)}</span>
                  </div>
                </div>

                {/* Triage Form */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="font-semibold">Status</span>
                      <select
                        disabled={!canManage}
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as BugReportStatus)}
                        className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                      >
                        {(Object.keys(BUG_STATUS_LABELS) as BugReportStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {BUG_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold">Prioridade</span>
                      <select
                        disabled={!canManage}
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value as QualityPriority)}
                        className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                      >
                        {(Object.keys(PRIORITY_LABELS) as QualityPriority[]).map((pr) => (
                          <option key={pr} value={pr}>
                            {PRIORITY_LABELS[pr]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="font-semibold">
                      Retorno visível ao usuário{' '}
                      <span className="font-normal text-slate-400">(opcional)</span>
                    </span>
                    <textarea
                      rows={2}
                      disabled={!canManage}
                      maxLength={600}
                      value={editPublicNote}
                      onChange={(e) => setEditPublicNote(e.target.value)}
                      placeholder="Mensagem pública opcional que o usuário verá em 'Meus reportes'..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                    />
                  </label>

                  {editFeedback && (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {editFeedback}
                    </p>
                  )}

                  {canManage && (
                    <button
                      type="button"
                      disabled={savingEdit}
                      onClick={() => void handleSaveTriage()}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingEdit ? 'Salvando...' : 'Salvar triagem'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Strictly Admin-Only Internal Notes */}
              <div className="rounded-2xl border border-amber-300/60 dark:border-amber-700/50 bg-amber-50/40 dark:bg-[#0C1829] p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#C89E3C]" />
                    <span>Notas Internas da Equipe (invisíveis ao usuário)</span>
                  </h4>
                  <span className="text-[10px] text-slate-500">
                    Subcoleção restrita `/internal_notes`
                  </span>
                </div>

                {canManage && (
                  <form onSubmit={(e) => void handleAddInternalNote(e)} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={1200}
                      value={newNoteBody}
                      onChange={(e) => setNewNoteBody(e.target.value)}
                      placeholder="Registrar hipótese técnica, causa raiz ou link de commit..."
                      className="flex-1 min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                    />
                    <button
                      type="submit"
                      disabled={savingNote || !newNoteBody.trim()}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#0C1829] text-[#DFB858] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Anotar</span>
                    </button>
                  </form>
                )}

                {loadingNotes ? (
                  <p className="text-slate-400">Carregando notas internas...</p>
                ) : internalNotes.length === 0 ? (
                  <p className="text-slate-500">Nenhuma nota interna registrada para este bug.</p>
                ) : (
                  <div className="space-y-2 max-h-52 overflow-y-auto">
                    {internalNotes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-xl bg-white dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#9A7116] dark:text-[#DFB858]">
                            {n.authorName}
                          </span>
                          <span className="text-slate-400">{formatDateBr(n.createdAtIso)}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                          {n.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Module Breakdown */}
      {analytics.byModule.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5 text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Distribuição real por módulo afetado
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {analytics.byModule.map((item) => {
              const label =
                BUG_MODULE_OPTIONS.find((m) => m.id === item.module)?.label ?? item.module;
              return (
                <div
                  key={item.module}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                >
                  <span className="truncate text-slate-700 dark:text-slate-200">{label}</span>
                  <span className="font-mono font-bold text-[#9A7116] dark:text-[#DFB858] tabular-nums">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
