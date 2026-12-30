/**
 * TEVOK v0.6.2 — Motores Isolados de Simulação de Planejamento Futuro
 * (Crescimento/Infraestrutura, Cenários Financeiros Conservador/Moderado/Otimista e Monetização Futura)
 *
 * Princípios obrigatórios:
 * - 100% isolado de produção e exclusivo para planejamento futuro.
 * - ZERO pagamentos, assinaturas reais, gateways, checkout ou cobranças.
 * - Todos os outputs são classificados explicitamente como SIMULADO.
 * - Calcula ponto de equilíbrio (break-even) e capital necessário (working capital / runway).
 * - Cita data de referência das tarifas públicas do Firebase (30/12/2026).
 */

export const FIREBASE_PRICING_REFERENCE = {
  referenceDate: '2026-12-30',
  note: 'Tarifas públicas de referência do Cloud Firestore (região us-central1 / nam5) e franquias gratuitas Spark/Blaze consultadas em 30/12/2026. Valores podem variar por região (ex.: southamerica-east1 é ~20–30% superior).',
  sparkDailyReadsFree: 50_000,
  sparkDailyWritesFree: 20_000,
  sparkDailyDeletesFree: 20_000,
  sparkStorageGibFree: 1,
  sparkMonthlyEgressGibFree: 10,
  blazeReadUsdPer100k: 0.06,
  blazeWriteUsdPer100k: 0.18,
  blazeDeleteUsdPer100k: 0.02,
  blazeStorageUsdPerGibMonth: 0.18,
  blazeEgressUsdPerGib: 0.12,
  authMauFreeLimit: 50_000,
} as const;

export type SimulationKind = 'growth_infra' | 'financial' | 'monetization';
export type ScenarioPresetId =
  | 'conservador'
  | 'moderado'
  | 'otimista'
  | 'acelerado'
  | 'personalizado';

export function normalizeScenarioPresetId(raw?: string): ScenarioPresetId {
  if (raw === 'conservador' || raw === 'moderado' || raw === 'otimista') return raw;
  if (raw === 'acelerado') return 'otimista';
  return 'personalizado';
}

// ── 1. Simulador de Crescimento e Infraestrutura ─────────────────────────────

export interface GrowthInfraAssumptions {
  initialUsers: number;
  monthlyGrowthRatePct: number;
  activeUsersPct: number; // % of total users active in a month (MAU ratio)
  sessionsPerActiveUserPerMonth: number;
  readsPerSession: number;
  writesPerSession: number;
  storageKbPerUser: number;
  egressMbPerActiveUserPerMonth: number;
  usdToBrlRate: number;
  fixedMonthlyOpsCostBrl: number;
}

export interface GrowthInfraHorizonPoint {
  month: number; // 1..24
  totalUsers: number;
  mau: number;
  estimatedDau: number;
  monthlyReads: number;
  avgDailyReads: number;
  monthlyWrites: number;
  avgDailyWrites: number;
  storageGib: number;
  monthlyEgressGib: number;
  recommendedTier: 'Spark (Gratuito)' | 'Blaze (Sob demanda)';
  firebaseCostUsd: number;
  firebaseCostBrl: number;
  totalMonthlyCostBrl: number;
  costPerMauBrl: number;
  bottlenecks: string[];
}

export interface GrowthInfraSimulationResult {
  classification: 'SIMULADO';
  pricingReferenceDate: string;
  assumptions: GrowthInfraAssumptions;
  horizons: {
    m3: GrowthInfraHorizonPoint;
    m6: GrowthInfraHorizonPoint;
    m12: GrowthInfraHorizonPoint;
    m24: GrowthInfraHorizonPoint;
  };
  timeline24m: GrowthInfraHorizonPoint[];
  firstBlazeMigrationMonth: number | null;
  criticalBottlenecksSummary: string[];
}

