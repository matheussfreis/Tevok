import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  AdminExpenseItem,
  AdminFinanceBudgetConfig,
  convertExpenseToBrl,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_PERIODICITY_LABELS,
  EXPENSE_REFERENCE_TEMPLATES,
  EXPENSE_STATUS_LABELS,
  ExpenseCategory,
  ExpenseCurrency,
  ExpensePeriodicity,
  ExpenseStatus,
  FINANCE_ENTRY_KIND_LABELS,
  FinanceEntryKind,
  FinanceSummarySnapshot,
  normalizeFinanceEntryKind,
} from '../../utils/adminFinance';
import { AdminHorizontalBarChart } from './AdminCharts';

interface AdminFinanceTabProps {
  expenses: readonly AdminExpenseItem[];
  budgetConfig: AdminFinanceBudgetConfig;
  summary: FinanceSummarySnapshot;
  canManage: boolean;
  loading: boolean;
  onRefresh: () => void;
  onSaveExpense: (payload: {
    id?: string;
    title: string;
    entryKind?: FinanceEntryKind;
    category: ExpenseCategory;
    amount: number;
    currency: ExpenseCurrency;
    dateIso: string;
    periodicity: ExpensePeriodicity;
    status: ExpenseStatus;
    notes: string;
    createdAtIso?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onDeleteExpense: (expense: AdminExpenseItem) => Promise<{ ok: boolean; error?: string }>;
  onSaveBudgetConfig: (payload: {
    monthlyBudgetBrl: number;
    annualBudgetBrl: number;
    usdToBrlRate: number;
    notes: string;
    noExpensesConfirmed?: boolean;
    noRevenueConfirmed?: boolean;
    recordsVerifiedUpToIso?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

function fmtBrl(v: number): string {
  return `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const AdminFinanceTab: React.FC<AdminFinanceTabProps> = ({
  expenses,
  budgetConfig,
  summary,
  canManage,
  loading,
  onRefresh,
  onSaveExpense,
  onDeleteExpense,
  onSaveBudgetConfig,
}) => {
  const [title, setTitle] = useState('');
  const [entryKind, setEntryKind] = useState<FinanceEntryKind>('despesa');
  const [category, setCategory] = useState<ExpenseCategory>('infraestrutura');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<ExpenseCurrency>('BRL');
  const [dateIso, setDateIso] = useState(() => new Date().toISOString().slice(0, 10));
  const [periodicity, setPeriodicity] = useState<ExpensePeriodicity>('mensal');
  const [status, setStatus] = useState<ExpenseStatus>('pago');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | undefined>(undefined);

  const [monthlyBudget, setMonthlyBudget] = useState(() => String(budgetConfig.monthlyBudgetBrl || 0));
  const [annualBudget, setAnnualBudget] = useState(() => String(budgetConfig.annualBudgetBrl || 0));
  const [usdRate, setUsdRate] = useState(() => String(budgetConfig.usdToBrlRate || 5.8));
  const [budgetNotes, setBudgetNotes] = useState(() => budgetConfig.notes || '');
  const [noExpensesConfirmed, setNoExpensesConfirmed] = useState(() => Boolean(budgetConfig.noExpensesConfirmed));
  const [noRevenueConfirmed, setNoRevenueConfirmed] = useState(() => Boolean(budgetConfig.noRevenueConfirmed));

  useEffect(() => {
    setMonthlyBudget(String(budgetConfig.monthlyBudgetBrl || 0));
    setAnnualBudget(String(budgetConfig.annualBudgetBrl || 0));
    setUsdRate(String(budgetConfig.usdToBrlRate || 5.8));
    setBudgetNotes(budgetConfig.notes || '');
    setNoExpensesConfirmed(Boolean(budgetConfig.noExpensesConfirmed));
    setNoRevenueConfirmed(Boolean(budgetConfig.noRevenueConfirmed));
  }, [
    budgetConfig.monthlyBudgetBrl,
    budgetConfig.annualBudgetBrl,
    budgetConfig.usdToBrlRate,
    budgetConfig.notes,
    budgetConfig.noExpensesConfirmed,
    budgetConfig.noRevenueConfirmed,
  ]);

  const [statusFilter, setStatusFilter] = useState<ExpenseStatus | 'all'>('all');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredExpenses = expenses.filter(
    (e) => statusFilter === 'all' || e.status === statusFilter,
  );

  const resetForm = () => {
    setEditingId(undefined);
    setEditingCreatedAt(undefined);
    setTitle('');
    setEntryKind('despesa');
    setCategory('infraestrutura');
    setAmount('');
    setCurrency('BRL');
    setDateIso(new Date().toISOString().slice(0, 10));
    setPeriodicity('mensal');
    setStatus('pago');
    setNotes('');
  };

  const handleSubmitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setFeedback(null);
    const res = await onSaveExpense({
      id: editingId,
      title,
      entryKind,
      category,
      amount: Number(amount.replace(',', '.')) || 0,
      currency,
      dateIso,
      periodicity,
      status,
      notes,
      createdAtIso: editingCreatedAt,
    });
    setSaving(false);
    if (res.ok) {
      setFeedback({ type: 'ok', text: editingId ? 'Lançamento atualizado com auditoria.' : 'Lançamento registrado no Firestore.' });
      resetForm();
    } else {
      setFeedback({ type: 'err', text: res.error || 'Falha ao salvar lançamento.' });
    }
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setFeedback(null);
    const res = await onSaveBudgetConfig({
      monthlyBudgetBrl: Number(monthlyBudget.replace(',', '.')) || 0,
      annualBudgetBrl: Number(annualBudget.replace(',', '.')) || 0,
      usdToBrlRate: Number(usdRate.replace(',', '.')) || 5.8,
      notes: budgetNotes,
      noExpensesConfirmed,
      noRevenueConfirmed,
      recordsVerifiedUpToIso:
        noExpensesConfirmed || noRevenueConfirmed ? new Date().toISOString().slice(0, 10) : '',
    });
    setSaving(false);
    if (res.ok) {
      setFeedback({ type: 'ok', text: 'Parâmetros de orçamento, câmbio e confirmações atualizados.' });
    } else {
      setFeedback({ type: 'err', text: res.error || 'Falha ao salvar orçamento.' });
    }
  };

  const applyTemplate = (tpl: (typeof EXPENSE_REFERENCE_TEMPLATES)[number]) => {
    setEditingId(undefined);
    setTitle(tpl.title);
    setEntryKind(tpl.entryKind);
    setCategory(tpl.category);
    setAmount(String(tpl.amount));
    setCurrency(tpl.currency);
    setPeriodicity(tpl.periodicity);
    setStatus(tpl.status);
    setNotes(tpl.notes);
  };

  const startEdit = (item: AdminExpenseItem) => {
    setEditingId(item.id);
    setEditingCreatedAt(item.createdAtIso);
    setTitle(item.title);
    setEntryKind(normalizeFinanceEntryKind(item.entryKind));
    setCategory(item.category);
    setAmount(String(item.amount));
    setCurrency(item.currency);
    setDateIso(item.dateIso);
    setPeriodicity(item.periodicity);
    setStatus(item.status);
    setNotes(item.notes);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0C1829] via-[#132540] to-[#0C1829] text-white rounded-2xl p-5 sm:p-6 border border-[#C89E3C]/30 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#DFB858]">
              Central Financeira do Tevok
            </p>
            <h2 className="text-xl sm:text-2xl font-serif font-bold mt-1">
              Custos Reais, Despesas Manuais e Orçamento
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Controle transparente de domínio, hospedagem, Firebase, lojas e jurídico. Orçamento configurado nunca é confundido com custo real pago ou fatura Cloud Billing.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Strict 7-Category Financial Separation (Section 6 — Planning Only, Zero Payment Gateways) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Separação Financeira Obrigatória em 7 Categorias (Somente Planejamento · Zero Cobrança)
          </h3>
          <span className="text-[11px] text-slate-500">
            {summary.recordsVerifiedUpToIso
              ? `Registros verificados até ${summary.recordsVerifiedUpToIso}`
              : 'R$ 0,00 só aparece como REAL mediante confirmação explícita ou lançamentos'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {summary.sevenCategories.map((bucket) => (
            <div
              key={bucket.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {bucket.label}
                </span>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                    bucket.classification === 'REAL'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                      : bucket.classification === 'ESTIMADO'
                        ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                        : bucket.classification === 'SIMULADO'
                          ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800'
                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                  }`}
                >
                  {bucket.classification}
                </span>
              </div>
              <p className="text-base sm:text-lg font-mono tabular-nums font-bold text-slate-900 dark:text-white leading-snug">
                {bucket.displayValue}
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed">{bucket.note}</p>
            </div>
          ))}

          {/* 8th complementary unit economics card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Custo por Usuário Ativo (MAU)
              </span>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                  summary.costPerActiveUserClassification === 'INDISPONIVEL'
                    ? 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                    : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                }`}
              >
                {summary.costPerActiveUserClassification}
              </span>
            </div>
            <p className="text-base sm:text-lg font-mono tabular-nums font-bold text-slate-900 dark:text-white leading-snug">
              {summary.costPerActiveUserBrl !== null ? fmtBrl(summary.costPerActiveUserBrl) : 'INDISPONÍVEL'}
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed">{summary.costPerActiveUserNote}</p>
          </div>
        </div>
      </div>

      {/* Monthly Evolution & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-[#C89E3C]" />
            Evolução Mensal & Previsão Recorrente (BRL)
          </h3>
          <AdminHorizontalBarChart
            items={summary.monthlySeries.map((pt) => ({
              id: pt.monthKey,
              label: `${pt.monthKey}${pt.isForecast ? ' (prev.)' : ''}`,
              value: Math.round(pt.isForecast ? pt.projectedRecurringBrl + pt.plannedBrl : pt.paidBrl + pt.pendingBrl),
              secondary: pt.isForecast
                ? `Previsto: ${fmtBrl(pt.projectedRecurringBrl)}`
                : `Pago: ${fmtBrl(pt.paidBrl)}`,
            }))}
            emptyText="Nenhuma despesa registrada nos meses de referência."
          />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
            <Wallet className="w-4 h-4 text-[#C89E3C]" />
            Distribuição por Categoria
          </h3>
          <AdminHorizontalBarChart
            items={summary.byCategory.map((c) => ({
              id: c.category,
              label: c.label,
              value: Math.round(c.paidBrl + c.plannedOrPendingBrl),
              secondary: `${c.itemsCount} item(ns) · Pago ${fmtBrl(c.paidBrl)}`,
            }))}
            emptyText="Cadastre sua primeira despesa abaixo para visualizar categorias."
          />
        </div>
      </div>

      {/* Expense Registration & Budget Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form
          onSubmit={handleSubmitExpense}
          className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#C89E3C]" />
              {editingId ? 'Editar Despesa' : 'Registrar Despesa Manual'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
              >
                Cancelar edição
              </button>
            )}
          </div>

          {canManage && !editingId && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 mr-1">Modelos rápidos:</span>
              {EXPENSE_REFERENCE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#C89E3C] text-slate-700 dark:text-slate-300 transition-colors"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Descrição da despesa *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={!canManage}
                required
                maxLength={120}
                placeholder="Ex.: Registro domínio tevok.com.br ou Vercel Pro"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tipo de lançamento
              </label>
              <select
                value={entryKind}
                onChange={(e) => setEntryKind(e.target.value as FinanceEntryKind)}
                disabled={!canManage}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {(Object.keys(FINANCE_ENTRY_KIND_LABELS) as FinanceEntryKind[]).map((k) => (
                  <option key={k} value={k}>
                    {FINANCE_ENTRY_KIND_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                disabled={!canManage}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {(Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {EXPENSE_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Valor *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={!canManage}
                  required
                  placeholder="0.00"
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Moeda
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as ExpenseCurrency)}
                  disabled={!canManage}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="BRL">BRL</option>
                  <option value="USD">USD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Data
              </label>
              <input
                type="date"
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                disabled={!canManage}
                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Periodicidade
                </label>
                <select
                  value={periodicity}
                  onChange={(e) => setPeriodicity(e.target.value as ExpensePeriodicity)}
                  disabled={!canManage}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {(Object.keys(EXPENSE_PERIODICITY_LABELS) as ExpensePeriodicity[]).map((p) => (
                    <option key={p} value={p}>
                      {EXPENSE_PERIODICITY_LABELS[p]}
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
                  onChange={(e) => setStatus(e.target.value as ExpenseStatus)}
                  disabled={!canManage}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {(Object.keys(EXPENSE_STATUS_LABELS) as ExpenseStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {EXPENSE_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Observações / Comprovante (sem dados sensíveis)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={!canManage}
                maxLength={400}
                placeholder="Ex.: Renovação anual prevista no cartão corporativo"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {canManage ? (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0C1829] hover:bg-[#162947] text-[#DFB858] text-xs font-bold transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Registrar despesa'}
            </button>
          ) : (
            <p className="text-xs text-slate-500">
              Seu papel possui permissão somente leitura em Financeiro.
            </p>
          )}
        </form>

        {/* Budget Config Card */}
        <form
          onSubmit={handleSaveBudget}
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3.5"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#C89E3C]" />
            Orçamento & Câmbio USD/BRL
          </h3>
          <p className="text-[11px] text-slate-500">
            Usado como teto comparativo e conversão explícita de despesas em dólar (marcado como ESTIMADO).
          </p>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Teto mensal configurado (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={monthlyBudget}
              onChange={(e) => setMonthlyBudget(e.target.value)}
              disabled={!canManage}
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Teto anual configurado (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={annualBudget}
              onChange={(e) => setAnnualBudget(e.target.value)}
              disabled={!canManage}
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Taxa USD → BRL (referência)
            </label>
            <input
              type="number"
              step="0.01"
              min="1"
              max="20"
              value={usdRate}
              onChange={(e) => setUsdRate(e.target.value)}
              disabled={!canManage}
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Nota de orçamento
            </label>
            <textarea
              rows={2}
              value={budgetNotes}
              onChange={(e) => setBudgetNotes(e.target.value)}
              disabled={!canManage}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={noExpensesConfirmed}
                onChange={(e) => setNoExpensesConfirmed(e.target.checked)}
                disabled={!canManage}
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                Confirmar explicitamente R$ 0,00 em despesas (sem contas ocultas; plano Spark gratuito)
              </span>
            </label>
            <label className="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={noRevenueConfirmed}
                onChange={(e) => setNoRevenueConfirmed(e.target.checked)}
                disabled={!canManage}
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                Confirmar explicitamente R$ 0,00 em receitas (app 100% gratuito sem cobranças)
              </span>
            </label>
          </div>
          {canManage && (
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#C89E3C] hover:bg-[#b58b2d] text-[#0C1829] text-xs font-bold transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              Salvar orçamento e confirmações
            </button>
          )}
        </form>
      </div>

      {/* Expenses Ledger Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Lançamentos Registrados ({filteredExpenses.length})
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'pago', 'pendente', 'planejado', 'cancelado'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  statusFilter === st
                    ? 'bg-[#0C1829] text-[#DFB858] border-[#0C1829]'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {st === 'all' ? 'Todos' : EXPENSE_STATUS_LABELS[st]}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Data</th>
                <th className="py-2.5 px-4 font-semibold">Descrição</th>
                <th className="py-2.5 px-4 font-semibold">Categoria</th>
                <th className="py-2.5 px-4 font-semibold">Valor (BRL eq.)</th>
                <th className="py-2.5 px-4 font-semibold">Periodicidade</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                {canManage && <th className="py-2.5 px-4 font-semibold text-right">Ações</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 7 : 6} className="py-8 text-center text-slate-500">
                    Nenhuma despesa registrada neste filtro. Use o formulário acima para lançar custos reais ou planejados.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((item) => {
                  const brlEq = convertExpenseToBrl(item.amount, item.currency, summary.usdToBrlRate);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {item.dateIso}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                        {item.notes && <p className="text-[11px] text-slate-500 mt-0.5">{item.notes}</p>}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {EXPENSE_CATEGORY_LABELS[item.category]}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums">
                        <span className="font-bold text-slate-900 dark:text-white">{fmtBrl(brlEq)}</span>
                        {item.currency === 'USD' && (
                          <span className="block text-[10px] text-amber-700 dark:text-amber-300">
                            US$ {item.amount.toFixed(2)} (ESTIMADO)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {EXPENSE_PERIODICITY_LABELS[item.periodicity]}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            item.status === 'pago'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : item.status === 'pendente'
                                ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                                : item.status === 'planejado'
                                  ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300'
                                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {EXPENSE_STATUS_LABELS[item.status]}
                        </span>
                      </td>
                      {canManage && (
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="text-xs font-semibold text-[#C89E3C] hover:underline"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteExpense(item)}
                            aria-label={`Excluir ${item.title}`}
                            className="inline-flex items-center text-rose-600 hover:text-rose-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
