import React from 'react';
import { WifiOff, RefreshCw, CheckCircle2, ShieldCheck, Loader2, Cloud, AlertTriangle } from 'lucide-react';
import {
  ConnectivityPhase,
  ConnectivityFailureReason,
  getConnectivityStatusLabel,
  getConnectivitySubtext,
} from '../services/connectivity';
import { APP_NAME, APP_TAGLINE } from '../config/appMeta';
import { APP_VERSION } from '../config/versioning';

interface StartupSplashProps {
  phase: ConnectivityPhase;
  failureReason?: ConnectivityFailureReason;
  firebaseError?: string | null;
  retryCount: number;
  onRetry: () => void;
}

export const StartupSplash: React.FC<StartupSplashProps> = ({
  phase,
  failureReason,
  firebaseError,
  retryCount,
  onRetry,
}) => {
  const isOffline = phase === 'offline';
  const hasFirebaseError = Boolean(firebaseError) && !isOffline;
  const isConnected = phase === 'connected' && !hasFirebaseError;
  const isBusy = (phase === 'initializing' || phase === 'checking' || phase === 'retrying') && !hasFirebaseError;

  const statusLabel = hasFirebaseError
    ? 'Serviço online indisponível'
    : getConnectivityStatusLabel(phase);
  const subtext = hasFirebaseError
    ? firebaseError!
    : getConnectivitySubtext(phase, failureReason);

  const progressWidth =
    phase === 'initializing'
      ? 'w-1/3'
      : phase === 'checking' || phase === 'retrying'
        ? 'w-3/4'
        : 'w-full';

  return (
    <div
      data-testid="startup-splash"
      data-phase={hasFirebaseError ? 'firebase-error' : phase}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#0C1829] text-white px-6 py-8 sm:py-10 overflow-y-auto"
    >
      {/* Subtle radial gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(217,155,38,0.16),transparent_58%)]"
      />

      {/* Top badge */}
      <div className="relative z-10 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300/80">
        <Cloud className="w-3.5 h-3.5" />
        <span>Ambiente Online Seguro</span>
      </div>

      {/* Main center card */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center my-auto py-6">
        <div className="relative mb-6">
          <div
            className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex items-center justify-center border shadow-2xl transition-all duration-300 ${
              isOffline || hasFirebaseError
                ? 'bg-slate-900/90 border-rose-500/40 shadow-rose-950/50'
                : isConnected
                  ? 'bg-slate-900/90 border-emerald-400/50 shadow-emerald-950/50'
                  : 'bg-[#12233B] border-amber-400/35 shadow-amber-950/40'
            }`}
          >
            <img
              src="/icon.svg"
              alt={APP_NAME}
              className="w-14 h-14 sm:w-16 sm:h-16 object-contain"
            />
          </div>
          {isConnected && (
            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-[#0C1829]">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          )}
          {isOffline && (
            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg border-2 border-[#0C1829]">
              <WifiOff className="w-4 h-4" />
            </span>
          )}
          {hasFirebaseError && (
            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-500 text-[#0C1829] flex items-center justify-center shadow-lg border-2 border-[#0C1829]">
              <AlertTriangle className="w-4 h-4" />
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Te<span className="text-amber-400">vok</span>
        </h1>
        <p className="mt-1.5 text-sm text-slate-300/90 font-medium">
          {APP_TAGLINE}
        </p>

        {/* Status block */}
        <div className="mt-8 w-full rounded-2xl bg-[#112238]/90 border border-slate-700/70 p-5 sm:p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-center gap-2.5">
            {isBusy && <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />}
            {isConnected && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {isOffline && <WifiOff className="w-4 h-4 text-rose-400 shrink-0" />}
            {hasFirebaseError && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
            <span
              data-testid="startup-status-label"
              className={`text-sm font-bold tracking-wide ${
                isOffline
                  ? 'text-rose-300'
                  : hasFirebaseError
                    ? 'text-amber-300'
                    : isConnected
                      ? 'text-emerald-300'
                      : 'text-amber-300'
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <div className="mt-3.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${progressWidth} ${
                isOffline || hasFirebaseError
                  ? 'bg-rose-500'
                  : isConnected
                    ? 'bg-emerald-400'
                    : 'bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500 animate-pulse'
              }`}
            />
          </div>

          <p className="mt-3.5 text-xs sm:text-sm leading-relaxed text-slate-300">
            {subtext}
          </p>

          {(isOffline || hasFirebaseError) && (
            <div className="mt-5 space-y-3.5">
              <button
                type="button"
                data-testid="startup-retry-btn"
                onClick={onRetry}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-[#0C1829] font-bold text-sm shadow-lg shadow-amber-950/30 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Tentar novamente</span>
              </button>

              {retryCount > 0 && (
                <p className="text-[11px] text-slate-400">
                  Tentativas realizadas: {retryCount}
                </p>
              )}

              <div className="rounded-xl bg-[#0C1829]/85 border border-amber-500/25 p-3.5 text-left flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-slate-300">
                  <strong className="text-amber-200 font-semibold">Seus dados estão protegidos na nuvem:</strong>{' '}
                  sua conta Google, seus perfis e todo o histórico de estudos ficam salvos com segurança no Cloud Firestore e serão retomados assim que a conexão for restabelecida.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer version metadata */}
      <div className="relative z-10 text-[11px] text-slate-400/90 flex items-center gap-2">
        <span>{APP_NAME} v{APP_VERSION}</span>
        <span aria-hidden="true">•</span>
        <span>Teologia · Voz e Vida · Foco e Rocha</span>
      </div>
    </div>
  );
};
