/**
 * TEVOK v0.6.2 — Motor Financeiro de Planejamento e Controle da Central Administrativa
 *
 * Princípios obrigatórios (Seção 6 — Atualização Estratégica):
 * - Separação rigorosa de 7 categorias financeiras:
 *   1. Despesas pagas
 *   2. Despesas pendentes
 *   3. Despesas recorrentes confirmadas
 *   4. Orçamento disponível
 *   5. Investimentos planejados
 *   6. Projeções hipotéticas
 *   7. Receitas recebidas
 * - Nunca exibir R$ 0,00 como dado real confirmado apenas por ausência de integração ou registros:
 *   sem lançamentos e sem confirmação explícita, exibir "Não informado / sem confirmação" (INDISPONIVEL).
 * - Exibir R$ 0,00 como REAL somente quando confirmado explicitamente pelos registros disponíveis.
 * - Zero pagamentos, gateways, checkout ou cobranças neste módulo.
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
export type FinanceEntryKind = 'despesa' | 'investimento' | 'receita';

export interface AdminExpenseItem {
  id: string;
  title: string;
  entryKind?: FinanceEntryKind; // default 'despesa' for backward compatibility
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
  /** Explicit admin confirmation that R$ 0,00 expenses were verified in real accounts (no missing records). */
  noExpensesConfirmed?: boolean;
  /** Explicit admin confirmation that R$ 0,00 revenue was verified (app operates 100% free today). */
  noRevenueConfirmed?: boolean;
  /** Optional ISO date string when financial records were last verified by admin. */
  recordsVerifiedUpToIso?: string;
  updatedAtIso: string;
  updatedByUid: string;
}

export const DEFAULT_FINANCE_BUDGET_CONFIG: AdminFinanceBudgetConfig = {
  monthlyBudgetBrl: 0,
  annualBudgetBrl: 0,
  usdToBrlRate: 5.8,
  notes:
    'Orçamento ainda não configurado. Informe teto mensal/anual ou confirme explicitamente a ausência de despesas/receitas.',
  noExpensesConfirmed: false,
  noRevenueConfirmed: false,
  recordsVerifiedUpToIso: '',
  updatedAtIso: '',
  updatedByUid: '',
};

export const FINANCE_ENTRY_KIND_LABELS: Record<FinanceEntryKind, string> = {
  despesa: 'Despesa operacional',
  investimento: 'Investimento planejado / pontual',
  receita: 'Receita recebida / prevista (registro manual)',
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
  pago: 'Pago / Recebido',
  pendente: 'Pendente',
  cancelado: 'Cancelado',
};

export const EXPENSE_PERIODICITY_LABELS: Record<ExpensePeriodicity, string> = {
  pontual: 'Pontual',
  mensal: 'Mensal',
  anual: 'Anual',
};

/**
 * Optional quick-fill templates for manual planning registration.
 * NEVER auto-saved as real expenses; admin must explicitly review and save.
 */
export const EXPENSE_REFERENCE_TEMPLATES: ReadonlyArray<{
  label: string;
  title: string;
  entryKind: FinanceEntryKind;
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
    entryKind: 'despesa',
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
    entryKind: 'investimento',
    category: 'publicacao_lojas',
    amount: 25,
    currency: 'USD',
    periodicity: 'pontual',
    status: 'planejado',
    notes: 'Taxa única de registro do Google Play Console para etapa Android (P3).',
  },
  {
    label: 'Revisão Jurídica LGPD',
    title: 'Consultoria jurídica para revisão de Termos e LGPD',
    entryKind: 'investimento',
    category: 'juridico_lgpd',
    amount: 1200,
    currency: 'BRL',
    periodicity: 'pontual',
    status: 'planejado',
    notes: 'Estimativa inicial; substituir pelo orçamento formal do escritório contratado.',
  },
  {
    label: 'Hospedagem comercial futura (planejamento)',
    title: 'Assinatura mensal de hospedagem comercial (quando necessário)',
    entryKind: 'despesa',
    category: 'infraestrutura',
    amount: 20,
    currency: 'USD',
    periodicity: 'mensal',
    status: 'planejado',
    notes: 'Apenas planejamento futuro; não contratar antes de validação comercial.',
  },
];

