import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Cloud,
  Loader2,
  RefreshCw,
  ShieldCheck,
  WifiOff,
  XCircle,
} from 'lucide-react';
import {
  ConnectivityPhase,
  ConnectivityFailureReason,
} from '../services/connectivity';
import { APP_NAME, APP_TAGLINE } from '../config/appMeta';
import { APP_VERSION } from '../config/versioning';
import { TevokBrandMark } from './TevokBrandMark';

export type StartupStepStatus = 'pending' | 'running' | 'done' | 'error';

export interface StartupStepItem {
  id: 'internet' | 'services' | 'auth' | 'context';
  label: string;
  detail?: string;
  status: StartupStepStatus;
}

interface StartupSplashProps {
  phase: ConnectivityPhase;
  steps?: StartupStepItem[];
  allReady?: boolean;
  exiting?: boolean;
  failureReason?: ConnectivityFailureReason;
  firebaseError?: string | null;
  retryCount: number;
  onRetry: () => void;
  onContinueLimited?: () => void;
}

const iconLayerClass =
  'absolute inset-0 w-full h-full flex items-center justify-center transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform]';

const StepStatusIconSlot: React.FC<{ status: StartupStepStatus }> = ({ status }) => (
  <span
    aria-hidden="true"
    className="relative inline-flex items-center justify-center w-[18px] h-[18px] shrink-0"
  >
    <span
      className={`${iconLayerClass} ${
        status === 'pending'
          ? 'opacity-100 scale-100'
          : 'opacity-0 scale-75 pointer-events-none'
      }`}
    >
      <Circle className="w-4 h-4 text-slate-600" />
    </span>
    <span
      className={`${iconLayerClass} ${
        status === 'running'
          ? 'opacity-100 scale-100'
          : 'opacity-0 scale-75 pointer-events-none'
      }`}
    >
      <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
    </span>
    <span
      className={`${iconLayerClass} ${
        status === 'done'
          ? 'opacity-100 scale-100'
          : 'opacity-0 scale-75 pointer-events-none'
      }`}
    >
      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
    </span>
    <span
      className={`${iconLayerClass} ${
        status === 'error'
          ? 'opacity-100 scale-100'
          : 'opacity-0 scale-75 pointer-events-none'
      }`}
    >
      <XCircle className="w-4 h-4 text-rose-400" />
    </span>
  </span>
);