export function buildDefaultGrowthInfraAssumptions(realBaseline?: {
  usersCount?: number;
  mau?: number;
  fixedMonthlyOpsCostBrl?: number;
  usdToBrlRate?: number;
}): GrowthInfraAssumptions {
  const initialUsers = Math.max(25, realBaseline?.usersCount ?? 100);
  const activeRatio =
    realBaseline?.usersCount && realBaseline?.mau && realBaseline.usersCount > 0
      ? Math.max(15, Math.min(90, Math.round((realBaseline.mau / realBaseline.usersCount) * 100)))
      : 45;
  return {
    initialUsers,
    monthlyGrowthRatePct: 18,
    activeUsersPct: activeRatio,
    sessionsPerActiveUserPerMonth: 12,
    readsPerSession: 18,
    writesPerSession: 5,
    storageKbPerUser: 140,
    egressMbPerActiveUserPerMonth: 4.5,
    usdToBrlRate: realBaseline?.usdToBrlRate ?? 5.8,
    fixedMonthlyOpsCostBrl: realBaseline?.fixedMonthlyOpsCostBrl ?? 120,
  };
}

export function runGrowthInfraSimulation(
  input: GrowthInfraAssumptions,
): GrowthInfraSimulationResult {
  const a: GrowthInfraAssumptions = {
    initialUsers: Math.max(1, Math.round(input.initialUsers || 1)),
    monthlyGrowthRatePct: Math.max(-50, Math.min(200, Number(input.monthlyGrowthRatePct) || 0)),
    activeUsersPct: Math.max(1, Math.min(100, Number(input.activeUsersPct) || 1)),
    sessionsPerActiveUserPerMonth: Math.max(
      1,
      Math.min(300, Number(input.sessionsPerActiveUserPerMonth) || 1),
    ),
    readsPerSession: Math.max(1, Math.min(2000, Number(input.readsPerSession) || 1)),
    writesPerSession: Math.max(0, Math.min(500, Number(input.writesPerSession) || 0)),
    storageKbPerUser: Math.max(1, Math.min(50_000, Number(input.storageKbPerUser) || 1)),
    egressMbPerActiveUserPerMonth: Math.max(
      0.1,
      Math.min(2000, Number(input.egressMbPerActiveUserPerMonth) || 0.1),
    ),
    usdToBrlRate: Math.max(1, Math.min(20, Number(input.usdToBrlRate) || 5.8)),
    fixedMonthlyOpsCostBrl: Math.max(0, Number(input.fixedMonthlyOpsCostBrl) || 0),
  };

  const timeline24m: GrowthInfraHorizonPoint[] = [];
  let firstBlazeMigrationMonth: number | null = null;
  const bottleneckSet = new Set<string>();

  for (let month = 1; month <= 24; month++) {
    const totalUsers = Math.max(
      1,
      Math.round(a.initialUsers * Math.pow(1 + a.monthlyGrowthRatePct / 100, month)),
    );
    const mau = Math.max(1, Math.round(totalUsers * (a.activeUsersPct / 100)));
    const estimatedDau = Math.max(
      1,
      Math.round((mau * Math.min(30, a.sessionsPerActiveUserPerMonth)) / 30),
    );

    const monthlyReads = Math.round(mau * a.sessionsPerActiveUserPerMonth * a.readsPerSession);
    const avgDailyReads = Math.round(monthlyReads / 30);
    const monthlyWrites = Math.round(mau * a.sessionsPerActiveUserPerMonth * a.writesPerSession);
    const avgDailyWrites = Math.round(monthlyWrites / 30);
    const storageGib = Number(((totalUsers * a.storageKbPerUser) / (1024 * 1024)).toFixed(3));
    const monthlyEgressGib = Number(((mau * a.egressMbPerActiveUserPerMonth) / 1024).toFixed(3));

    const bottlenecks: string[] = [];
    if (avgDailyReads > FIREBASE_PRICING_REFERENCE.sparkDailyReadsFree) {
      bottlenecks.push('Leituras diárias acima da franquia Spark (50k/dia)');
    }
    if (avgDailyWrites > FIREBASE_PRICING_REFERENCE.sparkDailyWritesFree) {
      bottlenecks.push('Escritas diárias acima da franquia Spark (20k/dia)');
    }
    if (storageGib > FIREBASE_PRICING_REFERENCE.sparkStorageGibFree) {
      bottlenecks.push('Armazenamento Firestore acima de 1 GiB');
    }
    if (monthlyEgressGib > FIREBASE_PRICING_REFERENCE.sparkMonthlyEgressGibFree) {
      bottlenecks.push('Saída de rede acima de 10 GiB/mês');
    }
    if (mau > FIREBASE_PRICING_REFERENCE.authMauFreeLimit) {
      bottlenecks.push('MAU acima da franquia gratuita de Firebase Auth (50k)');
    }

    const needsBlaze = bottlenecks.length > 0;
    if (needsBlaze && firstBlazeMigrationMonth === null) {
      firstBlazeMigrationMonth = month;
    }
    for (const b of bottlenecks) bottleneckSet.add(b);

    const billableMonthlyReads = Math.max(
      0,
      monthlyReads - FIREBASE_PRICING_REFERENCE.sparkDailyReadsFree * 30,
    );
    const billableMonthlyWrites = Math.max(
      0,
      monthlyWrites - FIREBASE_PRICING_REFERENCE.sparkDailyWritesFree * 30,
    );
    const billableStorageGib = Math.max(0, storageGib - FIREBASE_PRICING_REFERENCE.sparkStorageGibFree);
    const billableEgressGib = Math.max(
      0,
      monthlyEgressGib - FIREBASE_PRICING_REFERENCE.sparkMonthlyEgressGibFree,
    );

    const firebaseCostUsd = Number(
      (
        (billableMonthlyReads / 100_000) * FIREBASE_PRICING_REFERENCE.blazeReadUsdPer100k +
        (billableMonthlyWrites / 100_000) * FIREBASE_PRICING_REFERENCE.blazeWriteUsdPer100k +
        billableStorageGib * FIREBASE_PRICING_REFERENCE.blazeStorageUsdPerGibMonth +
        billableEgressGib * FIREBASE_PRICING_REFERENCE.blazeEgressUsdPerGib
      ).toFixed(2),
    );
    const firebaseCostBrl = Number((firebaseCostUsd * a.usdToBrlRate).toFixed(2));
    const totalMonthlyCostBrl = Number((firebaseCostBrl + a.fixedMonthlyOpsCostBrl).toFixed(2));
    const costPerMauBrl = mau > 0 ? Number((totalMonthlyCostBrl / mau).toFixed(4)) : 0;

    timeline24m.push({
      month,
      totalUsers,
      mau,
      estimatedDau,
      monthlyReads,
      avgDailyReads,
      monthlyWrites,
      avgDailyWrites,
      storageGib,
      monthlyEgressGib,
      recommendedTier: needsBlaze ? 'Blaze (Sob demanda)' : 'Spark (Gratuito)',
      firebaseCostUsd,
      firebaseCostBrl,
      totalMonthlyCostBrl,
      costPerMauBrl,
      bottlenecks,
    });
  }

  return {
    classification: 'SIMULADO',
    pricingReferenceDate: FIREBASE_PRICING_REFERENCE.referenceDate,
    assumptions: a,
    horizons: {
      m3: timeline24m[2],
      m6: timeline24m[5],
      m12: timeline24m[11],
      m24: timeline24m[23],
    },
    timeline24m,
    firstBlazeMigrationMonth,
    criticalBottlenecksSummary: Array.from(bottleneckSet),
  };
}

