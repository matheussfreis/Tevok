import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import {
  BUG_CATEGORY_LABELS,
  BUG_MODULE_OPTIONS,
  BUG_STATUS_LABELS,
  PRIORITY_LABELS,
  collectSafeTechnicalMetadata,
  type BugReportCategory,
  type BugReportRecord,
  type BugReportStatus,
} from '../utils/qualityFeedback';
import {
  createBugReport,
  listMyBugReports,
} from '../services/qualityFeedbackService';
import { APP_VERSION } from '../config/versioning';

interface BugReportModalProps {
  open: boolean;
  onClose: () => void;
  ownerUid: string | null;
  reporterName: string;
  initialModule?: string;
}

const STATUS_BADGE_CLASSES: Record<BugReportStatus, string> = {
  novo: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300/70 dark:border-amber-700/60',
  em_analise: 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 border-sky-300/70 dark:border-sky-700/60',
  em_correcao: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-200 border-indigo-300/70 dark:border-indigo-700/60',
  resolvido: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-300/70 dark:border-emerald-700/60',
  nao_reproduzido: 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15',
};

function formatDateBr(iso: string): string {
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

export const BugReportModal: React.FC<BugReportModalProps> = ({
  open,
  onClose,
  ownerUid,
  reporterName,
  initialModule = 'inicio',
}) => {
  const [activeTab, setActiveTab] = useState<'new' | 'mine'>('new');
  const [moduleId, setModuleId] = useState<string>(initialModule);
  const [category, setCategory] = useState<BugReportCategory>('erro_visual');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<BugReportRecord | null>(null);

  const [myReports, setMyReports] = useState<BugReportRecord[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);

  const techPreview = collectSafeTechnicalMetadata({
    appVersion: APP_VERSION,
    module: moduleId,
  });

  const loadMyReports = async () => {
    if (!ownerUid) return;
    setLoadingReports(true);
    setReportsError(null);
    try {
      const list = await listMyBugReports(ownerUid);
      setMyReports(list);
    } catch {
      setReportsError('Não foi possível carregar seus reportes agora. Tente novamente.');
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmittedRecord(null);
    setModuleId(initialModule || 'inicio');
    if (activeTab === 'mine' && ownerUid) {
      void loadMyReports();
    }
  }, [open, activeTab, ownerUid, initialModule]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!ownerUid) {
      setError('Faça login na sua conta Tevok para registrar um reporte.');
      return;
    }
    if (title.trim().length < 4) {
      setError('Informe um resumo curto do problema (mínimo de 4 caracteres).');
      return;
    }
    if (description.trim().length < 10) {
      setError('Descreva o que aconteceu com mais detalhes (mínimo de 10 caracteres).');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createBugReport({
        ownerUid,
        reporterName,
        module: moduleId,
        category,
        title,
        description,
        evidenceNote,
      });
      setSubmittedRecord(created);
      setMyReports((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
      setEvidenceNote('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível enviar o reporte. Verifique sua conexão.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bug-report-modal-title"
      data-testid="bug-report-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-5"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0B1626] border border-slate-200 dark:border-[#C89E3C]/25 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-start justify-between gap-3 bg-slate-50/80 dark:bg-[#091220]">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#C89E3C]/15 border border-[#C89E3C]/35 text-[#9A7116] dark:text-[#DFB858] flex items-center justify-center shrink-0">
              <Bug className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="bug-report-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white tracking-tight"
              >
                Reportar um problema
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Envie falhas técnicas para análise da equipe do Tevok e acompanhe o andamento.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de reporte"
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="px-5 pt-3 border-b border-slate-200 dark:border-white/10 flex items-center gap-2 bg-white dark:bg-[#0B1626]">
          <button
            type="button"
            onClick={() => setActiveTab('new')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'new'
                ? 'border-[#C89E3C] text-[#9A7116] dark:text-[#DFB858]'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Novo reporte
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mine')}
            data-testid="bug-report-my-tab"
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'mine'
                ? 'border-[#C89E3C] text-[#9A7116] dark:text-[#DFB858]'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <span>Meus reportes</span>
            {myReports.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-[10px] tabular-nums">
                {myReports.length}
              </span>
            )}
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'new' ? (
            submittedRecord ? (
              <div
                data-testid="bug-report-success"
                className="rounded-2xl border border-emerald-300/70 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                      Reporte registrado com sucesso
                    </h3>
                    <p className="text-xs text-emerald-900/80 dark:text-emerald-200/85 leading-relaxed">
                      Obrigado por ajudar a melhorar a estabilidade do Tevok. Seu protocolo{' '}
                      <span className="font-mono font-semibold">{submittedRecord.id}</span> já está
                      na fila de análise técnica.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRecord(null);
                      setActiveTab('mine');
                    }}
                    className="min-h-[38px] px-4 rounded-xl bg-[#0F2442] dark:bg-[#C89E3C] text-white dark:text-[#08101C] text-xs font-semibold cursor-pointer"
                  >
                    Acompanhar meus reportes
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="min-h-[38px] px-4 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Enviar outro reporte
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Módulo afetado
                    </span>
                    <select
                      value={moduleId}
                      onChange={(e) => setModuleId(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#C89E3C]"
                    >
                      {BUG_MODULE_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Tipo do problema
                    </span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as BugReportCategory)}
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#C89E3C]"
                    >
                      {(Object.keys(BUG_CATEGORY_LABELS) as BugReportCategory[]).map((key) => (
                        <option key={key} value={key}>
                          {BUG_CATEGORY_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Resumo do problema
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex.: Tela do quiz não avança após responder a questão 5"
                    className="w-full min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Descrição detalhada
                  </span>
                  <textarea
                    required
                    rows={4}
                    maxLength={1600}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Explique o que você estava fazendo, o que esperava acontecer e o que ocorreu na prática."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C] resize-y"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Passos para reproduzir ou observação adicional{' '}
                    <span className="font-normal text-slate-400">(opcional)</span>
                  </span>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                    placeholder="Ex.: Acontece sempre ao girar o celular ou ao abrir um capítulo específico."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#091220] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C89E3C] resize-y"
                  />
                </label>

                {/* Safe technical metadata transparency */}
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#091220] px-3.5 py-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    <Info className="w-3.5 h-3.5 text-[#C89E3C]" />
                    <span>Dados técnicos seguros anexados automaticamente</span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    <span>Versão: v{techPreview.appVersion}</span>
                    <span>Tela: {techPreview.viewport}</span>
                    <span>Ambiente: {techPreview.platformSummary}</span>
                    <span>Rede: {techPreview.online ? 'Online' : 'Offline'}</span>
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !ownerUid}
                    data-testid="bug-report-submit-btn"
                    className="min-h-[40px] inline-flex items-center gap-2 px-5 rounded-xl bg-[#0F2442] hover:bg-[#17345E] dark:bg-[#C89E3C] dark:hover:bg-[#DFB858] text-white dark:text-[#08101C] text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Enviando...' : 'Enviar reporte'}</span>
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Histórico dos problemas reportados por sua conta.
                </p>
                <button
                  type="button"
                  onClick={() => void loadMyReports()}
                  disabled={loadingReports}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingReports ? 'animate-spin' : ''}`} />
                  <span>Atualizar</span>
                </button>
              </div>

              {reportsError && (
                <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-200">
                  {reportsError}
                </div>
              )}

              {loadingReports && myReports.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Carregando seus reportes...
                </div>
              ) : myReports.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-white/15 p-8 text-center space-y-2">
                  <Bug className="w-6 h-6 mx-auto text-slate-400" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Você ainda não registrou nenhum problema.
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Caso note qualquer falha visual ou de progresso, envie na aba "Novo reporte".
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myReports.map((rep) => {
                    const modLabel =
                      BUG_MODULE_OPTIONS.find((m) => m.id === rep.module)?.label ?? rep.module;
                    return (
                      <article
                        key={rep.id}
                        className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#091220] p-3.5 space-y-2"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                              {rep.title}
                            </h3>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {modLabel} · {BUG_CATEGORY_LABELS[rep.category]}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold shrink-0 ${STATUS_BADGE_CLASSES[rep.status]}`}
                          >
                            {BUG_STATUS_LABELS[rep.status]}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {rep.description}
                        </p>
                        {rep.publicResolutionNote && (
                          <div className="rounded-lg border border-[#C89E3C]/35 bg-[#C89E3C]/10 px-3 py-2 text-xs text-slate-800 dark:text-amber-100">
                            <span className="font-semibold block text-[11px] text-[#9A7116] dark:text-[#DFB858] mb-0.5">
                              Retorno da equipe:
                            </span>
                            {rep.publicResolutionNote}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-1">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Enviado em {formatDateBr(rep.createdAtIso)}
                          </span>
                          <span>Prioridade: {PRIORITY_LABELS[rep.priority]}</span>
                          <span className="font-mono">#{rep.id}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
