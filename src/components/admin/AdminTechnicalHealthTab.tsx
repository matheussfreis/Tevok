import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Cpu,
  Database,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { TechnicalHealthSnapshot } from '../../utils/adminIntelligence';
import { DataClassification } from '../../utils/analyticsAggregation';

interface AdminTechnicalHealthTabProps {
  health: TechnicalHealthSnapshot;
  onRefresh: () => void;
  onOpenRoadmap: () => void;
  onOpenSimulators: () => void;
}

function classificationStyle(c: DataClassification): string {
  switch (c) {
    case 'REAL':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800';
    case 'ESTIMADO':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800';
    case 'SIMULADO':
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
}

export const AdminTechnicalHealthTab: React.FC<AdminTechnicalHealthTabProps> = ({
  health,
  onRefresh,
  onOpenRoadmap,
  onOpenSimulators,
}) => {
  const activeServicesCount = health.services.filter((s) => s.state === 'ativo').length;
  const pendingCloudCount = health.services.filter((s) => s.origin === 'cloud_oficial_requerido').length;
  const androidReadyCount = health.androidReadiness.filter((a) => a.status === 'pronto').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#0C1829] via-[#132540] to-[#0C1829] text-white rounded-2xl p-5 sm:p-6 border border-[#C89E3C]/30 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#DFB858]">
              Monitoramento Técnico & Firebase
            </p>
            <h2 className="text-xl sm:text-2xl font-serif font-bold mt-1">
              Saúde Operacional, Cotas e Prontidão Android
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Separação estrita entre telemetria coletada pelo aplicativo nesta sessão e métricas oficiais do Google Cloud (Cloud Monitoring / Cloud Billing), que dependem de integração externa server-side.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Atualizar leitura
            </button>
            <button
              type="button"
              onClick={onOpenSimulators}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#C89E3C] hover:bg-[#b58b2d] text-xs font-bold text-[#0C1829] transition-colors"
            >
              Simular custos Blaze
            </button>
          </div>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Serviços Ativos
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${classificationStyle('REAL')}`}>
              REAL
            </span>
          </div>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-2">
            {activeServicesCount} / {health.services.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Projeto: <span className="font-mono">{health.projectId}</span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Sessão Local (Firestore)
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${classificationStyle('REAL')}`}>
              REAL · SESSÃO
            </span>
          </div>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-2">
            {health.sessionTelemetry.reads}L · {health.sessionTelemetry.writes}E
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Exclusões: {health.sessionTelemetry.deletes} · Apenas esta aba do navegador
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Erros & Sincronização
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${classificationStyle('REAL')}`}>
              REAL
            </span>
          </div>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-2">
            {health.persistentErrorsTotal}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Sync: {health.syncErrorCount} · Auth: {health.authErrorCount} · Sessão: {health.sessionErrorsCount}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Cloud Billing / Monitoring
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${classificationStyle('INDISPONIVEL')}`}>
              INDISPONÍVEL
            </span>
          </div>
          <p className="text-2xl font-mono tabular-nums font-bold text-slate-500 dark:text-slate-400 mt-2">
            {pendingCloudCount} APIs
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Requer plano Blaze + backend server-side IAM
          </p>
        </div>
      </div>

      {/* Services Status Matrix */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#C89E3C]" />
              Matriz de Serviços, Segurança e Observabilidade
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Estado real de cada componente sem simulação de integrações inexistentes.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            Banco: {health.databaseId}
          </span>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {health.services.map((srv) => (
            <div key={srv.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {srv.state === 'ativo' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : srv.state === 'pendente_config_externa' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <CloudOff className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {srv.name}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${classificationStyle(srv.classification)}`}>
                    {srv.classification}
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {srv.origin === 'app_coletado' ? 'Coletado pelo App' : 'Integração Cloud Externa'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">{srv.summary}</p>
                {srv.requiredSetup && (
                  <p className="text-xs text-amber-700 dark:text-amber-300 mt-1.5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 rounded-lg px-2.5 py-1.5">
                    <strong>Requisito externo:</strong> {srv.requiredSetup}
                  </p>
                )}
              </div>
              <div className="shrink-0">
                <span
                  className={`inline-block text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-lg ${
                    srv.state === 'ativo'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : srv.state === 'pendente_config_externa'
                        ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {srv.state === 'ativo'
                    ? 'Ativo'
                    : srv.state === 'pendente_config_externa'
                      ? 'Pendente config.'
                      : srv.state === 'parcial'
                        ? 'Parcial'
                        : 'Indisponível'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7-Column Infrastructure & Security Audit Table (Section 5) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C89E3C]" />
              Tabela Completa de Auditoria de Infraestrutura &amp; Segurança (7 Colunas · P0–P4)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Scaffolds locais (/functions/src/index.ts) nunca são tratados como ativos. Prioriza soluções gratuitas sem upgrade prematuro para plano Blaze.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            {health.infrastructureAuditTable.length} serviços auditados
          </span>
        </div>

        {/* Desktop 7-Column Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Serviço</th>
                <th className="py-2.5 px-3 font-semibold">Estado real</th>
                <th className="py-2.5 px-3 font-semibold">Configuração necessária</th>
                <th className="py-2.5 px-3 font-semibold">Dependências</th>
                <th className="py-2.5 px-3 font-semibold">Custo conhecido / não confirmado</th>
                <th className="py-2.5 px-3 font-semibold">Necessidade de contratação</th>
                <th className="py-2.5 px-3 font-semibold">Prioridade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {health.infrastructureAuditTable.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 align-top">
                  <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white min-w-[160px]">
                    {row.service}
                    {row.securityNote && (
                      <span className="block text-[10px] font-normal text-slate-500 mt-0.5">
                        {row.securityNote}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        row.realState === 'ativo'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                          : row.realState === 'pendente_config_externa' || row.realState === 'parcial'
                            ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                            : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {row.realStateLabel}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-[220px]">
                    {row.requiredConfiguration}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-[190px]">
                    {row.dependencies}
                  </td>
                  <td className="py-3 px-3 text-slate-700 dark:text-slate-200 max-w-[180px]">
                    {row.costStatus}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {row.contractingNeedLabel}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        row.priority === 'P0'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          : row.priority === 'P1'
                            ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {row.priority}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Cards for 7-Column Audit */}
        <div className="lg:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {health.infrastructureAuditTable.map((row) => (
            <div key={row.id} className="p-4 space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-slate-900 dark:text-white">{row.service}</strong>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    {row.realStateLabel}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#0C1829] text-[#DFB858]">
                    {row.priority}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Configuração:</strong> {row.requiredConfiguration}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Dependências:</strong> {row.dependencies}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Custo:</strong> {row.costStatus} · <strong>Contratação:</strong> {row.contractingNeedLabel}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Free 4-Step App Check Web (reCAPTCHA v3) Guide */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#C89E3C]/40 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C89E3C]" />
              Guia Gratuito (P0) — Ativação do Firebase App Check Web (reCAPTCHA v3)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Status atual nesta sessão: <strong className="font-mono">{health.appCheckStatus}</strong> · 100% compatível com o plano Spark gratuito.
            </p>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            CUSTO ZERO
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {health.appCheckSetupSteps.map((step) => (
            <div
              key={step.step}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-1 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="text-slate-900 dark:text-white">
                  Etapa {step.step}: {step.title}
                </strong>
                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 shrink-0">
                  {step.cost}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">{step.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Firebase Quotas Reference Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-[#C89E3C]" />
            Cotas de Referência Firebase (Spark vs Blaze) & Consumo Observado
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Referência pública de tarifas Google Cloud / Firebase (30/12/2026). Totais oficiais do projeto permanecem marcados como INDISPONÍVEL até conexão com Cloud Monitoring.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Recurso</th>
                <th className="py-2.5 px-4 font-semibold">Franquia Spark</th>
                <th className="py-2.5 px-4 font-semibold">Excedente Blaze</th>
                <th className="py-2.5 px-4 font-semibold">App (Sessão Local)</th>
                <th className="py-2.5 px-4 font-semibold">Total Oficial Cloud</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {health.quotaReferences.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{q.resource}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{q.note}</p>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {q.sparkLimitLabel}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {q.blazeUnitPriceUsd}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {q.appObservedValue}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${classificationStyle('INDISPONIVEL')}`}>
                      {q.officialCloudStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Android & Play Integrity Readiness + External Integrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#C89E3C]" />
                Prontidão Android / Capacitor / Play Integrity
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {androidReadyCount} de {health.androidReadiness.length} frentes prontas para empacotamento mobile.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenRoadmap}
              className="text-xs font-semibold text-[#C89E3C] hover:underline"
            >
              Ver no Roadmap
            </button>
          </div>
          <div className="space-y-3">
            {health.androidReadiness.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{item.area}</span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      item.status === 'pronto'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : item.status === 'parcial'
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">{item.detail}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  <strong>Próximo passo:</strong> {item.nextStep}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#C89E3C]" />
              Integrações Externas Necessárias para Telemetria Completa
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Transparência sobre o que exige conta/plano ou configuração externa no Google Cloud.
            </p>
          </div>
          <div className="space-y-3">
            {health.externalIntegrationsNeeded.map((ext) => (
              <div
                key={ext.name}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-1"
              >
                <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#C89E3C] shrink-0" />
                  {ext.name}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">{ext.purpose}</p>
                <p className="text-[11px] text-slate-500">
                  <strong>Pré-requisito:</strong> {ext.prerequisite}
                </p>
                <p className="text-[11px] text-amber-700 dark:text-amber-300">
                  <strong>Impacto de custo:</strong> {ext.costImpact}
                </p>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
            <p className="text-[11px] text-emerald-900 dark:text-emerald-200">
              Economia ativa de cota: analytics usa debounce de 15s, sincronização de perfil grava apenas dirty-buckets e a Central carrega finanças/simulações/roadmap sob demanda sem polling.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
