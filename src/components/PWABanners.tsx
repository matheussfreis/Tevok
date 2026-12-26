import React from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { PwaRuntimeSnapshot } from '../utils/pwaManager';

interface PWABannersProps {
  snapshot: PwaRuntimeSnapshot;
  isCheckingConnectivity?: boolean;
  onApplyUpdate: () => Promise<void>;
  onDismissUpdate: () => void;
  onRecheckConnectivity?: () => Promise<boolean>;
}

export const PWABanners: React.FC<PWABannersProps> = ({
  snapshot,
  isCheckingConnectivity = false,
  onApplyUpdate,
  onDismissUpdate,
  onRecheckConnectivity,
}) => {
  const isUpdating = snapshot.swStatus === 'updating';

  return (
    <>
      {/* Aviso discreto quando a conexão cai durante o uso */}
      {!snapshot.isOnline && (
        <div
          role="status"
          aria-live="polite"
          data-testid="pwa-offline-indicator"
          className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:right-auto z-40 sm:max-w-md flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0C1829]/95 text-slate-100 border border-rose-400/45 shadow-lg backdrop-blur-md text-xs animate-teolearn-toast"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <WifiOff className="w-4 h-4 text-rose-300 shrink-0" />
            <span className="leading-snug">
              <strong className="text-rose-200 font-semibold">Conexão interrompida</strong> — reconecte-se à internet para continuar sincronizando seus estudos na nuvem.
            </span>
          </div>
          {onRecheckConnectivity && (
            <button
              type="button"
              disabled={isCheckingConnectivity}
              onClick={() => void onRecheckConnectivity()}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-semibold text-[11px] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3 h-3 ${isCheckingConnectivity ? 'animate-spin' : ''}`} />
              <span>{isCheckingConnectivity ? 'Verificando...' : 'Reconectar'}</span>
            </button>
          )}
        </div>
      )}

      {/* Aviso discreto de atualização segura do PWA */}
      {snapshot.needRefresh && (
        <div
          role="status"
          aria-live="polite"
          data-testid="pwa-update-banner"
          className="fixed bottom-20 lg:bottom-5 right-4 left-4 sm:left-auto sm:max-w-sm z-40 bg-[#0C1829] text-white border border-gold-400/50 rounded-2xl p-4 shadow-2xl flex items-start gap-3 animate-teolearn-toast"
        >
          <div className="w-8 h-8 rounded-xl bg-gold-400/20 text-gold-300 flex items-center justify-center shrink-0">
            <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="text-xs font-semibold text-gold-300">
              Nova atualização do Tevok disponível
            </div>
            <p className="text-[11px] text-slate-200 leading-snug">
              Atualize com segurança para aplicar a nova versão. Seus perfis e todo o progresso sincronizado na nuvem permanecem protegidos.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => void onApplyUpdate()}
                className="px-3 py-1.5 rounded-lg bg-gold-400 hover:bg-gold-300 text-navy-950 text-[11px] font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isUpdating ? 'Atualizando...' : 'Atualizar agora'}
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={onDismissUpdate}
                className="text-[11px] text-slate-300 hover:text-white cursor-pointer"
              >
                Depois
              </button>
            </div>
          </div>
          <button
            type="button"
            disabled={isUpdating}
            aria-label="Dispensar aviso de atualização"
            onClick={onDismissUpdate}
            className="text-slate-400 hover:text-white p-1 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
};
