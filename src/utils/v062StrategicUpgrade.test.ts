import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANALYTICS_SCHEMA_VERSION,
  aggregateAnalyticsByPeriod,
  AnalyticsUserDailyDoc,
  computeExecutiveAnalyticsSnapshot,
  createEmptyModuleCounters,
  MIN_SIGNIFICANT_COHORT_SAMPLE,
  shouldDeduplicateAnalyticsEvent,
} from './analyticsAggregation';
import { evaluateDataReliability } from './adminDataReliability';
import {
  APP_CHECK_RECAPTCHA_GUIDE_STEPS,
  buildTechnicalHealthSnapshot,
} from './adminIntelligence';
import {
  AdminExpenseItem,
  computeFinanceSummary,
  DEFAULT_FINANCE_BUDGET_CONFIG,
} from './adminFinance';
import {
  buildDefaultGrowthInfraAssumptions,
  buildDefaultMonetizationAssumptions,
  getPresetFinancialScenarios,
  runGrowthInfraSimulation,
  runMonetizationSimulation,
} from './adminSimulators';
import {
  canMarkTaskCompleted,
  computeRoadmapSummary,
  DEFAULT_TEVOK_ROADMAP_TASKS,
  normalizeRoadmapPriority,
  ROADMAP_PRIORITY_ORDER,
} from './adminRoadmap';
import {
  ADMIN_REPORT_CATALOG,
  buildAdminReportDataset,
  buildReportXlsxBytes,
} from './adminExports';
import { buildChatGptAnalysisPackage } from './chatgptExportPackage';
import { DEFAULT_PUBLIC_APP_CONFIG } from '../services/adminConfigService';

function makeDoc(
  dateKey: string,
  ownerUid: string,
  modules: Partial<
    Record<
      string,
      {
        opens?: number;
        starts?: number;
        completes?: number;
        pairedCompletes?: number;
        unpairedCompletes?: number;
        abandons?: number;
        returns?: number;
      }
    >
  >,
  schemaVersion?: 1 | 2,
): AnalyticsUserDailyDoc {
  const mapped: AnalyticsUserDailyDoc['modules'] = {};
  for (const [id, c] of Object.entries(modules)) {
    if (!c) continue;
    mapped[id] = {
      ...createEmptyModuleCounters(),
      opens: c.opens ?? 1,
      starts: c.starts ?? 0,
      completes: c.completes ?? 0,
      pairedCompletes: c.pairedCompletes,
      unpairedCompletes: c.unpairedCompletes,
      abandons: c.abandons ?? 0,
      returns: c.returns ?? 0,
    };
  }
  return {
    docId: `${dateKey}_${ownerUid}`,
    dateKey,
    ownerUid,
    schemaVersion,
    modules: mapped,
    updatedAtIso: `${dateKey}T12:00:00.000Z`,
  };
}

test('1. Legacy 8 starts vs 52 completes is NEVER clamped to 100% and flags INCONSISTENTE explicitly', () => {
  assert.equal(ANALYTICS_SCHEMA_VERSION, 2);
  const legacyRows: AnalyticsUserDailyDoc[] = [
    makeDoc('2026-12-28', 'u_legacy', {
      biblia: { opens: 20, starts: 8, completes: 52 },
    }), // no schemaVersion -> legacy v1
  ];

  const summary = aggregateAnalyticsByPeriod(legacyRows, '30d', '2026-12-30');
  assert.equal(summary.legacyRowsCount, 1);
  assert.equal(summary.v2RowsCount, 0);
  assert.equal(summary.totalStarts, 8);
  assert.equal(summary.totalCompletes, 52);
  assert.equal(summary.rawCompletionRatePct, 650);
  assert.equal(summary.hasCompletionInconsistency, true);

  const bibleRow = summary.modules.find((m) => m.moduleId === 'biblia');
  assert.ok(bibleRow);
  assert.equal(bibleRow.rawCompletionRatePct, 650);
  assert.equal(bibleRow.hasCompletionInconsistency, true);
  assert.equal(bibleRow.unpairedCompletes, 44);
});

