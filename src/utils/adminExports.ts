import { jsPDF } from 'jspdf';
import { APP_NAME, APP_VERSION_LABEL } from '../config/appMeta';
import { MANAGED_MODULES } from '../config/adminModules';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { FORMATION_JOURNEYS, ALL_FORMATION_TOPICS } from '../data/christianFormationData';
import { ALL_COLLECTIBLES, COLLECTIBLE_CATEGORIES } from '../data/collectiblesRegistry';
import { DAILY_TASK_MODULE_REGISTRY } from '../engine/dailyGoals';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import {
  AdminAuditLogEntry,
  AdminUserDiagnosticRow,
  getModuleGovernanceState,
  PublicAppConfig,
} from '../services/adminConfigService';
import {
  buildPublicUserHandle,
  PersistentErrorLogEntry,
} from '../services/adminManagementService';
import { RuntimeLogEntry } from '../services/runtimeLogger';
import {
  AnalyticsOverviewSummary,
  AnalyticsPeriod,
  ExecutiveAnalyticsSnapshot,
} from './analyticsAggregation';
import { TechnicalHealthSnapshot } from './adminIntelligence';
import {
  AdminExpenseItem,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_PERIODICITY_LABELS,
  EXPENSE_STATUS_LABELS,
  FinanceSummarySnapshot,
} from './adminFinance';
import {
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
import { buildXlsxWorkbookBytes, XlsxSheetInput } from './xlsxGenerator';

export type AdminReportTypeId =
  | 'geral'
  | 'usuarios'
  | 'crescimento'
  | 'modulos'
  | 'analytics'
  | 'conquistas'
  | 'xp'
  | 'ranking'
  | 'tarefas_diarias'
  | 'formacao_crista'
  | 'colecionaveis'
  | 'traducoes'
  | 'erros'
  | 'auditoria'
  | 'desempenho'
  | 'saude_firebase'
  | 'custos_despesas'
  | 'projecoes_simulacoes'
  | 'monetizacao'
  | 'escalabilidade'
  | 'roadmap_pendencias'
  | 'auditoria_dados'
  | 'confiabilidade_dados'
  | 'seguranca_governanca';

export type AdminExportFormat = 'pdf' | 'xlsx' | 'csv' | 'json';
export type AdminReportDetailLevel = 'resumido' | 'padrao' | 'completo';

export interface AdminReportCatalogDef {
  id: AdminReportTypeId;
  title: string;
  description: string;
  category: string;
  defaultColumns: string[];
}

export const ADMIN_REPORT_CATALOG: readonly AdminReportCatalogDef[] = [
  {
    id: 'geral',
    title: '1. Relatório Geral da Plataforma',
    description: 'Síntese executiva de usuários, módulos ativos, traduções, engajamento e saúde operacional.',
    category: 'Executivo',
    defaultColumns: ['indicador', 'valor', 'classificacao', 'categoria', 'observacao'],
  },
  {
    id: 'usuarios',
    title: '2. Relatório de Usuários',
    description: 'Listagem LGPD-safe de contas (handle, nome, perfil ativo, status e datas — sem e-mail nem diário).',
    category: 'Usuários',
    defaultColumns: ['handle', 'displayName', 'activeProfileSlot', 'accountStatus', 'isAdmin', 'createdAtIso'],
  },
  {
    id: 'crescimento',
    title: '3. Crescimento e Retenção',
    description: 'Evolução diária de usuários ativos, sessões e taxa de retorno no período selecionado.',
    category: 'Analytics',
    defaultColumns: ['dateKey', 'activeUsers', 'opens', 'starts', 'completes'],
  },
  {
    id: 'modulos',
    title: '4. Utilização dos Módulos',
    description: 'Estado administrativo, sessões, usuários únicos e conclusões por módulo.',
    category: 'Módulos',
    defaultColumns: ['moduleId', 'label', 'estadoAdmin', 'opens', 'uniqueUsers', 'completes', 'completionRate'],
  },
  {
    id: 'analytics',
    title: '5. Analytics Detalhado',
    description: 'Métricas completas de abertura, início, conclusão, abandono, retorno e variação entre períodos.',
    category: 'Analytics',
    defaultColumns: ['moduleId', 'label', 'category', 'opens', 'starts', 'completes', 'abandons', 'completionRate', 'returnRate', 'opensDeltaPercent'],
  },
  {
    id: 'conquistas',
    title: '6. Conquistas e Catálogo',
    description: 'Distribuição das conquistas oficiais por categoria, raridade e recompensa XP.',
    category: 'Gamificação',
    defaultColumns: ['category', 'quantidade', 'xpTotalCategoria', 'raridades'],
  },
  {
    id: 'xp',
    title: '7. Distribuição e Movimentação de XP',
    description: 'Distribuição de XP no ranking público e faixas de evolução.',
    category: 'Gamificação',
    defaultColumns: ['posicao', 'displayName', 'xp', 'rankBadgeLabel', 'rankTitle'],
  },
  {
    id: 'ranking',
    title: '8. Ranking Público (Top 100)',
    description: 'Classificação pública anônima/nomeada sem exposição de PII sensível.',
    category: 'Gamificação',
    defaultColumns: ['posicao', 'displayName', 'xp', 'rankTitle', 'achievementsCount', 'completedLessons', 'streakDays'],
  },
  {
    id: 'tarefas_diarias',
    title: '9. Tarefas Diárias e Metas',
    description: 'Cobertura dos 14 módulos configuráveis de tarefas diárias e uso registrado em analytics.',
    category: 'Engajamento',
    defaultColumns: ['moduleId', 'label', 'opens', 'starts', 'completes', 'completionRate'],
  },
  {
    id: 'formacao_crista',
    title: '10. Formação Cristã (Agregado)',
    description: 'Jornadas, temas disponíveis e métricas agregadas de conclusão (diário privado nunca exportado).',
    category: 'Formação',
    defaultColumns: ['jornadaId', 'titulo', 'temasCount', 'referenciaAncora'],
  },
  {
    id: 'colecionaveis',
    title: '11. Colecionáveis e Flashcards',
    description: 'Inventário de categorias ativas/expansíveis (203 cards) e uso agregado.',
    category: 'Coleção',
    defaultColumns: ['categoriaId', 'titulo', 'ativa', 'quantidadeItens'],
  },
  {
    id: 'traducoes',
    title: '12. Status de Traduções Bíblicas',
    description: 'Governança independente das 21 traduções, escopos ativos e eventos recentes.',
    category: 'Operações',
    defaultColumns: ['short', 'label', 'style', 'origem', 'statusBloqueio'],
  },
  {
    id: 'erros',
    title: '13. Erros e Diagnósticos Técnicos',
    description: 'Ocorrências de sessão e erros persistentes sanitizados (tokens/e-mails redigidos).',
    category: 'Diagnósticos',
    defaultColumns: ['timestampIso', 'severity', 'category', 'module', 'status', 'message'],
  },
  {
    id: 'auditoria',
    title: '14. Auditoria Administrativa',
    description: 'Registro de alterações administrativas, justificativas, resultados e reversões.',
    category: 'Segurança',
    defaultColumns: ['createdAtIso', 'action', 'category', 'module', 'result', 'summary'],
  },
  {
    id: 'desempenho',
    title: '15. Desempenho Operacional',
    description: 'Indicadores de disponibilidade, erros abertos, cache PWA e limites de cota.',
    category: 'Operações',
    defaultColumns: ['indicador', 'valor', 'status', 'recomendacao'],
  },
  {
    id: 'saude_firebase',
    title: '16. Saúde Técnica e Firebase',
    description: 'Serviços ativos, cotas Spark/Blaze, telemetria local de sessão vs APIs Cloud oficiais pendentes.',
    category: 'Infraestrutura',
    defaultColumns: ['servico', 'categoria', 'estado', 'classificacao', 'origem', 'resumo'],
  },
  {
    id: 'custos_despesas',
    title: '17. Custos, Despesas e Orçamento',
    description: 'Despesas reais/planejadas em BRL/USD, recorrentes vs pontuais e orçamento configurado vs realizado.',
    category: 'Financeiro',
    defaultColumns: ['data', 'titulo', 'categoria', 'valorOriginal', 'moeda', 'periodicidade', 'status', 'classificacao'],
  },
  {
    id: 'projecoes_simulacoes',
    title: '18. Projeções e Simulações (Crescimento & Infra)',
    description: 'Horizontes de 3, 6, 12 e 24 meses de usuários, consumo Firestore, custos estimados e gargalos (SIMULADO).',
    category: 'Simulações',
    defaultColumns: ['mes', 'usuariosTotais', 'mau', 'leiturasDia', 'escritasDia', 'storageGib', 'planoSugerido', 'custoTotalBrl', 'classificacao'],
  },
  {
    id: 'monetizacao',
    title: '19. Simulação de Monetização e Break-Even',
    description: 'Receita bruta, taxas de loja/gateway, receita líquida, resultado operacional e ponto de equilíbrio (SIMULADO).',
    category: 'Monetização',
    defaultColumns: ['mes', 'ativos', 'pagantes', 'receitaBrutaBrl', 'taxasBrl', 'receitaLiquidaBrl', 'despesasBrl', 'resultadoBrl', 'classificacao'],
  },
  {
    id: 'escalabilidade',
    title: '20. Escalabilidade, Cotas e Prontidão Android',
    description: 'Limites de cota Spark/Blaze, pontos de atenção de escala e checklist técnico Android/Play Integrity.',
    category: 'Infraestrutura',
    defaultColumns: ['item', 'tipo', 'status', 'detalhe', 'proximoPasso'],
  },
  {
    id: 'roadmap_pendencias',
    title: '21. Roadmap Estratégico e Pendências',
    description: 'Tarefas das 9 frentes estratégicas, prioridades, bloqueios, dependências e custos planejados vs reais.',
    category: 'Planejamento',
    defaultColumns: ['titulo', 'frente', 'prioridade', 'status', 'responsavel', 'prazo', 'custoPlanejadoBrl', 'custoRealBrl'],
  },
  {
    id: 'auditoria_dados',
    title: '22. Auditoria e Qualidade dos Dados (REAL vs ESTIMADO)',
    description: 'Matriz de confiabilidade de todos os KPIs executivos com fonte, período, cálculo e limitações explícitas.',
    category: 'Governança',
    defaultColumns: ['indicador', 'valor', 'classificacao', 'fonte', 'periodo', 'metodo', 'limitacao'],
  },
  {
    id: 'confiabilidade_dados',
    title: '23. Confiabilidade de Dados (7 Dimensões)',
    description: 'Diagnóstico objetivo de integridade de eventos, consistência, cobertura histórica, frescor, integrações, inconsistências e amostras insuficientes.',
    category: 'Governança',
    defaultColumns: ['dimensao', 'status', 'resumo', 'causa', 'correcaoSugerida'],
  },
  {
    id: 'seguranca_governanca',
    title: '24. Infraestrutura, Segurança e Governança (7 Colunas)',
    description: 'Auditoria completa de serviços (Auth, Firestore, Rules, App Check, RBAC, Cloud Functions) com estado real, custo e prioridade P0–P4.',
    category: 'Segurança',
    defaultColumns: ['servico', 'estadoReal', 'configuracaoNecessaria', 'dependencias', 'custoConhecido', 'necessidadeContratacao', 'prioridade'],
  },
];

export interface ReportDataset {
  reportId: AdminReportTypeId;
  title: string;
  subtitle: string;
  periodLabel: string;
  generatedAtIso: string;
  methodologyNote: string;
  summaryKpis: Array<{ label: string; value: string }>;
  columns: Array<{ key: string; label: string }>;
  rows: Array<Record<string, string | number | boolean>>;
  chartBars?: Array<{ label: string; value: number }>;
  extraSheets?: XlsxSheetInput[];
}

export interface BuildReportInput {
  reportType: AdminReportTypeId;
  period: AnalyticsPeriod;
  periodLabelOverride?: string;
  detailLevel: AdminReportDetailLevel;
  moduleFilterIds?: string[];
  selectedFieldKeys?: string[];
  analyticsSummary: AnalyticsOverviewSummary | null;
  executiveSnapshot?: ExecutiveAnalyticsSnapshot | null;
  dataReliability?: DataReliabilitySummary | null;
  technicalHealth?: TechnicalHealthSnapshot | null;
  financeSummary?: FinanceSummarySnapshot | null;
  expenses?: readonly AdminExpenseItem[];
  growthSimulation?: GrowthInfraSimulationResult | null;
  monetizationSimulation?: MonetizationSimulationResult | null;
  savedSimulations?: readonly SavedAdminSimulation[];
  roadmapTasks?: readonly AdminRoadmapTask[];
  roadmapSummary?: RoadmapSummarySnapshot | null;
  users: AdminUserDiagnosticRow[];
  leaderboardEntries: Array<{
    displayName: string;
    xp: number;
    rankBadgeLabel: string;
    rankTitle: string;
    achievementsCount: number;
    completedLessons: number;
    readChapters: number;
    streakDays: number;
  }>;
  appConfig: PublicAppConfig;
  sessionLogs: RuntimeLogEntry[];
  persistentErrors: PersistentErrorLogEntry[];
  auditLogs: AdminAuditLogEntry[];
  generatedAtIsoOverride?: string;
}

const PERIOD_LABELS: Record<AnalyticsPeriod, string> = {
  '24h': 'Últimas 24 horas',
  '7d': 'Últimos 7 dias',
  '30d': 'Últimos 30 dias',
  '90d': 'Últimos 90 dias',
  '12m': 'Últimos 12 meses',
  all: 'Todo o período disponível',
  custom: 'Período personalizado',
};

export function buildAdminReportDataset(input: BuildReportInput): ReportDataset {
  const nowIso = input.generatedAtIsoOverride ?? new Date().toISOString();
  const def =
    ADMIN_REPORT_CATALOG.find((r) => r.id === input.reportType) ?? ADMIN_REPORT_CATALOG[0];
  const periodLabel = input.periodLabelOverride || PERIOD_LABELS[input.period] || input.period;
  const analytics = input.analyticsSummary;
  const exec = input.executiveSnapshot;
  const modFilterSet =
    input.moduleFilterIds && input.moduleFilterIds.length > 0
      ? new Set(input.moduleFilterIds)
      : null;

  const limitByDetail = (len: number) =>
    input.detailLevel === 'resumido'
      ? Math.min(len, 15)
      : input.detailLevel === 'padrao'
        ? Math.min(len, 100)
        : Math.min(len, input.appConfig.platformSettings?.maxExportRows ?? 500);

  let columns: Array<{ key: string; label: string }> = [];
  let rows: Array<Record<string, string | number | boolean>> = [];
  let summaryKpis: Array<{ label: string; value: string }> = [];
  let chartBars: Array<{ label: string; value: number }> = [];
  const extraSheets: XlsxSheetInput[] = [];

  switch (input.reportType) {
    case 'geral': {
      summaryKpis = [
        { label: 'Usuários carregados (REAL)', value: String(input.users.length) },
        { label: 'DAU / WAU / MAU (REAL)', value: exec ? `${exec.dau} / ${exec.wau} / ${exec.mau}` : String(analytics?.activeUsers ?? 0) },
        { label: 'Sessões totais (REAL)', value: String(analytics?.totalSessions ?? 0) },
        { label: 'Conclusões (REAL)', value: String(analytics?.totalCompletes ?? 0) },
        { label: 'Módulos gerenciáveis', value: String(MANAGED_MODULES.length) },
        { label: 'Erros abertos (REAL)', value: String(input.persistentErrors.filter((e) => e.status !== 'resolved').length) },
      ];
      columns = [
        { key: 'indicador', label: 'Indicador' },
        { key: 'valor', label: 'Valor' },
        { key: 'classificacao', label: 'Classificação' },
        { key: 'categoria', label: 'Categoria' },
        { key: 'observacao', label: 'Observação' },
      ];
      rows = [
        { indicador: 'Versão oficial', valor: APP_VERSION_LABEL, classificacao: 'REAL', categoria: 'Plataforma', observacao: 'Fonte versioning.ts' },
        { indicador: 'Contas carregadas', valor: input.users.length, classificacao: 'REAL', categoria: 'Usuários', observacao: 'Paginação Firestore /users' },
        { indicador: 'Usuários ativos no período', valor: analytics?.activeUsers ?? 0, classificacao: 'REAL', categoria: 'Analytics', observacao: periodLabel },
        { indicador: 'DAU / WAU / MAU', valor: exec ? `${exec.dau} / ${exec.wau} / ${exec.mau}` : 'INDISPONÍVEL', classificacao: exec ? 'REAL' : 'INDISPONIVEL', categoria: 'Engajamento', observacao: 'Firestore /analytics_user_daily' },
        { indicador: 'Retenção D1 / D7 / D30', valor: exec ? `${exec.retentionD1.ratePercent ?? 'INDISPONÍVEL'}% / ${exec.retentionD7.ratePercent ?? 'INDISPONÍVEL'}% / ${exec.retentionD30.ratePercent ?? 'INDISPONÍVEL'}%` : 'INDISPONÍVEL', classificacao: exec?.retentionD1.classification ?? 'INDISPONIVEL', categoria: 'Retenção', observacao: 'Coorte real observada' },
        { indicador: 'Sessões / Aberturas', valor: analytics?.totalSessions ?? 0, classificacao: 'REAL', categoria: 'Analytics', observacao: 'Deduplicado por sessão' },
        { indicador: 'Atividades concluídas', valor: analytics?.totalCompletes ?? 0, classificacao: 'REAL', categoria: 'Analytics', observacao: `Taxa ${analytics?.overallCompletionRate ?? 0}%` },
        { indicador: 'Traduções remotas', valor: input.appConfig.translationsEnabled ? 'Ativas' : 'Pausadas', classificacao: 'REAL', categoria: 'Operações', observacao: `Modo ${input.appConfig.translationMode}` },
        { indicador: 'Despesas pagas acumuladas (manual)', valor: input.financeSummary ? `R$ ${input.financeSummary.accumulatedPaidBrl.toFixed(2)}` : 'INDISPONÍVEL', classificacao: input.financeSummary ? 'REAL' : 'INDISPONIVEL', categoria: 'Financeiro', observacao: 'Não inclui fatura Cloud Billing externa' },
        { indicador: 'Registros de auditoria', valor: input.auditLogs.length, classificacao: 'REAL', categoria: 'Segurança', observacao: 'Trilha /admin_logs' },
      ];
      chartBars = (analytics?.modules ?? [])
        .slice()
        .sort((a, b) => b.opens - a.opens)
        .slice(0, 8)
        .map((m) => ({ label: m.label, value: m.opens }));
      break;
    }

    case 'usuarios': {
      summaryKpis = [
        { label: 'Contas listadas', value: String(input.users.length) },
        { label: 'Contas ativas', value: String(input.users.filter((u) => u.accountStatus !== 'suspended').length) },
        { label: 'Contas suspensas', value: String(input.users.filter((u) => u.accountStatus === 'suspended').length) },
        { label: 'Administradores', value: String(input.users.filter((u) => u.isAdmin).length) },
      ];
      columns = [
        { key: 'handle', label: 'Identificador' },
        { key: 'displayName', label: 'Nome' },
        { key: 'activeProfileSlot', label: 'Perfil Ativo' },
        { key: 'accountStatus', label: 'Status' },
        { key: 'isAdmin', label: 'Admin' },
        { key: 'createdAtIso', label: 'Criado em' },
      ];
      rows = input.users.slice(0, limitByDetail(input.users.length)).map((u) => ({
        handle: buildPublicUserHandle(u.uid),
        displayName: u.displayName,
        activeProfileSlot: u.activeProfileSlot || 'slot_1',
        accountStatus: u.accountStatus === 'suspended' ? 'Suspensa' : 'Ativa',
        isAdmin: u.isAdmin ? 'Sim' : 'Não',
        createdAtIso: u.createdAtIso ? u.createdAtIso.slice(0, 10) : '-',
      }));
      break;
    }

    case 'crescimento': {
      const timeline = analytics?.dailyTimeline ?? [];
      summaryKpis = [
        { label: 'Dias com atividade', value: String(timeline.length) },
        { label: 'Usuários ativos', value: String(analytics?.activeUsers ?? 0) },
        { label: 'Período anterior (usuários)', value: String(analytics?.previousActiveUsers ?? 0) },
        { label: 'Retenção média', value: `${analytics?.overallReturnRate ?? 0}%` },
      ];
      columns = [
        { key: 'dateKey', label: 'Data' },
        { key: 'activeUsers', label: 'Usuários Únicos' },
        { key: 'opens', label: 'Aberturas' },
        { key: 'starts', label: 'Inícios' },
        { key: 'completes', label: 'Conclusões' },
      ];
      rows = timeline.slice(0, limitByDetail(timeline.length)).map((pt) => ({
        dateKey: pt.dateKey,
        activeUsers: pt.activeUsers,
        opens: pt.opens,
        starts: pt.starts,
        completes: pt.completes,
      }));
      chartBars = timeline.slice(-10).map((pt) => ({ label: pt.dateKey.slice(5), value: pt.activeUsers }));
      break;
    }

    case 'modulos': {
      const list = MANAGED_MODULES.filter((m) => !modFilterSet || modFilterSet.has(m.id));
      const aggMap = new Map((analytics?.modules ?? []).map((m) => [m.moduleId, m]));
      summaryKpis = [
        { label: 'Módulos listados', value: String(list.length) },
        { label: 'Ativos', value: String(list.filter((m) => getModuleGovernanceState(m.id, input.appConfig) === 'active').length) },
        { label: 'Pausados / Ocultos', value: String(list.filter((m) => getModuleGovernanceState(m.id, input.appConfig) !== 'active').length) },
      ];
      columns = [
        { key: 'moduleId', label: 'ID' },
        { key: 'label', label: 'Módulo' },
        { key: 'estadoAdmin', label: 'Estado' },
        { key: 'opens', label: 'Aberturas' },
        { key: 'uniqueUsers', label: 'Usuários Únicos' },
        { key: 'completes', label: 'Conclusões' },
        { key: 'completionRate', label: 'Conclusão (%)' },
      ];
      rows = list.slice(0, limitByDetail(list.length)).map((m) => {
        const met = aggMap.get(m.id);
        return {
          moduleId: m.id,
          label: m.name,
          estadoAdmin: getModuleGovernanceState(m.id, input.appConfig),
          opens: met?.opens ?? 0,
          uniqueUsers: met?.uniqueUsers ?? 0,
          completes: met?.completes ?? 0,
          completionRate: met?.completionRate ?? 0,
        };
      });
      chartBars = rows
        .slice()
        .sort((a, b) => Number(b.opens) - Number(a.opens))
        .slice(0, 8)
        .map((r) => ({ label: String(r.label), value: Number(r.opens) }));
      break;
    }

    case 'analytics': {
      const mods = (analytics?.modules ?? [])
        .filter((m) => !modFilterSet || modFilterSet.has(m.moduleId))
        .slice()
        .sort((a, b) => b.opens - a.opens);
      summaryKpis = [
        { label: 'Usuários ativos', value: String(analytics?.activeUsers ?? 0) },
        { label: 'Sessões', value: String(analytics?.totalSessions ?? 0) },
        { label: 'Inícios', value: String(analytics?.totalStarts ?? 0) },
        { label: 'Conclusões', value: String(analytics?.totalCompletes ?? 0) },
        { label: 'Taxa de conclusão', value: `${analytics?.overallCompletionRate ?? 0}%` },
        { label: 'Taxa de retorno', value: `${analytics?.overallReturnRate ?? 0}%` },
      ];
      columns = [
        { key: 'moduleId', label: 'ID' },
        { key: 'label', label: 'Módulo' },
        { key: 'category', label: 'Categoria' },
        { key: 'opens', label: 'Aberturas' },
        { key: 'starts', label: 'Inícios' },
        { key: 'completes', label: 'Conclusões' },
        { key: 'abandons', label: 'Abandonos' },
        { key: 'completionRate', label: 'Conclusão %' },
        { key: 'returnRate', label: 'Retorno %' },
        { key: 'opensDeltaPercent', label: 'Variação %' },
      ];
      rows = mods.slice(0, limitByDetail(mods.length)).map((m) => ({
        moduleId: m.moduleId,
        label: m.label,
        category: m.category,
        opens: m.opens,
        starts: m.starts,
        completes: m.completes,
        abandons: m.abandons,
        completionRate: m.completionRate,
        returnRate: m.returnRate,
        opensDeltaPercent: m.opensDeltaPercent ?? 0,
      }));
      chartBars = mods.slice(0, 8).map((m) => ({ label: m.label, value: m.opens }));
      if (analytics?.categoryDistribution && analytics.categoryDistribution.length > 0) {
        extraSheets.push({
          name: 'Por_Categoria',
          columns: ['Categoria', 'Aberturas', 'Inícios', 'Conclusões', 'Participação (%)'],
          rows: analytics.categoryDistribution.map((c) => [
            c.category,
            c.opens,
            c.starts,
            c.completes,
            c.sharePercent,
          ]),
        });
      }
      break;
    }

    case 'conquistas': {
      const byCat = new Map<string, { count: number; xp: number; rarities: Set<string> }>();
      for (const a of ALL_ACHIEVEMENTS) {
        const catKey = a.category ?? 'Geral';
        const prev = byCat.get(catKey) ?? { count: 0, xp: 0, rarities: new Set() };
        prev.count += 1;
        prev.xp += a.xpReward;
        if (a.rarity) prev.rarities.add(a.rarity);
        byCat.set(catKey, prev);
      }
      summaryKpis = [
        { label: 'Total no catálogo', value: String(ALL_ACHIEVEMENTS.length) },
        { label: 'Categorias', value: String(byCat.size) },
        {
          label: 'XP total catálogo',
          value: String(ALL_ACHIEVEMENTS.reduce((s, a) => s + a.xpReward, 0)),
        },
      ];
      columns = [
        { key: 'category', label: 'Categoria' },
        { key: 'quantidade', label: 'Conquistas' },
        { key: 'xpTotalCategoria', label: 'XP Acumulado' },
        { key: 'raridades', label: 'Raridades' },
      ];
      rows = Array.from(byCat.entries()).map(([cat, info]) => ({
        category: cat,
        quantidade: info.count,
        xpTotalCategoria: info.xp,
        raridades: Array.from(info.rarities).join(', ') || 'Comum',
      }));
      chartBars = rows.map((r) => ({ label: String(r.category), value: Number(r.quantidade) }));
      break;
    }

    case 'xp':
    case 'ranking': {
      const totalXp = input.leaderboardEntries.reduce((s, e) => s + e.xp, 0);
      const avgXp =
        input.leaderboardEntries.length > 0
          ? Math.round(totalXp / input.leaderboardEntries.length)
          : 0;
      summaryKpis = [
        { label: 'Participantes públicos', value: String(input.leaderboardEntries.length) },
        { label: 'XP agregado (Top 100)', value: totalXp.toLocaleString('pt-BR') },
        { label: 'Média XP', value: avgXp.toLocaleString('pt-BR') },
        { label: 'Maior XP', value: String(input.leaderboardEntries[0]?.xp ?? 0) },
      ];
      columns = [
        { key: 'posicao', label: 'Posição' },
        { key: 'displayName', label: 'Estudante' },
        { key: 'xp', label: 'XP' },
        { key: 'rankBadgeLabel', label: 'Insígnia' },
        { key: 'rankTitle', label: 'Título de Rank' },
        { key: 'achievementsCount', label: 'Conquistas' },
        { key: 'completedLessons', label: 'Lições' },
        { key: 'streakDays', label: 'Ofensiva (d)' },
      ];
      rows = input.leaderboardEntries
        .slice(0, limitByDetail(input.leaderboardEntries.length))
        .map((e, i) => ({
          posicao: i + 1,
          displayName: e.displayName,
          xp: e.xp,
          rankBadgeLabel: e.rankBadgeLabel,
          rankTitle: e.rankTitle,
          achievementsCount: e.achievementsCount,
          completedLessons: e.completedLessons,
          streakDays: e.streakDays,
        }));
      chartBars = rows.slice(0, 8).map((r) => ({ label: String(r.displayName), value: Number(r.xp) }));
      break;
    }

    case 'tarefas_diarias': {
      const modMap = new Map((analytics?.modules ?? []).map((m) => [m.moduleId, m]));
      const dailyAnalytics = modMap.get('tarefas_diarias');
      summaryKpis = [
        { label: 'Módulos integrados', value: String(DAILY_TASK_MODULE_REGISTRY.length) },
        { label: 'Sessões Tarefas Diárias', value: String(dailyAnalytics?.opens ?? 0) },
        { label: 'Conclusões registradas', value: String(dailyAnalytics?.completes ?? 0) },
      ];
      columns = [
        { key: 'moduleId', label: 'Módulo' },
        { key: 'label', label: 'Nome' },
        { key: 'opens', label: 'Aberturas' },
        { key: 'starts', label: 'Inícios' },
        { key: 'completes', label: 'Conclusões' },
        { key: 'completionRate', label: 'Conclusão (%)' },
      ];
      rows = DAILY_TASK_MODULE_REGISTRY.map((reg) => {
        const m = modMap.get(reg.id);
        return {
          moduleId: reg.id,
          label: reg.label,
          opens: m?.opens ?? 0,
          starts: m?.starts ?? 0,
          completes: m?.completes ?? 0,
          completionRate: m?.completionRate ?? 0,
        };
      });
      chartBars = rows
        .slice()
        .sort((a, b) => Number(b.completes) - Number(a.completes))
        .slice(0, 8)
        .map((r) => ({ label: String(r.label), value: Number(r.completes) }));
      break;
    }

    case 'formacao_crista': {
      const fcMod = (analytics?.modules ?? []).find((m) => m.moduleId === 'formacao_crista');
      summaryKpis = [
        { label: 'Jornadas disponíveis', value: String(FORMATION_JOURNEYS.length) },
        { label: 'Temas práticos', value: String(ALL_FORMATION_TOPICS.length) },
        { label: 'Aberturas no período', value: String(fcMod?.opens ?? 0) },
        { label: 'Conclusões no período', value: String(fcMod?.completes ?? 0) },
      ];
      columns = [
        { key: 'jornadaId', label: 'ID Jornada' },
        { key: 'titulo', label: 'Jornada' },
        { key: 'temasCount', label: 'Temas' },
        { key: 'referenciaAncora', label: 'Referência Base' },
      ];
      rows = FORMATION_JOURNEYS.map((j) => ({
        jornadaId: j.id,
        titulo: j.title,
        temasCount: j.topicIds.length,
        referenciaAncora: j.anchorReference,
      }));
      break;
    }

    case 'colecionaveis': {
      const colMod = (analytics?.modules ?? []).find((m) => m.moduleId === 'colecionaveis');
      summaryKpis = [
        { label: 'Itens no catálogo', value: String(ALL_COLLECTIBLES.length) },
        { label: 'Categorias totais', value: String(COLLECTIBLE_CATEGORIES.length) },
        { label: 'Sessões Colecionáveis', value: String(colMod?.opens ?? 0) },
        { label: 'Revisões concluídas', value: String(colMod?.completes ?? 0) },
      ];
      columns = [
        { key: 'categoriaId', label: 'ID Categoria' },
        { key: 'titulo', label: 'Categoria' },
        { key: 'ativa', label: 'Ativa' },
        { key: 'quantidadeItens', label: 'Quantidade' },
      ];
      rows = COLLECTIBLE_CATEGORIES.map((c) => ({
        categoriaId: c.id,
        titulo: c.label,
        ativa: c.active ? 'Sim' : 'Preparada para expansão',
        quantidadeItens: ALL_COLLECTIBLES.filter((item) => item.categoryId === c.id).length,
      }));
      break;
    }

    case 'traducoes': {
      summaryKpis = [
        { label: 'Traduções mapeadas', value: String(ALL_TRANSLATIONS.length) },
        { label: 'Downloads remotos', value: input.appConfig.translationsEnabled ? 'Ativos' : 'Bloqueados' },
        { label: 'Modo atual', value: input.appConfig.translationMode },
      ];
      columns = [
        { key: 'short', label: 'Sigla' },
        { key: 'label', label: 'Tradução' },
        { key: 'style', label: 'Estilo' },
        { key: 'origem', label: 'Origem' },
        { key: 'statusBloqueio', label: 'Download Remoto' },
      ];
      rows = ALL_TRANSLATIONS.map((t) => ({
        short: t.short,
        label: t.label,
        style: t.style,
        origem: t.bundledOffline ? 'Integrada' : 'Externa sob demanda (IndexedDB)',
        statusBloqueio: input.appConfig.translationsEnabled ? 'Liberado' : 'Bloqueado pela Admin',
      }));
      break;
    }

    case 'erros': {
      const redact = (s: string) =>
        s
          .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
          .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]')
          .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[redacted-email]');
      const combined = [
        ...input.persistentErrors.map((e) => ({
          timestampIso: e.timestampIso,
          severity: e.severity,
          category: e.category,
          module: e.module,
          status: e.status,
          message: redact(e.message),
        })),
        ...input.sessionLogs
          .filter((l) => l.severity !== 'info')
          .map((l) => ({
            timestampIso: l.timestampIso,
            severity: l.severity,
            category: l.category,
            module: l.module,
            status: 'sessao_local',
            message: redact(l.message),
          })),
      ];
      summaryKpis = [
        { label: 'Erros persistentes', value: String(input.persistentErrors.length) },
        { label: 'Em aberto', value: String(input.persistentErrors.filter((e) => e.status === 'open').length) },
        { label: 'Alertas de sessão', value: String(input.sessionLogs.filter((l) => l.severity !== 'info').length) },
      ];
      columns = [
        { key: 'timestampIso', label: 'Data/Hora' },
        { key: 'severity', label: 'Severidade' },
        { key: 'category', label: 'Categoria' },
        { key: 'module', label: 'Módulo' },
        { key: 'status', label: 'Status' },
        { key: 'message', label: 'Resumo Sanitizado' },
      ];
      rows = combined.slice(0, limitByDetail(combined.length));
      break;
    }

    case 'auditoria': {
      summaryKpis = [
        { label: 'Ações auditadas', value: String(input.auditLogs.length) },
        { label: 'Sucesso', value: String(input.auditLogs.filter((l) => l.result === 'success').length) },
        { label: 'Reversíveis', value: String(input.auditLogs.filter((l) => l.reversible).length) },
      ];
      columns = [
        { key: 'createdAtIso', label: 'Data/Hora' },
        { key: 'action', label: 'Ação' },
        { key: 'category', label: 'Categoria' },
        { key: 'module', label: 'Módulo' },
        { key: 'result', label: 'Resultado' },
        { key: 'summary', label: 'Resumo' },
      ];
      rows = input.auditLogs.slice(0, limitByDetail(input.auditLogs.length)).map((l) => ({
        createdAtIso: l.createdAtIso,
        action: l.action,
        category: l.category,
        module: l.module,
        result: l.result,
        summary: l.summary,
      }));
      break;
    }

    case 'desempenho': {
      const openErrCount = input.persistentErrors.filter((e) => e.status === 'open').length;
      const sessionErrCount = input.sessionLogs.filter((l) => l.severity === 'error').length;
      summaryKpis = [
        { label: 'Versão oficial', value: APP_VERSION_LABEL },
        { label: 'Erros abertos', value: String(openErrCount) },
        { label: 'Erros sessão local', value: String(sessionErrCount) },
        { label: 'Taxa de conclusão', value: `${analytics?.overallCompletionRate ?? 0}%` },
      ];
      columns = [
        { key: 'indicador', label: 'Indicador Operacional' },
        { key: 'valor', label: 'Valor Atual' },
        { key: 'status', label: 'Estado' },
        { key: 'recomendacao', label: 'Recomendação' },
      ];
      rows = [
        {
          indicador: 'Captura de Analytics em lote',
          valor: input.appConfig.platformSettings.analyticsCaptureEnabled ? 'Ativa (debounce 15s)' : 'Pausada',
          status: input.appConfig.platformSettings.analyticsCaptureEnabled ? 'Saudável' : 'Pausada',
          recomendacao: 'Manter debounce >= 15s para preservar cota Firestore.',
        },
        {
          indicador: 'Ranking Global Top 100',
          valor: input.appConfig.platformSettings.leaderboardEnabled ? 'Ativo' : 'Pausado',
          status: 'Saudável',
          recomendacao: 'Consultas limitadas a 100 documentos sem PII.',
        },
        {
          indicador: 'Erros persistentes em aberto',
          valor: openErrCount,
          status: openErrCount > 5 ? 'Atenção' : 'Normal',
          recomendacao: 'Triar ocorrências na aba Diagnósticos.',
        },
        {
          indicador: 'Downloads remotos de traduções',
          valor: input.appConfig.translationsEnabled ? 'Habilitado' : 'Bloqueado',
          status: input.appConfig.translationsEnabled ? 'Normal' : 'Bloqueio ativo',
          recomendacao: 'Bloquear em picos para zero consumo externo.',
        },
      ];
      break;
    }

    case 'saude_firebase': {
      const th = input.technicalHealth;
      summaryKpis = [
        { label: 'Projeto Firebase', value: th?.projectId ?? 'N/D' },
        { label: 'App Check Web', value: th?.appCheckStatus === 'active' ? 'Ativo' : 'Aguardando site key' },
        { label: 'Leituras sessão local', value: String(th?.sessionTelemetry.reads ?? 0) },
        { label: 'Escritas sessão local', value: String(th?.sessionTelemetry.writes ?? 0) },
        { label: 'Cloud Billing/Monitoring', value: 'INDISPONÍVEL' },
      ];
      columns = [
        { key: 'servico', label: 'Serviço / Integração' },
        { key: 'categoria', label: 'Categoria' },
        { key: 'estado', label: 'Estado' },
        { key: 'classificacao', label: 'Classificação' },
        { key: 'origem', label: 'Origem' },
        { key: 'resumo', label: 'Resumo Técnico' },
      ];
      rows = (th?.services ?? []).map((s) => ({
        servico: s.name,
        categoria: s.category,
        estado: s.state,
        classificacao: s.classification,
        origem: s.origin === 'app_coletado' ? 'Coletado pelo App' : 'Cloud Oficial Requerido',
        resumo: s.summary,
      }));
      if (th?.quotaReferences) {
        extraSheets.push({
          name: 'Cotas_Firebase',
          columns: ['Recurso', 'Franquia Spark', 'Tarifa Blaze (USD)', 'Observado Sessão', 'Status Oficial Cloud'],
          rows: th.quotaReferences.map((q) => [
            q.resource,
            q.sparkLimitLabel,
            q.blazeUnitPriceUsd,
            q.appObservedValue,
            q.officialCloudStatus,
          ]),
        });
      }
      break;
    }

    case 'custos_despesas': {
      const fin = input.financeSummary;
      const list = input.expenses ?? [];
      summaryKpis = [
        {
          label: '1. Despesas pagas',
          value: fin?.sevenCategories[0]?.displayValue ?? 'Não informado / sem confirmação',
        },
        {
          label: '2. Despesas pendentes',
          value: fin?.sevenCategories[1]?.displayValue ?? 'Não informado / sem confirmação',
        },
        {
          label: '3. Recorrentes confirmadas',
          value: fin?.sevenCategories[2]?.displayValue ?? 'Não informado / sem confirmação',
        },
        {
          label: '4. Orçamento disponível',
          value: fin?.sevenCategories[3]?.displayValue ?? 'Não configurado',
        },
        {
          label: '5. Investimentos planejados',
          value: fin?.sevenCategories[4]?.displayValue ?? 'Nenhum lançado',
        },
        {
          label: '7. Receitas recebidas',
          value: fin?.sevenCategories[6]?.displayValue ?? 'Não informado / sem confirmação',
        },
      ];
      columns = [
        { key: 'data', label: 'Data' },
        { key: 'titulo', label: 'Lançamento' },
        { key: 'tipo', label: 'Tipo' },
        { key: 'categoria', label: 'Categoria' },
        { key: 'valorOriginal', label: 'Valor' },
        { key: 'moeda', label: 'Moeda' },
        { key: 'periodicidade', label: 'Periodicidade' },
        { key: 'status', label: 'Status' },
        { key: 'classificacao', label: 'Classificação' },
      ];
      rows = list.slice(0, limitByDetail(list.length)).map((e) => ({
        data: e.dateIso,
        titulo: e.title,
        tipo: e.entryKind ?? 'despesa',
        categoria: EXPENSE_CATEGORY_LABELS[e.category] ?? e.category,
        valorOriginal: e.amount,
        moeda: e.currency,
        periodicidade: EXPENSE_PERIODICITY_LABELS[e.periodicity] ?? e.periodicity,
        status: EXPENSE_STATUS_LABELS[e.status] ?? e.status,
        classificacao: e.status === 'planejado' ? 'ESTIMADO' : 'REAL',
      }));
      if (fin?.sevenCategories) {
        extraSheets.push({
          name: 'Separacao_7_Categorias',
          columns: ['Categoria Financeira', 'Valor Exibido', 'Classificação', 'Itens', 'Observação'],
          rows: fin.sevenCategories.map((b) => [
            b.label,
            b.displayValue,
            b.classification,
            b.itemsCount,
            b.note,
          ]),
        });
      }
      break;
    }

    case 'projecoes_simulacoes': {
      const sim = input.growthSimulation;
      summaryKpis = [
        { label: 'Classificação', value: 'SIMULADO' },
        { label: 'Usuários M12', value: sim ? String(sim.horizons.m12.totalUsers) : 'N/D' },
        { label: 'Custo Mensal M12', value: sim ? `R$ ${sim.horizons.m12.totalMonthlyCostBrl.toFixed(2)}` : 'N/D' },
        { label: 'Usuários M24', value: sim ? String(sim.horizons.m24.totalUsers) : 'N/D' },
        {
          label: 'Migração Blaze prevista',
          value: sim?.firstBlazeMigrationMonth ? `Mês ${sim.firstBlazeMigrationMonth}` : 'Dentro do Spark (24m)',
        },
      ];
      columns = [
        { key: 'mes', label: 'Mês' },
        { key: 'usuariosTotais', label: 'Usuários Totais' },
        { key: 'mau', label: 'MAU Estimado' },
        { key: 'leiturasDia', label: 'Leituras/Dia' },
        { key: 'escritasDia', label: 'Escritas/Dia' },
        { key: 'storageGib', label: 'Storage (GiB)' },
        { key: 'planoSugerido', label: 'Plano Firebase' },
        { key: 'custoTotalBrl', label: 'Custo Total (R$)' },
        { key: 'classificacao', label: 'Classificação' },
      ];
      rows = (sim?.timeline24m ?? []).map((p) => ({
        mes: `M${p.month}`,
        usuariosTotais: p.totalUsers,
        mau: p.mau,
        leiturasDia: p.avgDailyReads,
        escritasDia: p.avgDailyWrites,
        storageGib: p.storageGib,
        planoSugerido: p.recommendedTier,
        custoTotalBrl: p.totalMonthlyCostBrl,
        classificacao: 'SIMULADO',
      }));
      if (sim) {
        chartBars = [sim.horizons.m3, sim.horizons.m6, sim.horizons.m12, sim.horizons.m24].map((h) => ({
          label: `Mês ${h.month} (${h.mau} MAU)`,
          value: Math.round(h.totalMonthlyCostBrl),
        }));
      }
      break;
    }

    case 'monetizacao': {
      const mon = input.monetizationSimulation;
      summaryKpis = [
        { label: 'Classificação', value: 'SIMULADO' },
        { label: 'Receita Bruta M1', value: mon ? `R$ ${mon.grossTotalRevenueBrl.toFixed(2)}` : 'N/D' },
        { label: 'Receita Líquida M1', value: mon ? `R$ ${mon.netRevenueBrl.toFixed(2)}` : 'N/D' },
        { label: 'Resultado Operacional', value: mon ? `R$ ${mon.operatingResultBrl.toFixed(2)}` : 'N/D' },
        { label: 'Break-even (pagantes)', value: mon?.breakEvenPayingUsers ? String(mon.breakEvenPayingUsers) : 'N/D' },
        { label: 'Break-even (base total)', value: mon?.breakEvenTotalUsers ? String(mon.breakEvenTotalUsers) : 'N/D' },
      ];
      columns = [
        { key: 'mes', label: 'Mês' },
        { key: 'ativos', label: 'Usuários Ativos' },
        { key: 'pagantes', label: 'Pagantes' },
        { key: 'receitaBrutaBrl', label: 'Receita Bruta (R$)' },
        { key: 'taxasBrl', label: 'Taxas (R$)' },
        { key: 'receitaLiquidaBrl', label: 'Receita Líquida (R$)' },
        { key: 'despesasBrl', label: 'Despesas (R$)' },
        { key: 'resultadoBrl', label: 'Resultado (R$)' },
        { key: 'classificacao', label: 'Classificação' },
      ];
      rows = (mon?.projection12m ?? []).map((p) => ({
        mes: `M${p.month}`,
        ativos: p.activeUsers,
        pagantes: p.payingUsers,
        receitaBrutaBrl: p.grossRevenueBrl,
        taxasBrl: p.platformFeesBrl,
        receitaLiquidaBrl: p.netRevenueBrl,
        despesasBrl: p.totalExpensesBrl,
        resultadoBrl: p.operatingResultBrl,
        classificacao: 'SIMULADO',
      }));
      break;
    }

    case 'escalabilidade': {
      const th = input.technicalHealth;
      const androidItems = th?.androidReadiness ?? [];
      const extItems = th?.externalIntegrationsNeeded ?? [];
      summaryKpis = [
        { label: 'Checklist Android', value: `${androidItems.filter((a) => a.status === 'pronto').length}/${androidItems.length} prontos` },
        { label: 'Integrações externas pendentes', value: String(extItems.length) },
        {
          label: 'Gargalos simulados (24m)',
          value: String(input.growthSimulation?.criticalBottlenecksSummary.length ?? 0),
        },
      ];
      columns = [
        { key: 'item', label: 'Item de Escalabilidade' },
        { key: 'tipo', label: 'Frente' },
        { key: 'status', label: 'Status' },
        { key: 'detalhe', label: 'Diagnóstico' },
        { key: 'proximoPasso', label: 'Próximo Passo' },
      ];
      rows = [
        ...androidItems.map((a) => ({
          item: a.area,
          tipo: 'Android / Mobile',
          status: a.status,
          detalhe: a.detail,
          proximoPasso: a.nextStep,
        })),
        ...extItems.map((e) => ({
          item: e.name,
          tipo: 'Integração Cloud / Externa',
          status: 'pendente_config_externa',
          detalhe: e.purpose,
          proximoPasso: e.prerequisite,
        })),
      ];
      break;
    }

    case 'roadmap_pendencias': {
      const tasks = input.roadmapTasks ?? [];
      const rm = input.roadmapSummary;
      summaryKpis = [
        { label: 'Tarefas totais', value: String(rm?.totalTasks ?? tasks.length) },
        { label: 'Progresso concluído', value: `${rm?.completionPercent ?? 0}%` },
        { label: 'Bloqueadas', value: String(rm?.blockedCount ?? 0) },
        { label: 'Custo planejado', value: `R$ ${(rm?.totalPlannedCostBrl ?? 0).toFixed(2)}` },
        { label: 'Custo real', value: `R$ ${(rm?.totalActualCostBrl ?? 0).toFixed(2)}` },
      ];
      columns = [
        { key: 'titulo', label: 'Tarefa' },
        { key: 'frente', label: 'Frente' },
        { key: 'prioridade', label: 'Prioridade' },
        { key: 'status', label: 'Status' },
        { key: 'responsavel', label: 'Responsável' },
        { key: 'prazo', label: 'Prazo' },
        { key: 'custoPlanejadoBrl', label: 'Custo Planejado (R$)' },
        { key: 'custoRealBrl', label: 'Custo Real (R$)' },
      ];
      rows = tasks.slice(0, limitByDetail(tasks.length)).map((t) => ({
        titulo: t.title,
        frente: ROADMAP_CATEGORY_LABELS[t.category] ?? t.category,
        prioridade: ROADMAP_PRIORITY_LABELS[t.priority] ?? t.priority,
        status: ROADMAP_STATUS_LABELS[t.status] ?? t.status,
        responsavel: t.owner || '-',
        prazo: t.dueDateIso || '-',
        custoPlanejadoBrl: t.plannedCostBrl,
        custoRealBrl: t.actualCostBrl,
      }));
      break;
    }

    case 'auditoria_dados': {
      const kpis = exec?.kpis ?? [];
      summaryKpis = [
        { label: 'Indicadores auditados', value: String(kpis.length) },
        { label: 'Classificados REAL', value: String(kpis.filter((k) => k.provenance.classification === 'REAL').length) },
        { label: 'INCONSISTENTE', value: String(kpis.filter((k) => k.provenance.classification === 'INCONSISTENTE').length) },
        { label: 'ESTIMADO', value: String(kpis.filter((k) => k.provenance.classification === 'ESTIMADO').length) },
        { label: 'INDISPONÍVEL', value: String(kpis.filter((k) => k.provenance.classification === 'INDISPONIVEL').length) },
      ];
      columns = [
        { key: 'indicador', label: 'Indicador' },
        { key: 'valor', label: 'Valor' },
        { key: 'classificacao', label: 'Classificação' },
        { key: 'fonte', label: 'Fonte' },
        { key: 'periodo', label: 'Período' },
        { key: 'metodo', label: 'Cálculo / Metodologia' },
        { key: 'limitacao', label: 'Limitação / Observação' },
      ];
      rows = kpis.map((k) => ({
        indicador: k.label,
        valor: k.valueDisplay,
        classificacao: k.provenance.classification,
        fonte: k.provenance.source,
        periodo: k.provenance.periodLabel,
        metodo: k.provenance.method,
        limitacao: k.provenance.limitation ?? 'Sem limitações críticas conhecidas.',
      }));
      break;
    }

    case 'confiabilidade_dados': {
      const rel = input.dataReliability;
      summaryKpis = [
        { label: 'Estado geral', value: rel?.overallLabel ?? 'INDISPONÍVEL' },
        { label: 'Dimensões confiáveis', value: String(rel?.countsByStatus.confiavel ?? 0) },
        { label: 'Dimensões limitadas', value: String(rel?.countsByStatus.limitado ?? 0) },
        { label: 'Inconsistentes', value: String(rel?.countsByStatus.inconsistente ?? 0) },
        { label: 'Registros inconsistentes', value: String(rel?.inconsistentRecordsCount ?? 0) },
        { label: 'Amostra insuficiente', value: String(rel?.insufficientSampleIndicatorsCount ?? 0) },
      ];
      columns = [
        { key: 'dimensao', label: 'Dimensão Avaliada' },
        { key: 'status', label: 'Estado' },
        { key: 'resumo', label: 'Resumo Quantitativo' },
        { key: 'causa', label: 'Causa Objetiva' },
        { key: 'correcaoSugerida', label: 'Ação de Correção Sugerida' },
      ];
      rows = (rel?.dimensions ?? []).map((d) => ({
        dimensao: d.title,
        status: d.statusLabel,
        resumo: d.metricSummary,
        causa: d.cause,
        correcaoSugerida: d.suggestedFix,
      }));
      break;
    }

    case 'seguranca_governanca': {
      const table = input.technicalHealth?.infrastructureAuditTable ?? [];
      summaryKpis = [
        { label: 'Serviços auditados', value: String(table.length) },
        { label: 'Ativos', value: String(table.filter((r) => r.realState === 'ativo').length) },
        { label: 'Pendentes / Scaffold', value: String(table.filter((r) => r.realState !== 'ativo').length) },
        { label: 'Itens P0', value: String(table.filter((r) => r.priority === 'P0').length) },
      ];
      columns = [
        { key: 'servico', label: 'Serviço' },
        { key: 'estadoReal', label: 'Estado Real' },
        { key: 'configuracaoNecessaria', label: 'Configuração Necessária' },
        { key: 'dependencias', label: 'Dependências' },
        { key: 'custoConhecido', label: 'Custo Conhecido ou Não Confirmado' },
        { key: 'necessidadeContratacao', label: 'Necessidade de Contratação' },
        { key: 'prioridade', label: 'Prioridade' },
      ];
      rows = table.map((r) => ({
        servico: r.service,
        estadoReal: r.realStateLabel,
        configuracaoNecessaria: r.requiredConfiguration,
        dependencias: r.dependencies,
        custoConhecido: r.costStatus,
        necessidadeContratacao: r.contractingNeedLabel,
        prioridade: r.priority,
      }));
      break;
    }
  }

  // Apply custom field filter if user selected specific columns
  if (input.selectedFieldKeys && input.selectedFieldKeys.length > 0) {
    const allowed = new Set(input.selectedFieldKeys);
    const filteredCols = columns.filter((c) => allowed.has(c.key));
    if (filteredCols.length > 0) {
      columns = filteredCols;
    }
  }

  return {
    reportId: input.reportType,
    title: def.title,
    subtitle: def.description,
    periodLabel,
    generatedAtIso: nowIso,
    methodologyNote:
      'Relatório gerado a partir de snapshot unificado do Tevok. Dados reais, estimados, simulados e indisponíveis são classificados explicitamente. Diários privados, notas pessoais, senhas, tokens, e-mails privados e convicção religiosa sensível nunca são exportados.',
    summaryKpis,
    columns,
    rows,
    chartBars,
    extraSheets,
  };
}

