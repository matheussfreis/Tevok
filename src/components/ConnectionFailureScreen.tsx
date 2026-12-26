import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CloudOff,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { APP_NAME, APP_VERSION_LABEL } from '../config/appMeta';
import { ConnectivitySnapshot, ConnectivityState } from '../services/connectivityMonitor';

interface ConnectionFailureScreenProps {
  snapshot: ConnectivitySnapshot;
  pendingCount: number;
  isSyncingAfterRecovery?: boolean;
  onRetry: () => void;
  onReauthenticate?: () => void;
}

function getCauseCopy(state: ConnectivityState, detailMessage: string | null): {
  badge: string;
  explanation: string;
  secondaryHint: string;
} {
  switch (state) {
    case 'firebase_unavailable':
      return {
        badge: 'Serviço na nuvem indisponível',
        explanation:
          detailMessage ||
          'Sua internet parece ativa, mas os serviços online do Firebase / Cloud Firestore não responderam agora.',
        secondaryHint:
          'Isso costuma ser uma instabilidade momentânea do servidor ou bloqueio de rede local. Tentaremos reconectar automaticamente.',
      };
    case 'auth_error':
      return {
        badge: 'Autenticação necessária',
        explanation:
          detailMessage ||
          'Sua sessão do Google expirou ou precisa ser confirmada novamente para acessar os dados na nuvem.',
        secondaryHint:
          'Entre novamente com a mesma conta Google para retomar e sincronizar com segurança.',
      };
    case 'permission_error':
      return {
        badge: 'Permissão de acesso bloqueada',
        explanation:
          detailMessage ||
          'O servidor recusou a operação pelas regras de segurança da conta.',
        secondaryHint:
          'Tente reconectar ou entrar novamente com sua conta Google verificada.',
      };
    case 'transient_error':
      return {
        badge: 'Instabilidade temporária',
        explanation:
          detailMessage ||
          'Houve uma falha temporária na comunicação com os serviços online do Tevok.',
        secondaryHint:
          'Aguarde alguns segundos ou toque em "Tentar novamente" para validar a conexão.',
      };
    case 'recovering':
      return {
        badge: 'Restabelecendo conexão',
        explanation:
          'Verificando acesso à internet e disponibilidade dos serviços online do Tevok...',
        secondaryHint:
          'Assim que a conexão for confirmada, suas alterações pendentes serão sincronizadas automaticamente.',
      };
    case 'disconnected':
    default:
      return {
        badge: 'Sem acesso à internet',
        explanation:
          detailMessage ||
          'Não foi possível estabelecer conexão com a internet. O Tevok é uma aplicação online e precisa de conexão para carregar e sincronizar seus dados na nuvem.',
        secondaryHint:
          'Verifique seu Wi-Fi ou dados móveis. Continuaremos tentando reconectar automaticamente em intervalos progressivos.',
      };
  }
}