// ── 2. Simulador Financeiro (Cenários Conservador / Moderado / Otimista) ─────

export interface FinancialScenarioInput {
  preset: ScenarioPresetId;
  monthlyBudgetBrl: number;
  monthlyHostingToolsBrl: number;
  monthlyMarketingBrl: number;
  monthlyLegalOpsBrl: number;
  oneTimeLaunchInvestmentBrl: number;
  /** Optional future hypothetical revenue assumptions for break-even & capital needed (planning only). */
  hypotheticalConversionPct?: number;
  hypotheticalNetArpuBrl?: number;
  growthAssumptions: GrowthInfraAssumptions;
}

export interface FinancialScenarioComparisonRow {
  preset: ScenarioPresetId;
  label: string;
  m12TotalUsers: number;
  m12MonthlyCostBrl: number;
  m12CumulativeSpendBrl: number;
  m24MonthlyCostBrl: number;
  m24CumulativeSpendBrl: number;
  m12BudgetSurplusBrl: number;
  costPerMauAtM12Brl: number;
  /** Hypothetical future monthly net revenue at M12 (planning only — 0 if conversion not modeled). */
  m12SimulatedNetRevenueBrl: number;
  /** First month (1..24) where simulated net revenue >= total monthly cost, or null if not reached. */
  breakEvenMonth: number | null;
  /** Estimated working capital needed (launch investment + max cumulative operating deficit over 24m). */
  estimatedCapitalNeededBrl: number;
}