export function buildReportCsvString(dataset: ReportDataset): string {
  const escapeCell = (val: unknown): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r;]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = dataset.columns.map((c) => escapeCell(c.label)).join(',');
  const dataLines = dataset.rows.map((row) =>
    dataset.columns.map((c) => escapeCell(row[c.key])).join(','),
  );
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
}

export function buildReportJsonString(dataset: ReportDataset): string {
  return JSON.stringify(
    {
      schemaVersion: '1.1',
      application: APP_NAME,
      appVersion: APP_VERSION_LABEL,
      reportId: dataset.reportId,
      title: dataset.title,
      period: dataset.periodLabel,
      generatedAtIso: dataset.generatedAtIso,
      methodology: dataset.methodologyNote,
      summaryKpis: dataset.summaryKpis,
      columns: dataset.columns,
      totalRecords: dataset.rows.length,
      records: dataset.rows,
    },
    null,
    2,
  );
}

export function buildReportXlsxBytes(dataset: ReportDataset): Uint8Array {
  const sheets: XlsxSheetInput[] = [
    {
      name: 'Resumo_Executivo',
      columns: ['Indicador', 'Valor'],
      rows: [
        ['Aplicativo', `${APP_NAME} v${APP_VERSION_LABEL}`],
        ['Relatório', dataset.title],
        ['ID do Relatório', dataset.reportId],
        ['Período', dataset.periodLabel],
        ['Gerado em (ISO)', dataset.generatedAtIso],
        ['Total de registros', dataset.rows.length],
        ...dataset.summaryKpis.map((k) => [k.label, k.value]),
        ['Metodologia', dataset.methodologyNote],
      ],
      freezeHeader: false,
      autoFilter: false,
    },
    {
      name: 'Dados_Detalhados',
      columns: dataset.columns.map((c) => c.label),
      rows: dataset.rows.map((r) => dataset.columns.map((c) => r[c.key] ?? '')),
      freezeHeader: true,
      autoFilter: true,
    },
    {
      name: 'Auditoria_Calculos',
      columns: ['Campo / Regra', 'Definição Auditável', 'Classificação'],
      rows: [
        ['Versão do Aplicativo', `${APP_NAME} v${APP_VERSION_LABEL}`, 'REAL'],
        ['Data/Hora de Geração', dataset.generatedAtIso, 'REAL'],
        ['Período Selecionado', dataset.periodLabel, 'REAL'],
        ['Registros Exportados', dataset.rows.length, 'REAL'],
        [
          'Taxa de Conclusão (v0.6.2+)',
          'v2 pareado = (pairedCompletes / v2Starts) * 100; bruto = (completes / starts) * 100. Nunca cortada artificialmente em 100%.',
          'REAL',
        ],
        [
          'Retenção D1/D7/D30',
          'Coorte por primeiro acesso <= (ref - offset). Amostra mínima recomendada n=5; quando n=0 exibe "Dados insuficientes".',
          'REAL',
        ],
        [
          'R$ 0,00 Financeiro',
          'Exibido como REAL apenas com confirmação explícita ou lançamentos reais; ausência de integração = INDISPONÍVEL.',
          'REAL',
        ],
        [
          'Classificações Permitidas',
          'REAL | ESTIMADO | SIMULADO | INDISPONIVEL | INCONSISTENTE',
          'REAL',
        ],
      ],
      freezeHeader: true,
      autoFilter: true,
    },
    ...(dataset.extraSheets ?? []),
  ];
  return buildXlsxWorkbookBytes(sheets);
}

