/**
 * TEVOK v0.6.1 — Motor de Saúde Técnica, Monitoramento Firebase e Prontidão Android/Infra
 *
 * Princípio de transparência radical:
 * - Distingue sempre métricas COLETADAS PELO APLICATIVO (sessão local / coleções Firestore reais)
 *   de métricas OFICIAIS DE INFRAESTRUTURA / FATURAMENTO (Cloud Monitoring / Cloud Billing API).
 * - Nunca simula conexões com Billing, Crashlytics, Play Integrity ou Cloud Monitoring inexistentes.
 */

import { DataClassification } from './analyticsAggregation';
import { SessionFirestoreTelemetry } from '../services/runtimeLogger';

export type TechnicalIntegrationState =
  | 'ativo'
  | 'parcial'
  | 'pendente_config_externa'
  | 'indisponivel';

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
      state: params.appCheckStatus === 'active' ? 'ativo' : 'pendente_config_externa',
      classification: 'REAL',
      origin: 'app_coletado',
      summary:
        params.appCheckStatus === 'active'
          ? 'App Check inicializado e ativo nesta sessão web.'
          : 'SDK integrado no cliente, mas aguardando variável VITE_FIREBASE_APPCHECK_SITE_KEY e ativação no Firebase Console.',
      requiredSetup:
        params.appCheckStatus === 'active'
          ? undefined
          : 'Criar chave reCAPTCHA v3, configurar VITE_FIREBASE_APPCHECK_SITE_KEY no provedor de hospedagem e habilitar enforcement no Firebase Console.',
    },
    {
      id: 'cloud_functions_v2',
      name: 'Cloud Functions v2 (Agregação e Webhooks)',
      category: 'firebase',
      state: 'pendente_config_externa',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Scaffold técnico existe em /functions/src/index.ts, mas não está implantado em produção.',
      requiredSetup: 'Migrar projeto Firebase para plano Blaze e executar deploy via Firebase CLI.',
    },
    {
      id: 'cloud_monitoring_api',
      name: 'Google Cloud Monitoring (Leituras/Escritas/Storage globais)',
      category: 'observabilidade',
      state: 'indisponivel',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Totais oficiais de consumo do projeto inteiro não são acessíveis diretamente pelo navegador.',
      requiredSetup: 'Backend seguro (Cloud Functions / Cloud Run) com Service Account IAM (roles/monitoring.viewer) consultando Cloud Monitoring API.',
    },
    {
      id: 'cloud_billing_api',
      name: 'Google Cloud Billing (Fatura e Custo Real Faturado)',
      category: 'faturamento',
      state: 'indisponivel',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Faturamento oficial do Google Cloud não está conectado. Custos atuais no painel vêm exclusivamente de lançamentos manuais em Financeiro.',
      requiredSetup: 'Exportação Cloud Billing para BigQuery + rota server-side autenticada ou consulta manual no Google Cloud Console.',
    },
    {
      id: 'firebase_perf_crashlytics',
      name: 'Firebase Performance & Crashlytics',
      category: 'observabilidade',
      state: 'indisponivel',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Telemetria de latência Web Vitals / crashes nativos não está integrada; apenas /admin_error_logs e logs de sessão estão ativos.',
      requiredSetup: 'Instrumentar Firebase Performance SDK (web) e Firebase Crashlytics (ao empacotar Android/Capacitor).',
    },
    {
      id: 'play_integrity',
      name: 'Google Play Integrity API (Android)',
      category: 'mobile_android',
      state: 'pendente_config_externa',
      classification: 'INDISPONIVEL',
      origin: 'cloud_oficial_requerido',
      summary: 'Ainda não aplicável no build web puro; obrigatória para proteger App Check no aplicativo Android.',
      requiredSetup: 'Criar projeto Android/Capacitor, vincular SHA-256 no Firebase Console e habilitar Play Integrity no Google Play Console.',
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
      note: 'Contador local reflete apenas operações rastreadas nesta aba; total do projeto exige Cloud Monitoring.',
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
      note: 'Consulte Firebase Console > Firestore > Uso ou integre Cloud Monitoring API.',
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
      sparkLimitLabel: 'Indisponível no Spark (requer Blaze)',
      blazeFreeAllowanceLabel: '2.000.000 invocações / mês inclusas',
      blazeUnitPriceUsd: 'US$ 0,40 / milhão após franquia + GB-seg',
      appObservedValue: 'Não implantado (scaffold local)',
      officialCloudStatus: 'INDISPONIVEL',
      classification: 'INDISPONIVEL',
      note: 'Referência de preços Google Cloud / Firebase consultada em 30/12/2026.',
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
      nextStep: 'Integrar plugin nativo de Google Sign-In (@capacitor-firebase/authentication) no empacotamento Android.',
    },
    {
      id: 'capacitor_project',
      area: 'Projeto Capacitor / Gradle Android',
      status: 'pendente',
      detail: 'Ainda não há pasta /android nem capacitor.config.ts no repositório atual.',
      nextStep: 'Inicializar Capacitor após estabilizar versão web e definir applicationId oficial.',
    },
    {
      id: 'play_integrity_appcheck',
      area: 'Play Integrity + App Check Mobile',
      status: 'pendente',
      detail: 'Obrigatório para proteger leituras/escritas do Firestore contra clientes modificados no Android.',
      nextStep: 'Registrar chaves SHA-1/SHA-256 no Firebase Console e habilitar Play Integrity no Play Console.',
    },
    {
      id: 'play_store_compliance',
      area: 'Google Play Console, Política LGPD e Exclusão de Conta',
      status: 'parcial',
      detail: 'Exclusão definitiva da conta no app e textos LGPD já existem; conta Play Console e revisão jurídica final pendentes.',
      nextStep: 'Criar conta de desenvolvedor Google Play (taxa única US$ 25) e publicar URL pública de exclusão/privacidade.',
    },
  ];

  const externalIntegrationsNeeded = [
    {
      name: 'Google Cloud Monitoring API (via Cloud Functions / Backend)',
      purpose: 'Coletar totais reais de leituras, escritas, exclusões, armazenamento e tráfego do Firestore.',
      prerequisite: 'Plano Firebase Blaze + Service Account com permissão roles/monitoring.viewer.',
      costImpact: 'API Monitoring possui franquia gratuita ampla; requer plano Blaze para Cloud Functions.',
    },
    {
      name: 'Google Cloud Billing Export (BigQuery)',
      purpose: 'Exibir custo real faturado do Firebase/GCP automaticamente na Central Financeira.',
      prerequisite: 'Conta de faturamento ativa no GCP + dataset BigQuery + endpoint server-side.',
      costImpact: 'Armazenamento/consultas leves no BigQuery normalmente dentro da franquia gratuita (10 GiB/1 TiB).',
    },
    {
      name: 'Firebase App Check (reCAPTCHA v3 + Play Integrity)',
      purpose: 'Bloquear bots e requisições não autorizadas que inflam custos de leitura/escrita no Firestore.',
      prerequisite: 'Chave reCAPTCHA v3 (web) e Play Integrity (Android) configuradas no Firebase Console.',
      costImpact: 'Sem custo adicional até 10.000 avaliações/mês (reCAPTCHA Essentials) / Play Integrity gratuito.',
    },
    {
      name: 'Gateway de Pagamentos / Google Play Billing',
      purpose: 'Automatizar assinaturas Premium, MRR real, churn real e reconciliação de receitas.',
      prerequisite: 'Definição fiscal/CNPJ, conta Google Play Billing (Android) e/ou Stripe/Mercado Pago (Web).',
      costImpact: 'Comissões por transação (Google Play 15% até US$ 1M/ano; gateways web ~3,5% a 5%).',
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
    quotaReferences,
    androidReadiness,
    externalIntegrationsNeeded,
  };
}