export function getPresetFinancialScenarios(
  base: FinancialScenarioInput,
): FinancialScenarioComparisonRow[] {
  const baseConversionPct = Math.max(0, Math.min(30, Number(base.hypotheticalConversionPct ?? 0)));
  const baseNetArpuBrl = Math.max(0, Number(base.hypotheticalNetArpuBrl ?? 16.9));

  const configs: Array<{
    preset: ScenarioPresetId;
    label: string;
    growthMult: number;
    mktMult: number;
    opsMult: number;
    convMult: number;
  }> = [
    {
      preset: 'conservador',
      label: 'Conservador',
      growthMult: 0.55,
      mktMult: 0.5,
      opsMult: 0.85,
      convMult: 0.7,
    },
    {
      preset: 'moderado',
      label: 'Moderado',
      growthMult: 1.0,
      mktMult: 1.0,
      opsMult: 1.0,
      convMult: 1.0,
    },
    {
      preset: 'otimista',
      label: 'Otimista',
      growthMult: 1.65,
      mktMult: 1.9,
      opsMult: 1.25,
      convMult: 1.35,
    },
    {
      preset: 'personalizado',
      label: 'Personalizado (Atual)',
      growthMult: 1.0,
      mktMult: 1.0,
      opsMult: 1.0,
      convMult: 1.0,
    },
  ];

  return configs.map((cfg) => {
    const fixedMonthly =
      cfg.preset === 'personalizado'
        ? base.monthlyHostingToolsBrl + base.monthlyMarketingBrl + base.monthlyLegalOpsBrl
        : base.monthlyHostingToolsBrl * cfg.opsMult +
          base.monthlyMarketingBrl * cfg.mktMult +
          base.monthlyLegalOpsBrl * cfg.opsMult;

    const growth = runGrowthInfraSimulation({
      ...base.growthAssumptions,
      monthlyGrowthRatePct:
        cfg.preset === 'personalizado'
          ? base.growthAssumptions.monthlyGrowthRatePct
          : Number((base.growthAssumptions.monthlyGrowthRatePct * cfg.growthMult).toFixed(1)),
      fixedMonthlyOpsCostBrl: Number(fixedMonthly.toFixed(2)),
    });

    const scenarioConvPct =
      cfg.preset === 'personalizado'
        ? baseConversionPct
        : Number((baseConversionPct * cfg.convMult).toFixed(2));

    let cumulativeCashFlow = -Math.max(0, base.oneTimeLaunchInvestmentBrl);
    let lowestCashPoint = cumulativeCashFlow;
    let breakEvenMonth: number | null = null;
    let m12SimulatedNetRevenueBrl = 0;

    for (const point of growth.timeline24m) {
      const simulatedPaying = Math.round(point.mau * (scenarioConvPct / 100));
      const simulatedNetRev = Number((simulatedPaying * baseNetArpuBrl).toFixed(2));
      if (point.month === 12) m12SimulatedNetRevenueBrl = simulatedNetRev;
      if (breakEvenMonth === null && simulatedNetRev > 0 && simulatedNetRev >= point.totalMonthlyCostBrl) {
        breakEvenMonth = point.month;
      }
      cumulativeCashFlow += simulatedNetRev - point.totalMonthlyCostBrl;
      if (cumulativeCashFlow < lowestCashPoint) {
        lowestCashPoint = cumulativeCashFlow;
      }
    }

    const m12Cum = Number(
      (
        base.oneTimeLaunchInvestmentBrl +
        growth.timeline24m.slice(0, 12).reduce((sum, p) => sum + p.totalMonthlyCostBrl, 0)
      ).toFixed(2),
    );
    const m24Cum = Number(
      (
        base.oneTimeLaunchInvestmentBrl +
        growth.timeline24m.reduce((sum, p) => sum + p.totalMonthlyCostBrl, 0)
      ).toFixed(2),
    );
    const m12Cost = growth.horizons.m12.totalMonthlyCostBrl;
    const estimatedCapitalNeededBrl = Number(Math.max(0, -lowestCashPoint).toFixed(2));

    return {
      preset: cfg.preset,
      label: cfg.label,
      m12TotalUsers: growth.horizons.m12.totalUsers,
      m12MonthlyCostBrl: m12Cost,
      m12CumulativeSpendBrl: m12Cum,
      m24MonthlyCostBrl: growth.horizons.m24.totalMonthlyCostBrl,
      m24CumulativeSpendBrl: m24Cum,
      m12BudgetSurplusBrl: Number((base.monthlyBudgetBrl - m12Cost).toFixed(2)),
      costPerMauAtM12Brl: growth.horizons.m12.costPerMauBrl,
      m12SimulatedNetRevenueBrl,
      breakEvenMonth,
      estimatedCapitalNeededBrl,
    };
  });
}

