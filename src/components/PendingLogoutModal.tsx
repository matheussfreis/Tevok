import React from 'react';
import { Loader2, Lock, LogOut, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { ModalShell } from './ui/ModalShell';
import { InteractiveIconButton } from './ui/InteractiveIconButton';

interface PendingLogoutModalProps {
  open: boolean;
  pendingCount: number;
  isSyncing: boolean;
  errorMessage?: string | null;
  onSyncAndSignOut: () => Promise<void>;
  onSignOutKeepEncrypted: () => Promise<void>;
  onCancel: () => void;
}

export const PendingLogoutModal: React.FC<PendingLogoutModalProps> = ({
  open,
  pendingCount,
  isSyncing,
  errorMessage,
  onSyncAndSignOut,
  onSignOutKeepEncrypted,
  onCancel,
}) => {
  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      bare
      tone="navy"
      maxWidthClass="max-w-md"
      minZIndex={140}
      dismissDisabled={isSyncing}
      closeOnBackdrop={!isSyncing}
      testId="pending-logout-modal"
      ariaLabel="Alterações pendentes de sincronização"
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 id="pending-logout-title" className="font-editorial text-lg font-bold text-white">
                Alterações pendentes de sincronização
              </h2>
              <p className="text-xs text-amber-300">
                {pendingCount}{' '}
                {pendingCount === 1
                  ? 'alteração salva apenas neste dispositivo'
                  : 'alterações salvas apenas neste dispositivo'}
              </p>
            </div>
          </div>
          <InteractiveIconButton
            label="Cancelar saída"
            tooltipPlacement="bottom"
            disabled={isSyncing}
            onClick={onCancel}
            className="w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <X className="w-4 h-4" />
          </InteractiveIconButton>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          Existem estudos, anotações ou progresso salvos com criptografia neste dispositivo que ainda não foram confirmados na nuvem.
        </p>

        <div className="rounded-xl bg-[#0C1829]/90 border border-white/10 p-3.5 flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
          <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Se você sair agora, suas alterações <strong>não serão descartadas</strong> nem expostas a outras contas: elas permanecerão criptografadas e bloqueadas neste dispositivo até você entrar novamente com a mesma conta Google.
          </span>
        </div>

        {errorMessage && (
          <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-3 text-xs text-rose-200">
            {errorMessage}
          </div>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            data-testid="logout-sync-now-btn"
            disabled={isSyncing}
            onClick={() => void onSyncAndSignOut()}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSyncing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sincronizando com a nuvem...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>Tentar sincronizar e sair</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="logout-keep-encrypted-btn"
            disabled={isSyncing}
            onClick={() => void onSignOutKeepEncrypted()}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair e manter protegido neste dispositivo</span>
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={onCancel}
            className="w-full py-2 text-xs text-slate-400 hover:text-white cursor-pointer disabled:opacity-50"
          >
            Cancelar e permanecer conectado
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