function pdfSafe(text: string): string {
  return text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
}

export function buildReportPdfBytes(dataset: ReportDataset): Uint8Array {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  // Navy header banner
  doc.setFillColor(12, 24, 41);
  doc.rect(0, 0, pageWidth, 32, 'F');
  doc.setFillColor(200, 158, 60);
  doc.rect(0, 32, pageWidth, 1.5, 'F');

  doc.setTextColor(223, 184, 88);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`${APP_NAME.toUpperCase()} — CENTRAL ADMINISTRATIVA v${APP_VERSION_LABEL}`, marginX, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(pdfSafe(dataset.title).slice(0, 65), marginX, 20);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Período: ${dataset.periodLabel}  |  Gerado em: ${new Date(dataset.generatedAtIso).toLocaleString('pt-BR')}  |  Registros: ${dataset.rows.length}`,
    marginX,
    27,
  );

  y = 40;

  // Executive KPI cards grid
  if (dataset.summaryKpis.length > 0) {
    doc.setTextColor(12, 24, 41);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('Resumo Executivo', marginX, y);
    y += 5;

    const cols = 3;
    const gap = 3;
    const boxW = (contentWidth - gap * (cols - 1)) / cols;
    const boxH = 14;

    dataset.summaryKpis.forEach((kpi, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = marginX + col * (boxW + gap);
      const by = y + row * (boxH + gap);

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(bx, by, boxW, boxH, 2, 2, 'FD');

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(pdfSafe(kpi.label).slice(0, 32), bx + 2.5, by + 5);

      doc.setTextColor(12, 24, 41);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(pdfSafe(kpi.value).slice(0, 24), bx + 2.5, by + 11);
    });

    const totalKpiRows = Math.ceil(dataset.summaryKpis.length / cols);
    y += totalKpiRows * (boxH + gap) + 4;
  }

  // Visual horizontal bar chart if available
  if (dataset.chartBars && dataset.chartBars.length > 0 && y < 210) {
    const maxVal = Math.max(1, ...dataset.chartBars.map((b) => b.value));
    doc.setTextColor(12, 24, 41);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('Comparativo Visual (Principais Itens)', marginX, y);
    y += 5;

    const labelW = 54;
    const barMaxW = contentWidth - labelW - 18;
    for (const bar of dataset.chartBars.slice(0, 8)) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      doc.text(pdfSafe(bar.label).slice(0, 28), marginX, y + 3.5);

      doc.setFillColor(241, 245, 249);
      doc.rect(marginX + labelW, y, barMaxW, 4.2, 'F');

      const fillW = Math.max(1.5, (bar.value / maxVal) * barMaxW);
      doc.setFillColor(200, 158, 60);
      doc.rect(marginX + labelW, y, fillW, 4.2, 'F');

      doc.setTextColor(12, 24, 41);
      doc.setFont('helvetica', 'bold');
      doc.text(String(bar.value), marginX + labelW + barMaxW + 3, y + 3.5);
      y += 6.2;
    }
    y += 4;
  }

  // Tabular section
  const ensurePage = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage();
      y = 18;
      return true;
    }
    return false;
  };

  ensurePage(20);
  doc.setTextColor(12, 24, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Dados Detalhados', marginX, y);
  y += 5;

  const visibleCols = dataset.columns.slice(0, 6);
  const colW = contentWidth / Math.max(1, visibleCols.length);

  const drawTableHeader = () => {
    doc.setFillColor(12, 24, 41);
    doc.rect(marginX, y, contentWidth, 7, 'F');
    doc.setTextColor(223, 184, 88);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    visibleCols.forEach((col, i) => {
      doc.text(pdfSafe(col.label).slice(0, 22), marginX + i * colW + 1.5, y + 4.8);
    });
    y += 7;
  };

  drawTableHeader();

  if (dataset.rows.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.text('Nenhum registro encontrado para os filtros selecionados.', marginX + 2, y + 6);
    y += 10;
  } else {
    dataset.rows.forEach((row, rIdx) => {
      if (ensurePage(8)) {
        drawTableHeader();
      }
      if (rIdx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(marginX, y, contentWidth, 6.5, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(marginX, y + 6.5, marginX + contentWidth, y + 6.5);

      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      visibleCols.forEach((col, cIdx) => {
        const val = pdfSafe(String(row[col.key] ?? '-'));
        const maxChars = Math.max(10, Math.floor(colW * 0.55));
        doc.text(val.slice(0, maxChars), marginX + cIdx * colW + 1.5, y + 4.4);
      });
      y += 6.5;
    });
  }

  // Methodology & page numbers footer on every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(
      pdfSafe(dataset.methodologyNote).slice(0, 115),
      marginX,
      pageHeight - 10,
    );
    doc.text(`Página ${p} de ${totalPages}`, pageWidth - marginX - 22, pageHeight - 10);
  }

  const arrBuf = doc.output('arraybuffer');
  return new Uint8Array(arrBuf);
}

export function triggerBrowserFileDownload(
  filename: string,
  content: Uint8Array | string,
  mimeType: string,
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blobPart: BlobPart =
    typeof content === 'string'
      ? content
      : new Uint8Array(content);
  const blob = new Blob([blobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
