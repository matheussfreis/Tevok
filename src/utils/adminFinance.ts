/**
 * TEVOK v0.6.1 — Motor Financeiro da Central Administrativa
 *
 * Princípios obrigatórios:
 * - Nunca misturar ORÇAMENTO CONFIGURADO com CUSTO REAL PAGO ou CUSTO FATURADO.
 * - Nunca fabricar despesas reais; sem lançamentos, exibe R$ 0,00 real e custo/usuário INDISPONÍVEL.
 * - Conversão USD -> BRL usa taxa explícita editável pelo administrador, marcada como ESTIMADO.
 */

import { DataClassification } from './analyticsAggregation';

export type ExpenseCategory =
  | 'dominio'
  | 'infraestrutura'
  | 'firebase'
  | 'ferramentas'
  | 'servicos_externos'
  | 'publicacao_lojas'
  | 'marketing'
  | 'juridico_lgpd'
  | 'design_conteudo'
  | 'outros';

export type ExpenseCurrency = 'BRL' | 'USD';
export type ExpensePeriodicity = 'pontual' | 'mensal' | 'anual';
export type ExpenseStatus = 'planejado' | 'pago' | 'pendente' | 'cancelado';

export interface AdminExpenseItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: ExpenseCurrency;
  dateIso: string; // YYYY-MM-DD
  periodicity: ExpensePeriodicity;
  status: ExpenseStatus;
  notes: string;
  createdAtIso: string;
  updatedAtIso: string;
  createdByUid: string;
}

export interface AdminFinanceBudgetConfig {
  monthlyBudgetBrl: number;
  annualBudgetBrl: number;
  usdToBrlRate: number;
  notes: string;
  updatedAtIso: string;
  updatedByUid: string;
}

export const DEFAULT_FINANCE_BUDGET_CONFIG: AdminFinanceBudgetConfig = {
  monthlyBudgetBrl: 0,
  annualBudgetBrl: 0,
  usdToBrlRate: 5.8,
  notes: 'Orçamento inicial ainda não configurado. Defina um teto mensal/anual para acompanhar desvios.',
  updatedAtIso: '',
  updatedByUid: '',
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  dominio: 'Domínio e DNS',
  infraestrutura: 'Infraestrutura e Hospedagem',
  firebase: 'Firebase / Google Cloud',
  ferramentas: 'Ferramentas e Software',
  servicos_externos: 'Serviços Externos / APIs',
  publicacao_lojas: 'Publicação em Lojas (Google Play / Apple)',
  marketing: 'Marketing e Aquisição',
  juridico_lgpd: 'Jurídico e LGPD',
  design_conteudo: 'Design, Áudio e Conteúdo',
  outros: 'Outros Custos',
};

export const EXPENSE_STATUS_LABELS: Record<ExpenseStatus, string> = {
  planejado: 'Planejado',
  pago: 'Pago',
  pendente: 'Pendente',
  cancelado: 'Cancelado',
};

export const EXPENSE_PERIODICITY_LABELS: Record<ExpensePeriodicity, string> = {
  pontual: 'Pontual',
  mensal: 'Mensal',
  anual: 'Anual',
};

/**
 * Optional quick-fill templates for manual registration.
 * NEVER auto-saved as real expenses; admin must explicitly fill values and save.
 */
export const EXPENSE_REFERENCE_TEMPLATES: ReadonlyArray<{
  label: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  currency: ExpenseCurrency;
  periodicity: ExpensePeriodicity;
  status: ExpenseStatus;
  notes: string;
}> = [
  {
    label: 'Domínio .com.br (Registro.br)',
    title: 'Registro anual de domínio tevok.com.br',
    category: 'dominio',
    amount: 40,
    currency: 'BRL',
    periodicity: 'anual',
    status: 'planejado',
    notes: 'Valor de referência anual do Registro.br (ajustar conforme nota fiscal real).',
  },
  {
    label: 'Google Play Console (taxa única)',
    title: 'Conta de desenvolvedor Google Play Console',
    category: 'publicacao_lojas',
    amount: 25,
    currency: 'USD',
    periodicity: 'pontual',
    status: 'planejado',
    notes: 'Taxa única de registro do Google Play Console para publicar aplicativo Android.',
  },
  {
    label: 'Vercel Pro (hospedagem comercial)',
    title: 'Assinatura mensal Vercel Pro',
    category: 'infraestrutura',
    amount: 20,
    currency: 'USD',
    periodicity: 'mensal',
    status: 'planejado',
    notes: 'Recomendado ao iniciar operação comercial ou monetização.',
  },
  {
    label: 'Revisão Jurídica LGPD',
    title: 'Consultoria jurídica para revisão de Termos e LGPD',
    category: 'juridico_lgpd',
    amount: 1200,
    currency: 'BRL',
    periodicity: 'pontual',
    status: 'planejado',
    notes: 'Estimativa inicial; substituir pelo orçamento formal do escritório contratado.',
  },
];