test('2. Canonical v2 paired activity_started -> activity_completed yields exact rate with zero inconsistency', () => {
  const v2Rows: AnalyticsUserDailyDoc[] = [
    makeDoc(
      '2026-12-29',
      'u_v2',
      {
        escola_nt: { opens: 5, starts: 4, completes: 3, pairedCompletes: 3, unpairedCompletes: 0, abandons: 1 },
      },
      2,
    ),
  ];

  const summary = aggregateAnalyticsByPeriod(v2Rows, '30d', '2026-12-30');
  assert.equal(summary.v2RowsCount, 1);
  assert.equal(summary.legacyRowsCount, 0);
  assert.equal(summary.hasCompletionInconsistency, false);
  assert.equal(summary.rawCompletionRatePct, 75);
  assert.equal(summary.pairedCompletionRatePct, 75);
  assert.equal(summary.totalAbandons, 1);
  assert.equal(summary.legacyComparisonWarning, undefined);
});

test('3. Event deduplication blocks rapid duplicate events and permits distinct activities', () => {
  const map = new Map<string, number>();
  const t0 = 1_700_000_000_000;
  assert.equal(shouldDeduplicateAnalyticsEvent(map, 'activity_started:escola_nt:nt-mt-1', t0, 2_000), false);
  assert.equal(shouldDeduplicateAnalyticsEvent(map, 'activity_started:escola_nt:nt-mt-1', t0 + 500, 2_000), true);
  assert.equal(shouldDeduplicateAnalyticsEvent(map, 'activity_started:escola_nt:nt-mt-2', t0 + 500, 2_000), false);
});

test('4. Mixing legacy v1 and v2 docs preserves v1 intact and emits non-comparability warning', () => {
  const mixed: AnalyticsUserDailyDoc[] = [
    makeDoc('2026-12-25', 'u1', { biblia: { opens: 2, starts: 1, completes: 5 } }),
    makeDoc('2026-12-30', 'u1', { biblia: { opens: 2, starts: 2, completes: 2, pairedCompletes: 2, unpairedCompletes: 0 } }, 2),
  ];
  const snapshotBefore = JSON.stringify(mixed[0]);
  const summary = aggregateAnalyticsByPeriod(mixed, '30d', '2026-12-30');
  assert.equal(JSON.stringify(mixed[0]), snapshotBefore); // zero silent mutation
  assert.equal(summary.legacyRowsCount, 1);
  assert.equal(summary.v2RowsCount, 1);
  assert.ok(summary.legacyComparisonWarning && summary.legacyComparisonWarning.length > 20);
});

