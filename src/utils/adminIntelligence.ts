/**
 * TEVOK v0.6.2 — Motor de Saúde Técnica, Infraestrutura, Segurança e Prontidão Android
 *
 * Princípio de transparência radical:
 * - Distingue sempre métricas COLETADAS PELO APLICATIVO (sessão local / coleções Firestore reais)
 *   de métricas OFICIAIS DE INFRAESTRUTURA / FATURAMENTO (Cloud Monitoring / Cloud Billing API).
 * - Nunca trata scaffolds locais (/functions/src/index.ts) como serviços ativos em produção.
 * - Nunca recomenda contratação de planos pagos (ex.: Blaze) por mera antecipação de crescimento.
 * - Entrega a tabela completa de auditoria de infraestrutura com as 7 colunas obrigatórias:
 *   Serviço | Estado real | Configuração necessária | Dependências | Custo conhecido ou não confirmado | Necessidade de contratação | Prioridade (P0–P4).
 */

import { DataClassification } from './analyticsAggregation';
import { SessionFirestoreTelemetry } from '../services/runtimeLogger';

export type TechnicalIntegrationState =
  | 'ativo'
  | 'parcial'
  | 'pendente_config_externa'
  | 'indisponivel';

export type InfraAuditRealState =
  | 'ativo'
  | 'parcial'
  | 'scaffold_local'
  | 'pendente_config_externa'
  | 'adiado_orcamento'
  | 'indisponivel';

export type InfraContractingNeed =
  | 'nao_necessario'
  | 'gratuito_configurar'
  | 'adiado_sem_demanda'
  | 'futuro_condicional';

export type InfraPriority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';

export interface InfrastructureAuditRow {
  id: string;
  service: string;
  realState: InfraAuditRealState;
  realStateLabel: string;
  requiredConfiguration: string;
  dependencies: string;
  costStatus: string;
  contractingNeed: InfraContractingNeed;
  contractingNeedLabel: string;
  priority: InfraPriority;
  securityNote?: string;
}

export interface AppCheckSetupStep {
  step: number;
  title: string;
  detail: string;
  cost: string;
}

export const APP_CHECK_RECAPTCHA_GUIDE_STEPS: readonly AppCheckSetupStep[] = [
  {
    step: 1,
    title: 'Criar chave reCAPTCHA v3 (Essentials gratuito)',
    detail:
      'Acessar Google Cloud / reCAPTCHA Admin Console, escolher tipo Baseado em pontuação (v3) e registrar os domínios autorizados (produção + localhost para testes).',
    cost: 'Gratuito (até 10.000 avaliações/mês)',
  },
  {
    step: 2,
    title: 'Registrar provedor no Firebase Console → App Check',
    detail:
      'No Firebase Console do projeto, abrir App Check > Aplicativos > Web, selecionar reCAPTCHA v3 e colar a Secret Key gerada no passo 1.',
    cost: 'Gratuito (plano Spark suporta App Check Web)',
  },
  {
    step: 3,
    title: 'Definir VITE_FIREBASE_APPCHECK_SITE_KEY no ambiente de build',
    detail:
      'Configurar a Site Key pública na variável de ambiente VITE_FIREBASE_APPCHECK_SITE_KEY (conforme .env.example) no provedor de hospedagem e realizar novo build.',
    cost: 'Gratuito',
  },
  {
    step: 4,
    title: 'Validar métricas sem enforcement antes de ativar bloqueio estrito',
    detail:
      'Monitorar no Firebase Console se > 95% das requisições legítimas chegam verificadas; somente após confirmar estabilidade em Web e PWA, ativar enforcement para Firestore.',
    cost: 'Gratuito',
  },
];

export interface TechnicalServiceStatus {
  id: string;
  name: string;
  category: 'firebase' | 'seguranca' | 'observabilidade' | 'mobile_android' | 'faturamento';
  state: TechnicalIntegrationState;
  classification: DataClassification;
  origin: 'app_coletado' | 'cloud_oficial_requerido';
  summary: string;
  requiredSetup?: string;
}

export interface FirebaseQuotaReferenceItem {
  id: string;
  resource: string;
  sparkLimitLabel: string;
  blazeFreeAllowanceLabel: string;
  blazeUnitPriceUsd: string;
  appObservedValue: string;
  officialCloudStatus: 'INDISPONIVEL';
  classification: DataClassification;
  note: string;
}

