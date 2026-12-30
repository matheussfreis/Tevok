import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateAnalyticsByPeriod,
  AnalyticsUserDailyDoc,
  computeExecutiveAnalyticsSnapshot,
  createEmptyModuleCounters,
} from './analyticsAggregation';
import { buildTechnicalHealthSnapshot } from './adminIntelligence';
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
  SavedAdminSimulation,
} from './adminSimulators';
import {
  computeRoadmapSummary,
  DEFAULT_TEVOK_ROADMAP_TASKS,
  ROADMAP_CATEGORY_LABELS,
} from './adminRoadmap';
import {
  ADMIN_REPORT_CATALOG,
  buildAdminReportDataset,
  buildReportJsonString,
} from './adminExports';
import { buildChatGptAnalysisPackage } from './chatgptExportPackage';
import {
  ADMIN_ROLE_DEFINITIONS,
  hasAdminPermission,
} from '../services/adminAccess';
import { DEFAULT_PUBLIC_APP_CONFIG } from '../services/adminConfigService';

function makeDailyDoc(
  dateKey: string,
  ownerUid: string,
  modules: Partial<Record<string, { opens?: number; starts?: number; completes?: number }>>,
): AnalyticsUserDailyDoc {
  const mapped: AnalyticsUserDailyDoc['modules'] = {};
  for (const [id, c] of Object.entries(modules)) {
    if (!c) continue;
    mapped[id] = {
      ...createEmptyModuleCounters(),
      opens: c.opens ?? 1,
      starts: c.starts ?? 1,
      completes: c.completes ?? 0,
    };
  }
  return {
    docId: `${dateKey}_${ownerUid}`,
    dateKey,
    ownerUid,
    modules: mapped,
    updatedAtIso: `${dateKey}T12:00:00.000Z`,
  };
}

test('Executive Analytics computes 12m/custom periods, DAU/WAU/MAU, D1/D7/D30 cohort retention, and reactivation honestly', () => {
  const ref = '2026-12-30';
  const rows: AnalyticsUserDailyDoc[] = [
    // u1: first seen 2026-11-20, returns D1 (11-21), D7 (11-27), D30 (12-20), and active today (12-30)
    makeDailyDoc('2026-11-20', 'u1', { biblia: { opens: 2, starts: 1, completes: 1 } }),
    makeDailyDoc('2026-11-21', 'u1', { formacao_crista: { opens: 1, starts: 1, completes: 1 } }),
    makeDailyDoc('2026-11-27', 'u1', { tarefas_diarias: { opens: 1, starts: 1, completes: 1 } }),
    makeDailyDoc('2026-12-20', 'u1', { quizzes: { opens: 2, starts: 2, completes: 1 } }),
    makeDailyDoc('2026-12-30', 'u1', { escola_nt: { opens: 1, starts: 1, completes: 1 } }),
    // u2: first seen 2026-10-01, absent for >14 days before window, reactivated 2026-12-29
    makeDailyDoc('2026-10-01', 'u2', { biblia: { opens: 1, starts: 1, completes: 0 } }),
    makeDailyDoc('2026-12-29', 'u2', { colecionaveis: { opens: 3, starts: 1, completes: 1 } }),
    // u3: first seen today 2026-12-30 (not eligible for D1/D7/D30 yet)
    makeDailyDoc('2026-12-30', 'u3', { biblia: { opens: 1, starts: 0, completes: 0 } }),
  ];

  const customOverview = aggregateAnalyticsByPeriod(rows, 'custom', ref, {
    startDateKey: '2026-12-01',
    endDateKey: '2026-12-30',
  });
  assert.equal(customOverview.period, 'custom');
  assert.equal(customOverview.activeUsers, 3);

  const overview12m = aggregateAnalyticsByPeriod(rows, '12m', ref);
  assert.equal(overview12m.period, '12m');
  assert.equal(overview12m.activeUsers, 3);

  const exec = computeExecutiveAnalyticsSnapshot({
    rows,
    analyticsOverview: customOverview,
    users: [
      { uid: 'u1', accountStatus: 'active', activeProfileSlot: 'slot_1', createdAtIso: '2026-11-20T10:00:00.000Z' },
      { uid: 'u2', accountStatus: 'active', activeProfileSlot: 'slot_1', createdAtIso: '2026-10-01T10:00:00.000Z' },
      { uid: 'u3', accountStatus: 'active', activeProfileSlot: 'slot_1', createdAtIso: '2026-12-30T08:00:00.000Z' },
    ],
    leaderboard: [
      { xp: 4000, rankTitle: 'Bronze IV', achievementsCount: 12, completedLessonsCount: 8, streakDays: 5 },
      { xp: 20000, rankTitle: 'Ouro IV', achievementsCount: 30, completedLessonsCount: 45, streakDays: 14 },
    ],
    errors: [],
    referenceDateKey: ref,
  });

  assert.equal(exec.dau, 2); // u1 + u3 on 2026-12-30
  assert.equal(exec.wau, 3); // u1, u2, u3 within last 7d
  assert.equal(exec.mau, 3);
  assert.equal(exec.newSignupsInPeriod, 1); // u3 created in Dec
  assert.equal(exec.retentionD1.classification, 'REAL');
  assert.equal(exec.retentionD1.eligibleUsers, 2); // u1 and u2
  assert.equal(exec.retentionD1.retainedUsers, 1); // u1
  assert.equal(exec.retentionD1.ratePercent, 50);
  assert.equal(exec.retentionD7.ratePercent, 50);
  assert.equal(exec.retentionD30.ratePercent, 50);
  assert.equal(exec.reactivatedUsers, 1); // u2 absent >14d before 2026-12-01, active 2026-12-29
  assert.equal(exec.reactivationClassification, 'REAL');
  assert.equal(exec.averageLeaderboardXp, 12000);
  assert.ok(exec.kpis.length >= 8);

  // Empty history must honestly report INDISPONIVEL for retention and reactivation
  const emptyOverview = aggregateAnalyticsByPeriod([], '30d', ref);
  const emptyExec = computeExecutiveAnalyticsSnapshot({
    rows: [],
    analyticsOverview: emptyOverview,
    users: [],
    leaderboard: [],
    errors: [],
    referenceDateKey: ref,
  });
  assert.equal(emptyExec.retentionD1.classification, 'INDISPONIVEL');
  assert.equal(emptyExec.retentionD1.ratePercent, null);
  assert.equal(emptyExec.reactivationClassification, 'INDISPONIVEL');
  assert.equal(emptyExec.reactivatedUsers, null);
});

