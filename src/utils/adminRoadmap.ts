/**
 * TEVOK v0.6.1 — Motor de Planejamento Estratégico e Roadmap Administrativo
 *
 * Princípios obrigatórios:
 * - Organizado em 9 frentes estratégicas (infraestrutura, firebase, android, segurança,
 *   LGPD, monetização, UX, marketing, lançamento).
 * - Nunca marca tarefas pendentes como concluídas automaticamente.
 * - Permite controle real de dependências, responsável, custo planejado vs real e critérios de conclusão.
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

export type RoadmapPriority = 'critica' | 'alta' | 'media' | 'baixa';
export type RoadmapStatus = 'planejada' | 'em_andamento' | 'bloqueada' | 'concluida';

export interface AdminRoadmapTask {
  id: string;
  title: string;
  category: RoadmapCategory;
  priority: RoadmapPriority;
  status: RoadmapStatus;
  description: string;
  dependencies: string;
  dueDateIso: string; // YYYY-MM-DD or ''
  owner: string;
  plannedCostBrl: number;
  actualCostBrl: number;
  completionCriteria: string;
  updatedAtIso: string;
  updatedByUid: string;
}

export const ROADMAP_CATEGORY_LABELS: Record<RoadmapCategory, string> = {
  infraestrutura: 'Infraestrutura',
  firebase: 'Firebase & Cloud',
  android: 'Android & Lojas',
  seguranca: 'Segurança',
  lgpd: 'LGPD & Jurídico',
  monetizacao: 'Monetização',
  ux: 'UX & Pedagogia',
  marketing: 'Marketing & Crescimento',
  lancamento: 'Lançamento',
};

export const ROADMAP_PRIORITY_LABELS: Record<RoadmapPriority, string> = {
  critica: 'Crítica',
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
};

export const ROADMAP_STATUS_LABELS: Record<RoadmapStatus, string> = {
  planejada: 'Planejada',
  em_andamento: 'Em andamento',
  bloqueada: 'Bloqueada',
  concluida: 'Concluída',
};

/**
 * Curated initial Tevok strategic roadmap (editable & persistable in `/admin_roadmap`).
 * Reflects the real current state of Tevok v0.6.1 — pending external items stay honestly pending/blocked.
 */
