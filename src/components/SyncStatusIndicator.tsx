import React from 'react';
import {
  AlertTriangle,
  CloudCheck,
  HardDrive,
  Loader2,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { SyncUiSnapshot } from '../services/syncEngine';
import { ConnectivityState } from '../services/connectivityMonitor';

interface SyncStatusIndicatorProps {
  syncSnapshot: SyncUiSnapshot;
  connectivityState: ConnectivityState;
  onManualSync?: () => void;
  compact?: boolean;
}

export const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({
  syncSnapshot,
  connectivityState,
  onManualSync,
  compact = false,
}) => {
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

  let label = 'Sincronizado com a nuvem';
  let shortLabel = 'Nuvem';
  let title = 'Todas as alterações estão sincronizadas com segurança no Cloud Firestore.';
  let toneClasses =
    'text-emerald-700 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/60';
  let Icon: React.ComponentType<{ className?: string }> = CloudCheck;
  let animateIcon = false;
  let clickable = false;

  if (isSyncing) {
    label = 'Sincronizando...';
    shortLabel = 'Sincronizando';
    title = 'Enviando alterações criptografadas para o Cloud Firestore...';
    toneClasses =
      'text-amber-800 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-950/35 border-amber-300/70 dark:border-amber-700/60';
    Icon = Loader2;
    animateIcon = true;
  } else if (hasError) {
    label =
      syncSnapshot.pendingCount > 0
        ? `Falha na sincronização (${syncSnapshot.pendingCount})`
        : 'Falha na sincronização';
    shortLabel = 'Falha sync';
    title =
      syncSnapshot.lastError ||
      'Não foi possível confirmar a sincronização. Toque para tentar novamente.';
    toneClasses =
      'text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/40 border-rose-300/70 dark:border-rose-700/60';
    Icon = AlertTriangle;
    clickable = Boolean(onManualSync);
  } else if (hasPendingLocal) {
    label = `Salvo neste dispositivo (${syncSnapshot.pendingCount})`;
    shortLabel = `Local (${syncSnapshot.pendingCount})`;
    title = isOffline
      ? 'Alterações protegidas com criptografia neste dispositivo. Serão enviadas à nuvem assim que a conexão voltar.'
      : 'Alterações salvas com criptografia neste dispositivo aguardando confirmação da nuvem. Toque para sincronizar agora.';
    toneClasses =
      'text-amber-800 dark:text-amber-200 bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/70 dark:border-amber-600/50';
    Icon = HardDrive;
    clickable = Boolean(onManualSync) && !isOffline;
  } else if (isOffline) {
    label =
      connectivityState === 'firebase_unavailable' ? 'Nuvem indisponível' : 'Sem conexão';
    shortLabel = 'Sem rede';
    title =
      connectivityState === 'firebase_unavailable'
        ? 'Internet ativa, mas o serviço na nuvem está temporariamente indisponível.'
        : 'Sem conexão ativa com a internet.';
    toneClasses =
      'text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/40 border-rose-300/70 dark:border-rose-700/60';
    Icon = WifiOff;
    clickable = Boolean(onManualSync);
  }

  const content = (
    <>
      <Icon className={`w-3.5 h-3.5 shrink-0 ${animateIcon ? 'animate-spin' : ''}`} />
      <span className="truncate">{compact ? shortLabel : label}</span>
      {clickable && !compact && <RefreshCw className="w-3 h-3 opacity-75 shrink-0" />}
    </>
  );

  if (clickable && onManualSync) {
    return (
      <button
        type="button"
        data-testid="sync-status-indicator"
        data-sync-status={syncSnapshot.status}
        title={title}
        onClick={onManualSync}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-opacity hover:opacity-90 cursor-pointer max-w-[230px] ${toneClasses}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      data-testid="sync-status-indicator"
      data-sync-status={syncSnapshot.status}
      role="status"
      aria-live="polite"
      title={title}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium max-w-[230px] ${toneClasses}`}
    >
      {content}
    </div>
  );
};