test('5. Cohort retention D1/D7/D30 enforces temporal eligibility + MIN_SIGNIFICANT_COHORT_SAMPLE = 5 guard', () => {
  assert.equal(MIN_SIGNIFICANT_COHORT_SAMPLE, 5);
  const ref = '2026-12-30';

  // Case A: 0 eligible -> "Dados insuficientes" (INDISPONIVEL)
  const zeroRows = [makeDoc('2026-12-30', 'u_today', { biblia: { opens: 1, starts: 1, completes: 1 } }, 2)];
  const zeroExec = computeExecutiveAnalyticsSnapshot({
    rows: zeroRows,
    analyticsOverview: aggregateAnalyticsByPeriod(zeroRows, '30d', ref),
    users: [],
    leaderboard: [],
    errors: [],
    referenceDateKey: ref,
  });
  assert.equal(zeroExec.retentionD1.eligibleUsers, 0);
  assert.equal(zeroExec.retentionD1.displayValue, 'Dados insuficientes');
  assert.equal(zeroExec.retentionD1.classification, 'INDISPONIVEL');

  // Case B: 1 eligible retained -> NEVER bare "100%", must be 'limitado' with reduced sample notice
  const oneRows = [
    makeDoc('2026-12-28', 'u1', { biblia: { opens: 1, starts: 1, completes: 1 } }, 2),
    makeDoc('2026-12-29', 'u1', { biblia: { opens: 1, starts: 1, completes: 1 } }, 2),
  ];
  const oneExec = computeExecutiveAnalyticsSnapshot({
    rows: oneRows,
    analyticsOverview: aggregateAnalyticsByPeriod(oneRows, '30d', ref),
    users: [],
    leaderboard: [],
    errors: [],
    referenceDateKey: ref,
  });
  assert.equal(oneExec.retentionD1.eligibleUsers, 1);
  assert.equal(oneExec.retentionD1.retainedUsers, 1);
  assert.equal(oneExec.retentionD1.reliabilityStatus, 'limitado');
  assert.equal(oneExec.retentionD1.isStatisticallyLimited, true);
  assert.notEqual(oneExec.retentionD1.displayValue, '100%');
  assert.ok(oneExec.retentionD1.displayValue.includes('1/1'));
  assert.ok(oneExec.retentionD1.displayValue.toLowerCase().includes('amostra reduzida'));

  // Case C: 5 eligible (4 retained) -> 'confiavel' and clean "80%"
  const fiveRows: AnalyticsUserDailyDoc[] = [];
  for (let i = 1; i <= 5; i++) {
    fiveRows.push(makeDoc('2026-12-20', `u${i}`, { biblia: { opens: 2, starts: 2, completes: 2 } }, 2));
    if (i <= 4) {
      fiveRows.push(makeDoc('2026-12-21', `u${i}`, { biblia: { opens: 1, starts: 1, completes: 1 } }, 2));
    }
  }
  const fiveExec = computeExecutiveAnalyticsSnapshot({
    rows: fiveRows,
    analyticsOverview: aggregateAnalyticsByPeriod(fiveRows, '30d', ref),
    users: [],
    leaderboard: [],
    errors: [],
    referenceDateKey: ref,
  });
  assert.equal(fiveExec.retentionD1.eligibleUsers, 5);
  assert.equal(fiveExec.retentionD1.retainedUsers, 4);
  assert.equal(fiveExec.retentionD1.reliabilityStatus, 'confiavel');
  assert.equal(fiveExec.retentionD1.isStatisticallyLimited, false);
  assert.equal(fiveExec.retentionD1.displayValue, '80%');
  assert.equal(fiveExec.recurringUsersInPeriod, 4);
  assert.ok(fiveExec.moduleRetention.length >= 1);
});

test('6. Data Reliability engine evaluates all 7 dimensions and Infra Audit returns 7-column table + 4 free App Check steps', () => {
  const ref = '2026-12-30';
  const inconsistentRows = [makeDoc('2026-12-28', 'u1', { biblia: { opens: 10, starts: 8, completes: 52 } })];
  const overview = aggregateAnalyticsByPeriod(inconsistentRows, '30d', ref);
  const exec = computeExecutiveAnalyticsSnapshot({
    rows: inconsistentRows,
    analyticsOverview: overview,
    users: [],
    leaderboard: [],
    errors: [],
    referenceDateKey: ref,
  });

  const rel = evaluateDataReliability({
    rows: inconsistentRows,
    analyticsOverview: overview,
    executiveSnapshot: exec,
    appCheckConfigured: false,
    nowIso: '2026-12-30T12:00:00.000Z',
  });

  assert.equal(rel.dimensions.length, 7);
  assert.equal(rel.overallStatus, 'inconsistente');
  assert.ok(rel.inconsistentRecordsCount >= 1);
  assert.ok(rel.dimensions.some((d) => d.id === 'event_integrity' && d.status === 'inconsistente'));
  assert.ok(rel.dimensions.some((d) => d.id === 'metric_consistency' && d.status === 'inconsistente'));

  const health = buildTechnicalHealthSnapshot({
    projectId: 'tevok-test',
    databaseId: '(default)',
    appCheckStatus: 'awaiting-site-key',
    firebaseConnected: true,
    sessionTelemetry: {
      startedAtIso: '2026-12-30T10:00:00.000Z',
      reads: 5,
      writes: 1,
      deletes: 0,
      errors: 0,
      lastOpAtIso: '2026-12-30T10:01:00.000Z',
      byModule: {},
    },
    persistentErrorsTotal: 0,
    sessionErrorsCount: 0,
    sessionWarningsCount: 0,
    syncErrorCount: 0,
    authErrorCount: 0,
    nowIso: '2026-12-30T10:01:00.000Z',
  });
  assert.ok(health.infrastructureAuditTable.length >= 9);
  const fnRow = health.infrastructureAuditTable.find((r) => r.id === 'infra_cloud_functions');
  assert.ok(fnRow);
  assert.equal(fnRow.realState, 'scaffold_local');
  assert.ok(fnRow.realStateLabel.toLowerCase().includes('não ativo'));
  assert.equal(APP_CHECK_RECAPTCHA_GUIDE_STEPS.length, 4);
});

