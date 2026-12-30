/**
 * TEVOK v0.6.2 — Gerador do "Pacote para Análise com ChatGPT" (.zip + arquivos individuais)
 *
 * Gera, a partir de UM ÚNICO SNAPSHOT SINCRONIZADO (mesma data/hora e período de referência),
 * um arquivo .zip completo pronto para upload no ChatGPT contendo:
 *  00. 00_LEIA_ME_PROMPT_CHATGPT.md     — Prompt pronto e guia de leitura para o ChatGPT
 *  01. 01_dossie_executivo_tevok.pdf    — Relatório Executivo PDF (resumo, indicadores, custos, projeções, riscos e recomendações)
 *  02. 02_planilha_completa_tevok.xlsx  — Planilha Excel multi-abas com classificação REAL/ESTIMADO/SIMULADO/INDISPONÍVEL e totais
 *  03. 03_dados_estruturados_tevok.json — Snapshot estruturado completo
 *  04. 04_csv/*.csv                     — Tabelas CSV essenciais para análise direta (KPIs, módulos, financeiro, roadmap, saúde, projeção)
 *  05. 05_metodologia_e_formulas.md     — Explicação exata das fórmulas e metodologias de cálculo
 *  06. 06_fontes_e_limitacoes.md        — Fontes de dados, lacunas externas e exclusões LGPD
 *  07. 07_simulacoes_selecionadas.json  — Simulações selecionadas/salvas + cenários base
 *  08. 08_resumo_infraestrutura_e_roadmap.md — Resumo técnico de infraestrutura, Firebase, Android e roadmap
 *
 * Privacidade estrita (LGPD):
 * - Nunca inclui senhas, tokens, e-mails privados, diário pessoal (/study_data/library),
 *   anotações íntimas ou preferência religiosa sensível.
 */

import { jsPDF } from 'jspdf';
import { APP_NAME, APP_VERSION_LABEL } from '../config/appMeta';
import { AnalyticsOverviewSummary, ExecutiveAnalyticsSnapshot } from './analyticsAggregation';
import { TechnicalHealthSnapshot } from './adminIntelligence';
import {
  AdminExpenseItem,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_PERIODICITY_LABELS,
  EXPENSE_STATUS_LABELS,
  FinanceSummarySnapshot,
} from './adminFinance';
import {
  FIREBASE_PRICING_REFERENCE,
  GrowthInfraSimulationResult,
  MonetizationSimulationResult,
  SavedAdminSimulation,
} from './adminSimulators';
import {
  AdminRoadmapTask,
  ROADMAP_CATEGORY_LABELS,
  ROADMAP_PRIORITY_LABELS,
  ROADMAP_STATUS_LABELS,
  RoadmapSummarySnapshot,
} from './adminRoadmap';
import { DataReliabilitySummary } from './adminDataReliability';
import { buildXlsxWorkbookBytes, createZipArchive, XlsxSheetInput, ZipEntry } from './xlsxGenerator';

export interface ChatGptPackageInput {
  generatedAtIso?: string;
  periodLabel: string;
  analyticsSummary: AnalyticsOverviewSummary | null;
  executiveSnapshot: ExecutiveAnalyticsSnapshot;
  dataReliability?: DataReliabilitySummary | null;
  technicalHealth: TechnicalHealthSnapshot;
  financeSummary: FinanceSummarySnapshot;
  expenses: readonly AdminExpenseItem[];
  growthSimulation: GrowthInfraSimulationResult;
  monetizationSimulation: MonetizationSimulationResult;
  selectedSimulations: readonly SavedAdminSimulation[];
  roadmapTasks: readonly AdminRoadmapTask[];
  roadmapSummary: RoadmapSummarySnapshot;
}

export interface ChatGptPackageFile {
  path: string;
  label: string;
  mimeType: string;
  bytes: Uint8Array;
}

export interface ChatGptPackageBundle {
  generatedAtIso: string;
  periodLabel: string;
  zipFilename: string;
  zipBytes: Uint8Array;
  files: ChatGptPackageFile[];
}

function toCsv(columns: string[], rows: Array<Array<string | number | boolean | null | undefined>>): string {
  const esc = (v: unknown): string => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `\uFEFF${[columns.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\r\n')}`;
}

