import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  Eye,
  FileText,
  Loader2,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { ALL_TRANSLATIONS } from '../engine/bibleLibrary';
import { playSoundCue } from '../engine/soundEffects';
import {
  APP_COPYRIGHT_FULL,
  APP_VERSION_LABEL,
  PWA_CACHE_SCHEMA_VERSION,
} from '../config/appMeta';
import { UsePwaResult } from '../hooks/usePWA';
import { AdminAccessState } from '../services/adminAccess';
import { getCloudArchitectureSummary } from '../services/cloudArchitecture';
import {
  buildTechnicalDossier,
  downloadAuditPdf,
} from '../utils/auditPdfGenerator';
import {
  createDefaultPwaSnapshot,
  getSwStatusLabel,
} from '../utils/pwaManager';
import { TeolearnState } from '../types/teolearn';

interface AdminPanelModuleProps {
  state: TeolearnState;
  pwa?: UsePwaResult;
  adminAccess: AdminAccessState;
  onBack: () => void;
}

const UnauthorizedAdminNotice: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div
    data-testid="admin-unauthorized"
    className="max-w-lg mx-auto py-12 px-4 text-center space-y-5"
  >
    <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
      <Lock className="w-6 h-6" />
    </div>
    <div className="space-y-2">
      <h1 className="font-editorial text-2xl font-semibold text-navy-900 dark:text-white">
        Acesso restrito
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Esta área é exclusiva para administradores autorizados do Tevok.
      </p>
    </div>
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>Voltar ao início</span>
    </button>
  </div>
);

/**
 * Protected administrative area.
 *
 * Security invariants:
 * - Renders ONLY when `adminAccess.isAdmin === true` (verified via Firebase Custom Claim
 *   or authoritative `/admins/{uid}` document).
 * - Unauthorized users receive zero internal data, zero dossier output, and zero admin queries.
 */
export const AdminPanelModule: React.FC<AdminPanelModuleProps> = ({
  state,
  pwa,
  adminAccess,
  onBack,
}) => {
  if (!adminAccess.isAdmin) {
    return <UnauthorizedAdminNotice onBack={onBack} />;
  }

  return (
    <AuthorizedAdminContent
      state={state}
      pwa={pwa}
      adminAccess={adminAccess}
      onBack={onBack}
    />
  );
};