test('7. Finance 7-category summary never displays unconfirmed R$ 0 as REAL, and accepts explicit confirmation', () => {
  // Unconfirmed empty state -> INDISPONIVEL ("Não informado / sem confirmação")
  const unconfirmed = computeFinanceSummary({
    expenses: [],
    budgetConfig: DEFAULT_FINANCE_BUDGET_CONFIG,
    activeUsersMau: 10,
    referenceDateIso: '2026-12-30T12:00:00.000Z',
  });
  assert.equal(unconfirmed.sevenCategories.length, 7);
  const paidCat = unconfirmed.sevenCategories.find((c) => c.id === 'paid_expenses')!;
  const revCat = unconfirmed.sevenCategories.find((c) => c.id === 'received_revenues')!;
  assert.equal(paidCat.classification, 'INDISPONIVEL');
  assert.ok(paidCat.displayValue.toLowerCase().includes('não informado'));
  assert.equal(revCat.classification, 'INDISPONIVEL');

  // Explicitly confirmed R$ 0,00 -> REAL
  const confirmed = computeFinanceSummary({
    expenses: [],
    budgetConfig: {
      ...DEFAULT_FINANCE_BUDGET_CONFIG,
      noExpensesConfirmed: true,
      noRevenueConfirmed: true,
      recordsVerifiedUpToIso: '2026-12-30',
    },
    activeUsersMau: 10,
    referenceDateIso: '2026-12-30T12:00:00.000Z',
  });
  const paidConfirmed = confirmed.sevenCategories.find((c) => c.id === 'paid_expenses')!;
  const revConfirmed = confirmed.sevenCategories.find((c) => c.id === 'received_revenues')!;
  assert.equal(paidConfirmed.classification, 'REAL');
  assert.equal(paidConfirmed.amountBrl, 0);
  assert.equal(revConfirmed.classification, 'REAL');
  assert.equal(revConfirmed.amountBrl, 0);

  // EntryKind separation: despesa vs investimento vs receita
  const entries: AdminExpenseItem[] = [
    {
      id: 'd1',
      title: 'Hospedagem',
      entryKind: 'despesa',
      category: 'infraestrutura',
      amount: 100,
      currency: 'BRL',
      dateIso: '2026-12-10',
      periodicity: 'mensal',
      status: 'pago',
      notes: '',
      createdAtIso: '2026-12-10T00:00:00.000Z',
      updatedAtIso: '2026-12-10T00:00:00.000Z',
      createdByUid: 'admin',
    },
    {
      id: 'i1',
      title: 'Play Console',
      entryKind: 'investimento',
      category: 'publicacao_lojas',
      amount: 25,
      currency: 'USD',
      dateIso: '2026-12-15',
      periodicity: 'pontual',
      status: 'planejado',
      notes: '',
      createdAtIso: '2026-12-15T00:00:00.000Z',
      updatedAtIso: '2026-12-15T00:00:00.000Z',
      createdByUid: 'admin',
    },
    {
      id: 'r1',
      title: 'Apoio voluntário',
      entryKind: 'receita',
      category: 'outros',
      amount: 250,
      currency: 'BRL',
      dateIso: '2026-12-20',
      periodicity: 'pontual',
      status: 'pago',
      notes: '',
      createdAtIso: '2026-12-20T00:00:00.000Z',
      updatedAtIso: '2026-12-20T00:00:00.000Z',
      createdByUid: 'admin',
    },
  ];
  const mixedSummary = computeFinanceSummary({
    expenses: entries,
    budgetConfig: { ...DEFAULT_FINANCE_BUDGET_CONFIG, monthlyBudgetBrl: 400, usdToBrlRate: 6 },
    activeUsersMau: 20,
    referenceDateIso: '2026-12-30T12:00:00.000Z',
  });
  assert.equal(mixedSummary.paidCurrentMonthBrl, 100);
  assert.equal(mixedSummary.plannedInvestmentsBrl, 150); // 25 USD * 6
  assert.equal(mixedSummary.receivedRevenuesBrl, 250);
  assert.equal(mixedSummary.budgetRemainingCurrentMonthBrl, 300); // 400 - 100
});

