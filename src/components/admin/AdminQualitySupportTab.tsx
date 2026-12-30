import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Headphones,
  Lock,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  Star,
} from 'lucide-react';
import {
  PRIORITY_LABELS,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_STATUS_LABELS,
  computeSupportAnalytics,
  formatDurationHoursLabel,
  type AdminInternalNoteRecord,
  type QualityPriority,
  type SupportTicketCategory,
  type SupportTicketMessage,
  type SupportTicketRecord,
  type SupportTicketStatus,
} from '../../utils/qualityFeedback';
import {
  addSupportInternalNoteAdmin,
  listSupportInternalNotesAdmin,
  listSupportTicketMessages,
  postStaffSupportReplyAdmin,
  updateSupportTicketStatusAdmin,
} from '../../services/qualityFeedbackService';
import { buildPublicUserHandle } from '../../services/adminManagementService';

interface AdminQualitySupportTabProps {
  tickets: SupportTicketRecord[];
  loading: boolean;
  canManage: boolean;
  actorUid: string | null;
  actorName: string;
  onRefresh: () => void;
  onTicketUpdated: (updated: SupportTicketRecord) => void;
}

const STATUS_BADGE: Record<SupportTicketStatus, string> = {
  recebido: 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700',
  aguardando_analise: 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700',
  em_atendimento: 'bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-700',
  aguardando_usuario: 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700',
  concluido: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700',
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

export const AdminQualitySupportTab: React.FC<AdminQualitySupportTabProps> = ({
  tickets,
  loading,
  canManage,
  actorUid,
  actorName,
  onRefresh,
  onTicketUpdated,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | SupportTicketStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SupportTicketCategory>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<SupportTicketMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [nextStatus, setNextStatus] = useState<SupportTicketStatus>('em_atendimento');
  const [priority, setPriority] = useState<QualityPriority>('media');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [internalNotes, setInternalNotes] = useState<AdminInternalNoteRecord[]>([]);
  const [newNoteBody, setNewNoteBody] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const analytics = useMemo(() => computeSupportAnalytics(tickets), [tickets]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        t.subject.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q) ||
        t.requesterName.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });
  }, [tickets, statusFilter, categoryFilter, search]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? filteredTickets[0] ?? null,
    [tickets, selectedId, filteredTickets],
  );

  useEffect(() => {
    if (!selectedTicket) {
      setMessages([]);
      setInternalNotes([]);
      return;
    }
    setNextStatus(
      selectedTicket.status === 'recebido' || selectedTicket.status === 'aguardando_analise'
        ? 'em_atendimento'
        : selectedTicket.status,
    );
    setPriority(selectedTicket.priority);
    setReplyBody('');
    setFeedback(null);

    setLoadingMessages(true);
    void Promise.all([
      listSupportTicketMessages(selectedTicket.id).catch(() => []),
      listSupportInternalNotesAdmin(selectedTicket.id).catch(() => []),
    ])
      .then(([msgs, notes]) => {
        setMessages(msgs);
        setInternalNotes(notes);
      })
      .finally(() => setLoadingMessages(false));
  }, [selectedTicket?.id]);

  const handleSendStaffReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !actorUid || !canManage) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      if (replyBody.trim().length >= 2) {
        const msg = await postStaffSupportReplyAdmin({
          ticket: selectedTicket,
          staffUid: actorUid,
          staffName: actorName,
          body: replyBody,
          nextStatus,
          priority,
        });
        setMessages((prev) => [...prev, msg]);
        setReplyBody('');
        onTicketUpdated({
          ...selectedTicket,
          status: nextStatus,
          priority,
          staffReplyCount: selectedTicket.staffReplyCount + 1,
          lastReplyRole: 'staff',
          lastReplyAtIso: msg.createdAtIso,
          firstStaffReplyAtIso: selectedTicket.firstStaffReplyAtIso || msg.createdAtIso,
          resolvedAtIso:
            nextStatus === 'concluido'
              ? selectedTicket.resolvedAtIso || msg.createdAtIso
              : null,
          assignedStaffUid: actorUid,
          assignedStaffName: actorName,
          userUnreadUpdate: true,
          updatedAtIso: msg.createdAtIso,
        });
        setFeedback('Resposta enviada ao usuário e registrada com autoria.');
      } else {
        await updateSupportTicketStatusAdmin({
          ticket: selectedTicket,
          status: nextStatus,
          priority,
          staffUid: actorUid,
          staffName: actorName,
        });
        const nowIso = new Date().toISOString();
        onTicketUpdated({
          ...selectedTicket,
          status: nextStatus,
          priority,
          assignedStaffUid: actorUid,
          assignedStaffName: actorName,
          resolvedAtIso:
            nextStatus === 'concluido' ? selectedTicket.resolvedAtIso || nowIso : null,
          userUnreadUpdate: true,
          updatedAtIso: nowIso,
        });
        setFeedback('Status e prioridade atualizados.');
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao atualizar chamado.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !actorUid || !canManage || !newNoteBody.trim()) return;
    setSavingNote(true);
    try {
      const note = await addSupportInternalNoteAdmin({
        ticketId: selectedTicket.id,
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
      downloadFile(
        `tevok-suporte-${today}.json`,
        JSON.stringify({ analytics, tickets: filteredTickets }, null, 2),
        'application/json;charset=utf-8',
      );
      return;
    }
    const header = [
      'id',
      'status',
      'categoria',
      'prioridade',
      'assunto',
      'usuario',
      'respostas_equipe',
      'avaliacao_estrelas',
      'criado_em',
      'primeira_resposta_em',
      'concluido_em',
    ];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      header.join(','),
      ...filteredTickets.map((t) =>
        [
          t.id,
          t.status,
          t.category,
          t.priority,
          t.subject,
          buildPublicUserHandle(t.ownerUid),
          String(t.staffReplyCount),
          t.serviceRating ? String(t.serviceRating.stars) : '',
          t.createdAtIso,
          t.firstStaffReplyAtIso ?? '',
          t.resolvedAtIso ?? '',
        ]
          .map((x) => escape(x))
          .join(','),
      ),
    ];
    downloadFile(`tevok-suporte-${today}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-5" data-testid="admin-quality-support-tab">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Headphones className="w-5 h-5 text-[#C89E3C]" />
            Central de Suporte Assíncrono
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Atendimento multi-atendente com autoria registrada, satisfação pós-conclusão e notas internas privadas.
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
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <span className="text-[11px] text-slate-500">Recebidos</span>
          <div className="text-2xl font-bold tabular-nums mt-0.5">{analytics.total}</div>
        </div>
        <div className="rounded-2xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 p-3.5">
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            Pendentes
          </span>
          <div className="text-2xl font-bold tabular-nums text-amber-900 dark:text-amber-100 mt-0.5">
            {analytics.pendingCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <span className="text-[11px] text-slate-500">Em atendimento</span>
          <div className="text-2xl font-bold tabular-nums mt-0.5">{analytics.inProgressCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <span className="text-[11px] text-slate-500">Concluídos</span>
          <div className="text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300 mt-0.5">
            {analytics.concludedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <span className="text-[11px] text-slate-500">1ª resposta / Resolução</span>
          <div className="text-xs font-bold tabular-nums mt-1.5">
            {formatDurationHoursLabel(analytics.avgFirstResponseHours)} ·{' '}
            {formatDurationHoursLabel(analytics.avgResolutionHours)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-3.5">
          <span className="text-[11px] text-slate-500">Satisfação (0–5)</span>
          <div className="text-lg font-bold tabular-nums text-[#9A7116] dark:text-[#DFB858] mt-1">
            {analytics.satisfaction.averageStars !== null
              ? `${analytics.satisfaction.averageStars.toFixed(2).replace('.', ',')} ★`
              : 'INDISPONÍVEL'}
          </div>
          <span className="text-[10px] text-slate-400">
            {analytics.satisfaction.ratedCount} avaliação(ões)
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
            placeholder="Buscar por assunto, solicitante ou protocolo..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | SupportTicketStatus)}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="all">Todos os status</option>
          {(Object.keys(SUPPORT_STATUS_LABELS) as SupportTicketStatus[]).map((st) => (
            <option key={st} value={st}>
              {SUPPORT_STATUS_LABELS[st]} ({analytics.byStatus[st]})
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | SupportTicketCategory)}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1D33] text-xs"
        >
          <option value="all">Todas categorias</option>
          {(Object.keys(SUPPORT_CATEGORY_LABELS) as SupportTicketCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {SUPPORT_CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>
      </div>

      {/* Queue + Workspace */}
      <div className="grid lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold flex items-center justify-between">
            <span>Chamados</span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {filteredTickets.length} exibidos
            </span>
          </div>
          {filteredTickets.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Nenhum chamado encontrado para os filtros selecionados.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[580px] overflow-y-auto">
              {filteredTickets.map((t) => {
                const active = selectedTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full text-left p-3.5 transition-colors cursor-pointer space-y-1.5 ${
                      active
                        ? 'bg-[#C89E3C]/10 border-l-2 border-l-[#C89E3C]'
                        : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                        {t.subject}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${STATUS_BADGE[t.status]}`}
                      >
                        {SUPPORT_STATUS_LABELS[t.status]}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                      <span>{SUPPORT_CATEGORY_LABELS[t.category]}</span>
                      <span>· {t.requesterName}</span>
                      {t.serviceRating && (
                        <span className="text-[#9A7116] dark:text-[#DFB858] font-semibold">
                          · {t.serviceRating.stars}/5 ★
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {!selectedTicket ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-8 text-center text-xs text-slate-500">
              Selecione um chamado à esquerda para responder ao usuário ou atualizar o status.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedTicket.subject}
                    </h3>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {selectedTicket.requesterName} ({buildPublicUserHandle(selectedTicket.ownerUid)}) ·{' '}
                      {SUPPORT_CATEGORY_LABELS[selectedTicket.category]} ·{' '}
                      <span className="font-mono">#{selectedTicket.id}</span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold ${STATUS_BADGE[selectedTicket.status]}`}
                  >
                    {SUPPORT_STATUS_LABELS[selectedTicket.status]}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-[11px] text-slate-400">
                    Mensagem inicial · {formatDateBr(selectedTicket.createdAtIso)} · v{selectedTicket.appVersion}
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {selectedTicket.message}
                  </p>
                </div>

                {/* Thread */}
                <div className="space-y-2">
                  <div className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#C89E3C]" />
                    <span>Conversa ({messages.length})</span>
                  </div>
                  {loadingMessages ? (
                    <p className="text-slate-400">Carregando histórico...</p>
                  ) : messages.length === 0 ? (
                    <p className="text-slate-500">Nenhuma resposta enviada ainda.</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3 rounded-xl border space-y-1 ${
                            m.authorRole === 'staff'
                              ? 'border-[#C89E3C]/40 bg-[#C89E3C]/10'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1424]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold">
                              {m.authorRole === 'staff' ? `${m.authorName} (Atendente)` : m.authorName}
                            </span>
                            <span className="text-slate-400">{formatDateBr(m.createdAtIso)}</span>
                          </div>
                          <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-200">
                            {m.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* User satisfaction card if rated */}
                {selectedTicket.serviceRating && (
                  <div className="p-3.5 rounded-xl border border-emerald-300/60 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/25 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-900 dark:text-emerald-200 inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#C89E3C] text-[#C89E3C]" />
                        Avaliação do atendimento: {selectedTicket.serviceRating.stars}/5
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatDateBr(selectedTicket.serviceRating.updatedAtIso)}
                      </span>
                    </div>
                    {selectedTicket.serviceRating.comment && (
                      <p className="text-slate-700 dark:text-slate-200">
                        “{selectedTicket.serviceRating.comment}”
                      </p>
                    )}
                  </div>
                )}

                {/* Staff Reply & Status Form */}
                {canManage && (
                  <form
                    onSubmit={(e) => void handleSendStaffReply(e)}
                    className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <div className="grid sm:grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="font-semibold">Novo status do chamado</span>
                        <select
                          value={nextStatus}
                          onChange={(e) => setNextStatus(e.target.value as SupportTicketStatus)}
                          className="w-full min-h-[38px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                        >
                          {(Object.keys(SUPPORT_STATUS_LABELS) as SupportTicketStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {SUPPORT_STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block space-y-1">
                        <span className="font-semibold">Prioridade</span>
                        <select
                          value={priority}
                          onChange={(e) => setPriority(e.target.value as QualityPriority)}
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

                    <textarea
                      rows={3}
                      maxLength={2000}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Escreva a resposta pública ao usuário (deixe em branco para alterar apenas status/prioridade)..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0A1424]"
                    />

                    {feedback && (
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        {feedback}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#0C1829] text-[#DFB858] dark:bg-[#C89E3C] dark:text-[#08101C] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {submitting
                          ? 'Enviando...'
                          : replyBody.trim().length >= 2
                            ? 'Enviar resposta e atualizar status'
                            : 'Atualizar apenas status/prioridade'}
                      </span>
                    </button>
                  </form>
                )}
              </div>

              {/* Strictly Admin/Support Internal Notes */}
              <div className="rounded-2xl border border-amber-300/60 dark:border-amber-700/50 bg-amber-50/40 dark:bg-[#0C1829] p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#C89E3C]" />
                    <span>Notas Internas do Atendimento (invisíveis ao usuário)</span>
                  </h4>
                  <span className="text-[10px] text-slate-500">`/internal_notes`</span>
                </div>

                {canManage && (
                  <form onSubmit={(e) => void handleAddNote(e)} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={1200}
                      value={newNoteBody}
                      onChange={(e) => setNewNoteBody(e.target.value)}
                      placeholder="Anotação interna entre atendentes..."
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

                {internalNotes.length === 0 ? (
                  <p className="text-slate-500">Nenhuma anotação interna neste chamado.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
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

      {/* Category Breakdown */}
      {analytics.byCategory.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1D33] p-4 space-y-2.5 text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Categorias mais acionadas no suporte
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {analytics.byCategory.map((c) => (
              <div
                key={c.category}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0A1424] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <span className="truncate">{c.label}</span>
                <span className="font-mono font-bold text-[#9A7116] dark:text-[#DFB858] tabular-nums">
                  {c.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