const HeaderStatusIconSlot: React.FC<{
  isConnected: boolean;
  isOffline: boolean;
  hasFirebaseError: boolean;
}> = ({ isConnected, isOffline, hasFirebaseError }) => {
  const isLoading = !isConnected && !isOffline && !hasFirebaseError;
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex items-center justify-center w-[18px] h-[18px] shrink-0"
    >
      <span
        className={`${iconLayerClass} ${
          isLoading
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
        <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
      </span>
      <span
        className={`${iconLayerClass} ${
          isConnected
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
      </span>
      <span
        className={`${iconLayerClass} ${
          isOffline
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
        <WifiOff className="w-4 h-4 text-rose-400" />
      </span>
      <span
        className={`${iconLayerClass} ${
          hasFirebaseError
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
        <AlertTriangle className="w-4 h-4 text-amber-400" />
      </span>
    </span>
  );
};

export const StartupSplash: React.FC<StartupSplashProps> = ({
  phase,
  steps,
  allReady = false,
  exiting = false,
  failureReason,
  firebaseError,
  retryCount,
  onRetry,
  onContinueLimited,
}) => {
  const isOffline = phase === 'offline';
  const hasFirebaseError = Boolean(firebaseError) && !isOffline;
  const hasFailure = isOffline || hasFirebaseError;
  const isConnected = allReady && !hasFailure;

  const resolvedSteps: StartupStepItem[] = steps ?? [
    {
      id: 'internet',
      label: 'Conectividade com a internet',
      status: isOffline ? 'error' : phase === 'connected' ? 'done' : 'running',
    },
    {
      id: 'services',
      label: 'Serviços essenciais na nuvem',
      status: hasFirebaseError
        ? 'error'
        : isOffline
          ? 'pending'
          : phase === 'connected'
            ? 'done'
            : 'pending',
    },
    {
      id: 'auth',
      label: 'Autenticação e sessão',
      status: allReady ? 'done' : 'pending',
    },
    {
      id: 'context',
      label: 'Dados e contexto inicial',
      status: allReady ? 'done' : 'pending',
    },
  ];

  const completedCount = resolvedSteps.filter((s) => s.status === 'done').length;
  const progressPercent = hasFailure
    ? Math.max(25, Math.round((completedCount / resolvedSteps.length) * 100))
    : isConnected
      ? 100
      : Math.max(18, Math.round(((completedCount + 0.45) / resolvedSteps.length) * 100));

  const headline = isOffline
    ? 'Sem conexão com a internet'
    : hasFirebaseError
      ? 'Serviço na nuvem indisponível'
      : isConnected
        ? 'Tudo pronto!'
        : 'Preparando o ambiente';

  const subtext = isOffline
    ? failureReason === 'timeout'
      ? 'A verificação de rede excedeu o tempo limite. Confira seu sinal e tente novamente.'
      : 'Não foi possível alcançar a internet neste momento. Verifique sua rede ou tente novamente.'
    : hasFirebaseError
      ? firebaseError!
      : isConnected
        ? 'Sua jornada de aprendizado pode continuar.'
        : 'Validando conectividade, serviços essenciais e estado da sua sessão.';

  const detailById = resolvedSteps.reduce<Record<string, string>>((acc, item) => {
    acc[item.id] = item.detail ?? '';
    return acc;
  }, {});

  // Keep the last non-empty detail string mounted in an invisible slot during transitions
  // so no text/DOM insertion ever shifts the row width or triggers a line wrap.
  const detailFallback = (id: StartupStepItem['id']): string => {
    if (detailById[id]) return detailById[id];
    switch (id) {
      case 'internet':
        return '00 ms';
      case 'services':
        return 'Disponível';
      case 'auth':
        return 'Conectado';
      case 'context':
        return 'Concluído';
    }
  };

  return (
    <div
      data-testid="startup-splash"
      data-phase={hasFailure ? (isOffline ? 'offline' : 'firebase-error') : isConnected ? 'ready' : phase}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#0B1220] text-white px-4 sm:px-6 py-7 sm:py-10 overflow-y-auto transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle architectural radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(226,178,70,0.14),transparent_58%)]"
      />

      {/* Top badge */}
      <div className="relative z-10 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80 shrink-0">
        <Cloud className="w-3.5 h-3.5 shrink-0" />
        <span>Ambiente Online Seguro</span>
      </div>

      {/* Main center stack */}
      <div className="relative z-10 w-full max-w-[448px] flex flex-col items-center text-center my-auto py-4 shrink-0">
        {/* Definitive Brand Mark with permanently reserved badge slot */}
        <div className="relative w-20 h-20 sm:w-[88px] sm:h-[88px] mb-5 shrink-0">
          <div
            className={`w-full h-full rounded-[24px] flex items-center justify-center border shadow-2xl transition-[border-color,box-shadow] duration-300 overflow-hidden ${
              hasFailure
                ? 'border-rose-500/45 shadow-rose-950/50'
                : isConnected
                  ? 'border-emerald-400/55 shadow-emerald-950/50'
                  : 'border-amber-400/35 shadow-amber-950/40'
            }`}
          >
            <TevokBrandMark withContainer className="w-full h-full" title={APP_NAME} />
          </div>

          {/* Permanently mounted badge container: opacity + scale transitions only */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 -right-1.5 w-7 h-7"
          >
            <span
              data-testid="startup-ready-badge"
              className={`absolute inset-0 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-[#0B1220] transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform] ${
                isConnected ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
            </span>
            <span
              className={`absolute inset-0 w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg border-2 border-[#0B1220] transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform] ${
                isOffline ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`}
            >
              <WifiOff className="w-4 h-4" />
            </span>
            <span
              className={`absolute inset-0 w-7 h-7 rounded-full bg-amber-500 text-[#0B1220] flex items-center justify-center shadow-lg border-2 border-[#0B1220] transition-[opacity,transform] duration-300 ease-out will-change-[opacity,transform] ${
                hasFirebaseError ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* Wordmark */}
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white">
          Te<span className="text-amber-400">vok</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300/85 font-medium">
          {APP_TAGLINE}
        </p>

        {/* Dimensionally stable checklist card */}
        <div
          data-testid="startup-card"
          className="mt-7 w-full rounded-2xl bg-[#111C30]/92 border border-slate-700/70 p-4 sm:p-5 shadow-xl backdrop-blur-sm text-left overflow-hidden"
        >
          {/* Header row: fixed icon slot + stable headline lane + fixed tabular counter */}
          <div className="grid grid-cols-[18px_minmax(0,1fr)_36px] items-center gap-x-2.5 min-h-[24px] mb-3">
            <HeaderStatusIconSlot
              isConnected={isConnected}
              isOffline={isOffline}
              hasFirebaseError={hasFirebaseError}
            />
            <span
              data-testid="startup-status-label"
              className={`text-[13px] sm:text-sm font-semibold tracking-wide leading-tight whitespace-nowrap truncate transition-colors duration-300 ${
                isOffline
                  ? 'text-rose-300'
                  : hasFirebaseError
                    ? 'text-amber-300'
                    : isConnected
                      ? 'text-emerald-300'
                      : 'text-amber-200'
              }`}
            >
              {headline}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-slate-400 text-right whitespace-nowrap">
              {completedCount}/{resolvedSteps.length}
            </span>
          </div>

          {/* Smooth GPU-composited progress bar (never mutates width/layout) */}
          <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden mb-4">
            <div
              className={`h-full w-full rounded-full origin-left transition-[transform,background-color] duration-500 ease-out will-change-transform ${
                hasFailure
                  ? isOffline
                    ? 'bg-rose-500'
                    : 'bg-amber-500'
                  : isConnected
                    ? 'bg-emerald-400'
                    : 'bg-gradient-to-r from-amber-500 to-amber-300'
              }`}
              style={{ transform: `scaleX(${progressPercent / 100})` }}
            />
          </div>

          {/* Real verification stages with permanently reserved columns & heights */}
          <ul className="space-y-2.5" aria-label="Etapas de inicialização">
            {resolvedSteps.map((step) => {
              const hasDetail = Boolean(step.detail);
              return (
                <li
                  key={step.id}
                  data-testid={`startup-step-${step.id}`}
                  data-status={step.status}
                  className="grid grid-cols-[18px_minmax(0,1fr)_72px] sm:grid-cols-[18px_minmax(0,1fr)_82px] items-center gap-x-2 min-h-[2.25rem] sm:min-h-[1.5rem] text-xs"
                >
                  <StepStatusIconSlot status={step.status} />
                  <span
                    className={`min-w-0 font-medium leading-snug transition-colors duration-300 ${
                      step.status === 'done'
                        ? 'text-slate-100'
                        : step.status === 'running'
                          ? 'text-amber-200'
                          : step.status === 'error'
                            ? 'text-rose-200'
                            : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span
                    aria-hidden={!hasDetail}
                    className={`font-mono text-[10.5px] sm:text-[11px] tabular-nums text-slate-400 text-right whitespace-nowrap transition-opacity duration-300 ease-out ${
                      hasDetail ? 'opacity-100' : 'opacity-0 select-none'
                    }`}
                  >
                    {hasDetail ? step.detail : detailFallback(step.id)}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Reserved subtext height prevents card shrink when switching to "Tudo pronto!" */}
          <div className="mt-4 pt-3 border-t border-slate-800/90 min-h-[3.25rem] sm:min-h-[2.75rem] flex items-start">
            <p
              data-testid="startup-subtext"
              className="w-full text-xs leading-relaxed text-slate-400 transition-colors duration-300"
            >
              {subtext}
            </p>
          </div>

          {hasFailure && (
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                data-testid="startup-retry-btn"
                onClick={onRetry}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>Tentar novamente</span>
              </button>

              {onContinueLimited && (
                <button
                  type="button"
                  data-testid="startup-limited-btn"
                  onClick={onContinueLimited}
                  className="w-full min-h-[40px] inline-flex items-center justify-center px-4 py-2 rounded-xl border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Continuar em modo limitado local
                </button>
              )}

              {retryCount > 0 && (
                <p className="text-center text-[11px] text-slate-500">
                  Tentativas realizadas: {retryCount}
                </p>
              )}

              <div className="rounded-xl bg-[#0B1220]/80 border border-amber-500/20 p-3 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Alterações locais permanecem protegidas com criptografia neste dispositivo até a reconexão.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer version metadata */}
      <div className="relative z-10 text-[11px] text-slate-500 flex items-center gap-2 shrink-0">
        <span>{APP_NAME} v{APP_VERSION}</span>
        <span aria-hidden="true">•</span>
        <span>Teologia · Voz · Foco</span>
      </div>
    </div>
  );
};