export const DEFAULT_TEVOK_ROADMAP_TASKS: readonly AdminRoadmapTask[] = [
  {
    id: 'seed_app_check_web',
    title: 'Ativar Firebase App Check (reCAPTCHA v3) em produção',
    category: 'seguranca',
    priority: 'critica',
    status: 'planejada',
    description:
      'Criar site key reCAPTCHA v3, configurar VITE_FIREBASE_APPCHECK_SITE_KEY no ambiente de produção e habilitar enforcement gradual no Firebase Console.',
    dependencies: 'Domínio de produção configurado e autorizado no Firebase Auth.',
    dueDateIso: '',
    owner: 'Engenharia / Infra',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria:
      'App Check exibindo status "Ativo" na aba Saúde Técnica & Firebase e requisições sem token rejeitadas.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_auth_domains_vercel',
    title: 'Configurar domínio próprio, HTTPS e domínios autorizados Firebase',
    category: 'infraestrutura',
    priority: 'critica',
    status: 'planejada',
    description:
      'Registrar domínio oficial do Tevok, apontar DNS para Vercel e adicionar o domínio na allowlist de domínios autorizados do Firebase Authentication.',
    dependencies: 'Aquisição de domínio oficial.',
    dueDateIso: '',
    owner: 'Operações',
    plannedCostBrl: 40,
    actualCostBrl: 0,
    completionCriteria: 'Login Google funcionando em produção no domínio oficial sem bloqueio COOP/OAuth.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_blaze_functions',
    title: 'Ativar plano Firebase Blaze e implantar Cloud Functions v2',
    category: 'firebase',
    priority: 'alta',
    status: 'bloqueada',
    description:
      'Habilitar faturamento com alerta de orçamento no GCP e publicar /functions/src/index.ts para agregação server-side e integração futura com Cloud Monitoring.',
    dependencies: 'Cartão/conta de faturamento GCP e definição de teto de orçamento mensal.',
    dueDateIso: '',
    owner: 'Engenharia / Financeiro',
    plannedCostBrl: 100,
    actualCostBrl: 0,
    completionCriteria: 'Cloud Functions v2 em produção com alertas de faturamento configurados em 50%, 80% e 100%.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_cloud_billing_monitoring',
    title: 'Conectar Google Cloud Monitoring e Exportação Cloud Billing (BigQuery)',
    category: 'firebase',
    priority: 'media',
    status: 'planejada',
    description:
      'Criar endpoint server-side autenticado para exibir leituras/escritas/storage globais e fatura oficial na Central Administrativa.',
    dependencies: 'Plano Blaze e Cloud Functions v2 publicados.',
    dueDateIso: '',
    owner: 'Engenharia',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria: 'Painel Saúde Técnica & Firebase exibindo totais oficiais com classificação REAL.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_lgpd_legal_review',
    title: 'Revisão jurídica formal dos Termos, Privacidade e dados sensíveis (LGPD)',
    category: 'lgpd',
    priority: 'critica',
    status: 'planejada',
    description:
      'Validar juridicamente o tratamento de convicção religiosa (Arts. 5º II, 11 e 14 LGPD), fluxos de exclusão e termos de menores antes do lançamento público amplo.',
    dependencies: 'Consolidação da versão candidata a lançamento.',
    dueDateIso: '',
    owner: 'Jurídico / Produto',
    plannedCostBrl: 1200,
    actualCostBrl: 0,
    completionCriteria: 'Parecer jurídico assinado e textos oficiais publicados com versão registrada.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_android_capacitor',
    title: 'Empacotamento Android (Capacitor) com Login Google nativo e Play Integrity',
    category: 'android',
    priority: 'alta',
    status: 'planejada',
    description:
      'Inicializar projeto Capacitor Android, configurar autenticação Google nativa, App Check com Play Integrity e gerar AAB assinado.',
    dependencies: 'Conta Google Play Console (US$ 25) e versão web estável.',
    dueDateIso: '',
    owner: 'Engenharia Mobile',
    plannedCostBrl: 150,
    actualCostBrl: 0,
    completionCriteria: 'AAB aprovado em teste interno no Google Play Console com Play Integrity ativo.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_monetization_model',
    title: 'Definir arquitetura do plano Tevok Premium (sem restringir a Bíblia)',
    category: 'monetizacao',
    priority: 'media',
    status: 'planejada',
    description:
      'Validar proposta de valor ética do plano Premium (recursos avançados de estudo/relatórios/oficina), precificação mensal/anual e integração de cobrança.',
    dependencies: 'Simulações de break-even aprovadas e validação com usuários iniciais.',
    dueDateIso: '',
    owner: 'Produto / Estratégia',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria: 'Documento de oferta Premium fechado com break-even validado e gateway escolhido.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_ux_onboarding_retention',
    title: 'Otimizar retenção D7 e acompanhamento de coortes reais',
    category: 'ux',
    priority: 'alta',
    status: 'em_andamento',
    description:
      'Acompanhar funil de entrada -> primeiro estudo -> conclusão nos primeiros 7 dias e reduzir atrito nos módulos com maior abandono.',
    dependencies: 'Base ativa de testadores utilizando a versão atual.',
    dueDateIso: '',
    owner: 'Produto / UX',
    plannedCostBrl: 0,
    actualCostBrl: 0,
    completionCriteria: 'Coorte D7 medida com >= 30 usuários elegíveis e plano de ação sobre os 3 maiores gargalos.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_marketing_beta',
    title: 'Programa Beta fechado com igrejas, líderes e grupos de estudo',
    category: 'marketing',
    priority: 'alta',
    status: 'planejada',
    description:
      'Recrutar 50 a 150 estudantes iniciais em comunidades cristãs para validar retenção, desempenho real no Firestore e qualidade pedagógica.',
    dependencies: 'Domínio oficial, App Check ativo e revisão LGPD.',
    dueDateIso: '',
    owner: 'Comunidade / Marketing',
    plannedCostBrl: 300,
    actualCostBrl: 0,
    completionCriteria: 'Mínimo de 50 contas ativas no beta com relatório completo exportado para análise.',
    updatedAtIso: '2026-12-30T00:00:00.000Z',
    updatedByUid: 'system_template',
  },
  {
    id: 'seed_public_launch_checklist',
    title: 'Checklist Go-Live do lançamento público v1.0',
    category: 'lancamento',
    priority: 'alta',
    status: 'planejada',
    description:
      'Consolidar monitoramento de erros, backup/exportações, suporte, alertas de cota Firebase e páginas institucionais de divulgação.',
    dependencies: 'App Check, LGPD, Beta fechado e plano de custos validados.',
    dueDateIso: '',
    owner: 'Liderança Tevok',
    plannedCostBrl: 500,
    actualCostBrl: 0,
    completionCriteria: '100% dos itens críticos concluídos sem pendências bloqueadoras.',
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
  criticalPendingCount: number;
  blockers: AdminRoadmapTask[];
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
  const totalTasks = tasks.length;
  const completedCount = tasks.filter((t) => t.status === 'concluida').length;
  const inProgressCount = tasks.filter((t) => t.status === 'em_andamento').length;
  const plannedCount = tasks.filter((t) => t.status === 'planejada').length;
  const blockedCount = tasks.filter((t) => t.status === 'bloqueada').length;
  const completionPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const totalPlannedCostBrl = Number(
    tasks.reduce((sum, t) => sum + Math.max(0, Number(t.plannedCostBrl) || 0), 0).toFixed(2),
  );
  const totalActualCostBrl = Number(
    tasks.reduce((sum, t) => sum + Math.max(0, Number(t.actualCostBrl) || 0), 0).toFixed(2),
  );
  const costVarianceBrl = Number((totalActualCostBrl - totalPlannedCostBrl).toFixed(2));
  const criticalPendingCount = tasks.filter(
    (t) => t.priority === 'critica' && t.status !== 'concluida',
  ).length;
  const blockers = tasks.filter((t) => t.status === 'bloqueada');

  const byCategory = (Object.keys(ROADMAP_CATEGORY_LABELS) as RoadmapCategory[]).map((cat) => {
    const list = tasks.filter((t) => t.category === cat);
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
      `Priorizar ${criticalPendingCount} pendência(s) de prioridade crítica antes de ampliar aquisição paga.`,
    );
  }
  if (blockedCount > 0) {
    optimizationOpportunities.push(
      `Desbloquear ${blockedCount} tarefa(s) bloqueada(s) para destravar telemetria oficial e escala.`,
    );
  }
  if (totalPlannedCostBrl > 0 && totalActualCostBrl === 0) {
    optimizationOpportunities.push(
      `Reservar R$ ${totalPlannedCostBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} planejados no orçamento para os marcos pré-lançamento.`,
    );
  }
  if (optimizationOpportunities.length === 0) {
    optimizationOpportunities.push(
      'Roadmap equilibrado: revisar periodicamente dependências e custos reais após cada entrega.',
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
    blockers,
    byCategory,
    optimizationOpportunities,
  };
}