export interface FinanceCategoryRollup {
  category: ExpenseCategory;
  label: string;
  paidBrl: number;
  plannedOrPendingBrl: number;
  monthlyRunRateBrl: number;
  itemsCount: number;
}

export interface FinanceMonthlyPoint {
  monthKey: string; // YYYY-MM
  paidBrl: number;
  pendingBrl: number;
  plannedBrl: number;
  projectedRecurringBrl: number;
  isForecast: boolean;
}

export interface FinanceSummarySnapshot {
  generatedAtIso: string;
  referenceMonthKey: string; // YYYY-MM
  usdToBrlRate: number;
  hasUsdConvertedItems: boolean;
  // Strictly separated real vs planned vs budget
  paidCurrentMonthBrl: number;
  pendingCurrentMonthBrl: number;
  plannedCurrentMonthBrl: number;
  accumulatedPaidBrl: number;
  accumulatedPendingBrl: number;
  accumulatedPlannedBrl: number;
  monthlyRecurringRunRateBrl: number;
  oneTimePaidOrPendingBrl: number;
  annualizedProjectedSpendBrl: number;
  // Budget vs actual (never conflated)
  configuredMonthlyBudgetBrl: number;
  configuredAnnualBudgetBrl: number;
  budgetUtilizationPct: number | null;
  budgetRemainingCurrentMonthBrl: number | null;
  // Unit economics
  activeUsersBasis: number;
  costPerActiveUserBrl: number | null;
  costPerActiveUserClassification: DataClassification;
  costPerActiveUserNote: string;
  // Breakdowns
  byCategory: FinanceCategoryRollup[];
  monthlySeries: FinanceMonthlyPoint[];
  expensesCount: number;
}

export function convertExpenseToBrl(
  amount: number,
  currency: ExpenseCurrency,
  usdToBrlRate: number,
): number {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const safeRate = Number.isFinite(usdToBrlRate) && usdToBrlRate > 0 ? usdToBrlRate : 5.8;
  return currency === 'USD' ? Number((safeAmount * safeRate).toFixed(2)) : Number(safeAmount.toFixed(2));
}

