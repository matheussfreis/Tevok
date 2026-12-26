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

  return (
    <div
      data-testid="startup-splash"
      data-phase={hasFailure ? (isOffline ? 'offline' : 'firebase-error') : isConnected ? 'ready' : phase}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#0B1220] text-white px-6 py-8 sm:py-10 overflow-y-auto transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle architectural radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(226,178,70,0.14),transparent_58%)]"
      />

      {/* Top badge */}
      <div className="relative z-10 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
        <Cloud className="w-3.5 h-3.5" />
        <span>Ambiente Online Seguro</span>
      </div>

      {/* Main center card */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center my-auto py-4">
        {/* Definitive Brand Mark */}
        <div className="relative mb-5">
          <div
            className={`w-20 h-20 sm:w-[88px] sm:h-[88px] rounded-[24px] flex items-center justify-center border shadow-2xl transition-all duration-300 overflow-hidden ${
              hasFailure
                ? 'border-rose-500/45 shadow-rose-950/50'
                : isConnected
                  ? 'border-emerald-400/55 shadow-emerald-950/50 scale-[1.03]'
                  : 'border-amber-400/35 shadow-amber-950/40'
            }`}
          >
            <TevokBrandMark withContainer className="w-full h-full" title={APP_NAME} />
          </div>
          {isConnected && (
            <span
              data-testid="startup-ready-badge"
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-[#0B1220] animate-teolearn-modal"
            >
              <CheckCircle2 className="w-4 h-4" />
            </span>
          )}
          {isOffline && (
            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg border-2 border-[#0B1220]">
              <WifiOff className="w-4 h-4" />
            </span>
          )}
          {hasFirebaseError && (
            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-500 text-[#0B1220] flex items-center justify-center shadow-lg border-2 border-[#0B1220]">
              <AlertTriangle className="w-4 h-4" />
            </span>
          )}
        </div>

        {/* Wordmark */}
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white">
          Te<span className="text-amber-400">vok</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300/85 font-medium">
          {APP_TAGLINE}
        </p>

        {/* Progressive Checklist Card */}
        <div className="mt-7 w-full rounded-2xl bg-[#111C30]/92 border border-slate-700/70 p-5 shadow-xl backdrop-blur-sm text-left">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              {isConnected ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : isOffline ? (
                <WifiOff className="w-4 h-4 text-rose-400 shrink-0" />
              ) : hasFirebaseError ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
              )}
              <span
                data-testid="startup-status-label"
                className={`text-sm font-semibold tracking-wide ${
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
            </div>
            <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
              {completedCount}/{resolvedSteps.length}
            </span>
          </div>

          {/* Smooth progress bar */}
          <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden mb-4">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out ${
                hasFailure
                  ? isOffline
                    ? 'bg-rose-500'
                    : 'bg-amber-500'
                  : isConnected
                    ? 'bg-emerald-400'
                    : 'bg-gradient-to-r from-amber-500 to-amber-300'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Real verification stages */}
          <ul className="space-y-2.5" aria-label="Etapas de inicialização">
            {resolvedSteps.map((step) => (
              <li
                key={step.id}
                data-testid={`startup-step-${step.id}`}
                data-status={step.status}
                className="flex items-start justify-between gap-3 text-xs transition-opacity duration-200"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {step.status === 'done' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {step.status === 'running' && (
                    <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                  )}
                  {step.status === 'error' && (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  {step.status === 'pending' && (
                    <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                  <span
                    className={
                      step.status === 'done'
                        ? 'text-slate-100 font-medium'
                        : step.status === 'running'
                          ? 'text-amber-200 font-medium'
                          : step.status === 'error'
                            ? 'text-rose-200 font-medium'
                            : 'text-slate-500'
                    }
                  >
                    {step.label}
                  </span>
                </div>
                {step.detail && (
                  <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                    {step.detail}
                  </span>
                )}
              </li>
            ))}
          </ul>

          <p className="mt-4 pt-3 border-t border-slate-800/90 text-xs leading-relaxed text-slate-400">
            {subtext}
          </p>

          {hasFailure && (
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                data-testid="startup-retry-btn"
                onClick={onRetry}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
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
      <div className="relative z-10 text-[11px] text-slate-500 flex items-center gap-2">
        <span>{APP_NAME} v{APP_VERSION}</span>
        <span aria-hidden="true">•</span>
        <span>Teologia · Voz · Foco</span>
      </div>
    </div>
  );
};