function formatAttemptTime(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export const ConnectionFailureScreen: React.FC<ConnectionFailureScreenProps> = ({
  snapshot,
  pendingCount,
  isSyncingAfterRecovery = false,
  onRetry,
  onReauthenticate,
}) => {
  const [secondsToRetry, setSecondsToRetry] = useState<number | null>(null);

  useEffect(() => {
    if (!snapshot.nextRetryAt) {
      setSecondsToRetry(null);
      return;
    }

    const updateCountdown = () => {
      const remainingMs = Date.parse(snapshot.nextRetryAt!) - Date.now();
      setSecondsToRetry(remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0);
    };

    updateCountdown();
    const timer = window.setInterval(updateCountdown, 500);
    return () => window.clearInterval(timer);
  }, [snapshot.nextRetryAt]);

  const isBusy = snapshot.isProbing || snapshot.state === 'recovering' || isSyncingAfterRecovery;
  const copy = getCauseCopy(snapshot.state, snapshot.detailMessage);
  const lastAttemptFormatted = formatAttemptTime(snapshot.lastAttemptAt);

  const renderIcon = () => {
    if (isBusy) {
      return <Loader2 className="w-9 h-9 text-amber-400 animate-spin" />;
    }
    if (snapshot.state === 'firebase_unavailable') {
      return <CloudOff className="w-9 h-9 text-amber-400" />;
    }
    if (snapshot.state === 'auth_error' || snapshot.state === 'permission_error') {
      return <Lock className="w-9 h-9 text-amber-400" />;
    }
    if (snapshot.state === 'transient_error') {
      return <AlertTriangle className="w-9 h-9 text-amber-400" />;
    }
    return <WifiOff className="w-9 h-9 text-rose-400" />;
  };

  return (
    <div
      data-testid="connection-failure-screen"
      data-connectivity-state={snapshot.state}
      role="alert"
      aria-live="assertive"
      className="fixed inset-0 z-[130] bg-[#0C1829] text-white flex flex-col justify-between overflow-y-auto px-5 py-7 sm:py-10"
    >
      {/* Subtle Navy & Gold radial ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(217,155,38,0.14),transparent_58%)]"
      />

      {/* Brand Top Bar */}
      <header className="relative z-10 w-full max-w-md mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/icon.svg"
            alt={APP_NAME}
            className="w-9 h-9 rounded-xl border border-amber-400/35 bg-[#12233B] object-contain"
          />
          <span className="font-editorial text-xl font-bold tracking-tight text-white">
            Te<span className="text-amber-400">vok</span>
          </span>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300/90">
          {copy.badge}
        </span>
      </header>

      {/* Center Panel */}
      <main className="relative z-10 w-full max-w-md mx-auto my-auto py-6">
        <div className="rounded-3xl bg-[#112238]/95 border border-amber-400/25 p-6 sm:p-7 shadow-2xl space-y-5 text-center backdrop-blur-sm">
          {/* Broken connection visual emblem */}
          <div className="mx-auto w-20 h-20 rounded-2xl bg-[#0C1829] border border-amber-400/30 flex items-center justify-center shadow-inner relative">
            {renderIcon()}
            <span
              aria-hidden="true"
              className={`absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full border-2 border-[#112238] ${
                isBusy
                  ? 'bg-amber-400 animate-pulse'
                  : snapshot.state === 'firebase_unavailable'
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
              }`}
            />
          </div>

          {/* Mandatory Title & Explanation */}
          <div className="space-y-2">
            <h1
              data-testid="connection-failure-title"
              className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-tight"
            >
              Não foi possível conectar
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">{copy.explanation}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{copy.secondaryHint}</p>
          </div>

          {/* Data protection notice */}
          <div
            data-testid="connection-failure-protection-notice"
            className="rounded-2xl bg-[#0C1829]/90 border border-amber-400/25 p-4 text-left flex items-start gap-3"
          >
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              <p className="font-semibold text-amber-200">
                Seus dados pendentes permanecem protegidos neste dispositivo
              </p>
              <p className="text-slate-300">
                {pendingCount > 0 ? (
                  <>
                    Há{' '}
                    <strong className="text-white">
                      {pendingCount} {pendingCount === 1 ? 'alteração salva' : 'alterações salvas'}
                    </strong>{' '}
                    em armazenamento local criptografado aguardando envio. Assim que a conexão voltar, o Tevok sincronizará automaticamente com a nuvem.
                  </>
                ) : (
                  <>
                    Qualquer estudo ou progresso registrado anteriormente já sincronizado permanece seguro na nuvem, e alterações pendentes ficam criptografadas neste dispositivo até o envio ser confirmado.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Primary Retry Action */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              data-testid="connection-failure-retry-btn"
              disabled={isBusy}
              onClick={onRetry}
              className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-[#0C1829] font-bold text-sm shadow-lg shadow-amber-950/30 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-65"
            >
              <RefreshCw className={`w-4 h-4 ${isBusy ? 'animate-spin' : ''}`} />
              <span>
                {isSyncingAfterRecovery
                  ? 'Sincronizando dados pendentes...'
                  : isBusy
                    ? 'Verificando conexão...'
                    : 'Tentar novamente'}
              </span>
            </button>

            {snapshot.state === 'auth_error' && onReauthenticate && (
              <button
                type="button"
                data-testid="connection-failure-reauth-btn"
                onClick={onReauthenticate}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-amber-300" />
                <span>Entrar novamente com o Google</span>
              </button>
            )}
          </div>

          {/* Reconnection Status & Backoff Telemetry */}
          <div
            data-testid="connection-failure-status"
            className="pt-2 border-t border-white/10 flex flex-col items-center gap-1 text-[11px] text-slate-400"
          >
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isBusy ? 'bg-amber-400 animate-ping' : 'bg-amber-400/70'
                }`}
              />
              <span>
                {isSyncingAfterRecovery
                  ? 'Conexão restabelecida — validando e enviando fila pendente...'
                  : isBusy
                    ? 'Tentando reconectar aos serviços online...'
                    : secondsToRetry !== null && secondsToRetry > 0
                      ? `Nova tentativa automática em ${secondsToRetry}s`
                      : 'Aguardando retorno da conexão'}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400/90 font-mono">
              {lastAttemptFormatted && <span>Última verificação: {lastAttemptFormatted}</span>}
              {snapshot.attemptCount > 0 && <span>Tentativas: {snapshot.attemptCount}</span>}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-md mx-auto text-center text-[11px] text-slate-400">
        {APP_NAME} v{APP_VERSION_LABEL} · Aplicação online com proteção contra perda de dados
      </footer>
    </div>
  );
};