test('8. Financial Simulators expose Conservador, Moderado, Otimista (+ Personalizado) with break-even and capital needed', () => {
  const baseGrowth = buildDefaultGrowthInfraAssumptions({ usersCount: 200 });
  const scenarios = getPresetFinancialScenarios({
    preset: 'moderado',
    monthlyBudgetBrl: 1000,
    monthlyHostingToolsBrl: 120,
    monthlyMarketingBrl: 300,
    monthlyLegalOpsBrl: 150,
    oneTimeLaunchInvestmentBrl: 500,
    hypotheticalConversionPct: 3,
    hypotheticalNetArpuBrl: 16.9,
    growthAssumptions: baseGrowth,
  });
  assert.equal(scenarios.length, 4);
  const presets = scenarios.map((s) => s.preset);
  assert.deepEqual(presets, ['conservador', 'moderado', 'otimista', 'personalizado']);
  for (const s of scenarios) {
    assert.ok(typeof s.estimatedCapitalNeededBrl === 'number' && s.estimatedCapitalNeededBrl >= 0);
    assert.ok(s.breakEvenMonth === null || s.breakEvenMonth >= 1);
  }
});

test('9. Roadmap uses P0-P4 priorities, maps legacy priorities, and hard-blocks concluida without validationEvidence', () => {
  assert.deepEqual([...ROADMAP_PRIORITY_ORDER], ['P0', 'P1', 'P2', 'P3', 'P4']);
  assert.equal(normalizeRoadmapPriority('critica'), 'P0');
  assert.equal(normalizeRoadmapPriority('alta'), 'P1');
  assert.equal(normalizeRoadmapPriority('media'), 'P2');
  assert.equal(normalizeRoadmapPriority('baixa'), 'P4');
  assert.equal(normalizeRoadmapPriority('P3'), 'P3');

  // Hard governance guard
  assert.equal(canMarkTaskCompleted({ validationEvidence: '' }).ok, false);
  assert.equal(canMarkTaskCompleted({ validationEvidence: 'ok' }).ok, false);
  assert.equal(
    canMarkTaskCompleted({ validationEvidence: 'Validado em produção via Firebase Console 30/12/2026' }).ok,
    true,
  );

  const summary = computeRoadmapSummary(DEFAULT_TEVOK_ROADMAP_TASKS);
  assert.equal(summary.byPriority.length, 5);
  assert.ok(summary.byPriority.some((p) => p.priority === 'P0' && p.total >= 1));
});

