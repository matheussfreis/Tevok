import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headphones,
  Info,
  Lock,
  MessageSquare,
  RefreshCw,
  Send,
  Star,
  X,
} from 'lucide-react';
import {
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_RATING_TAGS,
  SUPPORT_STATUS_LABELS,
  canRateSupportTicket,
  type SupportTicketCategory,
  type SupportTicketMessage,
  type SupportTicketRecord,
  type SupportTicketStatus,
} from '../utils/qualityFeedback';
import {
  createSupportTicket,
  listMySupportTickets,
  listSupportTicketMessages,
  markSupportTicketReadByUser,
  postUserSupportReply,
  submitSupportTicketRating,
} from '../services/qualityFeedbackService';

interface SupportCenterModalProps {
  open: boolean;
  onClose: () => void;
  ownerUid: string | null;
  requesterName: string;
}

const SUPPORT_STATUS_CLASSES: Record<SupportTicketStatus, string> = {
  recebido: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300/70 dark:border-amber-700/60',
  aguardando_analise: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300/70 dark:border-amber-700/60',
  em_atendimento: 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 border-sky-300/70 dark:border-sky-700/60',
  aguardando_usuario: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-200 border-indigo-300/70 dark:border-indigo-700/60',
  concluido: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-300/70 dark:border-emerald-700/60',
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

export const SupportCenterModal: React.FC<SupportCenterModalProps> = ({
  open,
  onClose,
  ownerUid,
  requesterName,
}) => {
  const [activeTab, setActiveTab] = useState<'tickets' | 'new'>('tickets');
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  // New ticket state
  const [category, setCategory] = useState<SupportTicketCategory>('funcionalidades');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submittingNew, setSubmittingNew] = useState(false);
  const [newError, setNewError] = useState<string | null>(null);
  const [createdNotice, setCreatedNotice] = useState<string | null>(null);

  // Selected ticket thread state
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportTicketMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  // Post-resolution service rating state (0-5 stars)
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [ratingTags, setRatingTags] = useState<string[]>([]);
  const [ratingComment, setRatingComment] = useState('');
  const [savingRating, setSavingRating] = useState(false);
  const [ratingFeedback, setRatingFeedback] = useState<string | null>(null);
  const [ratingError, setRatingError] = useState<string | null>(null);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) ?? null;

  const loadTickets = async () => {
    if (!ownerUid) return;
    setLoadingTickets(true);
    setTicketsError(null);
    try {
      const list = await listMySupportTickets(ownerUid);
      setTickets(list);
    } catch {
      setTicketsError('Não foi possível carregar suas solicitações agora.');
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setCreatedNotice(null);
    setNewError(null);
    if (ownerUid) {
      void loadTickets();
    }
  }, [open, ownerUid]);

  useEffect(() => {
    if (!selectedTicket) return;
    setLoadingMessages(true);
    setReplyError(null);
    setRatingFeedback(null);
    setRatingError(null);

    if (selectedTicket.serviceRating) {
      setRatingStars(selectedTicket.serviceRating.stars);
      setRatingTags([...selectedTicket.serviceRating.reasonTags]);
      setRatingComment(selectedTicket.serviceRating.comment);
    } else {
      setRatingStars(5);
      setRatingTags([]);
      setRatingComment('');
    }

    void listSupportTicketMessages(selectedTicket.id)
      .then((msgs) => setMessages(msgs))
      .catch(() => setMessages([]))
      .finally(() => setLoadingMessages(false));

    if (selectedTicket.userUnreadUpdate) {
      void markSupportTicketReadByUser(selectedTicket.id);
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedTicket.id ? { ...t, userUnreadUpdate: false } : t)),
      );
    }
  }, [selectedTicketId]);

  if (!open) return null;

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewError(null);
    if (!ownerUid) {
      setNewError('Faça login para abrir uma solicitação de suporte.');
      return;
    }
    if (subject.trim().length < 4 || message.trim().length < 10) {
      setNewError('Preencha um assunto (mín. 4 caracteres) e sua mensagem (mín. 10 caracteres).');
      return;
    }
    setSubmittingNew(true);
    try {
      const created = await createSupportTicket({
        ownerUid,
        requesterName,
        category,
        subject,
        message,
      });
      setTickets((prev) => [created, ...prev]);
      setSubject('');
      setMessage('');
      setCreatedNotice(
        `Solicitação #${created.id} registrada. Nossa equipe responderá por aqui de forma assíncrona assim que concluir a análise.`,
      );
      setActiveTab('tickets');
      setSelectedTicketId(created.id);
    } catch (err) {
      setNewError(
        err instanceof Error ? err.message : 'Não foi possível registrar sua solicitação.',
      );
    } finally {
      setSubmittingNew(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !ownerUid) return;
    setReplyError(null);
    if (replyText.trim().length < 2) {
      setReplyError('Escreva uma mensagem antes de enviar.');
      return;
    }
    setSendingReply(true);
    try {
      const msg = await postUserSupportReply({
        ticketId: selectedTicket.id,
        authorUid: ownerUid,
        authorName: requesterName,
        body: replyText,
      });
      setMessages((prev) => [...prev, msg]);
      setReplyText('');
      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? {
                ...t,
                userReplyCount: t.userReplyCount + 1,
                lastReplyRole: 'user',
                lastReplyAtIso: msg.createdAtIso,
                updatedAtIso: msg.createdAtIso,
              }
            : t,
        ),
      );
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Falha ao enviar resposta.');
    } finally {
      setSendingReply(false);
    }
  };

  const toggleRatingTag = (tagId: string) => {
    setRatingTags((prev) => {
      if (prev.includes(tagId)) return prev.filter((id) => id !== tagId);
      if (prev.length >= 4) return prev;
      return [...prev, tagId];
    });
  };

  const handleSaveServiceRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setRatingError(null);
    setRatingFeedback(null);
    setSavingRating(true);
    try {
      const saved = await submitSupportTicketRating({
        ticket: selectedTicket,
        stars: ratingStars,
        reasonTags: ratingTags,
        comment: ratingComment,
      });
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedTicket.id ? { ...t, serviceRating: saved } : t)),
      );
      setRatingFeedback('Avaliação do atendimento registrada com sucesso. Obrigado!');
    } catch (err) {
      setRatingError(
        err instanceof Error ? err.message : 'Não foi possível salvar sua avaliação.',
      );
    } finally {
      setSavingRating(false);
    }
  };

  const unreadCount = tickets.filter((t) => t.userUnreadUpdate).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-center-modal-title"
      data-testid="support-center-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-5"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0B1626] border border-slate-200 dark:border-[#C89E3C]/25 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-start justify-between gap-3 bg-slate-50/80 dark:bg-[#091220]">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#C89E3C]/15 border border-[#C89E3C]/35 text-[#9A7116] dark:text-[#DFB858] flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="support-center-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white tracking-tight"
              >
                Central de Suporte
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Atendimento assíncrono feito pela equipe do Tevok — envie dúvidas e acompanhe o retorno por aqui.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar central de suporte"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Asynchronous notice */}
        <div className="px-5 py-2.5 bg-slate-100/80 dark:bg-[#0E1C30] border-b border-slate-200 dark:border-white/10 flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300">
          <Info className="w-3.5 h-3.5 text-[#C89E3C] shrink-0 mt-0.5" />
          <span>
            Este canal funciona de forma assíncrona, sem robôs automáticos nem promessa de resposta imediata em tempo real. Suas solicitações ficam salvas e organizadas por protocolo.
          </span>
        </div>

        {/* Tabs */}
        {!selectedTicket && (
          <div className="px-5 pt-2.5 border-b border-slate-200 dark:border-white/10 flex items-center gap-2 bg-white dark:bg-[#0B1626]">
            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'tickets'
                  ? 'border-[#C89E3C] text-[#9A7116] dark:text-[#DFB858]'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <span>Meus chamados</span>
              {tickets.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-[10px] tabular-nums">
                  {tickets.length}
                </span>
              )}
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[#C89E3C] text-[#08101C] text-[10px] font-bold tabular-nums">
                  {unreadCount} nova{unreadCount > 1 ? 's' : ''}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              data-testid="support-new-ticket-tab"
              className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'new'
                  ? 'border-[#C89E3C] text-[#9A7116] dark:text-[#DFB858]'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Nova solicitação
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {createdNotice && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300/70 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{createdNotice}</span>
            </div>
          )}

          {selectedTicket ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setSelectedTicketId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#9A7116] dark:hover:text-[#DFB858] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para meus chamados</span>
              </button>

              {/* Ticket summary header */}
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#091220] p-4 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedTicket.subject}
                    </h3>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {SUPPORT_CATEGORY_LABELS[selectedTicket.category]} · Protocolo{' '}
                      <span className="font-mono">#{selectedTicket.id}</span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold ${SUPPORT_STATUS_CLASSES[selectedTicket.status]}`}
                  >
                    {SUPPORT_STATUS_LABELS[selectedTicket.status]}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap pt-1 border-t border-slate-200/70 dark:border-white/10">
                  {selectedTicket.message}
                </p>
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Aberto em {formatDateBr(selectedTicket.createdAtIso)}</span>
                </div>
              </div>

              {/* Conversation Thread */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#C89E3C]" />
                  <span>Histórico de mensagens</span>
                </div>

                {loadingMessages ? (
                  <div className="text-xs text-slate-400 py-4 text-center">
                    Carregando respostas...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/15 p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                    Nenhuma resposta adicional registrada ainda. Quando a equipe responder, a mensagem aparecerá aqui.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-xl border p-3.5 space-y-1 ${
                          m.authorRole === 'staff'
                            ? 'border-[#C89E3C]/40 bg-[#C89E3C]/8 dark:bg-[#C89E3C]/10'
                            : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1C30]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`font-semibold ${
                              m.authorRole === 'staff'
                                ? 'text-[#9A7116] dark:text-[#DFB858]'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {m.authorRole === 'staff' ? `${m.authorName} · Equipe Tevok` : 'Você'}
                          </span>
                          <span className="text-slate-400">{formatDateBr(m.createdAtIso)}</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                          {m.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Follow-up composer when not concluded */}
              {selectedTicket.status !== 'concluido' && (
                <form onSubmit={handleSendFollowUp} className="space-y-2">
                  <textarea
                    rows={3}
                    maxLength={1600}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Escreva informações adicionais ou responda à equipe..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C]"
                  />
                  {replyError && (
                    <p className="text-xs text-rose-600 dark:text-rose-300">{replyError}</p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sendingReply}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#0F2442] dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{sendingReply ? 'Enviando...' : 'Enviar mensagem'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Post-Resolution Service Rating (0-5 stars) */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-[#091220] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Avaliação do atendimento
                  </h4>
                  {selectedTicket.serviceRating && (
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Avaliado ({selectedTicket.serviceRating.stars}/5)
                    </span>
                  )}
                </div>

                {!canRateSupportTicket(selectedTicket) ? (
                  <div
                    data-testid="support-rating-locked"
                    className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                    <span>
                      A avaliação deste atendimento (0 a 5 estrelas) será liberada automaticamente após a resposta da equipe e a conclusão do chamado.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleSaveServiceRating} className="space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Como você avalia o atendimento recebido neste chamado?
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[0, 1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() => setRatingStars(score)}
                          className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            ratingStars === score
                              ? 'border-[#C89E3C] bg-[#C89E3C]/15 text-[#9A7116] dark:text-[#DFB858]'
                              : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:border-[#C89E3C]/50'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              score > 0 && score <= ratingStars
                                ? 'fill-[#C89E3C] text-[#C89E3C]'
                                : 'text-slate-400'
                            }`}
                          />
                          <span className="tabular-nums">{score}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {SUPPORT_RATING_TAGS.map((tag) => {
                        const active = ratingTags.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => toggleRatingTag(tag.id)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                              active
                                ? 'border-[#C89E3C] bg-[#C89E3C]/15 text-[#9A7116] dark:text-[#DFB858]'
                                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {tag.label}
                          </button>
                        );
                      })}
                    </div>

                    <textarea
                      rows={2}
                      maxLength={600}
                      value={ratingComment}
                      onChange={(e) => setRatingComment(e.target.value)}
                      placeholder="Comentário opcional sobre o atendimento..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0B1626] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C]"
                    />

                    {ratingError && (
                      <p className="text-xs text-rose-600 dark:text-rose-300">{ratingError}</p>
                    )}
                    {ratingFeedback && (
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                        {ratingFeedback}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingRating}
                        data-testid="support-rating-submit-btn"
                        className="min-h-[38px] px-4 rounded-xl bg-[#0F2442] dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {savingRating
                          ? 'Salvando...'
                          : selectedTicket.serviceRating
                            ? 'Atualizar avaliação'
                            : 'Enviar avaliação'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          ) : activeTab === 'new' ? (
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Categoria da solicitação
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#C89E3C]"
                >
                  {(Object.keys(SUPPORT_CATEGORY_LABELS) as SupportTicketCategory[]).map((key) => (
                    <option key={key} value={key}>
                      {SUPPORT_CATEGORY_LABELS[key]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Assunto
                </span>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ex.: Dúvida sobre molduras ou sincronização de perfil"
                  className="w-full min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Mensagem
                </span>
                <textarea
                  required
                  rows={5}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Conte em detalhes como podemos ajudar."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C] resize-y"
                />
              </label>

              {newError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{newError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('tickets')}
                  className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingNew || !ownerUid}
                  data-testid="support-submit-ticket-btn"
                  className="min-h-[40px] inline-flex items-center gap-2 px-5 rounded-xl bg-[#0F2442] hover:bg-[#17345E] dark:bg-[#C89E3C] dark:hover:bg-[#DFB858] text-white dark:text-[#08101C] text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingNew ? 'Enviando...' : 'Enviar solicitação'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Selecione um chamado para ver respostas da equipe ou acompanhar o status.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadTickets()}
                    disabled={loadingTickets}
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingTickets ? 'animate-spin' : ''}`} />
                    <span>Atualizar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('new')}
                    className="min-h-[34px] px-3 rounded-lg bg-[#0F2442] dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer"
                  >
                    Nova solicitação
                  </button>
                </div>
              </div>

              {ticketsError && (
                <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-200">
                  {ticketsError}
                </div>
              )}

              {loadingTickets && tickets.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Carregando seus chamados...
                </div>
              ) : tickets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-white/15 p-8 text-center space-y-2.5">
                  <Headphones className="w-6 h-6 mx-auto text-slate-400" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Você ainda não possui solicitações abertas.
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    Precisa de ajuda com conta, estudos, conquistas ou recursos do aplicativo? Abra uma solicitação assíncrona.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('new')}
                    className="min-h-[36px] px-4 rounded-xl bg-[#0F2442] dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer"
                  >
                    Abrir primeira solicitação
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {tickets.map((ticket) => (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => setSelectedTicketId(ticket.id)}
                      className="w-full text-left rounded-xl border border-slate-200 dark:border-white/10 hover:border-[#C89E3C]/60 bg-slate-50/70 dark:bg-[#091220] p-3.5 transition-colors cursor-pointer space-y-1.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {ticket.subject}
                            </span>
                            {ticket.userUnreadUpdate && (
                              <span className="px-1.5 py-0.5 rounded bg-[#C89E3C] text-[#08101C] text-[10px] font-bold shrink-0">
                                Atualização
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {SUPPORT_CATEGORY_LABELS[ticket.category]}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold shrink-0 ${SUPPORT_STATUS_CLASSES[ticket.status]}`}
                        >
                          {SUPPORT_STATUS_LABELS[ticket.status]}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                        <span>Atualizado em {formatDateBr(ticket.updatedAtIso)}</span>
                        <span>Respostas da equipe: {ticket.staffReplyCount}</span>
                        {canRateSupportTicket(ticket) && !ticket.serviceRating && (
                          <span className="text-[#9A7116] dark:text-[#DFB858] font-semibold">
                            Pronto para avaliar
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