export type FinanceSevenBucketId =
  | 'paid_expenses'
  | 'pending_expenses'
  | 'confirmed_recurring_expenses'
  | 'available_budget'
  | 'planned_investments'
  | 'hypothetical_projections'
  | 'received_revenues';

export interface FinanceSeparatedBucket {
  id: FinanceSevenBucketId;
  label: string;
  amountBrl: number | null;
  displayValue: string;
  classification: DataClassification;
  confirmedZero: boolean;
  itemsCount: number;
  note: string;
}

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
  // Strictly separated real vs planned vs budget vs investments vs revenues
  paidCurrentMonthBrl: number;
  pendingCurrentMonthBrl: number;
  plannedCurrentMonthBrl: number;
  accumulatedPaidBrl: number;
  accumulatedPendingBrl: number;
  accumulatedPlannedBrl: number;
  plannedInvestmentsBrl: number;
  paidInvestmentsBrl: number;
  receivedRevenuesBrl: number;
  monthlyRecurringRunRateBrl: number;
  oneTimePaidOrPendingBrl: number;
  annualizedProjectedSpendBrl: number;
  // Budget vs actual (never conflated)
  configuredMonthlyBudgetBrl: number;
  configuredAnnualBudgetBrl: number;
  budgetUtilizationPct: number | null;
  budgetRemainingCurrentMonthBrl: number | null;
  // Explicit confirmation flags (prevents false R$ 0)
  expensesConfirmedReal: boolean;
  revenuesConfirmedReal: boolean;
  recordsVerifiedUpToIso: string;
  // Mandatory 7-category separation (Section 6)
  sevenCategories: FinanceSeparatedBucket[];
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

export function normalizeFinanceEntryKind(raw?: string): FinanceEntryKind {
  if (raw === 'investimento' || raw === 'receita') return raw;
  return 'despesa';
}

export function convertExpenseToBrl(
  amount: number,
  currency: ExpenseCurrency,
  usdToBrlRate: number,
): number {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const safeRate = Number.isFinite(usdToBrlRate) && usdToBrlRate > 0 ? usdToBrlRate : 5.8;
  return currency === 'USD'
    ? Number((safeAmount * safeRate).toFixed(2))
    : Number(safeAmount.toFixed(2));
}