// ── 3. Simulador de Monetização Futura (Planejamento Apenas — Zero Cobrança) ─

export interface MonetizationAssumptions {
  totalActiveUsers: number;
  monthlyUserGrowthPct: number;
  premiumConversionPct: number; // e.g., 3.5%
  monthlyPlanPriceBrl: number; // e.g., 19.90
  annualPlanPriceBrl: number; // e.g., 179.90 (divided by 12 for MRR)
  annualPlanSharePct: number; // % of paying users on annual plan
  monthlyChurnPct: number; // e.g., 5%
  platformFeePct: number; // e.g., 15% Google Play Small Business or 5% Web
  enableEthicalAds: boolean;
  adRevenuePerFreeUserBrl: number; // optional ethical non-intrusive ads
  monthlyFixedExpensesBrl: number;
  monthlyInfraCostBrl: number;
  futureInvestmentsBrl?: number; // one-time planned investment before launch
}

export interface MonetizationMonthPoint {
  month: number;
  activeUsers: number;
  payingUsers: number;
  grossRevenueBrl: number;
  platformFeesBrl: number;
  netRevenueBrl: number;
  totalExpensesBrl: number;
  operatingResultBrl: number;
  cumulativeCashFlowBrl: number;
}

export interface MonetizationSimulationResult {
  classification: 'SIMULADO';
  assumptions: MonetizationAssumptions;
  payingUsersCurrent: number;
  monthlySubscribers: number;
  annualSubscribers: number;
  blendedArpuPayingBrl: number;
  grossSubscriptionRevenueBrl: number;
  grossAdRevenueBrl: number;
  grossTotalRevenueBrl: number;
  platformFeesBrl: number;
  netRevenueBrl: number;
  totalMonthlyExpensesBrl: number;
  operatingResultBrl: number;
  operatingMarginPct: number;
  netRevenuePerPayingUserBrl: number;
  breakEvenPayingUsers: number | null;
  breakEvenTotalUsers: number | null;
  breakEvenMonth: number | null;
  estimatedCapitalNeededBrl: number;
  ltvEstimatedBrl: number | null;
  projection12m: MonetizationMonthPoint[];
}

export function buildDefaultMonetizationAssumptions(realBaseline?: {
  activeUsers?: number;
  monthlyExpensesBrl?: number;
  monthlyInfraCostBrl?: number;
  futureInvestmentsBrl?: number;
}): MonetizationAssumptions {
  return {
    totalActiveUsers: Math.max(100, realBaseline?.activeUsers ?? 1000),
    monthlyUserGrowthPct: 12,
    premiumConversionPct: 3.5,
    monthlyPlanPriceBrl: 19.9,
    annualPlanPriceBrl: 179.9,
    annualPlanSharePct: 35,
    monthlyChurnPct: 5,
    platformFeePct: 15,
    enableEthicalAds: false,
    adRevenuePerFreeUserBrl: 0.45,
    monthlyFixedExpensesBrl: Math.max(0, realBaseline?.monthlyExpensesBrl ?? 450),
    monthlyInfraCostBrl: Math.max(0, realBaseline?.monthlyInfraCostBrl ?? 150),
    futureInvestmentsBrl: Math.max(0, realBaseline?.futureInvestmentsBrl ?? 1500),
  };
}