test('Technical Health strictly separates app-collected telemetry from official Cloud Billing/Monitoring gaps', () => {
  const health = buildTechnicalHealthSnapshot({
    projectId: 'tevok-test',
    databaseId: '(default)',
    appCheckStatus: 'awaiting-site-key',
    firebaseConnected: true,
    sessionTelemetry: {
      startedAtIso: '2026-12-30T10:00:00.000Z',
      reads: 42,
      writes: 5,
      deletes: 1,
      errors: 0,
      lastOpAtIso: '2026-12-30T10:05:00.000Z',
      byModule: { admin_logs: { reads: 20, writes: 1, deletes: 0 } },
    },
    persistentErrorsTotal: 0,
    sessionErrorsCount: 0,
    sessionWarningsCount: 0,
    syncErrorCount: 0,
    authErrorCount: 0,
    nowIso: '2026-12-30T10:05:00.000Z',
  });

  const cloudBilling = health.services.find((s) => s.id === 'cloud_billing_api');
  assert.ok(cloudBilling);
  assert.equal(cloudBilling.origin, 'cloud_oficial_requerido');
  assert.equal(cloudBilling.classification, 'INDISPONIVEL');

  const cloudMonitoring = health.services.find((s) => s.id === 'cloud_monitoring_api');
  assert.ok(cloudMonitoring);
  assert.equal(cloudMonitoring.classification, 'INDISPONIVEL');

  assert.equal(health.sessionTelemetry.reads, 42);
  assert.ok(health.quotaReferences.length >= 4);
  assert.ok(health.androidReadiness.length >= 4);
});