export function computeMonthlyEquivalentBrl(
  expense: Pick<AdminExpenseItem, 'amount' | 'currency' | 'periodicity' | 'status'>,
  usdToBrlRate: number,
): number {
  if (expense.status === 'cancelado') return 0;
  const brl = convertExpenseToBrl(expense.amount, expense.currency, usdToBrlRate);
  if (expense.periodicity === 'mensal') return brl;
  if (expense.periodicity === 'anual') return Number((brl / 12).toFixed(2));
  return 0;
}

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1 + deltaMonths, 1));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${yy}-${mm}`;
}

export function computeFinanceSummary(params: {
  expenses: readonly AdminExpenseItem[];
  budgetConfig: AdminFinanceBudgetConfig;
  activeUsersMau: number;
  referenceDateIso?: string;
}): FinanceSummarySnapshot {
  const nowIso = params.referenceDateIso ?? new Date().toISOString();
  const referenceMonthKey = nowIso.slice(0, 7);
  const usdRate =
    Number.isFinite(params.budgetConfig.usdToBrlRate) && params.budgetConfig.usdToBrlRate > 0
      ? params.budgetConfig.usdToBrlRate
      : DEFAULT_FINANCE_BUDGET_CONFIG.usdToBrlRate;

  let hasUsdConvertedItems = false;
  let paidCurrentMonthBrl = 0;
  let pendingCurrentMonthBrl = 0;
  let plannedCurrentMonthBrl = 0;
  let accumulatedPaidBrl = 0;
  let accumulatedPendingBrl = 0;
  let accumulatedPlannedBrl = 0;
  let monthlyRecurringRunRateBrl = 0;
  let oneTimePaidOrPendingBrl = 0;

  const catMap = new Map<ExpenseCategory, FinanceCategoryRollup>();
  for (const cat of Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]) {
    catMap.set(cat, {
      category: cat,
      label: EXPENSE_CATEGORY_LABELS[cat],
      paidBrl: 0,
      plannedOrPendingBrl: 0,
      monthlyRunRateBrl: 0,
      itemsCount: 0,
    });
  }

  const monthBuckets = new Map<string, { paid: number; pending: number; planned: number }>();

  for (const item of params.expenses) {
    if (!item || item.status === 'cancelado') continue;
    if (item.currency === 'USD') hasUsdConvertedItems = true;
    const brl = convertExpenseToBrl(item.amount, item.currency, usdRate);
    const monthKey = (item.dateIso || nowIso.slice(0, 10)).slice(0, 7);
    const monthlyEq = computeMonthlyEquivalentBrl(item, usdRate);

    const cat = catMap.get(item.category) ?? catMap.get('outros')!;
    cat.itemsCount += 1;
    cat.monthlyRunRateBrl = Number((cat.monthlyRunRateBrl + monthlyEq).toFixed(2));

    const mb = monthBuckets.get(monthKey) ?? { paid: 0, pending: 0, planned: 0 };

    if (item.status === 'pago') {
      accumulatedPaidBrl += brl;
      cat.paidBrl = Number((cat.paidBrl + brl).toFixed(2));
      mb.paid += brl;
      if (monthKey === referenceMonthKey) paidCurrentMonthBrl += brl;
      if (item.periodicity === 'pontual') oneTimePaidOrPendingBrl += brl;
    } else if (item.status === 'pendente') {
      accumulatedPendingBrl += brl;
      cat.plannedOrPendingBrl = Number((cat.plannedOrPendingBrl + brl).toFixed(2));
      mb.pending += brl;
      if (monthKey === referenceMonthKey) pendingCurrentMonthBrl += brl;
      if (item.periodicity === 'pontual') oneTimePaidOrPendingBrl += brl;
    } else if (item.status === 'planejado') {
      accumulatedPlannedBrl += brl;
      cat.plannedOrPendingBrl = Number((cat.plannedOrPendingBrl + brl).toFixed(2));
      mb.planned += brl;
      if (monthKey === referenceMonthKey) plannedCurrentMonthBrl += brl;
    }

    if (item.status === 'pago' || item.status === 'pendente') {
      monthlyRecurringRunRateBrl += monthlyEq;
    }

    monthBuckets.set(monthKey, mb);
  }

  paidCurrentMonthBrl = Number(paidCurrentMonthBrl.toFixed(2));
  pendingCurrentMonthBrl = Number(pendingCurrentMonthBrl.toFixed(2));
  plannedCurrentMonthBrl = Number(plannedCurrentMonthBrl.toFixed(2));
  accumulatedPaidBrl = Number(accumulatedPaidBrl.toFixed(2));
  accumulatedPendingBrl = Number(accumulatedPendingBrl.toFixed(2));
  accumulatedPlannedBrl = Number(accumulatedPlannedBrl.toFixed(2));
  monthlyRecurringRunRateBrl = Number(monthlyRecurringRunRateBrl.toFixed(2));
  oneTimePaidOrPendingBrl = Number(oneTimePaidOrPendingBrl.toFixed(2));

  const annualizedProjectedSpendBrl = Number(
    (monthlyRecurringRunRateBrl * 12 + oneTimePaidOrPendingBrl).toFixed(2),
  );

  const configuredMonthlyBudgetBrl = Math.max(0, Number(params.budgetConfig.monthlyBudgetBrl) || 0);
  const configuredAnnualBudgetBrl = Math.max(0, Number(params.budgetConfig.annualBudgetBrl) || 0);

  const budgetUtilizationPct =
    configuredMonthlyBudgetBrl > 0
      ? Math.round(((paidCurrentMonthBrl + pendingCurrentMonthBrl) / configuredMonthlyBudgetBrl) * 100)
      : null;
  const budgetRemainingCurrentMonthBrl =
    configuredMonthlyBudgetBrl > 0
      ? Number((configuredMonthlyBudgetBrl - (paidCurrentMonthBrl + pendingCurrentMonthBrl)).toFixed(2))
      : null;

  // Cost per active user (strictly honest: INDISPONIVEL if MAU === 0 or no actual/recurring spend)
  const effectiveMonthlyBasisBrl =
    monthlyRecurringRunRateBrl > 0
      ? monthlyRecurringRunRateBrl
      : paidCurrentMonthBrl + pendingCurrentMonthBrl;
  let costPerActiveUserBrl: number | null = null;
  let costPerActiveUserClassification: DataClassification = 'INDISPONIVEL';
  let costPerActiveUserNote =
    'Requer pelo menos 1 usuário ativo (MAU > 0) e despesas pagas/recorrentes lançadas.';

  if (params.activeUsersMau > 0 && effectiveMonthlyBasisBrl > 0) {
    costPerActiveUserBrl = Number((effectiveMonthlyBasisBrl / params.activeUsersMau).toFixed(2));
    costPerActiveUserClassification = 'ESTIMADO';
    costPerActiveUserNote = `Baseado em R$ ${effectiveMonthlyBasisBrl.toFixed(2)}/mês (lançamentos manuais) ÷ ${params.activeUsersMau} MAU observados (não inclui fatura Cloud Billing).`;
  } else if (params.activeUsersMau > 0 && effectiveMonthlyBasisBrl === 0) {
    costPerActiveUserBrl = 0;
    costPerActiveUserClassification = 'ESTIMADO';
    costPerActiveUserNote =
      'Nenhuma despesa paga/recorrente lançada manualmente até o momento (fatura Cloud Billing externa não integrada).';
  }

  // 6-month series: M-3, M-2, M-1, M0 (current), M+1, M+2 (forecast)
  const monthlySeries: FinanceMonthlyPoint[] = [-3, -2, -1, 0, 1, 2].map((offset) => {
    const mk = shiftMonthKey(referenceMonthKey, offset);
    const bucket = monthBuckets.get(mk) ?? { paid: 0, pending: 0, planned: 0 };
    return {
      monthKey: mk,
      paidBrl: Number(bucket.paid.toFixed(2)),
      pendingBrl: Number(bucket.pending.toFixed(2)),
      plannedBrl: Number(bucket.planned.toFixed(2)),
      projectedRecurringBrl: offset > 0 ? monthlyRecurringRunRateBrl : 0,
      isForecast: offset > 0,
    };
  });

  const byCategory = Array.from(catMap.values())
    .filter((c) => c.itemsCount > 0)
    .sort((a, b) => b.paidBrl + b.plannedOrPendingBrl - (a.paidBrl + a.plannedOrPendingBrl));

  return {
    generatedAtIso: nowIso,
    referenceMonthKey,
    usdToBrlRate: usdRate,
    hasUsdConvertedItems,
    paidCurrentMonthBrl,
    pendingCurrentMonthBrl,
    plannedCurrentMonthBrl,
    accumulatedPaidBrl,
    accumulatedPendingBrl,
    accumulatedPlannedBrl,
    monthlyRecurringRunRateBrl,
    oneTimePaidOrPendingBrl,
    annualizedProjectedSpendBrl,
    configuredMonthlyBudgetBrl,
    configuredAnnualBudgetBrl,
    budgetUtilizationPct,
    budgetRemainingCurrentMonthBrl,
    activeUsersBasis: params.activeUsersMau,
    costPerActiveUserBrl,
    costPerActiveUserClassification,
    costPerActiveUserNote,
    byCategory,
    monthlySeries,
    expensesCount: params.expenses.filter((e) => e.status !== 'cancelado').length,
  };
}