const AuthorizedAdminContent: React.FC<AdminPanelModuleProps> = ({
  state,
  pwa,
  adminAccess,
  onBack,
}) => {
  const cloudSummary = getCloudArchitectureSummary();
  const pwaSnapshot = pwa?.snapshot ?? createDefaultPwaSnapshot();
  const dossier = buildTechnicalDossier(state, pwaSnapshot);
  const { metrics } = dossier;

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccessMessage, setPdfSuccessMessage] = useState('');
  const [showDossierModal, setShowDossierModal] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!showDossierModal) return;
    document.body.classList.add('teolearn-modal-open');
    return () => {
      document.body.classList.remove('teolearn-modal-open');
    };
  }, [showDossierModal]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      playSoundCue('tap', state.preferences.soundEffects);
      await new Promise((resolve) => setTimeout(resolve, 160));
      const fileName = downloadAuditPdf(state, pwaSnapshot);
      playSoundCue('lesson_complete', state.preferences.soundEffects);
      setPdfSuccessMessage(`PDF baixado: ${fileName}`);
      window.setTimeout(() => setPdfSuccessMessage(''), 4500);
    } catch {
      showToast('Erro ao gerar o PDF técnico');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const sourceLabel =
    adminAccess.source === 'both'
      ? 'Custom Claim + /admins/{uid}'
      : adminAccess.source === 'custom_claim'
        ? 'Firebase Custom Claim'
        : 'Documento /admins/{uid}';

  return (
    <div data-testid="admin-panel" className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-gold-300 cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 dark:text-white">
              Área Administrativa
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gold-500/15 border border-gold-400/40 text-gold-700 dark:text-gold-300 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Acesso restrito</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Documentação técnica, diagnóstico operacional e informações internas visíveis somente para administradores verificados.
          </p>
        </div>
        {notice && (
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
            {notice}
          </span>
        )}
      </div>

      {/* 1. Arquitetura & Segurança Firebase */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-900 dark:bg-gold-500/20 text-gold-300 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold leading-tight">
                Arquitetura &amp; Segurança na Nuvem
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Verificação administrativa ativa: {sourceLabel}
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            RBAC Ativo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">
              Persistência Oficial
            </span>
            <span className="text-slate-800 dark:text-slate-200 font-medium block leading-relaxed">
              {cloudSummary.activePersistence}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">
              Cache Público de Bíblias
            </span>
            <span className="text-slate-800 dark:text-slate-200 font-medium block leading-relaxed">
              {cloudSummary.publicBibleCache}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">
              App Check &amp; Proteção
            </span>
            <span className="text-slate-800 dark:text-slate-200 font-medium block leading-relaxed">
              {cloudSummary.appCheckStatus}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">
              Separação de Coleções
            </span>
            <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 block leading-relaxed">
              /public_meta · /admins · /admin_data · /admin_reports · /admin_logs
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-amber-400/25 p-3.5 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Provisionamento de administradores:</strong> realizado exclusivamente fora do aplicativo via{' '}
            <code className="font-mono text-[11px]">/admins/&lt;UID&gt;</code> (<code className="font-mono text-[11px]">isAdmin: true</code>) no Firebase Console ou via Custom Claim (<code className="font-mono text-[11px]">admin: true</code>) pelo Admin SDK. O campo <code className="font-mono text-[11px]">users/&#123;uid&#125;.isAdmin</code> é bloqueado para alteração via cliente.
          </p>
        </div>
      </section>

      {/* 2. Diagnóstico Operacional (PWA, Cache & Service Worker) */}
      <section className="bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/10 text-navy-900 dark:text-gold-300 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold leading-tight">
                Diagnóstico Operacional &amp; Cache Interno
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Service Worker, IndexedDB e fila criptografada AES-GCM
              </span>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold shrink-0 ${
              pwaSnapshot.isOnline
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}
          >
            {pwaSnapshot.isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{pwaSnapshot.isOnline ? 'Conectado' : 'Sem conexão'}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Versão Oficial</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 block">
              {pwaSnapshot.appVersion}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Esquema de Cache</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 block">
              {PWA_CACHE_SCHEMA_VERSION}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Service Worker</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
              {getSwStatusLabel(pwaSnapshot.swStatus)}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 block font-medium">Bíblias em Cache (IDB)</span>
            <span className="font-mono font-semibold text-gold-700 dark:text-gold-300 block">
              {typeof pwaSnapshot.cachedTranslationsCount === 'number'
                ? `${pwaSnapshot.cachedTranslationsCount} / ${ALL_TRANSLATIONS.length}`
                : `Sob demanda (${ALL_TRANSLATIONS.length})`}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Fila local criptografada (Web Crypto API AES-GCM 256 bits) em IndexedDB vinculada a{' '}
          <code className="font-mono text-[11px]">(uid, profileSlot)</code> com coalescência de mutações pendentes e sonda de revisão em 1 documento (<code className="font-mono text-[11px]">probeProfileRevision</code>).
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          {pwa && (
            <>
              <button
                type="button"
                disabled={pwa.isCheckingConnectivity}
                onClick={async () => {
                  const ok = await pwa.recheckConnectivity();
                  showToast(ok ? 'Conexão confirmada' : 'Sem conexão ativa');
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-60"
              >
                <Terminal className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                <span>{pwa.isCheckingConnectivity ? 'Testando...' : 'Testar conectividade'}</span>
              </button>
              <button
                type="button"
                onClick={() => void pwa.checkForUpdates()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-gold-600 dark:text-gold-300" />
                <span>Checar build / Service Worker</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* 3. Dossiê Técnico & Auditoria Completa em PDF */}
      <section className="bg-white dark:bg-[#111C30] border border-gold-300/80 dark:border-gold-500/40 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-lg font-semibold leading-tight">
                Dossiê Técnico &amp; Auditoria do Projeto
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Sincronizado com a versão {dossier.appVersion} · Emissão: {metrics.dateGenerated}
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-gold-50 dark:bg-gold-500/15 border border-gold-200 dark:border-gold-500/30 text-gold-800 dark:text-gold-300 text-xs font-semibold shrink-0">
            PDF Interno · v{dossier.appVersion}
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Documentação técnica reservada à equipe administrativa, contemplando versionamento oficial (0–9), stack verificada, persistência, regras de segurança, suítes automatizadas e matriz honesta de conclusão dos módulos.
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-400 dark:hover:bg-gold-500 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold transition-all shadow-md disabled:opacity-60 cursor-pointer"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Gerando PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>Baixar Dossiê Técnico em PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowDossierModal(true)}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-gold-400 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-gold-600 dark:text-gold-300 shrink-0" />
            <span>Visualizar Dossiê</span>
          </button>
        </div>

        {pdfSuccessMessage && (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{pdfSuccessMessage}</span>
          </div>
        )}
      </section>

      {/* Modal de Prévia do Dossiê Técnico Oficial (Admin only) */}
      {showDossierModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-dossier-modal-title"
          className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div className="bg-white dark:bg-[#111C30] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111C30]/95 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gold-100 dark:bg-gold-500/20 text-gold-700 dark:text-gold-300 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 id="admin-dossier-modal-title" className="font-editorial text-lg font-semibold truncate">
                    Dossiê Técnico Oficial
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                    {dossier.appName} · Versão {dossier.appVersion} · Emitido em {metrics.dateGenerated}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
                >
                  {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">Baixar PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDossierModal(false)}
                  aria-label="Fechar prévia do dossiê"
                  className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-5 space-y-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider block">
                  Métricas Reais do Aplicativo &amp; Dispositivo
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div><strong>Versão:</strong> {metrics.appVersion}</div>
                  <div><strong>Cache PWA:</strong> {metrics.cacheSchemaVersion}</div>
                  <div><strong>Conectividade:</strong> {metrics.isOnline ? 'Conectado' : 'Sem conexão'}</div>
                  <div><strong>Rank Atual:</strong> Rank {metrics.rankNumber} ({metrics.rankTitle})</div>
                  <div><strong>XP Acumulado:</strong> {metrics.xp.toLocaleString('pt-BR')} XP</div>
                  <div><strong>Modo PWA:</strong> {metrics.isInstalledPwa ? 'Instalado' : 'Navegador'}</div>
                </div>
              </div>

              <div className="space-y-3.5">
                {dossier.sections.map((section) => (
                  <article
                    key={section.number}
                    className="space-y-2 p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800"
                  >
                    <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-gold-500 text-white text-[10px] flex items-center justify-center font-bold shrink-0">
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </h3>
                    <ul className="space-y-1.5 text-xs">
                      {section.bullets.map((b) => (
                        <li key={b.label}>
                          <strong className="text-navy-900 dark:text-gold-200">{b.label}:</strong>{' '}
                          <span>{b.value}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}

                <article className="space-y-2.5 p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-gold-500 text-white text-[10px] flex items-center justify-center font-bold shrink-0">
                      {dossier.sections.length + 1}
                    </span>
                    <span>Estado de Conclusão por Módulo</span>
                  </h3>
                  <div className="space-y-2 text-xs">
                    {dossier.moduleMatrix.map((item) => (
                      <div
                        key={item.moduleName}
                        className="p-2.5 rounded-lg bg-white dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-slate-900 dark:text-white">{item.moduleName}</strong>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                            {item.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.notes}</p>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="space-y-2 p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-gold-500 text-white text-[10px] flex items-center justify-center font-bold shrink-0">
                      {dossier.sections.length + 2}
                    </span>
                    <span>Histórico Resumido e Parecer Técnico</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs">
                    {dossier.recentHistory.map((rel) => (
                      <li key={rel.version}>
                        <strong className="font-mono text-navy-900 dark:text-gold-200">
                          v{rel.version} ({rel.date}):
                        </strong>{' '}
                        <span>{rel.summary}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs pt-1 text-slate-600 dark:text-slate-300">{dossier.closingOpinion}</p>
                </article>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1626] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {APP_COPYRIGHT_FULL}
              </span>
              <span className="text-[11px] font-mono text-gold-700 dark:text-gold-300">
                Versão {APP_VERSION_LABEL}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