test('Finance summary separates budget from actual spend, converts USD explicitly, and marks cost/MAU INDISPONIVEL when MAU=0', () => {
  const expenses: AdminExpenseItem[] = [
    {
      id: 'e1',
      title: 'Domínio tevok.com.br',
      category: 'dominio',
      amount: 120,
      currency: 'BRL',
      dateIso: '2026-12-05',
      periodicity: 'anual',
      status: 'pago',
      notes: '',
      createdAtIso: '2026-12-05T10:00:00.000Z',
      updatedAtIso: '2026-12-05T10:00:00.000Z',
      createdByUid: 'admin1',
    },
    {
      id: 'e2',
      title: 'Vercel Pro',
      category: 'infraestrutura',
      amount: 20,
      currency: 'USD',
      dateIso: '2026-12-10',
      periodicity: 'mensal',
      status: 'pago',
      notes: '',
      createdAtIso: '2026-12-10T10:00:00.000Z',
      updatedAtIso: '2026-12-10T10:00:00.000Z',
      createdByUid: 'admin1',
    },
    {
      id: 'e3',
      title: 'Planejamento Google Play',
      category: 'publicacao_lojas',
      amount: 25,
      currency: 'USD',
      dateIso: '2026-12-20',
      periodicity: 'pontual',
      status: 'planejado',
      notes: '',
      createdAtIso: '2026-12-20T10:00:00.000Z',
      updatedAtIso: '2026-12-20T10:00:00.000Z',
      createdByUid: 'admin1',
    },
  ];

  const cfg = {
    ...DEFAULT_FINANCE_BUDGET_CONFIG,
    monthlyBudgetBrl: 500,
    usdToBrlRate: 5.5,
  };

  const summaryWithUsers = computeFinanceSummary({
    expenses,
    budgetConfig: cfg,
    activeUsersMau: 100,
    referenceDateIso: '2026-12-30T12:00:00.000Z',
  });

  // Paid in Dec: R$ 120 + (20 * 5.5 = R$ 110) = R$ 230
  assert.equal(summaryWithUsers.paidCurrentMonthBrl, 230);
  // Planned in Dec: 25 * 5.5 = R$ 137.50 (NOT mixed into paid!)
  assert.equal(summaryWithUsers.plannedCurrentMonthBrl, 137.5);
  assert.equal(summaryWithUsers.configuredMonthlyBudgetBrl, 500);
  assert.equal(summaryWithUsers.hasUsdConvertedItems, true);
  // Monthly recurring run rate: 120/12 (10) + 110 = 120
  assert.equal(summaryWithUsers.monthlyRecurringRunRateBrl, 120);
  assert.equal(summaryWithUsers.costPerActiveUserBrl, 1.2);
  assert.equal(summaryWithUsers.costPerActiveUserClassification, 'ESTIMADO');

  // Zero MAU -> INDISPONIVEL
  const summaryZeroMau = computeFinanceSummary({
    expenses,
    budgetConfig: cfg,
    activeUsersMau: 0,
    referenceDateIso: '2026-12-30T12:00:00.000Z',
  });
  assert.equal(summaryZeroMau.costPerActiveUserBrl, null);
  assert.equal(summaryZeroMau.costPerActiveUserClassification, 'INDISPONIVEL');
});

test('Isolated Simulators compute Growth/Infra (3/6/12/24m), 4 Financial Scenarios, and Monetization Break-Even without mutating inputs', () => {
  const baseGrowth = {
    ...buildDefaultGrowthInfraAssumptions({ usersCount: 1000 }),
    monthlyGrowthRatePct: 25,
    readsPerSession: 40,
    sessionsPerActiveUserPerMonth: 15,
  };
  const growthSnapshotBefore = JSON.stringify(baseGrowth);
  const growthRes = runGrowthInfraSimulation(baseGrowth);
  assert.equal(JSON.stringify(baseGrowth), growthSnapshotBefore);
  assert.equal(growthRes.classification, 'SIMULADO');
  assert.equal(growthRes.timeline24m.length, 24);
  assert.ok(growthRes.horizons.m24.totalUsers > growthRes.horizons.m12.totalUsers);
  assert.ok(growthRes.firstBlazeMigrationMonth !== null);

  const scenarios = getPresetFinancialScenarios({
    preset: 'moderado',
    monthlyBudgetBrl: 1200,
    monthlyHostingToolsBrl: 150,
    monthlyMarketingBrl: 400,
    monthlyLegalOpsBrl: 200,
    oneTimeLaunchInvestmentBrl: 1000,
    growthAssumptions: baseGrowth,
  });
  assert.equal(scenarios.length, 4);
  assert.ok(scenarios[2].m12TotalUsers > scenarios[0].m12TotalUsers);

  const baseMon = {
    ...buildDefaultMonetizationAssumptions({
      activeUsers: 1000,
      monthlyExpensesBrl: 500,
      monthlyInfraCostBrl: 350,
    }),
    premiumConversionPct: 5,
    monthlyPlanPriceBrl: 20,
    annualPlanPriceBrl: 200,
    annualPlanSharePct: 0,
    platformFeePct: 15,
  };
  const monRes = runMonetizationSimulation(baseMon);
  assert.equal(monRes.classification, 'SIMULADO');
  assert.equal(monRes.payingUsersCurrent, 50);
  assert.equal(monRes.grossTotalRevenueBrl, 1000);
  assert.equal(monRes.platformFeesBrl, 150);
  assert.equal(monRes.netRevenueBrl, 850);
  assert.equal(monRes.operatingResultBrl, 0); // 850 net - (500 + 350) expenses = 0
  assert.equal(monRes.breakEvenPayingUsers, 50); // 850 / (20 * 0.85 = 17) = 50
});