export function computeMonthlyEquivalentBrl(
  expense: Pick<AdminExpenseItem, 'amount' | 'currency' | 'periodicity' | 'status' | 'entryKind'>,
  usdToBrlRate: number,
): number {
  if (expense.status === 'cancelado') return 0;
  if (normalizeFinanceEntryKind(expense.entryKind) === 'receita') return 0;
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

function formatBrl(val: number): string {
  return `R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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
  let plannedInvestmentsBrl = 0;
  let paidInvestmentsBrl = 0;
  let receivedRevenuesBrl = 0;
  let monthlyRecurringRunRateBrl = 0;
  let oneTimePaidOrPendingBrl = 0;

  let paidExpenseCount = 0;
  let pendingExpenseCount = 0;
  let recurringConfirmedCount = 0;
  let plannedInvestmentCount = 0;
  let revenueItemsCount = 0;
  let anyActiveExpenseRecord = false;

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
    const kind = normalizeFinanceEntryKind(item.entryKind);
    const brl = convertExpenseToBrl(item.amount, item.currency, usdRate);
    const monthKey = (item.dateIso || nowIso.slice(0, 10)).slice(0, 7);

    if (kind === 'receita') {
      if (item.status === 'pago') {
        receivedRevenuesBrl += brl;
        revenueItemsCount += 1;
      }
      continue;
    }

    anyActiveExpenseRecord = true;
    const monthlyEq = computeMonthlyEquivalentBrl(item, usdRate);
    const cat = catMap.get(item.category) ?? catMap.get('outros')!;
    cat.itemsCount += 1;
    cat.monthlyRunRateBrl = Number((cat.monthlyRunRateBrl + monthlyEq).toFixed(2));

    const mb = monthBuckets.get(monthKey) ?? { paid: 0, pending: 0, planned: 0 };

    if (item.status === 'pago') {
      accumulatedPaidBrl += brl;
      paidExpenseCount += 1;
      if (kind === 'investimento') paidInvestmentsBrl += brl;
      cat.paidBrl = Number((cat.paidBrl + brl).toFixed(2));
      mb.paid += brl;
      if (monthKey === referenceMonthKey) paidCurrentMonthBrl += brl;
      if (item.periodicity === 'pontual') oneTimePaidOrPendingBrl += brl;
    } else if (item.status === 'pendente') {
      accumulatedPendingBrl += brl;
      pendingExpenseCount += 1;
      cat.plannedOrPendingBrl = Number((cat.plannedOrPendingBrl + brl).toFixed(2));
      mb.pending += brl;
      if (monthKey === referenceMonthKey) pendingCurrentMonthBrl += brl;
      if (item.periodicity === 'pontual') oneTimePaidOrPendingBrl += brl;
    } else if (item.status === 'planejado') {
      accumulatedPlannedBrl += brl;
      if (kind === 'investimento') {
        plannedInvestmentsBrl += brl;
        plannedInvestmentCount += 1;
      }
      cat.plannedOrPendingBrl = Number((cat.plannedOrPendingBrl + brl).toFixed(2));
      mb.planned += brl;
      if (monthKey === referenceMonthKey) plannedCurrentMonthBrl += brl;
    }

    if (
      (item.status === 'pago' || item.status === 'pendente') &&
      (item.periodicity === 'mensal' || item.periodicity === 'anual')
    ) {
      monthlyRecurringRunRateBrl += monthlyEq;
      recurringConfirmedCount += 1;
    }

    monthBuckets.set(monthKey, mb);
  }

  paidCurrentMonthBrl = Number(paidCurrentMonthBrl.toFixed(2));
  pendingCurrentMonthBrl = Number(pendingCurrentMonthBrl.toFixed(2));
  plannedCurrentMonthBrl = Number(plannedCurrentMonthBrl.toFixed(2));
  accumulatedPaidBrl = Number(accumulatedPaidBrl.toFixed(2));
  accumulatedPendingBrl = Number(accumulatedPendingBrl.toFixed(2));
  accumulatedPlannedBrl = Number(accumulatedPlannedBrl.toFixed(2));
  plannedInvestmentsBrl = Number(plannedInvestmentsBrl.toFixed(2));
  paidInvestmentsBrl = Number(paidInvestmentsBrl.toFixed(2));
  receivedRevenuesBrl = Number(receivedRevenuesBrl.toFixed(2));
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

  const expensesConfirmedReal =
    anyActiveExpenseRecord || Boolean(params.budgetConfig.noExpensesConfirmed);
  const revenuesConfirmedReal =
    revenueItemsCount > 0 || Boolean(params.budgetConfig.noRevenueConfirmed);
  const recordsVerifiedUpToIso = params.budgetConfig.recordsVerifiedUpToIso?.trim() ?? '';

  // Strict 7-category financial breakdown — never shows unconfirmed R$ 0 as confirmed REAL!
  const sevenCategories: FinanceSeparatedBucket[] = [
    {
      id: 'paid_expenses',
      label: '1. Despesas pagas',
      amountBrl: expensesConfirmedReal ? accumulatedPaidBrl : null,
      displayValue: expensesConfirmedReal
        ? formatBrl(accumulatedPaidBrl)
        : 'Não informado / sem confirmação',
      classification: expensesConfirmedReal ? 'REAL' : 'INDISPONIVEL',
      confirmedZero: expensesConfirmedReal && accumulatedPaidBrl === 0,
      itemsCount: paidExpenseCount,
      note: expensesConfirmedReal
        ? paidExpenseCount > 0
          ? `${paidExpenseCount} lançamento(s) marcado(s) como pago(s). Mês atual: ${formatBrl(paidCurrentMonthBrl)}.`
          : 'Confirmado R$ 0,00 em despesas pagas pelos registros verificados (fatura Cloud Billing não conectada).'
        : 'Nenhum lançamento registrado nem confirmação manual de despesa zero. Não exibir como R$ 0,00 confirmado.',
    },
    {
      id: 'pending_expenses',
      label: '2. Despesas pendentes',
      amountBrl: expensesConfirmedReal ? accumulatedPendingBrl : null,
      displayValue: expensesConfirmedReal
        ? formatBrl(accumulatedPendingBrl)
        : 'Não informado / sem confirmação',
      classification: expensesConfirmedReal ? 'REAL' : 'INDISPONIVEL',
      confirmedZero: expensesConfirmedReal && accumulatedPendingBrl === 0,
      itemsCount: pendingExpenseCount,
      note: expensesConfirmedReal
        ? `${pendingExpenseCount} lançamento(s) pendente(s) de quitação.`
        : 'Aguardando lançamentos ou confirmação manual de registros financeiros.',
    },
    {
      id: 'confirmed_recurring_expenses',
      label: '3. Despesas recorrentes confirmadas (/mês)',
      amountBrl: expensesConfirmedReal ? monthlyRecurringRunRateBrl : null,
      displayValue: expensesConfirmedReal
        ? `${formatBrl(monthlyRecurringRunRateBrl)}/mês`
        : 'Não informado / sem confirmação',
      classification: expensesConfirmedReal ? 'REAL' : 'INDISPONIVEL',
      confirmedZero: expensesConfirmedReal && monthlyRecurringRunRateBrl === 0,
      itemsCount: recurringConfirmedCount,
      note: expensesConfirmedReal
        ? recurringConfirmedCount > 0
          ? `Base mensal equivalente de ${recurringConfirmedCount} assinatura(s) mensal/anual paga ou pendente.`
          : 'Confirmado R$ 0,00/mês de recorrência fixa (plano Spark gratuito).'
        : 'Sem confirmação de despesas recorrentes; não assumir R$ 0,00 sem verificação.',
    },
    {
      id: 'available_budget',
      label: '4. Orçamento disponível',
      amountBrl: configuredMonthlyBudgetBrl > 0 ? budgetRemainingCurrentMonthBrl : null,
      displayValue:
        configuredMonthlyBudgetBrl > 0 && budgetRemainingCurrentMonthBrl !== null
          ? `${formatBrl(budgetRemainingCurrentMonthBrl)} (teto ${formatBrl(configuredMonthlyBudgetBrl)}/mês)`
          : 'Não configurado',
      classification: configuredMonthlyBudgetBrl > 0 ? 'REAL' : 'INDISPONIVEL',
      confirmedZero: false,
      itemsCount: configuredMonthlyBudgetBrl > 0 ? 1 : 0,
      note:
        configuredMonthlyBudgetBrl > 0
          ? `Utilização do mês atual: ${budgetUtilizationPct ?? 0}%. Anual configurado: ${formatBrl(configuredAnnualBudgetBrl)}.`
          : 'Defina o orçamento mensal/anual na configuração financeira para medir desvios.',
    },
    {
      id: 'planned_investments',
      label: '5. Investimentos planejados',
      amountBrl: plannedInvestmentsBrl > 0 || accumulatedPlannedBrl > 0 ? accumulatedPlannedBrl : null,
      displayValue:
        accumulatedPlannedBrl > 0
          ? `${formatBrl(accumulatedPlannedBrl)} (${formatBrl(plannedInvestmentsBrl)} marcados como investimento)`
          : 'Nenhum investimento planejado lançado',
      classification: accumulatedPlannedBrl > 0 ? 'ESTIMADO' : 'INDISPONIVEL',
      confirmedZero: false,
      itemsCount: plannedInvestmentCount,
      note: 'Inclui itens planejados ainda não contratados (ex.: domínio, revisão LGPD, taxa Play Store P3). Nunca somado a despesas pagas.',
    },
    {
      id: 'hypothetical_projections',
      label: '6. Projeções hipotéticas (anualizado)',
      amountBrl: annualizedProjectedSpendBrl > 0 ? annualizedProjectedSpendBrl : null,
      displayValue:
        annualizedProjectedSpendBrl > 0
          ? `${formatBrl(annualizedProjectedSpendBrl)}/ano (projetado)`
          : 'Use os Simuladores (Conservador / Moderado / Otimista)',
      classification: annualizedProjectedSpendBrl > 0 ? 'ESTIMADO' : 'SIMULADO',
      confirmedZero: false,
      itemsCount: recurringConfirmedCount,
      note: 'Projeções hipotéticas servem apenas para planejamento futuro e nunca são tratadas como faturamento ou custo real.',
    },
    {
      id: 'received_revenues',
      label: '7. Receitas recebidas',
      amountBrl: revenuesConfirmedReal ? receivedRevenuesBrl : null,
      displayValue: revenuesConfirmedReal
        ? formatBrl(receivedRevenuesBrl)
        : 'Não informado / sem confirmação',
      classification: revenuesConfirmedReal ? 'REAL' : 'INDISPONIVEL',
      confirmedZero: revenuesConfirmedReal && receivedRevenuesBrl === 0,
      itemsCount: revenueItemsCount,
      note: revenuesConfirmedReal
        ? revenueItemsCount > 0
          ? `${revenueItemsCount} entrada(s) manual(is) confirmada(s). Zero gateway de pagamento integrado.`
          : 'Confirmado R$ 0,00 em receitas recebidas (Tevok opera 100% gratuito sem cobranças nesta versão).'
        : 'Sem gateway conectado nem confirmação manual de receita zero.',
    },
  ];

  // Cost per active user — strictly INDISPONIVEL when expenses are unconfirmed or MAU === 0
  const effectiveMonthlyBasisBrl =
    monthlyRecurringRunRateBrl > 0
      ? monthlyRecurringRunRateBrl
      : paidCurrentMonthBrl + pendingCurrentMonthBrl;
  let costPerActiveUserBrl: number | null = null;
  let costPerActiveUserClassification: DataClassification = 'INDISPONIVEL';
  let costPerActiveUserNote =
    'Requer MAU > 0 e registros financeiros confirmados (fatura Cloud Billing externa não integrada).';

  if (params.activeUsersMau > 0 && effectiveMonthlyBasisBrl > 0) {
    costPerActiveUserBrl = Number((effectiveMonthlyBasisBrl / params.activeUsersMau).toFixed(2));
    costPerActiveUserClassification = 'ESTIMADO';
    costPerActiveUserNote = `Baseado em R$ ${effectiveMonthlyBasisBrl.toFixed(2)}/mês (lançamentos manuais) ÷ ${params.activeUsersMau} MAU observados (não inclui fatura Cloud Billing).`;
  } else if (params.activeUsersMau > 0 && expensesConfirmedReal && effectiveMonthlyBasisBrl === 0) {
    costPerActiveUserBrl = 0;
    costPerActiveUserClassification = 'ESTIMADO';
    costPerActiveUserNote =
      'Confirmado R$ 0,00/mês em despesas manuais (plano Spark gratuito; Cloud Billing externo não integrado).';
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
    plannedInvestmentsBrl,
    paidInvestmentsBrl,
    receivedRevenuesBrl,
    monthlyRecurringRunRateBrl,
    oneTimePaidOrPendingBrl,
    annualizedProjectedSpendBrl,
    configuredMonthlyBudgetBrl,
    configuredAnnualBudgetBrl,
    budgetUtilizationPct,
    budgetRemainingCurrentMonthBrl,
    expensesConfirmedReal,
    revenuesConfirmedReal,
    recordsVerifiedUpToIso,
    sevenCategories,
    activeUsersBasis: params.activeUsersMau,
    costPerActiveUserBrl,
    costPerActiveUserClassification,
    costPerActiveUserNote,
    byCategory,
    monthlySeries,
    expensesCount: params.expenses.filter((e) => e.status !== 'cancelado').length,
  };
}