export function runMonetizationSimulation(
  input: MonetizationAssumptions,
): MonetizationSimulationResult {
  const a: MonetizationAssumptions = {
    totalActiveUsers: Math.max(1, Math.round(input.totalActiveUsers || 1)),
    monthlyUserGrowthPct: Math.max(-30, Math.min(150, Number(input.monthlyUserGrowthPct) || 0)),
    premiumConversionPct: Math.max(0, Math.min(50, Number(input.premiumConversionPct) || 0)),
    monthlyPlanPriceBrl: Math.max(0, Number(input.monthlyPlanPriceBrl) || 0),
    annualPlanPriceBrl: Math.max(0, Number(input.annualPlanPriceBrl) || 0),
    annualPlanSharePct: Math.max(0, Math.min(100, Number(input.annualPlanSharePct) || 0)),
    monthlyChurnPct: Math.max(0, Math.min(80, Number(input.monthlyChurnPct) || 0)),
    platformFeePct: Math.max(0, Math.min(50, Number(input.platformFeePct) || 0)),
    enableEthicalAds: Boolean(input.enableEthicalAds),
    adRevenuePerFreeUserBrl: Math.max(0, Number(input.adRevenuePerFreeUserBrl) || 0),
    monthlyFixedExpensesBrl: Math.max(0, Number(input.monthlyFixedExpensesBrl) || 0),
    monthlyInfraCostBrl: Math.max(0, Number(input.monthlyInfraCostBrl) || 0),
    futureInvestmentsBrl: Math.max(0, Number(input.futureInvestmentsBrl ?? 0) || 0),
  };

  const payingUsersCurrent = Math.round(a.totalActiveUsers * (a.premiumConversionPct / 100));
  const annualSubscribers = Math.round(payingUsersCurrent * (a.annualPlanSharePct / 100));
  const monthlySubscribers = Math.max(0, payingUsersCurrent - annualSubscribers);
  const annualMonthlyEq = a.annualPlanPriceBrl / 12;

  const blendedArpuPayingBrl = Number(
    (
      a.monthlyPlanPriceBrl * (1 - a.annualPlanSharePct / 100) +
      annualMonthlyEq * (a.annualPlanSharePct / 100)
    ).toFixed(2),
  );

  const grossSubscriptionRevenueBrl = Number(
    (monthlySubscribers * a.monthlyPlanPriceBrl + annualSubscribers * annualMonthlyEq).toFixed(2),
  );
  const freeUsers = Math.max(0, a.totalActiveUsers - payingUsersCurrent);
  const grossAdRevenueBrl = a.enableEthicalAds
    ? Number((freeUsers * a.adRevenuePerFreeUserBrl).toFixed(2))
    : 0;
  const grossTotalRevenueBrl = Number((grossSubscriptionRevenueBrl + grossAdRevenueBrl).toFixed(2));
  const platformFeesBrl = Number(
    (grossSubscriptionRevenueBrl * (a.platformFeePct / 100)).toFixed(2),
  );
  const netRevenueBrl = Number((grossTotalRevenueBrl - platformFeesBrl).toFixed(2));
  const totalMonthlyExpensesBrl = Number(
    (a.monthlyFixedExpensesBrl + a.monthlyInfraCostBrl).toFixed(2),
  );
  const operatingResultBrl = Number((netRevenueBrl - totalMonthlyExpensesBrl).toFixed(2));
  const operatingMarginPct =
    netRevenueBrl > 0 ? Math.round((operatingResultBrl / netRevenueBrl) * 100) : -100;

  const netRevenuePerPayingUserBrl = Number(
    (blendedArpuPayingBrl * (1 - a.platformFeePct / 100)).toFixed(2),
  );
  const breakEvenPayingUsers =
    netRevenuePerPayingUserBrl > 0
      ? Math.ceil(totalMonthlyExpensesBrl / netRevenuePerPayingUserBrl)
      : null;
  const breakEvenTotalUsers =
    breakEvenPayingUsers !== null && a.premiumConversionPct > 0
      ? Math.ceil(breakEvenPayingUsers / (a.premiumConversionPct / 100))
      : null;
  const ltvEstimatedBrl =
    a.monthlyChurnPct > 0 && netRevenuePerPayingUserBrl > 0
      ? Number((netRevenuePerPayingUserBrl / (a.monthlyChurnPct / 100)).toFixed(2))
      : null;

  // 12-month trajectory with growth + churn retention dynamics + cumulative capital needed
  const projection12m: MonetizationMonthPoint[] = [];
  let runningActive = a.totalActiveUsers;
  let runningPaying = payingUsersCurrent;
  let cumulativeCashFlow = -(a.futureInvestmentsBrl ?? 0);
  let lowestCashPoint = cumulativeCashFlow;
  let breakEvenMonth: number | null = null;

  for (let month = 1; month <= 12; month++) {
    if (month > 1) {
      const nextActive = Math.max(
        1,
        Math.round(runningActive * (1 + a.monthlyUserGrowthPct / 100)),
      );
      const newUsers = Math.max(0, nextActive - runningActive);
      const retainedPaying = runningPaying * (1 - a.monthlyChurnPct / 100);
      const newlyConverted = newUsers * (a.premiumConversionPct / 100);
      const targetPayingCap = nextActive * (a.premiumConversionPct / 100);
      runningActive = nextActive;
      runningPaying = Math.max(
        0,
        Math.round(
          Math.min(
            targetPayingCap,
            retainedPaying + newlyConverted + (targetPayingCap - retainedPaying) * 0.2,
          ),
        ),
      );
    }
    const grossSub = runningPaying * blendedArpuPayingBrl;
    const grossAds = a.enableEthicalAds
      ? Math.max(0, runningActive - runningPaying) * a.adRevenuePerFreeUserBrl
      : 0;
    const grossRev = Number((grossSub + grossAds).toFixed(2));
    const fees = Number((grossSub * (a.platformFeePct / 100)).toFixed(2));
    const netRev = Number((grossRev - fees).toFixed(2));
    const scaledInfra =
      a.totalActiveUsers > 0
        ? a.monthlyInfraCostBrl * Math.max(1, runningActive / a.totalActiveUsers)
        : a.monthlyInfraCostBrl;
    const expenses = Number((a.monthlyFixedExpensesBrl + scaledInfra).toFixed(2));
    const operatingResult = Number((netRev - expenses).toFixed(2));
    cumulativeCashFlow = Number((cumulativeCashFlow + operatingResult).toFixed(2));
    if (cumulativeCashFlow < lowestCashPoint) lowestCashPoint = cumulativeCashFlow;
    if (breakEvenMonth === null && operatingResult >= 0 && netRev > 0) {
      breakEvenMonth = month;
    }

    projection12m.push({
      month,
      activeUsers: runningActive,
      payingUsers: runningPaying,
      grossRevenueBrl: grossRev,
      platformFeesBrl: fees,
      netRevenueBrl: netRev,
      totalExpensesBrl: expenses,
      operatingResultBrl: operatingResult,
      cumulativeCashFlowBrl: cumulativeCashFlow,
    });
  }

  const estimatedCapitalNeededBrl = Number(Math.max(0, -lowestCashPoint).toFixed(2));

  return {
    classification: 'SIMULADO',
    assumptions: a,
    payingUsersCurrent,
    monthlySubscribers,
    annualSubscribers,
    blendedArpuPayingBrl,
    grossSubscriptionRevenueBrl,
    grossAdRevenueBrl,
    grossTotalRevenueBrl,
    platformFeesBrl,
    netRevenueBrl,
    totalMonthlyExpensesBrl,
    operatingResultBrl,
    operatingMarginPct,
    netRevenuePerPayingUserBrl,
    breakEvenPayingUsers,
    breakEvenTotalUsers,
    breakEvenMonth,
    estimatedCapitalNeededBrl,
    ltvEstimatedBrl,
    projection12m,
  };
}

// ── Saved Simulation Record (Firestore `/admin_simulations`) ─────────────────

export interface SavedAdminSimulation {
  id: string;
  name: string;
  kind: SimulationKind;
  scenarioPreset: ScenarioPresetId;
  notes: string;
  assumptionsJson: string;
  summaryJson: string;
  headlineMetric: string;
  createdAtIso: string;
  createdByUid: string;
}