test('Roadmap covers all 9 strategic domains and never auto-completes default tasks', () => {
  assert.equal(Object.keys(ROADMAP_CATEGORY_LABELS).length, 9);
  assert.ok(DEFAULT_TEVOK_ROADMAP_TASKS.length >= 9);
  for (const task of DEFAULT_TEVOK_ROADMAP_TASKS) {
    assert.notEqual(task.status, 'concluida', `Default task "${task.title}" must not be auto-completed`);
  }
  const summary = computeRoadmapSummary(DEFAULT_TEVOK_ROADMAP_TASKS);
  assert.equal(summary.byCategory.length, 9);
  assert.equal(summary.completedCount, 0);
  assert.equal(summary.completionPercent, 0);
});

test('All 24 reports build valid datasets and ChatGPT .zip package generates synchronized LGPD-safe bundle', () => {
  assert.equal(ADMIN_REPORT_CATALOG.length, 24);

  const ref = '2026-12-30';
  const rows = [makeDailyDoc('2026-12-30', 'u1', { biblia: { opens: 3, starts: 2, completes: 2 } })];
  const analyticsSummary = aggregateAnalyticsByPeriod(rows, '30d', ref);
  const executiveSnapshot = computeExecutiveAnalyticsSnapshot({
    rows,
    analyticsOverview: analyticsSummary,
    users: [
      {
        uid: 'uid_secret_123',
        accountStatus: 'active',
        activeProfileSlot: 'slot_1',
        createdAtIso: '2026-12-10T10:00:00.000Z',
      },
    ],
    leaderboard: [{ xp: 3000, rankTitle: 'Bronze V', achievementsCount: 5, completedLessonsCount: 4, streakDays: 3 }],
    errors: [],
    referenceDateKey: ref,
  });
  const technicalHealth = buildTechnicalHealthSnapshot({
    projectId: 'tevok-test',
    databaseId: '(default)',
    appCheckStatus: 'awaiting-site-key',
    firebaseConnected: true,
    sessionTelemetry: {
      startedAtIso: '2026-12-30T10:00:00.000Z',
      reads: 10,
      writes: 2,
      deletes: 0,
      errors: 0,
      lastOpAtIso: '2026-12-30T10:02:00.000Z',
      byModule: {},
    },
    persistentErrorsTotal: 0,
    sessionErrorsCount: 0,
    sessionWarningsCount: 0,
    syncErrorCount: 0,
    authErrorCount: 0,
    nowIso: '2026-12-30T10:02:00.000Z',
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

  // Verify every single one of the 22 reports builds cleanly
  for (const def of ADMIN_REPORT_CATALOG) {
    const ds = buildAdminReportDataset({
      reportType: def.id,
      period: '30d',
      detailLevel: 'padrao',
      analyticsSummary,
      executiveSnapshot,
      technicalHealth,
      financeSummary,
      expenses: [],
      growthSimulation,
      monetizationSimulation,
      savedSimulations: [],
      roadmapTasks: DEFAULT_TEVOK_ROADMAP_TASKS,
      roadmapSummary,
      users: [
        {
          uid: 'uid_secret_123',
          displayName: 'João',
          isAdmin: false,
          activeProfileSlot: 'slot_1',
          accountStatus: 'active',
          schemaVersion: 2,
          consentVersion: '2026.1',
          createdAtIso: '2026-12-10T10:00:00.000Z',
          updatedAtIso: '2026-12-30T10:00:00.000Z',
        },
      ],
      leaderboardEntries: [
        {
          displayName: 'João',
          xp: 3000,
          rankBadgeLabel: 'Bronze V',
          rankTitle: 'Bronze V',
          achievementsCount: 5,
          completedLessons: 4,
          readChapters: 3,
          streakDays: 2,
        },
      ],
      appConfig: DEFAULT_PUBLIC_APP_CONFIG,
      sessionLogs: [],
      persistentErrors: [],
      auditLogs: [],
    });
    assert.equal(ds.reportId, def.id);
    assert.ok(ds.columns.length > 0);
    const jsonOut = buildReportJsonString(ds);
    assert.ok(jsonOut.length > 50);
  }

  // Verify ChatGPT synchronized .zip package
  const savedSim: SavedAdminSimulation = {
    id: 'sim_1',
    name: 'Cenário Moderado Q1',
    kind: 'growth_infra',
    scenarioPreset: 'moderado',
    notes: 'Teste isolado',
    assumptionsJson: '{}',
    summaryJson: '{}',
    headlineMetric: 'M12: 500 usuários',
    createdAtIso: '2026-12-30T10:00:00.000Z',
    createdByUid: 'admin1',
  };

  const bundle = buildChatGptAnalysisPackage({
    generatedAtIso: '2026-12-30T12:00:00.000Z',
    periodLabel: 'Últimos 30 dias (2026-12-01 a 2026-12-30)',
    analyticsSummary,
    executiveSnapshot,
    technicalHealth,
    financeSummary,
    expenses: [],
    growthSimulation,
    monetizationSimulation,
    selectedSimulations: [savedSim],
    roadmapTasks: DEFAULT_TEVOK_ROADMAP_TASKS,
    roadmapSummary,
  });

  // Valid ZIP magic header PK\x03\x04
  assert.equal(bundle.zipBytes[0], 0x50);
  assert.equal(bundle.zipBytes[1], 0x4b);
  assert.equal(bundle.zipBytes[2], 0x03);
  assert.equal(bundle.zipBytes[3], 0x04);
  assert.equal(bundle.files.length, 14);

  const filePaths = bundle.files.map((f) => f.path);
  assert.ok(filePaths.includes('00_LEIA_ME_PROMPT_CHATGPT.md'));
  assert.ok(filePaths.includes('01_dossie_executivo_tevok.pdf'));
  assert.ok(filePaths.includes('02_planilha_completa_tevok.xlsx'));
  assert.ok(filePaths.includes('03_dados_estruturados_tevok.json'));
  assert.ok(filePaths.includes('05_metodologia_e_formulas.md'));
  assert.ok(filePaths.includes('06_fontes_e_limitacoes.md'));
  assert.ok(filePaths.includes('07_simulacoes_selecionadas.json'));
  assert.ok(filePaths.includes('08_resumo_infraestrutura_e_roadmap.md'));
  assert.equal(filePaths.filter((p) => p.startsWith('04_csv/')).length, 6);

  // Strict LGPD check on structured JSON
  const jsonFile = bundle.files.find((f) => f.path === '03_dados_estruturados_tevok.json')!;
  const jsonText = new TextDecoder().decode(jsonFile.bytes);
  assert.equal(jsonText.includes('account_pii'), false);
  assert.equal(jsonText.includes('christianFormationDiary'), false);
  assert.equal(jsonText.includes('religiousPreference'), false);
  assert.equal(jsonText.includes('uid_secret_123'), false);
  assert.ok(jsonText.includes('2026-12-30T12:00:00.000Z'));
});

test('RBAC preserves all 7 roles and enforces granular access to Health, Finance, Simulators, Quality/Support, and Roadmap', () => {
  const roleKeys = Object.keys(ADMIN_ROLE_DEFINITIONS);
  assert.equal(roleKeys.length, 7);

  const superPerms = [...ADMIN_ROLE_DEFINITIONS.super_admin.permissions];
  assert.equal(superPerms.length, 29);

  const opsState = {
    isAdmin: true,
    checked: true,
    verifiedAtIso: '2026-12-30T10:00:00.000Z',
    source: 'firestore_admins' as const,
    role: 'operations_admin' as const,
    permissions: [...ADMIN_ROLE_DEFINITIONS.operations_admin.permissions],
  };
  assert.equal(hasAdminPermission(opsState, 'finance:manage'), true);
  assert.equal(hasAdminPermission(opsState, 'roadmap:manage'), true);
  assert.equal(hasAdminPermission(opsState, 'permissions:manage'), false);

  const analyticsState = {
    isAdmin: true,
    checked: true,
    verifiedAtIso: '2026-12-30T10:00:00.000Z',
    source: 'firestore_admins' as const,
    role: 'analytics_admin' as const,
    permissions: [...ADMIN_ROLE_DEFINITIONS.analytics_admin.permissions],
  };
  assert.equal(hasAdminPermission(analyticsState, 'finance:view'), true);
  assert.equal(hasAdminPermission(analyticsState, 'finance:manage'), false);
  assert.equal(hasAdminPermission(analyticsState, 'simulators:use'), true);

  const usersAdminState = {
    isAdmin: true,
    checked: true,
    verifiedAtIso: '2026-12-30T10:00:00.000Z',
    source: 'firestore_admins' as const,
    role: 'users_admin' as const,
    permissions: [...ADMIN_ROLE_DEFINITIONS.users_admin.permissions],
  };
  assert.equal(hasAdminPermission(usersAdminState, 'finance:view'), false);
  assert.equal(hasAdminPermission(usersAdminState, 'finance:manage'), false);
});
