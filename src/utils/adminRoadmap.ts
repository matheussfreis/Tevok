/**
 * TEVOK v0.6.2 — Motor de Planejamento Estratégico e Roadmap Administrativo (Prioridades P0–P4)
 *
 * Princípios obrigatórios (Seção 7 — Atualização Estratégica):
 * - Reorganização por níveis de prioridade P0 a P4:
 *   * P0 — Segurança, estabilidade e integridade dos dados
 *   * P1 — Analytics e confiabilidade
 *   * P2 — Documentação, infraestrutura e preparação técnica
 *   * P3 — Android e testes
 *   * P4 — Validação com usuários e preparação comercial futura
 * - Cada tarefa contém: Descrição, Justificativa, Dependências, Prioridade, Status real,
 *   Custo estimado, Custo real, Critérios de conclusão e Evidência de validação.
 * - REGRA INVIOLÁVEL: nenhuma tarefa pode ser marcada como "concluida" sem evidência de validação.
 */

export type RoadmapCategory =
  | 'infraestrutura'
  | 'firebase'
  | 'android'
  | 'seguranca'
  | 'lgpd'
  | 'monetizacao'
  | 'ux'
  | 'marketing'
  | 'lancamento';

export type RoadmapPriority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
export type LegacyRoadmapPriority = 'critica' | 'alta' | 'media' | 'baixa';
export type RoadmapStatus = 'planejada' | 'em_andamento' | 'bloqueada' | 'concluida';

export interface AdminRoadmapTask {
  id: string;
  title: string;
  category: RoadmapCategory;
  priority: RoadmapPriority;
  status: RoadmapStatus;
  description: string;
  justification: string;
  dependencies: string;
  dueDateIso: string; // YYYY-MM-DD or ''
  owner: string;
  plannedCostBrl: number;
  actualCostBrl: number;
  completionCriteria: string;
  validationEvidence: string;
  updatedAtIso: string;
  updatedByUid: string;
}

export const ROADMAP_CATEGORY_LABELS: Record<RoadmapCategory, string> = {
  infraestrutura: 'Infraestrutura',
  firebase: 'Firebase & Cloud',
  android: 'Android & Lojas',
  seguranca: 'Segurança',
  lgpd: 'LGPD & Jurídico',
  monetizacao: 'Preparação Comercial',
  ux: 'UX & Pedagogia',
  marketing: 'Validação & Comunidade',
  lancamento: 'Lançamento',
};

export const ROADMAP_PRIORITY_ORDER: readonly RoadmapPriority[] = ['P0', 'P1', 'P2', 'P3', 'P4'];

export const ROADMAP_PRIORITY_LABELS: Record<RoadmapPriority, string> = {
  P0: 'P0 · Segurança, estabilidade e integridade',
  P1: 'P1 · Analytics e confiabilidade',
  P2: 'P2 · Documentação, infra e preparação técnica',
  P3: 'P3 · Android e testes',
  P4: 'P4 · Validação com usuários e preparo comercial',
};

export const ROADMAP_PRIORITY_SHORT_LABELS: Record<RoadmapPriority, string> = {
  P0: 'P0 Crítico',
  P1: 'P1 Analytics',
  P2: 'P2 Infra/Docs',
  P3: 'P3 Android',
  P4: 'P4 Validação',
};

export const ROADMAP_STATUS_LABELS: Record<RoadmapStatus, string> = {
  planejada: 'Planejada',
  em_andamento: 'Em andamento',
  bloqueada: 'Bloqueada',
  concluida: 'Concluída',
};

export function normalizeRoadmapPriority(raw?: string): RoadmapPriority {
  if (raw === 'P0' || raw === 'P1' || raw === 'P2' || raw === 'P3' || raw === 'P4') {
    return raw;
  }
  switch (raw) {
    case 'critica':
      return 'P0';
    case 'alta':
      return 'P1';
    case 'media':
      return 'P2';
    case 'baixa':
      return 'P4';
    default:
      return 'P2';
  }
}

export function canMarkTaskCompleted(task: Pick<AdminRoadmapTask, 'validationEvidence'>): {
  ok: boolean;
  reason?: string;
} {
  const evidence = (task.validationEvidence || '').trim();
  if (evidence.length < 5) {
    return {
      ok: false,
      reason:
        'Regra de governança: uma tarefa só pode ser marcada como "Concluída" quando possuir evidência objetiva de validação preenchida (mín. 5 caracteres).',
    };
  }
  return { ok: true };
}

/**
 * Curated Tevok strategic roadmap v0.6.2 (editable & persistable in `/admin_roadmap`).
 * Organized strictly from P0 to P4. Pending external items stay honestly pending/blocked.
 */
