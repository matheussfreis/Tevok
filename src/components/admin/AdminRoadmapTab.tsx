import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Compass,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  AdminRoadmapTask,
  canMarkTaskCompleted,
  normalizeRoadmapPriority,
  ROADMAP_CATEGORY_LABELS,
  ROADMAP_PRIORITY_LABELS,
  ROADMAP_PRIORITY_ORDER,
  ROADMAP_PRIORITY_SHORT_LABELS,
  ROADMAP_STATUS_LABELS,
  RoadmapCategory,
  RoadmapPriority,
  RoadmapStatus,
  RoadmapSummarySnapshot,
} from '../../utils/adminRoadmap';

interface AdminRoadmapTabProps {
  tasks: readonly AdminRoadmapTask[];
  summary: RoadmapSummarySnapshot;
  isUsingDefaultTemplate: boolean;
  canManage: boolean;
  loading: boolean;
  onRefresh: () => void;
  onInitializeDefaultTasks: () => Promise<void>;
  onSaveTask: (payload: {
    id?: string;
    title: string;
    category: RoadmapCategory;
    priority: RoadmapPriority;
    status: RoadmapStatus;
    description: string;
    justification: string;
    dependencies: string;
    dueDateIso: string;
    owner: string;
    plannedCostBrl: number;
    actualCostBrl: number;
    completionCriteria: string;
    validationEvidence: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onDeleteTask: (task: AdminRoadmapTask) => Promise<{ ok: boolean; error?: string }>;
}

function fmtBrl(v: number): string {
  return `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const AdminRoadmapTab: React.FC<AdminRoadmapTabProps> = ({
  tasks,
  summary,
  isUsingDefaultTemplate,
  canManage,
  loading,
  onRefresh,
  onInitializeDefaultTasks,
  onSaveTask,
  onDeleteTask,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<RoadmapCategory | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<RoadmapPriority | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<RoadmapStatus | 'all'>('all');

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RoadmapCategory>('infraestrutura');
  const [priority, setPriority] = useState<RoadmapPriority>('P1');
  const [status, setStatus] = useState<RoadmapStatus>('planejada');
  const [description, setDescription] = useState('');
  const [justification, setJustification] = useState('');
  const [dependencies, setDependencies] = useState('');
  const [dueDateIso, setDueDateIso] = useState('');
  const [owner, setOwner] = useState('');
  const [plannedCostBrl, setPlannedCostBrl] = useState('0');
  const [actualCostBrl, setActualCostBrl] = useState('0');
  const [completionCriteria, setCompletionCriteria] = useState('');
  const [validationEvidence, setValidationEvidence] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const visibleTasks = tasks
    .map((t) => ({ ...t, priority: normalizeRoadmapPriority(t.priority) }))
    .filter(
      (t) =>
        (categoryFilter === 'all' || t.category === categoryFilter) &&
        (priorityFilter === 'all' || t.priority === priorityFilter) &&
        (statusFilter === 'all' || t.status === statusFilter),
    )
    .sort((a, b) => ROADMAP_PRIORITY_ORDER.indexOf(a.priority) - ROADMAP_PRIORITY_ORDER.indexOf(b.priority));

  const resetForm = () => {
    setEditingId(undefined);
    setTitle('');
    setCategory('infraestrutura');
    setPriority('P1');
    setStatus('planejada');
    setDescription('');
    setJustification('');
    setDependencies('');
    setDueDateIso('');
    setOwner('');
    setPlannedCostBrl('0');
    setActualCostBrl('0');
    setCompletionCriteria('');
    setValidationEvidence('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (status === 'concluida') {
      const check = canMarkTaskCompleted({ validationEvidence });
      if (!check.ok) {
        setFeedback({ ok: false, text: check.reason || 'Informe a evidência de validação antes de concluir.' });
        return;
      }
    }
    setSaving(true);
    setFeedback(null);
    const res = await onSaveTask({
      id: editingId,
      title,
      category,
      priority,
      status,
      description,
      justification,
      dependencies,
      dueDateIso,
      owner,
      plannedCostBrl: Number(plannedCostBrl.replace(',', '.')) || 0,
      actualCostBrl: Number(actualCostBrl.replace(',', '.')) || 0,
      completionCriteria,
      validationEvidence,
    });
    setSaving(false);
    if (res.ok) {
      setFeedback({
        ok: true,
        text: editingId ? 'Item do roadmap atualizado no Firestore.' : 'Nova tarefa adicionada ao roadmap.',
      });
      resetForm();
    } else {
      setFeedback({ ok: false, text: res.error || 'Erro ao salvar item do roadmap.' });
    }
  };

  const handleEdit = (t: AdminRoadmapTask) => {
    setEditingId(t.id);
    setTitle(t.title);
    setCategory(t.category);
    setPriority(normalizeRoadmapPriority(t.priority));
    setStatus(t.status);
    setDescription(t.description);
    setJustification(t.justification || '');
    setDependencies(t.dependencies);
    setDueDateIso(t.dueDateIso);
    setOwner(t.owner);
    setPlannedCostBrl(String(t.plannedCostBrl));
    setActualCostBrl(String(t.actualCostBrl));
    setCompletionCriteria(t.completionCriteria);
    setValidationEvidence(t.validationEvidence || '');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0C1829] via-[#132540] to-[#0C1829] text-white rounded-2xl p-5 sm:p-6 border border-[#C89E3C]/30 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#DFB858]">
              Planejamento Estratégico & Roadmap
            </p>
            <h2 className="text-xl sm:text-2xl font-serif font-bold mt-1">
              9 Frentes Técnicas, Dependências, Bloqueios e Investimentos
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Controle executivo de Infraestrutura, Firebase, Android, Segurança, LGPD, Monetização, UX, Marketing e Lançamento. Tarefas pendentes nunca são concluídas automaticamente.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isUsingDefaultTemplate && canManage && (
              <button
                type="button"
                onClick={onInitializeDefaultTasks}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#C89E3C] hover:bg-[#b58b2d] text-[#0C1829] text-xs font-bold"
              >
                Salvar plano inicial no Firestore
              </button>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
          </div>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase text-slate-500">Avanço Geral</span>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-1.5">
            {summary.completionPercent}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {summary.completedCount}/{summary.totalTasks} concluídas · {summary.inProgressCount} em andamento
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase text-slate-500">Bloqueios &amp; P0 Pendentes</span>
          <p className="text-2xl font-mono tabular-nums font-bold text-amber-600 mt-1.5">
            {summary.blockedCount} bloq. · {summary.criticalPendingCount} P0
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Pendências P0 antes de escala</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase text-slate-500">Custo Estimado Total</span>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-1.5">
            {fmtBrl(summary.totalPlannedCostBrl)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Soma dos custos estimados nas etapas</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase text-slate-500">Custo Real Executado</span>
          <p className="text-2xl font-mono tabular-nums font-bold text-emerald-600 mt-1.5">
            {fmtBrl(summary.totalActualCostBrl)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Desvio vs estimado: {fmtBrl(summary.costVarianceBrl)}
          </p>
        </div>
      </div>

      {/* P0-P4 Priority Breakdown Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
        {summary.byPriority.map((p) => (
          <button
            key={p.priority}
            type="button"
            onClick={() => setPriorityFilter((cur) => (cur === p.priority ? 'all' : p.priority))}
            className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
              priorityFilter === p.priority
                ? 'border-[#C89E3C] bg-[#0C1829] text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <strong className="font-mono">{p.priority}</strong>
              <span className="text-[10px] font-mono opacity-80">
                {p.completed}/{p.total}
              </span>
            </div>
            <span className="block text-[10px] opacity-75 truncate mt-0.5">
              {ROADMAP_PRIORITY_SHORT_LABELS[p.priority]}
            </span>
          </button>
        ))}
      </div>

      {/* Blockers & Optimization Opportunities */}
      {summary.optimizationOpportunities.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5">
          <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#C89E3C]" />
            Prioridades e Oportunidades Identificadas
          </p>
          <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc list-inside space-y-0.5">
            {summary.optimizationOpportunities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Task Editor Form */}
      {canManage && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#C89E3C]" />
              {editingId ? 'Editar Tarefa do Roadmap' : 'Adicionar Tarefa Estratégica'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-500 underline"
              >
                Cancelar edição
              </button>
            )}
          </div>
          {feedback && (
            <p
              className={`text-xs px-3 py-2 rounded-lg border ${
                feedback.ok
                  ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                  : 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
              }`}
            >
              {feedback.text}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Título *
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Publicar App Check com reCAPTCHA v3"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Frente
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RoadmapCategory)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {(Object.keys(ROADMAP_CATEGORY_LABELS) as RoadmapCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {ROADMAP_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Prioridade
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as RoadmapPriority)}
                  className="w-full px-2 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {ROADMAP_PRIORITY_ORDER.map((p) => (
                    <option key={p} value={p}>
                      {ROADMAP_PRIORITY_SHORT_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as RoadmapStatus)}
                  className="w-full px-2 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {(Object.keys(ROADMAP_STATUS_LABELS) as RoadmapStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {ROADMAP_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Responsável
              </label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Ex.: Engenharia / Produto"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Prazo previsto
              </label>
              <input
                type="date"
                value={dueDateIso}
                onChange={(e) => setDueDateIso(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Custo planejado (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={plannedCostBrl}
                onChange={(e) => setPlannedCostBrl(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Custo real (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={actualCostBrl}
                onChange={(e) => setActualCostBrl(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Descrição e escopo
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalhamento técnico ou de negócio"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Justificativa estratégica
              </label>
              <input
                type="text"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Por que esta entrega é necessária neste nível de prioridade"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Dependências
              </label>
              <input
                type="text"
                value={dependencies}
                onChange={(e) => setDependencies(e.target.value)}
                placeholder="Ex.: Domínio próprio ativo"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Critério de conclusão
              </label>
              <input
                type="text"
                value={completionCriteria}
                onChange={(e) => setCompletionCriteria(e.target.value)}
                placeholder="Condição objetiva para marcar como concluída"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Evidência de validação {status === 'concluida' ? '(OBRIGATÓRIA para Concluída *)' : '(obrigatória ao concluir)'}
              </label>
              <input
                type="text"
                value={validationEvidence}
                onChange={(e) => setValidationEvidence(e.target.value)}
                required={status === 'concluida'}
                placeholder="Link de teste, print, relatório auditado ou hash/data de validação real"
                className={`w-full px-3 py-2 text-xs rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white ${
                  status === 'concluida' && validationEvidence.trim().length < 5
                    ? 'border-rose-400 dark:border-rose-700'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0C1829] hover:bg-[#162947] text-[#DFB858] text-xs font-bold transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Salvando...' : editingId ? 'Atualizar item' : 'Salvar tarefa no roadmap'}
          </button>
        </form>
      )}

      {/* Filters + Tasks List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Tarefas do Roadmap ({visibleTasks.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as RoadmapPriority | 'all')}
              aria-label="Filtrar por prioridade"
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            >
              <option value="all">Todas prioridades (P0–P4)</option>
              {ROADMAP_PRIORITY_ORDER.map((p) => (
                <option key={p} value={p}>
                  {ROADMAP_PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as RoadmapCategory | 'all')}
              aria-label="Filtrar por frente"
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            >
              <option value="all">Todas as frentes (9)</option>
              {(Object.keys(ROADMAP_CATEGORY_LABELS) as RoadmapCategory[]).map((c) => (
                <option key={c} value={c}>
                  {ROADMAP_CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as RoadmapStatus | 'all')}
              aria-label="Filtrar por status"
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            >
              <option value="all">Todos os status</option>
              {(Object.keys(ROADMAP_STATUS_LABELS) as RoadmapStatus[]).map((s) => (
                <option key={s} value={s}>
                  {ROADMAP_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {visibleTasks.map((t) => (
            <div key={t.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {t.status === 'concluida' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : t.status === 'bloqueada' ? (
                    <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : null}
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{t.title}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {ROADMAP_CATEGORY_LABELS[t.category]}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      t.priority === 'P0'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                        : t.priority === 'P1'
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {ROADMAP_PRIORITY_SHORT_LABELS[t.priority]}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      t.status === 'concluida'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : t.status === 'bloqueada'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          : t.status === 'em_andamento'
                            ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {ROADMAP_STATUS_LABELS[t.status]}
                  </span>
                </div>
                {t.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">{t.description}</p>
                )}
                {t.justification && (
                  <p className="text-[11px] text-slate-500">
                    <strong>Justificativa:</strong> {t.justification}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                  {t.owner && <span>Resp.: {t.owner}</span>}
                  {t.dueDateIso && <span className="font-mono">Prazo: {t.dueDateIso}</span>}
                  <span className="font-mono">
                    Estimado: {fmtBrl(t.plannedCostBrl)} · Real: {fmtBrl(t.actualCostBrl)}
                  </span>
                </div>
                {t.dependencies && (
                  <p className="text-[11px] text-slate-500">
                    <strong>Dependências:</strong> {t.dependencies}
                  </p>
                )}
                {t.completionCriteria && (
                  <p className="text-[11px] text-slate-500">
                    <strong>Critério de conclusão:</strong> {t.completionCriteria}
                  </p>
                )}
                {t.validationEvidence ? (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    <strong>Evidência de validação:</strong> {t.validationEvidence}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    <strong>Evidência de validação:</strong> Pendente (obrigatória para concluir)
                  </p>
                )}
              </div>

              {canManage && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(t)}
                    className="text-xs font-semibold text-[#C89E3C] hover:underline"
                  >
                    Editar
                  </button>
                  {!t.id.startsWith('seed_') && (
                    <button
                      type="button"
                      onClick={() => onDeleteTask(t)}
                      aria-label={`Excluir tarefa ${t.title}`}
                      className="text-rose-600 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