export interface AndroidReadinessItem {
  id: string;
  area: string;
  status: 'pronto' | 'parcial' | 'pendente';
  detail: string;
  nextStep: string;
}

export interface TechnicalHealthSnapshot {
  generatedAtIso: string;
  projectId: string;
  databaseId: string;
  appCheckStatus: 'active' | 'awaiting-site-key' | 'error';
  firebaseConnected: boolean;
  sessionTelemetry: SessionFirestoreTelemetry;
  persistentErrorsTotal: number;
  sessionErrorsCount: number;
  sessionWarningsCount: number;
  syncErrorCount: number;
  authErrorCount: number;
  services: TechnicalServiceStatus[];
  infrastructureAuditTable: InfrastructureAuditRow[];
  appCheckSetupSteps: readonly AppCheckSetupStep[];
  quotaReferences: FirebaseQuotaReferenceItem[];
  androidReadiness: AndroidReadinessItem[];
  externalIntegrationsNeeded: Array<{
    name: string;
    purpose: string;
    prerequisite: string;
    costImpact: string;
  }>;
}

export function buildTechnicalHealthSnapshot(params: {
  projectId: string;
  databaseId: string;
  appCheckStatus: 'active' | 'awaiting-site-key' | 'error';
  firebaseConnected: boolean;
  sessionTelemetry: SessionFirestoreTelemetry;
  persistentErrorsTotal: number;
  sessionErrorsCount: number;
  sessionWarningsCount: number;
  syncErrorCount: number;
  authErrorCount: number;
  nowIso?: string;
}): TechnicalHealthSnapshot {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const { sessionTelemetry } = params;
  const appCheckActive = params.appCheckStatus === 'active';

  const services: TechnicalServiceStatus[] = [
    {
      id: 'firebase_auth',
      name: 'Firebase Authentication (Google OAuth)',
      category: 'firebase',
      state: 'ativo',
      classification: 'REAL',
      origin: 'app_coletado',
      summary: 'Login Google com verificação obrigatória de e-mail e validação de privilégios em múltiplas fontes.',
    },
    {
      id: 'cloud_firestore',
      name: 'Cloud Firestore + Regras de Segurança',
      category: 'firebase',
      state: params.firebaseConnected ? 'ativo' : 'parcial',
      classification: 'REAL',
      origin: 'app_coletado',
      summary: `Banco ${params.databaseId} conectado com regras fail-closed e 4 buckets particionados por perfil.`,
    },
    {
      id: 'app_check',
      name: 'Firebase App Check (reCAPTCHA v3)',
      category: 'seguranca',
      state: appCheckActive ? 'ativo' : 'pendente_config_externa',
      classification: 'REAL',
      origin: 'app_coletado',
      summary: appCheckActive
        ? 'App Check inicializado e ativo nesta sessão web.'
        : 'SDK integrado no cliente, mas aguardando variável VITE_FIREBASE_APPCHECK_SITE_KEY e ativação no Firebase Console.',
      requiredSetup: appCheckActive
        ? undefined
        : 'Seguir o guia gratuito de 4 etapas (reCAPTCHA v3) e configurar VITE_FIREBASE_APPCHECK_SITE_KEY.',
    },
    {
      id: 'cloud_functions_v2',
      name: 'Cloud Functions v2 (Scaffold preparado, NÃO ativo)',
      category: 'firebase',
      state: 'pendente_config_externa',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Scaffold técnico existe localmente em /functions/src/index.ts, mas NÃO está implantado em produção (mantido adiado para evitar plano Blaze desnecessário).',
      requiredSetup: 'Somente implantar quando houver demanda comprovada que justifique plano Blaze.',
    },
    {
      id: 'cloud_monitoring_api',
      name: 'Google Cloud Monitoring (Leituras/Escritas/Storage globais)',
      category: 'observabilidade',
      state: 'indisponivel',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Totais oficiais de consumo do projeto inteiro não são acessíveis diretamente pelo navegador.',
      requiredSetup: 'Consultar manualmente no Firebase Console (gratuito) ou integrar via backend somente em escala maior.',
    },
    {
      id: 'cloud_billing_api',
      name: 'Google Cloud Billing (Fatura e Custo Real Faturado)',
      category: 'faturamento',
      state: 'indisponivel',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Faturamento oficial do Google Cloud não está conectado. Custos atuais no painel vêm exclusivamente de lançamentos manuais confirmados em Financeiro.',
      requiredSetup: 'Não requer contratação agora no plano Spark; manter conferência manual mensal.',
    },
    {
      id: 'firebase_perf_crashlytics',
      name: 'Firebase Performance & Crashlytics',
      category: 'observabilidade',
      state: 'indisponivel',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Telemetria de latência Web Vitals / crashes nativos não está integrada; /admin_error_logs e logs de sessão estão ativos sem custo.',
      requiredSetup: 'Instrumentar Firebase Crashlytics apenas ao empacotar Android/Capacitor (P3).',
    },
    {
      id: 'play_integrity',
      name: 'Google Play Integrity API (Android)',
      category: 'mobile_android',
      state: 'pendente_config_externa',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Ainda não aplicável no build web puro; obrigatória para proteger App Check no aplicativo Android.',
      requiredSetup: 'Configurar junto ao empacotamento Capacitor Android (P3).',
    },
  ];

  // Seção 5 — Tabela completa de auditoria de infraestrutura (7 colunas obrigatórias)
  const infrastructureAuditTable: InfrastructureAuditRow[] = [
    {
      id: 'infra_auth',
      service: 'Firebase Authentication (Google OAuth)',
      realState: 'ativo',
      realStateLabel: 'Ativo',
      requiredConfiguration: 'Manter domínios autorizados atualizados no Firebase Console.',
      dependencies: 'Projeto Firebase + provedor Google OAuth habilitado.',
      costStatus: 'R$ 0 confirmado (gratuito até 50.000 MAU no Spark).',
      contractingNeed: 'nao_necessario',
      contractingNeedLabel: 'Não necessário (já gratuito)',
      priority: 'P0',
      securityNote: 'Exige email_verified nas regras administrativas.',
    },
    {
      id: 'infra_firestore',
      service: `Cloud Firestore (${params.databaseId})`,
      realState: params.firebaseConnected ? 'ativo' : 'parcial',
      realStateLabel: params.firebaseConnected ? 'Ativo' : 'Parcial',
      requiredConfiguration: 'Monitorar cotas diárias (50k leituras / 20k escritas) no Firebase Console.',
      dependencies: 'Firebase Authentication + firestore.rules publicadas.',
      costStatus: 'R$ 0 confirmado no plano Spark (sem billing pago ativo).',
      contractingNeed: 'nao_necessario',
      contractingNeedLabel: 'Não necessário (permanecer no Spark)',
      priority: 'P0',
      securityNote: 'Particionamento em 4 buckets + debounce 15s em analytics.',
    },
    {
      id: 'infra_rules',
      service: 'Firestore Security Rules (fail-closed + RBAC)',
      realState: 'ativo',
      realStateLabel: 'Ativo e auditado',
      requiredConfiguration: 'Validar com ESLint e publicar após cada alteração de schema.',
      dependencies: 'Coleções /admins, /users, /analytics_user_daily e coleções admin.',
      costStatus: 'R$ 0 confirmado (nativo do Firestore).',
      contractingNeed: 'nao_necessario',
      contractingNeedLabel: 'Não necessário',
      priority: 'P0',
      securityNote: 'Sem acesso a diário pessoal ou PII; exige evidência de validação em tarefas concluídas.',
    },
    {
      id: 'infra_app_check',
      service: 'Firebase App Check Web (reCAPTCHA v3)',
      realState: appCheckActive ? 'ativo' : 'pendente_config_externa',
      realStateLabel: appCheckActive ? 'Ativo' : 'Pendente de configuração externa',
      requiredConfiguration: appCheckActive
        ? 'Validar cobertura de tokens no Console e planejar enforcement gradual.'
        : 'Gerar Site/Secret Key reCAPTCHA v3, configurar VITE_FIREBASE_APPCHECK_SITE_KEY e ativar no Console.',
      dependencies: 'Conta Google Cloud / reCAPTCHA v3 Essentials + Firebase Console.',
      costStatus: 'R$ 0 conhecido (gratuito até 10.000 avaliações/mês no reCAPTCHA Essentials).',
      contractingNeed: 'gratuito_configurar',
      contractingNeedLabel: 'Gratuito — configurar agora (P0)',
      priority: 'P0',
      securityNote: 'Protege Firestore contra tráfego automatizado e bots antes de crescer a base.',
    },
    {
      id: 'infra_admin_rbac',
      service: 'Proteção de rotas administrativas e RBAC (6 papéis)',
      realState: 'ativo',
      realStateLabel: 'Ativo',
      requiredConfiguration: 'Revisar periodicamente matriz de papéis em /admins e manter owner primário.',
      dependencies: 'adminAccess.ts + regras server-side em firestore.rules.',
      costStatus: 'R$ 0 confirmado (código e regras nativas).',
      contractingNeed: 'nao_necessario',
      contractingNeedLabel: 'Não necessário',
      priority: 'P0',
      securityNote: 'Fail-closed no cliente e no servidor; modo Dry-Run não persiste alterações.',
    },
    {
      id: 'infra_error_logs',
      service: 'Logs de erros técnicos (/admin_error_logs + sessão)',
      realState: 'ativo',
      realStateLabel: 'Ativo (sanitizado)',
      requiredConfiguration: 'Revisar periodicamente falhas de sync/auth; manter sanitização anti-PII.',
      dependencies: 'runtimeLogger.ts + Firestore /admin_error_logs.',
      costStatus: 'R$ 0 confirmado (dentro da cota gratuita do Firestore).',
      contractingNeed: 'nao_necessario',
      contractingNeedLabel: 'Não necessário',
      priority: 'P0',
    },
    {
      id: 'infra_env_config',
      service: 'Configuração de ambiente (.env.example / Vite env)',
      realState: 'ativo',
      realStateLabel: 'Ativo e documentado',
      requiredConfiguration: 'Manter segredos privados fora do repositório e nunca expor API keys privadas no cliente.',
      dependencies: '.env.example + variáveis do provedor de hospedagem.',
      costStatus: 'R$ 0 confirmado.',
      contractingNeed: 'nao_necessario',
      contractingNeedLabel: 'Não necessário',
      priority: 'P0',
    },
    {
      id: 'infra_cloud_functions',
      service: 'Cloud Functions v2 (agregação server-side)',
      realState: 'scaffold_local',
      realStateLabel: 'Scaffold local (NÃO ativo em produção)',
      requiredConfiguration: 'Arquitetura preparada em /functions/src/index.ts; não fazer deploy enquanto o plano Spark atender.',
      dependencies: 'Plano Firebase Blaze + Firebase CLI + revisão de limites de orçamento.',
      costStatus: 'Não contratado / Custo variável futuro (exige cartão/Blaze; franquia 2M invocações/mês).',
      contractingNeed: 'adiado_sem_demanda',
      contractingNeedLabel: 'Adiado — não contratar antes da demanda real',
      priority: 'P2',
      securityNote: 'Nunca exibir como ativo; agregações atuais operam no cliente com cache de 5 min.',
    },
    {
      id: 'infra_monitoring',
      service: 'Google Cloud Monitoring / Billing API',
      realState: 'adiado_orcamento',
      realStateLabel: 'Não conectado (consulta manual no Console)',
      requiredConfiguration: 'Consultar consumo diretamente no Firebase Console; integrar API somente quando houver backend ativo.',
      dependencies: 'Cloud Functions / Cloud Run + Service Account IAM + BigQuery Billing Export.',
      costStatus: 'Custo oficial não confirmado via API (consulta manual no Console é gratuita).',
      contractingNeed: 'adiado_sem_demanda',
      contractingNeedLabel: 'Adiado — usar Console gratuito',
      priority: 'P2',
    },
    {
      id: 'infra_android_play',
      service: 'Empacotamento Android (Capacitor + Play Integrity + Play Console)',
      realState: 'pendente_config_externa',
      realStateLabel: 'Planejado (não iniciado no repositório)',
      requiredConfiguration: 'Criar wrapper Capacitor, login Google nativo, SHA-256, Play Integrity e conta Google Play.',
      dependencies: 'Estabilização Web/PWA (P0–P2) + Conta Google Play Developer.',
      costStatus: 'Taxa única conhecida: US$ 25 (Google Play Developer — conversão em BRL não confirmada).',
      contractingNeed: 'futuro_condicional',
      contractingNeedLabel: 'Futuro condicional (etapa P3 Android)',
      priority: 'P3',
    },
  ];

  const quotaReferences: FirebaseQuotaReferenceItem[] = [
    {
      id: 'firestore_reads',
      resource: 'Firestore — Leituras de documentos',
      sparkLimitLabel: '50.000 / dia (cota gratuita)',
      blazeFreeAllowanceLabel: '50.000 / dia inclusos',
      blazeUnitPriceUsd: 'US$ 0,06 / 100.000 leituras excedentes',
      appObservedValue: `${sessionTelemetry.reads.toLocaleString('pt-BR')} nesta sessão local`,
      officialCloudStatus: 'INDISPONIVEL',
      classification: 'INDISPONIVEL',
      note: 'Contador local reflete apenas operações rastreadas nesta aba; total do projeto exige Cloud Monitoring ou consulta manual no Firebase Console.',
    },
    {
      id: 'firestore_writes',
      resource: 'Firestore — Escritas de documentos',
      sparkLimitLabel: '20.000 / dia (cota gratuita)',
      blazeFreeAllowanceLabel: '20.000 / dia inclusos',
      blazeUnitPriceUsd: 'US$ 0,18 / 100.000 escritas excedentes',
      appObservedValue: `${sessionTelemetry.writes.toLocaleString('pt-BR')} nesta sessão local`,
      officialCloudStatus: 'INDISPONIVEL',
      classification: 'INDISPONIVEL',
      note: 'O app utiliza debounce (15s) em analytics e dirty-buckets para economizar escritas.',
    },
    {
      id: 'firestore_deletes',
      resource: 'Firestore — Exclusões de documentos',
      sparkLimitLabel: '20.000 / dia (cota gratuita)',
      blazeFreeAllowanceLabel: '20.000 / dia inclusos',
      blazeUnitPriceUsd: 'US$ 0,02 / 100.000 exclusões excedentes',
      appObservedValue: `${sessionTelemetry.deletes.toLocaleString('pt-BR')} nesta sessão local`,
      officialCloudStatus: 'INDISPONIVEL',
      classification: 'INDISPONIVEL',
      note: 'Exclusões ocorrem apenas em remoção de perfis, conta ou registros administrativos.',
    },
    {
      id: 'firestore_storage',
      resource: 'Firestore — Armazenamento de dados',
      sparkLimitLabel: '1 GiB total',
      blazeFreeAllowanceLabel: '1 GiB incluso',
      blazeUnitPriceUsd: 'US$ 0,18 / GiB-mês excedente',
      appObservedValue: 'INDISPONÍVEL no navegador',
      officialCloudStatus: 'INDISPONIVEL',
      classification: 'INDISPONIVEL',
      note: 'Consulte Firebase Console > Firestore > Uso (gratuito).',
    },
    {
      id: 'network_egress',
      resource: 'Firestore — Transferência / Saída de rede',
      sparkLimitLabel: '10 GiB / mês',
      blazeFreeAllowanceLabel: '10 GiB / mês inclusos',
      blazeUnitPriceUsd: 'US$ 0,12 / GiB excedente',
      appObservedValue: 'INDISPONÍVEL no navegador',
      officialCloudStatus: 'INDISPONIVEL',
      classification: 'INDISPONIVEL',
      note: 'Traduções bíblicas usam cache público em IndexedDB para reduzir tráfego repetido.',
    },
    {
      id: 'cloud_functions',
      resource: 'Cloud Functions v2 — Invocações',
      sparkLimitLabel: 'Não utilizado no Spark (adiado intencionalmente)',
      blazeFreeAllowanceLabel: '2.000.000 invocações / mês inclusas',
      blazeUnitPriceUsd: 'US$ 0,40 / milhão após franquia + GB-seg',
      appObservedValue: 'Scaffold local (NÃO implantado)',
      officialCloudStatus: 'INDISPONIVEL',
      classification: 'INDISPONIVEL',
      note: 'Manter no plano gratuito Spark até comprovar demanda operacional real.',
    },
  ];

  const androidReadiness: AndroidReadinessItem[] = [
    {
      id: 'pwa_responsive',
      area: 'PWA Instalável & Responsividade Mobile (320px–1440px)',
      status: 'pronto',
      detail: 'Manifest standalone, ícones Tevok, safe-area-inset e zero overflow horizontal auditados.',
      nextStep: 'Manter auditoria visual a cada release.',
    },
    {
      id: 'google_auth_mobile',
      area: 'Autenticação Google em WebView / Android',
      status: 'parcial',
      detail: 'Web atual usa signInWithPopup (compatível com navegador/PWA), mas WebViews Android exigem fluxo nativo ou Custom Tabs.',
      nextStep: 'Integrar plugin nativo de Google Sign-In (@capacitor-firebase/authentication) na etapa P3.',
    },
    {
      id: 'capacitor_project',
      area: 'Projeto Capacitor / Gradle Android',
      status: 'pendente',
      detail: 'Ainda não há pasta /android nem capacitor.config.ts no repositório atual.',
      nextStep: 'Inicializar Capacitor após concluir estabilização P0–P2.',
    },
    {
      id: 'play_integrity_appcheck',
      area: 'Play Integrity + App Check Mobile',
      status: 'pendente',
      detail: 'Obrigatório para proteger leituras/escritas do Firestore contra clientes modificados no Android.',
      nextStep: 'Registrar chaves SHA-1/SHA-256 no Firebase Console e habilitar Play Integrity na etapa P3.',
    },
    {
      id: 'play_store_compliance',
      area: 'Google Play Console, Política LGPD e Exclusão de Conta',
      status: 'parcial',
      detail: 'Exclusão definitiva da conta no app e textos LGPD já existem; conta Play Console e revisão jurídica final pendentes.',
      nextStep: 'Contratar conta Google Play (US$ 25) apenas quando o pacote Android estiver pronto para testes internos (P3).',
    },
  ];

  const externalIntegrationsNeeded = [
    {
      name: 'Firebase App Check Web (reCAPTCHA v3 Essentials)',
      purpose: 'Bloquear bots e requisições não autorizadas no Firestore sem custo inicial.',
      prerequisite: 'Chave reCAPTCHA v3 + variável VITE_FIREBASE_APPCHECK_SITE_KEY + ativação no Firebase Console.',
      costImpact: 'Gratuito até 10.000 avaliações/mês (prioridade P0).',
    },
    {
      name: 'Google Cloud Monitoring API (Adiado — P2 futuro)',
      purpose: 'Coletar totais oficiais de leituras, escritas, exclusões e armazenamento do Firestore.',
      prerequisite: 'Backend server-side + Service Account (roles/monitoring.viewer).',
      costImpact: 'Não contratar agora; consultar manualmente no Firebase Console gratuitamente.',
    },
    {
      name: 'Google Cloud Billing Export (Adiado — P2 futuro)',
      purpose: 'Exibir custo real faturado do Firebase/GCP automaticamente na Central Financeira.',
      prerequisite: 'Conta de faturamento ativa no GCP + dataset BigQuery + endpoint server-side.',
      costImpact: 'Não contratar agora enquanto permanecer no plano gratuito Spark.',
    },
    {
      name: 'Monetização / Billing Futuro (Planejamento apenas — P4)',
      purpose: 'Validação comercial futura após base real consolidada; zero código de cobrança nesta versão.',
      prerequisite: 'Validação com usuários reais + definição jurídica/fiscal.',
      costImpact: 'Nenhum custo nem implementação na v0.6.2.',
    },
  ];

  return {
    generatedAtIso: nowIso,
    projectId: params.projectId,
    databaseId: params.databaseId,
    appCheckStatus: params.appCheckStatus,
    firebaseConnected: params.firebaseConnected,
    sessionTelemetry,
    persistentErrorsTotal: params.persistentErrorsTotal,
    sessionErrorsCount: params.sessionErrorsCount,
    sessionWarningsCount: params.sessionWarningsCount,
    syncErrorCount: params.syncErrorCount,
    authErrorCount: params.authErrorCount,
    services,
    infrastructureAuditTable,
    appCheckSetupSteps: APP_CHECK_RECAPTCHA_GUIDE_STEPS,
    quotaReferences,
    androidReadiness,
    externalIntegrationsNeeded,
  };
}
