import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CloudCheck,
  HardDrive,
  Loader2,
  RefreshCw,
  WifiOff,
  X,
} from 'lucide-react';
import { SyncUiSnapshot } from '../services/syncEngine';
import { ConnectivityState } from '../services/connectivityMonitor';

interface SyncStatusIndicatorProps {
  syncSnapshot: SyncUiSnapshot;
  connectivityState: ConnectivityState;
  onManualSync?: () => void;
  compact?: boolean;
}

const CONNECTION_STATE_LABELS: Record<ConnectivityState, string> = {
  initializing: 'Verificando conexão',
  connected: 'Conectado à internet e ao serviço',
  disconnected: 'Sem conexão com a internet',
  firebase_unavailable: 'Serviço na nuvem indisponível',
  auth_error: 'Sessão requer nova autenticação',
  permission_error: 'Permissão recusada no servidor',
  transient_error: 'Instabilidade temporária de rede',
  recovering: 'Reconectando automaticamente',
};

function formatLastSync(iso: string | null | undefined): string | null {
  if (!iso) return null;
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return null;
    return dt.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
}

export const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({
  syncSnapshot,
  connectivityState,
  onManualSync,
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const isOffline =
    connectivityState === 'disconnected' ||
    connectivityState === 'firebase_unavailable' ||
    syncSnapshot.status === 'offline';

  const isSyncing = syncSnapshot.status === 'syncing' || connectivityState === 'recovering';
  const hasError =
    syncSnapshot.status === 'sync_error' ||
    syncSnapshot.needsInterventionCount > 0 ||
    connectivityState === 'permission_error' ||
    connectivityState === 'auth_error';
  const hasPendingLocal = syncSnapshot.pendingCount > 0 && !isSyncing;

  let statusTitle = 'Sincronizado com a nuvem';
  let explanation =
    'Este ícone indica o estado da sua conexão e da sincronização dos seus dados com a sua conta.';
  let syncSummary = 'Todos os dados estão atualizados na nuvem.';
  let iconClasses =
    'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 border-transparent hover:border-emerald-200/70 dark:hover:border-emerald-500/30';
  let badgeTone = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
  let Icon: React.ComponentType<{ className?: string }> = CloudCheck;
  let animateIcon = false;

  if (isSyncing) {
    statusTitle = 'Sincronizando alterações';
    syncSummary =
      syncSnapshot.pendingCount > 0
        ? `Enviando ${syncSnapshot.pendingCount} alteração(ões) pendente(s)...`
        : 'Confirmando estado com a nuvem...';
    iconClasses =
      'text-amber-600 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/30';
    badgeTone = 'bg-amber-500/15 text-amber-800 dark:text-amber-300';
    Icon = Loader2;
    animateIcon = true;
  } else if (hasError) {
    statusTitle = 'Atenção na sincronização';
    syncSummary =
      syncSnapshot.lastError ||
      (syncSnapshot.pendingCount > 0
        ? `${syncSnapshot.pendingCount} alteração(ões) aguardando nova tentativa.`
        : 'Não foi possível confirmar a sincronização com o servidor.');
    iconClasses =
      'text-rose-600 dark:text-rose-400 bg-rose-50/70 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/30';
    badgeTone = 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
    Icon = AlertTriangle;
  } else if (hasPendingLocal) {
    statusTitle = 'Sincronização pendente';
    syncSummary = isOffline
      ? `${syncSnapshot.pendingCount} alteração(ões) protegida(s) neste dispositivo. Serão enviadas quando a conexão voltar.`
      : `${syncSnapshot.pendingCount} alteração(ões) protegida(s) neste dispositivo aguardando envio à nuvem.`;
    iconClasses =
      'text-amber-600 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/30';
    badgeTone = 'bg-amber-500/15 text-amber-800 dark:text-amber-300';
    Icon = HardDrive;
  } else if (isOffline) {
    statusTitle =
      connectivityState === 'firebase_unavailable'
        ? 'Serviço indisponível'
        : 'Sem conexão com a internet';
    syncSummary =
      connectivityState === 'firebase_unavailable'
        ? 'Sua internet está ativa, mas o serviço na nuvem não respondeu agora.'
        : 'Não há conexão ativa no momento. Alterações recentes ficam protegidas neste dispositivo.';
    iconClasses =
      'text-rose-600 dark:text-rose-400 bg-rose-50/70 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/30';
    badgeTone = 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
    Icon = WifiOff;
  }

  const connectionLabel =
    CONNECTION_STATE_LABELS[connectivityState] ?? 'Estado da conexão desconhecido';
  const lastSyncFormatted = formatLastSync(syncSnapshot.lastSyncedAt);
  const canRetryNow = Boolean(onManualSync) && !isSyncing;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={triggerRef}
        type="button"
        data-testid="sync-status-indicator"
        data-sync-status={syncSnapshot.status}
        data-connectivity-state={connectivityState}
        aria-label={`Estado da conexão e sincronização: ${statusTitle}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={statusTitle}
        onClick={() => setOpen((v) => !v)}
        className={`relative min-h-[36px] min-w-[36px] rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${iconClasses}`}
      >
        <Icon className={`w-4 h-4 shrink-0 ${animateIcon ? 'animate-spin' : ''}`} />
        {!isSyncing && syncSnapshot.pendingCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-amber-500 text-[#0C1829] font-mono text-[9px] font-bold flex items-center justify-center leading-none"
          >
            {syncSnapshot.pendingCount > 9 ? '9+' : syncSnapshot.pendingCount}
          </span>
        )}
        {!isSyncing && syncSnapshot.pendingCount === 0 && (hasError || isOffline) && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500"
          />
        )}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] bg-navy-950/35 dark:bg-black/45 backdrop-blur-[1px] flex items-start justify-center sm:items-center p-4 pt-16 sm:pt-4 animate-teolearn-backdrop"
            onClick={() => setOpen(false)}
          >
            <div
              ref={popoverRef}
              role="dialog"
              aria-modal="true"
              aria-label="Status de conexão e sincronização"
              data-testid="sync-status-popover"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-white/12 shadow-2xl p-4 sm:p-5 space-y-3.5 animate-teolearn-modal"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${badgeTone}`}>
                    <Icon className={`w-4.5 h-4.5 ${animateIcon ? 'animate-spin' : ''}`} />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {statusTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {connectionLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Fechar detalhes de conexão"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {explanation}
              </p>

              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1424] border border-slate-200/80 dark:border-white/10 p-3 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">Sincronização</span>
                  <span className="text-right font-medium text-slate-800 dark:text-slate-100 leading-snug">
                    {syncSummary}
                  </span>
                </div>
                {lastSyncFormatted && (
                  <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-slate-200/70 dark:border-white/10">
                    <span className="text-slate-500 dark:text-slate-400">Última confirmação</span>
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {lastSyncFormatted}
                    </span>
                  </div>
                )}
              </div>

              {canRetryNow && (
                <button
                  type="button"
                  onClick={() => {
                    onManualSync?.();
                    setOpen(false);
                  }}
                  className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-[#0C1829] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{hasError || isOffline || hasPendingLocal ? 'Tentar sincronizar agora' : 'Verificar sincronização'}</span>
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