test('10. Auditable exports deliver 24 reports, XLSX Auditoria_Calculos sheet, and updated ChatGPT .zip', () => {
  assert.equal(ADMIN_REPORT_CATALOG.length, 24);
  assert.ok(ADMIN_REPORT_CATALOG.some((r) => r.id === 'confiabilidade_dados'));
  assert.ok(ADMIN_REPORT_CATALOG.some((r) => r.id === 'seguranca_governanca'));

  const ref = '2026-12-30';
  const rows = [makeDoc('2026-12-30', 'u1', { biblia: { opens: 2, starts: 2, completes: 2, pairedCompletes: 2 } }, 2)];
  const analyticsSummary = aggregateAnalyticsByPeriod(rows, '30d', ref);
  const executiveSnapshot = computeExecutiveAnalyticsSnapshot({
    rows,
    analyticsOverview: analyticsSummary,
    users: [],
    leaderboard: [],
    errors: [],
    referenceDateKey: ref,
  });
  const dataReliability = evaluateDataReliability({
    rows,
    analyticsOverview: analyticsSummary,
    executiveSnapshot,
    appCheckConfigured: false,
    nowIso: '2026-12-30T12:00:00.000Z',
  });
  const technicalHealth = buildTechnicalHealthSnapshot({
    projectId: 'tevok-test',
    databaseId: '(default)',
    appCheckStatus: 'awaiting-site-key',
    firebaseConnected: true,
    sessionTelemetry: {
      startedAtIso: '2026-12-30T10:00:00.000Z',
      reads: 4,
      writes: 1,
      deletes: 0,
      errors: 0,
      lastOpAtIso: '2026-12-30T10:01:00.000Z',
      byModule: {},
    },
    persistentErrorsTotal: 0,
    sessionErrorsCount: 0,
    sessionWarningsCount: 0,
    syncErrorCount: 0,
    authErrorCount: 0,
    nowIso: '2026-12-30T10:01:00.000Z',
  });
  const financeSummary = computeFinanceSummary({
    expenses: [],
    budgetConfig: DEFAULT_FINANCE_BUDGET_CONFIG,
    activeUsersMau: 1,
    referenceDateIso: '2026-12-30T12:00:00.000Z',
  });
  const growthSimulation = runGrowthInfraSimulation(buildDefaultGrowthInfraAssumptions({ usersCount: 10 }));
  const monetizationSimulation = runMonetizationSimulation(buildDefaultMonetizationAssumptions({ activeUsers: 10 }));
  const roadmapSummary = computeRoadmapSummary(DEFAULT_TEVOK_ROADMAP_TASKS);

  const relDataset = buildAdminReportDataset({
    reportType: 'confiabilidade_dados',
    period: '30d',
    detailLevel: 'padrao',
    analyticsSummary,
    executiveSnapshot,
    dataReliability,
    technicalHealth,
    financeSummary,
    expenses: [],
    growthSimulation,
    monetizationSimulation,
    savedSimulations: [],
    roadmapTasks: DEFAULT_TEVOK_ROADMAP_TASKS,
    roadmapSummary,
    users: [],
    leaderboardEntries: [],
    appConfig: DEFAULT_PUBLIC_APP_CONFIG,
    sessionLogs: [],
    persistentErrors: [],
    auditLogs: [],
  });
  const xlsxBytes = buildReportXlsxBytes(relDataset);
  const xlsxText = new TextDecoder('utf-8').decode(xlsxBytes);
  assert.ok(xlsxText.includes('Auditoria_Calculos'), 'XLSX export must include Auditoria_Calculos sheet');

  const bundle = buildChatGptAnalysisPackage({
    generatedAtIso: '2026-12-30T12:00:00.000Z',
    periodLabel: 'Últimos 30 dias',
    analyticsSummary,
    executiveSnapshot,
    dataReliability,
    technicalHealth,
    financeSummary,
    expenses: [],
    growthSimulation,
    monetizationSimulation,
    selectedSimulations: [],
    roadmapTasks: DEFAULT_TEVOK_ROADMAP_TASKS,
    roadmapSummary,
  });
  const workbookFile = bundle.files.find((f) => f.path === '02_planilha_completa_tevok.xlsx')!;
  const wbText = new TextDecoder('utf-8').decode(workbookFile.bytes);
  assert.ok(wbText.includes('Confiabilidade_Dados'));
  assert.ok(wbText.includes('Infra_Auditoria_7Col'));
  assert.ok(wbText.includes('Financeiro_7_Categorias'));
});