function pdfSafe(s: string): string {
  return s.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildExecutivePdfForChatGpt(input: ChatGptPackageInput, generatedAtIso: string): Uint8Array {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  const ensurePage = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  // Header
  doc.setFillColor(12, 24, 41);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(200, 158, 60);
  doc.rect(0, 34, pageWidth, 1.6, 'F');

  doc.setTextColor(223, 184, 88);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(`${APP_NAME.toUpperCase()} — PACOTE EXECUTIVO PARA ANÁLISE ESTRATÉGICA (v${APP_VERSION_LABEL})`, marginX, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('Dossiê Executivo: Analytics, Infra, Finanças, Simulações & Roadmap', marginX, 20);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text(
    `Período: ${pdfSafe(input.periodLabel)}  |  Snapshot: ${new Date(generatedAtIso).toLocaleString('pt-BR')}  |  LGPD-Safe`,
    marginX,
    28,
  );

  y = 43;

  const addSectionTitle = (title: string) => {
    ensurePage(16);
    doc.setFillColor(248, 250, 252);
    doc.rect(marginX, y - 4, contentWidth, 7.5, 'F');
    doc.setFillColor(200, 158, 60);
    doc.rect(marginX, y - 4, 2, 7.5, 'F');
    doc.setTextColor(12, 24, 41);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(pdfSafe(title), marginX + 4.5, y + 1);
    y += 8;
  };

  const addLine = (label: string, value: string, tag?: string) => {
    ensurePage(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(30, 41, 59);
    const prefix = tag ? `[${tag}] ` : '';
    doc.text(`${prefix}${pdfSafe(label)}:`, marginX, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const valLines = doc.splitTextToSize(pdfSafe(value), contentWidth - 62);
    doc.text(valLines, marginX + 62, y);
    y += Math.max(5.5, valLines.length * 4.2 + 1.2);
  };

  // 1. Indicadores Executivos Reais
  addSectionTitle('1. Indicadores Executivos e Retenção (Dados Coletados)');
  for (const kpi of input.executiveSnapshot.kpis.slice(0, 12)) {
    addLine(
      kpi.label,
      `${kpi.valueDisplay} — Fonte: ${kpi.provenance.source}${kpi.provenance.limitation ? ` (${kpi.provenance.limitation})` : ''}`,
      kpi.provenance.classification,
    );
  }

  // 2. Saúde Técnica & Firebase
  addSectionTitle('2. Saúde Técnica, Firebase e Prontidão Android');
  addLine('Projeto / Banco', `${input.technicalHealth.projectId} / ${input.technicalHealth.databaseId}`, 'REAL');
  addLine(
    'App Check Web',
    input.technicalHealth.appCheckStatus === 'active'
      ? 'Ativo nesta sessão'
      : 'SDK pronto — pendente chave reCAPTCHA v3 no ambiente de produção',
    'REAL',
  );
  addLine(
    'Telemetria Sessão Local',
    `Leituras: ${input.technicalHealth.sessionTelemetry.reads} | Escritas: ${input.technicalHealth.sessionTelemetry.writes} | Erros persistidos: ${input.technicalHealth.persistentErrorsTotal}`,
    'REAL',
  );
  addLine(
    'Cloud Monitoring & Billing',
    'Totais oficiais do projeto e fatura GCP não integrados no frontend (requer Cloud Functions/Blaze + IAM).',
    'INDISPONIVEL',
  );

  // 3. Central Financeira
  addSectionTitle('3. Custos Reais, Orçamento e Economia Unitária');
  addLine('Pago no mês atual', `R$ ${input.financeSummary.paidCurrentMonthBrl.toFixed(2)}`, 'REAL');
  addLine('Acumulado pago', `R$ ${input.financeSummary.accumulatedPaidBrl.toFixed(2)}`, 'REAL');
  addLine('Run-rate recorrente mensal', `R$ ${input.financeSummary.monthlyRecurringRunRateBrl.toFixed(2)}`, 'REAL');
  addLine('Orçamento mensal configurado', `R$ ${input.financeSummary.configuredMonthlyBudgetBrl.toFixed(2)} (nunca confundido com gasto real)`, 'REAL');
  addLine(
    'Custo por usuário ativo',
    input.financeSummary.costPerActiveUserBrl !== null
      ? `R$ ${input.financeSummary.costPerActiveUserBrl.toFixed(2)} — ${input.financeSummary.costPerActiveUserNote}`
      : `INDISPONÍVEL — ${input.financeSummary.costPerActiveUserNote}`,
    input.financeSummary.costPerActiveUserClassification,
  );

  // 4. Projeções & Simulações (Isoladas)
  addSectionTitle('4. Projeções de Crescimento, Infraestrutura e Monetização (Isolado)');
  const { m3, m6, m12, m24 } = input.growthSimulation.horizons;
  addLine('Horizonte M3 / M6', `${m3.totalUsers} / ${m6.totalUsers} usuários · Custo mensal R$ ${m3.totalMonthlyCostBrl.toFixed(2)} / R$ ${m6.totalMonthlyCostBrl.toFixed(2)}`, 'SIMULADO');
  addLine('Horizonte M12 / M24', `${m12.totalUsers} / ${m24.totalUsers} usuários · Custo mensal R$ ${m12.totalMonthlyCostBrl.toFixed(2)} / R$ ${m24.totalMonthlyCostBrl.toFixed(2)}`, 'SIMULADO');
  addLine(
    'Migração Firebase Blaze',
    input.growthSimulation.firstBlazeMigrationMonth
      ? `Prevista no Mês ${input.growthSimulation.firstBlazeMigrationMonth} (${input.growthSimulation.criticalBottlenecksSummary.join('; ')})`
      : 'Permanece dentro da franquia gratuita Spark nos 24 meses simulados.',
    'SIMULADO',
  );
  addLine(
    'Monetização M1 / Break-Even',
    `Receita líquida R$ ${input.monetizationSimulation.netRevenueBrl.toFixed(2)} · Resultado R$ ${input.monetizationSimulation.operatingResultBrl.toFixed(2)} · Break-even: ${input.monetizationSimulation.breakEvenPayingUsers ?? 'N/D'} pagantes (${input.monetizationSimulation.breakEvenTotalUsers ?? 'N/D'} usuários totais).`,
    'SIMULADO',
  );

  // 5. Roadmap, Riscos e Recomendações
  addSectionTitle('5. Roadmap Estratégico, Bloqueios e Recomendações');
  addLine(
    'Avanço do Roadmap',
    `${input.roadmapSummary.completedCount}/${input.roadmapSummary.totalTasks} concluídas (${input.roadmapSummary.completionPercent}%) · ${input.roadmapSummary.blockedCount} bloqueadas · Custo planejado R$ ${input.roadmapSummary.totalPlannedCostBrl.toFixed(2)}`,
    'REAL',
  );
  for (const opp of input.roadmapSummary.optimizationOpportunities) {
    addLine('Recomendação', opp, 'REAL');
  }
  for (const blocker of input.roadmapSummary.blockers.slice(0, 5)) {
    addLine('Bloqueio Ativo', `${blocker.title} (Dependência: ${blocker.dependencies || 'Não informada'})`, 'REAL');
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Tevok Central Administrativa — Pacote sincronizado LGPD-Safe (sem PII, diário pessoal ou preferência religiosa).',
      marginX,
      pageHeight - 9,
    );
    doc.text(`Página ${p}/${totalPages}`, pageWidth - marginX - 18, pageHeight - 9);
  }

  return new Uint8Array(doc.output('arraybuffer'));
}

function buildMasterXlsxForChatGpt(input: ChatGptPackageInput, generatedAtIso: string): Uint8Array {
  const exec = input.executiveSnapshot;
  const fin = input.financeSummary;
  const rm = input.roadmapSummary;

  const sheets: XlsxSheetInput[] = [
    {
      name: 'Resumo_Executivo',
      columns: ['Bloco', 'Indicador', 'Valor', 'Classificação', 'Fonte / Observação'],
      rows: [
        ['Snapshot', 'Aplicativo e Versão', `${APP_NAME} v${APP_VERSION_LABEL}`, 'REAL', 'versioning.ts'],
        ['Snapshot', 'Data/Hora da Exportação', generatedAtIso, 'REAL', 'Snapshot sincronizado único'],
        ['Snapshot', 'Período Analisado', input.periodLabel, 'REAL', 'Filtro ativo da Central'],
        ...exec.kpis.map((k) => [
          'Analytics',
          k.label,
          k.valueDisplay,
          k.provenance.classification,
          `${k.provenance.source}${k.provenance.limitation ? ` — ${k.provenance.limitation}` : ''}`,
        ]),
        ['Financeiro', 'Pago Mês Atual (BRL)', fin.paidCurrentMonthBrl, 'REAL', 'Firestore /admin_expenses'],
        ['Financeiro', 'Acumulado Pago (BRL)', fin.accumulatedPaidBrl, 'REAL', 'Firestore /admin_expenses'],
        ['Financeiro', 'Recorrente Mensal (BRL)', fin.monthlyRecurringRunRateBrl, 'REAL', 'Run-rate mensal + anual/12'],
        ['Financeiro', 'Orçamento Mensal Configurado (BRL)', fin.configuredMonthlyBudgetBrl, 'REAL', 'Teto configurado (não é custo faturado)'],
        ['Financeiro', 'Custo por Usuário Ativo (BRL)', fin.costPerActiveUserBrl ?? 'INDISPONÍVEL', fin.costPerActiveUserClassification, fin.costPerActiveUserNote],
        ['Simulação', 'Custo Mensal Projetado M12 (BRL)', input.growthSimulation.horizons.m12.totalMonthlyCostBrl, 'SIMULADO', `Base tarifária Firebase ${FIREBASE_PRICING_REFERENCE.referenceDate}`],
        ['Simulação', 'Break-even Pagantes (Monetização)', input.monetizationSimulation.breakEvenPayingUsers ?? 'N/D', 'SIMULADO', 'Simulador isolado de monetização'],
        ['Roadmap', 'Conclusão do Roadmap (%)', rm.completionPercent, 'REAL', `${rm.completedCount}/${rm.totalTasks} tarefas (${rm.blockedCount} bloqueadas)`],
      ],
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Analytics_Modulos',
      columns: ['ID', 'Módulo', 'Categoria', 'Aberturas', 'Usuários Únicos', 'Inícios', 'Conclusões', 'Pareadas v2', 'Não Pareadas', 'Abandonos', 'Taxa Bruta (%)', 'Retorno (%)', 'Inconsistente'],
      rows: [
        ...(input.analyticsSummary?.modules ?? []).map((m) => [
          m.moduleId,
          m.label,
          m.category,
          m.opens,
          m.uniqueUsers,
          m.starts,
          m.completes,
          m.pairedCompletes,
          m.unpairedCompletes,
          m.abandons,
          m.rawCompletionRatePct !== null ? m.rawCompletionRatePct : 'INDISPONÍVEL',
          m.returnRate,
          m.hasCompletionInconsistency ? 'INCONSISTENTE' : 'OK',
        ]),
        [
          'TOTAL',
          'Totais Consolidados',
          '-',
          input.analyticsSummary?.totalModuleOpens ?? 0,
          input.analyticsSummary?.activeUsers ?? 0,
          input.analyticsSummary?.totalStarts ?? 0,
          input.analyticsSummary?.totalCompletes ?? 0,
          input.analyticsSummary?.totalPairedCompletes ?? 0,
          input.analyticsSummary?.totalUnpairedCompletes ?? 0,
          input.analyticsSummary?.totalAbandons ?? 0,
          input.analyticsSummary?.rawCompletionRatePct !== null && input.analyticsSummary?.rawCompletionRatePct !== undefined
            ? input.analyticsSummary.rawCompletionRatePct
            : 'INDISPONÍVEL',
          input.analyticsSummary?.overallReturnRate ?? 0,
          input.analyticsSummary?.hasCompletionInconsistency ? 'INCONSISTENTE' : 'OK',
        ],
      ],
      freezeHeader: true,
      autoFilter: true,
      highlightLastRow: true,
    },
    ...(input.dataReliability
      ? [
          {
            name: 'Confiabilidade_Dados',
            columns: ['Dimensão', 'Estado', 'Resumo', 'Causa Objetiva', 'Correção Sugerida'],
            rows: input.dataReliability.dimensions.map((d) => [
              d.title,
              d.statusLabel,
              d.metricSummary,
              d.cause,
              d.suggestedFix,
            ]),
            freezeHeader: true,
            autoFilter: true,
          },
        ]
      : []),
    {
      name: 'Infra_Auditoria_7Col',
      columns: ['Serviço', 'Estado Real', 'Configuração Necessária', 'Dependências', 'Custo Conhecido/Não Confirmado', 'Necessidade Contratação', 'Prioridade'],
      rows: input.technicalHealth.infrastructureAuditTable.map((r) => [
        r.service,
        r.realStateLabel,
        r.requiredConfiguration,
        r.dependencies,
        r.costStatus,
        r.contractingNeedLabel,
        r.priority,
      ]),
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Financeiro_7_Categorias',
      columns: ['Categoria', 'Valor Exibido', 'Classificação', 'Itens', 'Observação'],
      rows: fin.sevenCategories.map((b) => [
        b.label,
        b.displayValue,
        b.classification,
        b.itemsCount,
        b.note,
      ]),
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Serie_Diaria',
      columns: ['Data', 'Usuários Ativos', 'Aberturas', 'Inícios', 'Conclusões', 'Classificação'],
      rows: (input.analyticsSummary?.dailyTimeline ?? []).map((pt) => [
        pt.dateKey,
        pt.activeUsers,
        pt.opens,
        pt.starts,
        pt.completes,
        'REAL',
      ]),
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Saude_Firebase',
      columns: ['Serviço / Recurso', 'Categoria', 'Estado', 'Origem', 'Classificação', 'Detalhe / Requisito'],
      rows: [
        ...input.technicalHealth.services.map((s) => [
          s.name,
          s.category,
          s.state,
          s.origin === 'app_coletado' ? 'App Coletado' : 'Cloud Oficial Requerido',
          s.classification,
          s.requiredSetup ? `${s.summary} Requisito: ${s.requiredSetup}` : s.summary,
        ]),
        ...input.technicalHealth.quotaReferences.map((q) => [
          q.resource,
          'cota_firebase',
          q.officialCloudStatus,
          'Referência + Sessão Local',
          q.classification,
          `Spark: ${q.sparkLimitLabel} | Blaze: ${q.blazeUnitPriceUsd} | Sessão: ${q.appObservedValue}`,
        ]),
      ],
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Financeiro_Despesas',
      columns: ['Data', 'Título', 'Categoria', 'Valor Original', 'Moeda', 'Periodicidade', 'Status', 'Classificação', 'Observações'],
      rows: [
        ...input.expenses.map((e) => [
          e.dateIso,
          e.title,
          EXPENSE_CATEGORY_LABELS[e.category] ?? e.category,
          e.amount,
          e.currency,
          EXPENSE_PERIODICITY_LABELS[e.periodicity] ?? e.periodicity,
          EXPENSE_STATUS_LABELS[e.status] ?? e.status,
          e.status === 'planejado' ? 'ESTIMADO' : 'REAL',
          e.notes,
        ]),
        [
          'TOTAL',
          'Resumo Acumulado Pago (BRL)',
          '-',
          fin.accumulatedPaidBrl,
          'BRL',
          `Recorrente: R$ ${fin.monthlyRecurringRunRateBrl.toFixed(2)}/mês`,
          `Orçamento: R$ ${fin.configuredMonthlyBudgetBrl.toFixed(2)}/mês`,
          fin.hasUsdConvertedItems ? 'ESTIMADO' : 'REAL',
          `Câmbio USD/BRL configurado: ${fin.usdToBrlRate.toFixed(2)}`,
        ],
      ],
      freezeHeader: true,
      autoFilter: true,
      highlightLastRow: true,
    },
    {
      name: 'Simulacao_Infra_24m',
      columns: ['Mês', 'Usuários Totais', 'MAU', 'Leituras/Dia', 'Escritas/Dia', 'Storage (GiB)', 'Egress (GiB/mês)', 'Plano Firebase', 'Custo Firebase (BRL)', 'Custo Total (BRL)', 'Gargalos', 'Classificação'],
      rows: input.growthSimulation.timeline24m.map((p) => [
        `M${p.month}`,
        p.totalUsers,
        p.mau,
        p.avgDailyReads,
        p.avgDailyWrites,
        p.storageGib,
        p.monthlyEgressGib,
        p.recommendedTier,
        p.firebaseCostBrl,
        p.totalMonthlyCostBrl,
        p.bottlenecks.join(' | ') || 'Nenhum',
        'SIMULADO',
      ]),
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Simulacao_Monetizacao',
      columns: ['Mês', 'Ativos', 'Pagantes', 'Receita Bruta (BRL)', 'Taxas (BRL)', 'Receita Líquida (BRL)', 'Despesas (BRL)', 'Resultado Operacional (BRL)', 'Classificação'],
      rows: input.monetizationSimulation.projection12m.map((p) => [
        `M${p.month}`,
        p.activeUsers,
        p.payingUsers,
        p.grossRevenueBrl,
        p.platformFeesBrl,
        p.netRevenueBrl,
        p.totalExpensesBrl,
        p.operatingResultBrl,
        'SIMULADO',
      ]),
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Roadmap_Estrategico',
      columns: ['Tarefa', 'Frente', 'Prioridade', 'Status', 'Responsável', 'Prazo', 'Custo Planejado (BRL)', 'Custo Real (BRL)', 'Dependências', 'Critério de Conclusão'],
      rows: [
        ...input.roadmapTasks.map((t) => [
          t.title,
          ROADMAP_CATEGORY_LABELS[t.category] ?? t.category,
          ROADMAP_PRIORITY_LABELS[t.priority] ?? t.priority,
          ROADMAP_STATUS_LABELS[t.status] ?? t.status,
          t.owner || '-',
          t.dueDateIso || '-',
          t.plannedCostBrl,
          t.actualCostBrl,
          t.dependencies || '-',
          t.completionCriteria || '-',
        ]),
        [
          'TOTAL',
          `${rm.completedCount}/${rm.totalTasks} concluídas (${rm.completionPercent}%)`,
          `Críticas pendentes: ${rm.criticalPendingCount}`,
          `Bloqueadas: ${rm.blockedCount}`,
          '-',
          '-',
          rm.totalPlannedCostBrl,
          rm.totalActualCostBrl,
          `Desvio: R$ ${rm.costVarianceBrl.toFixed(2)}`,
          '-',
        ],
      ],
      freezeHeader: true,
      autoFilter: true,
      highlightLastRow: true,
    },
    {
      name: 'Simulacoes_Salvas',
      columns: ['Nome', 'Tipo', 'Cenário', 'Indicador Principal', 'Criado em', 'Notas', 'Classificação'],
      rows: input.selectedSimulations.map((s) => [
        s.name,
        s.kind,
        s.scenarioPreset,
        s.headlineMetric,
        s.createdAtIso,
        s.notes,
        'SIMULADO',
      ]),
      freezeHeader: true,
      autoFilter: true,
    },
  ];

  return buildXlsxWorkbookBytes(sheets);
}

export function buildChatGptAnalysisPackage(input: ChatGptPackageInput): ChatGptPackageBundle {
  const generatedAtIso = input.generatedAtIso ?? new Date().toISOString();
  const dateStamp = generatedAtIso.slice(0, 10);
  const encoder = new TextEncoder();

  // 00. Prompt pronto para o ChatGPT
  const readmePromptMd = `# Pacote de Análise Estratégica — ${APP_NAME} v${APP_VERSION_LABEL}

**Data/Hora do Snapshot:** ${generatedAtIso}
**Período de Referência:** ${input.periodLabel}
**Conformidade LGPD:** Este pacote exclui estritamente senhas, tokens, e-mails privados, diários pessoais, notas íntimas e preferências religiosas sensíveis.

## Prompt sugerido para colar no ChatGPT após enviar este .zip

> Atue como CTO, Head de Produto e CFO de uma plataforma cristã educacional (Tevok v${APP_VERSION_LABEL}).
> Analise os arquivos deste pacote respeitando rigorosamente a classificação de cada número:
> - **REAL**: dado coletado diretamente no Firestore/app.
> - **ESTIMADO**: cálculo derivado de premissas documentadas (ex.: câmbio USD/BRL ou custo/MAU manual).
> - **SIMULADO**: cenário hipotético isolado (não representa faturamento nem base real).
> - **INDISPONÍVEL**: métrica que depende de integração externa ainda não conectada (ex.: Cloud Billing / Cloud Monitoring).
>
> Entregue:
> 1. Diagnóstico objetivo de engajamento, retenção e gargalos pedagógicos;
> 2. Avaliação de riscos técnicos/Firebase/Android e momento ideal para migração Spark → Blaze;
> 3. Análise financeira e viabilidade de monetização ética (sem restringir acesso gratuito à Bíblia);
> 4. Plano de ação priorizado de 30, 60 e 90 dias baseado nos bloqueios reais do roadmap.

## Inventário dos arquivos sincronizados
1. \`01_dossie_executivo_tevok.pdf\` — Relatório executivo consolidado
2. \`02_planilha_completa_tevok.xlsx\` — Planilha multi-abas com filtros e totais
3. \`03_dados_estruturados_tevok.json\` — Snapshot JSON canônico único
4. \`04_csv/*.csv\` — Tabelas CSV essenciais para análise direta em Python/Excel
5. \`05_metodologia_e_formulas.md\` — Fórmulas e definições exatas de cálculo
6. \`06_fontes_e_limitacoes.md\` — Fontes, integrações pendentes e escopo LGPD
7. \`07_simulacoes_selecionadas.json\` — Cenários simulados selecionados e premissas
8. \`08_resumo_infraestrutura_e_roadmap.md\` — Arquitetura, prontidão Android e roadmap
`;

  // 01. Executive PDF
  const pdfBytes = buildExecutivePdfForChatGpt(input, generatedAtIso);

  // 02. Multi-sheet XLSX
  const xlsxBytes = buildMasterXlsxForChatGpt(input, generatedAtIso);

  // 03. Unified JSON Snapshot
  const unifiedJson = JSON.stringify(
    {
      schemaVersion: '1.0',
      application: APP_NAME,
      appVersion: APP_VERSION_LABEL,
      generatedAtIso,
      periodLabel: input.periodLabel,
      privacyCompliance: {
        lgpdSafe: true,
        excludedSources: [
          '/users/{uid}/private/*',
          '/users/{uid}/profiles/{slot}/study_data/library',
          'personal_diaries',
          'private_notes',
          'passwords_and_tokens',
          'religious_preference_sensitive_data',
        ],
      },
      executiveAnalytics: input.executiveSnapshot,
      moduleAnalytics: input.analyticsSummary,
      technicalHealth: input.technicalHealth,
      finance: {
        summary: input.financeSummary,
        expenses: input.expenses,
      },
      simulations: {
        classification: 'SIMULADO',
        firebasePricingReference: FIREBASE_PRICING_REFERENCE,
        growthInfra: input.growthSimulation,
        monetization: input.monetizationSimulation,
        savedSimulations: input.selectedSimulations,
      },
      roadmap: {
        summary: input.roadmapSummary,
        tasks: input.roadmapTasks,
      },
    },
    null,
    2,
  );

  // 04. CSVs essenciais
  const csvKpis = toCsv(
    ['ID', 'Indicador', 'Valor', 'Classificação', 'Fonte', 'Período', 'Método', 'Limitação'],
    input.executiveSnapshot.kpis.map((k) => [
      k.id,
      k.label,
      k.valueDisplay,
      k.provenance.classification,
      k.provenance.source,
      k.provenance.periodLabel,
      k.provenance.method,
      k.provenance.limitation ?? '',
    ]),
  );

  const csvModules = toCsv(
    ['moduleId', 'label', 'category', 'opens', 'uniqueUsers', 'starts', 'completes', 'abandons', 'completionRate', 'returnRate', 'classificacao'],
    (input.analyticsSummary?.modules ?? []).map((m) => [
      m.moduleId,
      m.label,
      m.category,
      m.opens,
      m.uniqueUsers,
      m.starts,
      m.completes,
      m.abandons,
      m.completionRate,
      m.returnRate,
      'REAL',
    ]),
  );

  const csvFinance = toCsv(
    ['id', 'dateIso', 'title', 'category', 'amount', 'currency', 'periodicity', 'status', 'notes'],
    input.expenses.map((e) => [
      e.id,
      e.dateIso,
      e.title,
      e.category,
      e.amount,
      e.currency,
      e.periodicity,
      e.status,
      e.notes,
    ]),
  );

  const csvRoadmap = toCsv(
    ['id', 'title', 'category', 'priority', 'status', 'owner', 'dueDateIso', 'plannedCostBrl', 'actualCostBrl', 'dependencies'],
    input.roadmapTasks.map((t) => [
      t.id,
      t.title,
      t.category,
      t.priority,
      t.status,
      t.owner,
      t.dueDateIso,
      t.plannedCostBrl,
      t.actualCostBrl,
      t.dependencies,
    ]),
  );

  const csvHealth = toCsv(
    ['id', 'name', 'category', 'state', 'classification', 'origin', 'summary', 'requiredSetup'],
    input.technicalHealth.services.map((s) => [
      s.id,
      s.name,
      s.category,
      s.state,
      s.classification,
      s.origin,
      s.summary,
      s.requiredSetup ?? '',
    ]),
  );

  const csvGrowth24m = toCsv(
    ['month', 'totalUsers', 'mau', 'avgDailyReads', 'avgDailyWrites', 'storageGib', 'monthlyEgressGib', 'recommendedTier', 'firebaseCostUsd', 'totalMonthlyCostBrl', 'classification'],
    input.growthSimulation.timeline24m.map((p) => [
      p.month,
      p.totalUsers,
      p.mau,
      p.avgDailyReads,
      p.avgDailyWrites,
      p.storageGib,
      p.monthlyEgressGib,
      p.recommendedTier,
      p.firebaseCostUsd,
      p.totalMonthlyCostBrl,
      'SIMULADO',
    ]),
  );

  // 05. Metodologia e fórmulas
  const methodologyMd = `# Metodologia e Fórmulas — ${APP_NAME} v${APP_VERSION_LABEL}

**Snapshot:** ${generatedAtIso} | **Período:** ${input.periodLabel}

## 1. Taxonomia Obrigatória de Confiabilidade (v0.6.2)
- **REAL**: Valor lido diretamente de coleções reais do Cloud Firestore ou registros auditados.
- **ESTIMADO**: Valor calculado por fórmula explícita sobre base real com premissa documentada (ex.: câmbio USD/BRL ou custo/MAU com lançamentos manuais).
- **SIMULADO**: Projeção hipotética gerada pelos simuladores isolados (zero impacto em produção e zero gateway de pagamento).
- **INDISPONÍVEL**: Dado ainda não coletado, sem amostra mínima ou dependente de integração externa não conectada.
- **INCONSISTENTE**: Anomalia detectada nos dados reais (ex.: registros legados v1 onde conclusões > inícios), preservada sem maquiagem nem corte em 100%.

## 2. Fórmulas de Analytics e Retenção (v0.6.2)
- **Eventos Canônicos v2**: \`activity_started\`, \`activity_completed\`, \`activity_abandoned\`, \`module_opened\`, \`session_started\`, \`session_ended\`, \`user_returned\`, \`feature_use\`.
- **DAU / WAU / MAU**: Contagem de \`ownerUid\` distintos em \`/analytics_user_daily\` nas janelas de 1d, 7d e 30d.
- **Retenção D1 / D7 / D30**: Coorte estritamente elegível por data do primeiro acesso. Quando \`elegíveis = 0\`, exibe \`"Dados insuficientes"\`. Quando \`elegíveis < 5\`, marca como \`limitado (amostra reduzida)\` e nunca destaca 100% como resultado estatisticamente expressivo.
- **Taxa de Conclusão**: Pareada v2 \`(pairedCompletes / v2Starts) × 100\` ou razão bruta \`(totalCompletes / totalStarts) × 100\`. **NUNCA limitada artificialmente a 100%**. Registros legados v1 são preservados sem mutação silenciosa.

## 3. Fórmulas Financeiras (7 Categorias Separadas)
- Separa estritamente: (1) Despesas pagas, (2) Despesas pendentes, (3) Despesas recorrentes confirmadas, (4) Orçamento disponível, (5) Investimentos planejados, (6) Projeções hipotéticas e (7) Receitas recebidas.
- **Regra do Zero**: \`R$ 0,00\` só é classificado como REAL quando confirmado explicitamente pelos registros disponíveis; ausência de integração/lançamentos exibe \`"Não informado / sem confirmação"\` (INDISPONÍVEL).
- **Conversão USD → BRL**: \`valor_usd × ${input.financeSummary.usdToBrlRate.toFixed(2)}\`.

## 4. Fórmulas dos Simuladores (Referência Firebase ${FIREBASE_PRICING_REFERENCE.referenceDate})
- Cenários comparativos: **Conservador**, **Moderado**, **Otimista** e **Personalizado**.
- **Break-Even (Pagantes)**: \`ceil(Despesas Mensais Totais ÷ Receita Líquida por Pagante)\`.
- **Capital Necessário (Runway)**: \`Investimento inicial + maior déficit operacional acumulado ao longo do horizonte projetado\`.
`;

  // 06. Fontes e limitações
  const sourcesMd = `# Fontes de Dados, Limitações e Privacidade — ${APP_NAME} v${APP_VERSION_LABEL}

**Snapshot:** ${generatedAtIso}

## 1. Fontes Reais Ativas no Aplicativo
- \`/users\` — Contas autenticadas (metadados não sensíveis, paginados).
- \`/analytics_user_daily\` — Contadores diários de uso por módulo sem PII.
- \`/leaderboard_entries\` — Snapshot público Top 100 de XP, ranks, conquistas e ofensiva.
- \`/admin_error_logs\` + \`runtimeLogger\` — Erros técnicos sanitizados (tokens e e-mails redigidos).
- \`/admin_logs\` e \`/admin_reports\` — Trilha imutável de auditoria administrativa.
- \`/admin_expenses\`, \`/admin_finance_config\`, \`/admin_simulations\`, \`/admin_roadmap\` — Coleções exclusivas da Central Administrativa.

## 2. Integrações Externas Pendentes (Classificadas como INDISPONÍVEL)
${input.technicalHealth.externalIntegrationsNeeded
  .map((item) => `- **${item.name}**: ${item.purpose}\n  - *Pré-requisito:* ${item.prerequisite}\n  - *Impacto de custo:* ${item.costImpact}`)
  .join('\n')}

## 3. Garantias LGPD e Exclusões Estritas
Os seguintes dados são tecnicamente bloqueados nas regras do Firestore (\`firestore.rules\`) e jamais entram neste pacote:
- Subcoleção privada \`/users/{uid}/private/*\` (e-mail, logs pessoais de conta);
- Bucket \`study_data/library\` (diário pessoal da Formação Cristã, anotações íntimas e preferência religiosa/denominação);
- Fotos privadas em \`profile_media\`;
- Senhas, tokens OAuth, chaves de API ou segredos de ambiente.
`;

  // 07. Simulações selecionadas JSON
  const simulationsJson = JSON.stringify(
    {
      generatedAtIso,
      classification: 'SIMULADO',
      warning: 'Dados 100% isolados de produção. Nunca representam receita, assinantes ou consumo faturado reais.',
      firebasePricingReference: FIREBASE_PRICING_REFERENCE,
      activeGrowthInfraScenario: input.growthSimulation,
      activeMonetizationScenario: input.monetizationSimulation,
      savedSimulations: input.selectedSimulations.map((s) => ({
        id: s.id,
        name: s.name,
        kind: s.kind,
        scenarioPreset: s.scenarioPreset,
        headlineMetric: s.headlineMetric,
        notes: s.notes,
        createdAtIso: s.createdAtIso,
        assumptions: safeParseJson(s.assumptionsJson),
        summary: safeParseJson(s.summaryJson),
      })),
    },
    null,
    2,
  );

  // 08. Resumo de Infraestrutura e Roadmap
  const infraRoadmapMd = `# Resumo de Infraestrutura, Escalabilidade e Roadmap — ${APP_NAME} v${APP_VERSION_LABEL}

**Snapshot:** ${generatedAtIso}

## 1. Estado Atual da Infraestrutura Firebase
- **Projeto:** \`${input.technicalHealth.projectId}\`
- **Banco Firestore:** \`${input.technicalHealth.databaseId}\`
- **App Check Web:** ${input.technicalHealth.appCheckStatus}
- **Cloud Functions v2:** Scaffold local pronto em \`/functions/src/index.ts\` (requer plano Blaze para deploy)
- **Sessão local observada:** ${input.technicalHealth.sessionTelemetry.reads} leituras / ${input.technicalHealth.sessionTelemetry.writes} escritas / ${input.technicalHealth.sessionTelemetry.deletes} exclusões

## 2. Prontidão Android / Capacitor / Play Store
${input.technicalHealth.androidReadiness
  .map((a) => `- **[${a.status.toUpperCase()}] ${a.area}**: ${a.detail} *(Próximo passo: ${a.nextStep})*`)
  .join('\n')}

## 3. Panorama do Roadmap Estratégico
- **Progresso geral:** ${input.roadmapSummary.completedCount}/${input.roadmapSummary.totalTasks} (${input.roadmapSummary.completionPercent}%)
- **Em andamento:** ${input.roadmapSummary.inProgressCount} | **Planejadas:** ${input.roadmapSummary.plannedCount} | **Bloqueadas:** ${input.roadmapSummary.blockedCount}
- **Investimento planejado:** R$ ${input.roadmapSummary.totalPlannedCostBrl.toFixed(2)} | **Investimento real:** R$ ${input.roadmapSummary.totalActualCostBrl.toFixed(2)}

### Bloqueios Ativos
${input.roadmapSummary.blockers.length > 0
  ? input.roadmapSummary.blockers
      .map((b) => `- **${b.title}** (${ROADMAP_CATEGORY_LABELS[b.category]}) — Dependência: ${b.dependencies || 'N/D'}`)
      .join('\n')
  : '- Nenhum bloqueio registrado no momento.'}

### Oportunidades de Otimização
${input.roadmapSummary.optimizationOpportunities.map((o) => `- ${o}`).join('\n')}
`;

  const files: ChatGptPackageFile[] = [
    {
      path: '00_LEIA_ME_PROMPT_CHATGPT.md',
      label: 'Guia & Prompt pronto para ChatGPT (.md)',
      mimeType: 'text/markdown;charset=utf-8',
      bytes: encoder.encode(readmePromptMd),
    },
    {
      path: '01_dossie_executivo_tevok.pdf',
      label: 'Relatório Executivo Completo (.pdf)',
      mimeType: 'application/pdf',
      bytes: pdfBytes,
    },
    {
      path: '02_planilha_completa_tevok.xlsx',
      label: 'Planilha Multi-Abas Consolidada (.xlsx)',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      bytes: xlsxBytes,
    },
    {
      path: '03_dados_estruturados_tevok.json',
      label: 'Snapshot JSON Estruturado (.json)',
      mimeType: 'application/json;charset=utf-8',
      bytes: encoder.encode(unifiedJson),
    },
    {
      path: '04_csv/kpis_executivos.csv',
      label: 'CSV — KPIs Executivos e Confiabilidade',
      mimeType: 'text/csv;charset=utf-8',
      bytes: encoder.encode(csvKpis),
    },
    {
      path: '04_csv/analytics_modulos.csv',
      label: 'CSV — Analytics por Módulo',
      mimeType: 'text/csv;charset=utf-8',
      bytes: encoder.encode(csvModules),
    },
    {
      path: '04_csv/despesas_financeiras.csv',
      label: 'CSV — Despesas Financeiras',
      mimeType: 'text/csv;charset=utf-8',
      bytes: encoder.encode(csvFinance),
    },
    {
      path: '04_csv/roadmap_estrategico.csv',
      label: 'CSV — Roadmap Estratégico',
      mimeType: 'text/csv;charset=utf-8',
      bytes: encoder.encode(csvRoadmap),
    },
    {
      path: '04_csv/saude_tecnica_firebase.csv',
      label: 'CSV — Saúde Técnica e Firebase',
      mimeType: 'text/csv;charset=utf-8',
      bytes: encoder.encode(csvHealth),
    },
    {
      path: '04_csv/simulacao_crescimento_24m.csv',
      label: 'CSV — Projeção Crescimento/Infra 24m (SIMULADO)',
      mimeType: 'text/csv;charset=utf-8',
      bytes: encoder.encode(csvGrowth24m),
    },
    {
      path: '05_metodologia_e_formulas.md',
      label: 'Metodologia e Fórmulas (.md)',
      mimeType: 'text/markdown;charset=utf-8',
      bytes: encoder.encode(methodologyMd),
    },
    {
      path: '06_fontes_e_limitacoes.md',
      label: 'Fontes, Lacunas e Privacidade LGPD (.md)',
      mimeType: 'text/markdown;charset=utf-8',
      bytes: encoder.encode(sourcesMd),
    },
    {
      path: '07_simulacoes_selecionadas.json',
      label: 'Simulações Selecionadas e Premissas (.json)',
      mimeType: 'application/json;charset=utf-8',
      bytes: encoder.encode(simulationsJson),
    },
    {
      path: '08_resumo_infraestrutura_e_roadmap.md',
      label: 'Resumo de Infraestrutura e Roadmap (.md)',
      mimeType: 'text/markdown;charset=utf-8',
      bytes: encoder.encode(infraRoadmapMd),
    },
  ];

  const zipEntries: ZipEntry[] = files.map((f) => ({ path: f.path, data: f.bytes }));
  const zipBytes = createZipArchive(zipEntries);

  return {
    generatedAtIso,
    periodLabel: input.periodLabel,
    zipFilename: `tevok_pacote_chatgpt_${dateStamp}.zip`,
    zipBytes,
    files,
  };
}

function safeParseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}