export const DEFAULT_TEVOK_ROADMAP_TASKS: readonly AdminRoadmapTask[] = [
  // ── P0 — Segurança, estabilidade e integridade ──────────────────────────────
  {
    id: 'seed_app_check_web',
    title: 'Ativar Firebase App Check Web (reCAPTCHA v3 Essentials gratuito)',
    category: 'seguranca',
    priority: 'P0',
    status: 'planejada',
    description:
      'Gerar Site/Secret Key reCAPTCHA v3, configurar VITE_FIREBASE_APPCHECK_SITE_KEY no ambiente de deploy e ativar verificação no Firebase Console sem migrar de plano.',
    justification:
      'Protege o Firestore contra requisições automatizadas e bots antes do crescimento da base, a custo zero dentro da franquia gratuita.',
    dependencies: 'Domínio de produção autorizado no Firebase Auth + conta reCAPTCHA v3.',
    dueDateIso: '',
    owner: 'Engenharia / Segurança',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria:
      'App Check exibindo status "Ativo" na aba Saúde Técnica & Infraestrutura e cobertura > 95% de tokens verificados.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_auth_domains_vercel',
    title: 'Consolidar domínio próprio, HTTPS e allowlist do Firebase Auth',
    category: 'infraestrutura',
    priority: 'P0',
    status: 'planejada',
    description:
      'Apontar domínio oficial do Tevok com HTTPS, revisar domínios autorizados no Firebase Authentication e validar login Google em desktop e mobile.',
    justification:
      'Evita falhas de OAuth/COOP e garante URL estável para termos LGPD, PWA e compartilhamento.',
    dependencies: 'Definição e registro do domínio oficial.',
    dueDateIso: '',
    owner: 'Operações',
    plannedCostBrl: 40,
    actualCostBrl: 0,
    completionCriteria: 'Login Google e PWA funcionando sem alertas no domínio oficial.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_lgpd_legal_review',
    title: 'Revisão jurídica formal dos Termos, Privacidade e dados sensíveis (LGPD)',
    category: 'lgpd',
    priority: 'P0',
    status: 'planejada',
    description:
      'Validar juridicamente o tratamento de preferência religiosa (Arts. 5º II, 11 e 14 LGPD), exclusão definitiva de conta e uso por menores.',
    justification:
      'Elimina risco regulatório antes da abertura pública ampla do aplicativo.',
    dependencies: 'Versão candidata a beta consolidada.',
    dueDateIso: '',
    owner: 'Jurídico / Produto',
    plannedCostBrl: 1200,
    actualCostBrl: 0,
    completionCriteria: 'Parecer jurídico assinado e textos legais publicados com versão datada.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },

  // ── P1 — Analytics e confiabilidade ─────────────────────────────────────────
  {
    id: 'seed_telemetry_v2_validation',
    title: 'Validar telemetria canônica v2 em uso real e zerar novas inconsistências',
    category: 'ux',
    priority: 'P1',
    status: 'em_andamento',
    description:
      'Confirmar em produção que novos registros pós-v0.6.2 pareiam corretamente activity_started → activity_completed sem duplicação e sem cortar taxas em 100%.',
    justification:
      'Corrige definitivamente a distorção da v0.6.1 (8 inícios vs 52 conclusões) mantendo o histórico legado v1 preservado sem mutação.',
    dependencies: 'Deploy da versão 0.6.2 e novas sessões autenticadas.',
    dueDateIso: '',
    owner: 'Engenharia / Dados',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria:
      'Aba Confiabilidade de Dados reportando 0 registros inconsistentes nos documentos schemaVersion=2.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_cohort_retention_sample',
    title: 'Alcançar amostra estatística mínima (n >= 30) para retenção D1, D7 e D30',
    category: 'ux',
    priority: 'P1',
    status: 'em_andamento',
    description:
      'Acompanhar coortes reais por pelo menos 30 dias contínuos sem distorcer percentuais em amostras reduzidas (n < 5).',
    justification:
      'Permite decisões reais sobre retenção e abandono por módulo com base estatística confiável.',
    dependencies: 'Telemetria v2 ativa + grupo contínuo de testadores.',
    dueDateIso: '',
    owner: 'Produto / Analytics',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria:
      'Coorte D7 com >= 30 usuários elegíveis e plano de ação documentado para os 3 maiores abandonos.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },

  // ── P2 — Documentação, infraestrutura e preparação técnica ──────────────────
  {
    id: 'seed_docs_and_audit_packages',
    title: 'Manter Dossiê Técnico, Funcional, Administrativo e Exportações Auditáveis',
    category: 'infraestrutura',
    priority: 'P2',
    status: 'em_andamento',
    description:
      'Sincronizar documentação viva (v0.6.2), fórmulas auditáveis em XLSX e pacote estruturado de revisão a cada release.',
    justification:
      'Garante rastreabilidade técnica e governança para auditorias externas e continuidade da engenharia.',
    dependencies: 'Padronização de telemetria e confiabilidade de dados.',
    dueDateIso: '',
    owner: 'Engenharia / Governança',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria:
      'Todos os 4 documentos (Técnico, Funcional, Administrativo, CHANGELOG) sincronizados com a release e testes passando.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_cloud_functions_readiness',
    title: 'Manter Cloud Functions v2 preparadas (adiar plano Blaze até demanda real)',
    category: 'firebase',
    priority: 'P2',
    status: 'bloqueada',
    description:
      'Preservar scaffold /functions/src/index.ts compatível com o schema atual; implantar somente quando o volume real exigir agregação server-side ou Cloud Monitoring API.',
    justification:
      'Evita custos e complexidade prematura enquanto o plano Spark gratuito atende plenamente a base inicial.',
    dependencies: 'Crescimento real comprovado que exceda cota Spark ou exija automações server-side.',
    dueDateIso: '',
    owner: 'Engenharia / Infra',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria:
      'Critério objetivo de gatilho (ex.: > 35.000 leituras/dia ou necessidade server-side) atingido e orçamento aprovado.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },

  // ── P3 — Android e testes ───────────────────────────────────────────────────
  {
    id: 'seed_android_capacitor',
    title: 'Empacotamento Android (Capacitor) com Login Google nativo e Play Integrity',
    category: 'android',
    priority: 'P3',
    status: 'planejada',
    description:
      'Inicializar projeto Capacitor Android, configurar autenticação Google nativa, App Check via Play Integrity e testes em dispositivos físicos.',
    justification:
      'Habilita distribuição nativa na Google Play mantendo a mesma base pedagógica validada na web.',
    dependencies: 'Conclusão dos itens P0 e P1 + conta Google Play Console (US$ 25).',
    dueDateIso: '',
    owner: 'Engenharia Mobile',
    plannedCostBrl: 150,
    actualCostBrl: 0,
    completionCriteria:
      'AAB assinado aprovado em trilha de teste interno do Google Play com Play Integrity ativo.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },

  // ── P4 — Validação com usuários e preparação comercial futura ───────────────
  {
    id: 'seed_beta_validation',
    title: 'Programa Beta fechado com igrejas, líderes e grupos de estudo bíblico',
    category: 'marketing',
    priority: 'P4',
    status: 'planejada',
    description:
      'Recrutar 50 a 150 estudantes iniciais em comunidades cristãs para validar engajamento, qualidade pedagógica e estabilidade no Firestore.',
    justification:
      'Gera evidências reais de retenção e valor percebido antes de qualquer decisão comercial.',
    dependencies: 'App Check ativo (P0), Telemetria v2 validada (P1) e revisão LGPD.',
    dueDateIso: '',
    owner: 'Comunidade / Produto',
    plannedCostBrl: 300,
    actualCostBrl: 0,
    completionCriteria:
      'Mínimo de 50 contas ativas no beta com relatório executivo e de confiabilidade exportados.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_future_commercial_prep',
    title: 'Preparação comercial futura (estudo de sustentabilidade — sem cobranças agora)',
    category: 'monetizacao',
    priority: 'P4',
    status: 'planejada',
    description:
      'Consolidar simulações Conservador/Moderado/Otimista, validar proposta ética futura sem restringir o texto bíblico e avaliar viabilidade após o Beta.',
    justification:
      'Garante sustentabilidade de longo prazo sem precipitar implementação de pagamentos ou comprometer a missão do Tevok.',
    dependencies: 'Resultados consolidados do Programa Beta (P4) e revisão de custos reais.',
    dueDateIso: '',
    owner: 'Produto / Estratégia',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria:
      'Estudo de viabilidade revisado com dados reais de retenção D30 e aprovação formal de escopo.',
    validationEvidence: '',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
];

export interface RoadmapSummarySnapshot {
  totalTasks: number;
  completedCount: number;
  inProgressCount: number;
  plannedCount: number;
  blockedCount: number;
  completionPercent: number;
  totalPlannedCostBrl: number;
  totalActualCostBrl: number;
  costVarianceBrl: number;
  criticalPendingCount: number; // P0 pending tasks
  tasksMissingEvidenceCount: number;
  blockers: AdminRoadmapTask[];
  byPriority: Array<{
    priority: RoadmapPriority;
    label: string;
    total: number;
    completed: number;
    blocked: number;
    plannedCostBrl: number;
  }>;
  byCategory: Array<{
    category: RoadmapCategory;
    label: string;
    total: number;
    completed: number;
    blocked: number;
    plannedCostBrl: number;
  }>;
  optimizationOpportunities: string[];
}

export function computeRoadmapSummary(tasks: readonly AdminRoadmapTask[]): RoadmapSummarySnapshot {
  const normalized = tasks.map((t) => ({
    ...t,
    priority: normalizeRoadmapPriority(t.priority),
  }));

  const totalTasks = normalized.length;
  const completedCount = normalized.filter((t) => t.status === 'concluida').length;
  const inProgressCount = normalized.filter((t) => t.status === 'em_andamento').length;
  const plannedCount = normalized.filter((t) => t.status === 'planejada').length;
  const blockedCount = normalized.filter((t) => t.status === 'bloqueada').length;
  const completionPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const totalPlannedCostBrl = Number(
    normalized.reduce((sum, t) => sum + Math.max(0, Number(t.plannedCostBrl) || 0), 0).toFixed(2),
  );
  const totalActualCostBrl = Number(
    normalized.reduce((sum, t) => sum + Math.max(0, Number(t.actualCostBrl) || 0), 0).toFixed(2),
  );
  const costVarianceBrl = Number((totalActualCostBrl - totalPlannedCostBrl).toFixed(2));
  const criticalPendingCount = normalized.filter(
    (t) => t.priority === 'P0' && t.status !== 'concluida',
  ).length;
  const tasksMissingEvidenceCount = normalized.filter(
    (t) => t.status === 'concluida' && !canMarkTaskCompleted(t).ok,
  ).length;
  const blockers = normalized.filter((t) => t.status === 'bloqueada');

  const byPriority = ROADMAP_PRIORITY_ORDER.map((prio) => {
    const list = normalized.filter((t) => t.priority === prio);
    return {
      priority: prio,
      label: ROADMAP_PRIORITY_LABELS[prio],
      total: list.length,
      completed: list.filter((t) => t.status === 'concluida').length,
      blocked: list.filter((t) => t.status === 'bloqueada').length,
      plannedCostBrl: Number(
        list.reduce((s, t) => s + Math.max(0, Number(t.plannedCostBrl) || 0), 0).toFixed(2),
      ),
    };
  });

  const byCategory = (Object.keys(ROADMAP_CATEGORY_LABELS) as RoadmapCategory[]).map((cat) => {
    const list = normalized.filter((t) => t.category === cat);
    return {
      category: cat,
      label: ROADMAP_CATEGORY_LABELS[cat],
      total: list.length,
      completed: list.filter((t) => t.status === 'concluida').length,
      blocked: list.filter((t) => t.status === 'bloqueada').length,
      plannedCostBrl: Number(
        list.reduce((s, t) => s + Math.max(0, Number(t.plannedCostBrl) || 0), 0).toFixed(2),
      ),
    };
  });

  const optimizationOpportunities: string[] = [];
  if (criticalPendingCount > 0) {
    optimizationOpportunities.push(
      `Concluir ${criticalPendingCount} item(ns) P0 (segurança, estabilidade e integridade) antes de ampliar base de usuários.`,
    );
  }
  if (tasksMissingEvidenceCount > 0) {
    optimizationOpportunities.push(
      `Auditar ${tasksMissingEvidenceCount} tarefa(s) marcada(s) como concluída(s) sem evidência de validação registrada.`,
    );
  }
  if (blockedCount > 0) {
    optimizationOpportunities.push(
      `${blockedCount} item(ns) bloqueado(s)/adiado(s) intencionalmente — revisar gatilhos antes de contratar serviços pagos.`,
    );
  }
  if (totalPlannedCostBrl > 0 && totalActualCostBrl === 0) {
    optimizationOpportunities.push(
      `Custo estimado acumulado de R$ ${totalPlannedCostBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} distribuído nas etapas futuras (zero gasto prematuro).`,
    );
  }
  if (optimizationOpportunities.length === 0) {
    optimizationOpportunities.push(
      'Roadmap equilibrado: revisar periodicamente dependências, custos reais e evidências de validação.',
    );
  }

  return {
    totalTasks,
    completedCount,
    inProgressCount,
    plannedCount,
    blockedCount,
    completionPercent,
    totalPlannedCostBrl,
    totalActualCostBrl,
    costVarianceBrl,
    criticalPendingCount,
    tasksMissingEvidenceCount,
    blockers,
    byPriority,
    byCategory,
    optimizationOpportunities,
  };
}
