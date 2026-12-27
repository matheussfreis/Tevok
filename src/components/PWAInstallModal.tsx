import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Compass,
  Download,
  Loader2,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useModalViewportLock } from '../hooks/useModalViewportLock';
import {
  isIOSSafariBrowser,
  PwaRuntimeSnapshot,
  resolveInstallModalAction,
} from '../utils/pwaManager';

export interface PWAInstallModalProps {
  open: boolean;
  snapshot: PwaRuntimeSnapshot;
  onPromptNativeInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  onLater: () => void;
  onNeverShow: () => void;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  open,
  snapshot,
  onPromptNativeInstall,
  onLater,
  onNeverShow,
  onClose,
}) => {
  const viewportBounds = useModalViewportLock(open);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isPrompting, setIsPrompting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const historyPushedRef = useRef(false);
  const closedByPopStateRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Reset local interactive UI state whenever the modal opens fresh
  useEffect(() => {
    if (open) {
      setShowInstructions(false);
      setIsPrompting(false);
      setStatusMessage(null);
    }
  }, [open]);

  // Escape key dismissal
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPrompting) {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isPrompting]);

  // Safe Android Back button / browser Back interception while modal is open
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    closedByPopStateRef.current = false;

    try {
      const currentState =
        window.history.state && typeof window.history.state === 'object'
          ? window.history.state
          : {};
      if (!currentState.tevokPwaModal) {
        window.history.pushState({ ...currentState, tevokPwaModal: true }, '');
        historyPushedRef.current = true;
      }
    } catch {
      historyPushedRef.current = false;
    }

    const handlePopState = () => {
      if (historyPushedRef.current) {
        historyPushedRef.current = false;
        closedByPopStateRef.current = true;
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (historyPushedRef.current && !closedByPopStateRef.current) {
        historyPushedRef.current = false;
        try {
          if (window.history.state?.tevokPwaModal) {
            window.history.back();
          }
        } catch {
          // Ignore history rollback issues
        }
      }
    };
  }, [open]);

  if (!open || snapshot.isInstalled || typeof document === 'undefined') {
    return null;
  }

  const resolvedMode = resolveInstallModalAction({
    platform: snapshot.platform,
    isInstallable: snapshot.isInstallable,
    isInstalled: snapshot.isInstalled,
  });

  if (!resolvedMode) {
    return null;
  }

  const isIosSafari =
    typeof navigator !== 'undefined' ? isIOSSafariBrowser(navigator.userAgent) : true;
  const isNativeMode = resolvedMode === 'native_prompt' && !showInstructions;

  const handlePrimaryAction = async () => {
    if (isPrompting) return;

    if (isNativeMode) {
      setIsPrompting(true);
      setStatusMessage(null);
      try {
        const outcome = await onPromptNativeInstall();
        if (outcome === 'accepted') {
          onClose();
          return;
        }
        if (outcome === 'dismissed') {
          onLater();
          return;
        }
        // Native prompt not available right now -> gracefully expose platform manual steps
        setShowInstructions(true);
        setStatusMessage(
          'O navegador não abriu o diálogo automático neste momento. Siga os passos abaixo:',
        );
      } finally {
        setIsPrompting(false);
      }
      return;
    }

    if (!showInstructions) {
      setShowInstructions(true);
      return;
    }

    onClose();
  };

  const renderPlatformInstructions = () => {
    if (snapshot.platform === 'ios') {
      return (
        <div
          data-testid="pwa-modal-ios-steps"
          className="rounded-2xl bg-[#08111E] border border-white/10 p-3.5 space-y-2.5 animate-teolearn-fade"
        >
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#DFB858]">
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isIosSafari
                ? 'Safari no iPhone ou iPad'
                : 'Instalação no iPhone ou iPad'}
            </span>
          </div>
          {!isIosSafari && (
            <p className="text-[11px] text-slate-300 leading-snug">
              Para melhor compatibilidade no iOS, abra este endereço no <strong>Safari</strong> e siga os passos:
            </p>
          )}
          <ol className="space-y-2 text-xs text-slate-200 leading-snug">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                1
              </span>
              <span>
                Toque no ícone <strong>Compartilhar</strong>{' '}
                <Share className="w-3.5 h-3.5 inline align-text-bottom text-[#E5C66B]" /> na barra do navegador.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                2
              </span>
              <span>
                Selecione <PlusSquare className="w-3.5 h-3.5 inline align-text-bottom text-[#E5C66B]" />{' '}
                <strong>Adicionar à Tela de Início</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                3
              </span>
              <span>
                Toque em <strong>Adicionar</strong> no canto superior direito.
              </span>
            </li>
          </ol>
        </div>
      );
    }

    if (snapshot.platform === 'android') {
      return (
        <div
          data-testid="pwa-modal-android-steps"
          className="rounded-2xl bg-[#08111E] border border-white/10 p-3.5 space-y-2.5 animate-teolearn-fade"
        >
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#DFB858]">
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>Navegador no Android</span>
          </div>
          <ol className="space-y-2 text-xs text-slate-200 leading-snug">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                1
              </span>
              <span>
                Toque no menu{' '}
                <MoreVertical className="w-3.5 h-3.5 inline align-text-bottom text-[#E5C66B]" /> do navegador no topo direito.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                2
              </span>
              <span>
                Toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                3
              </span>
              <span>
                Confirme em <strong>Instalar</strong> para criar o atalho na tela inicial.
              </span>
            </li>
          </ol>
        </div>
      );
    }

    return (
      <div
        data-testid="pwa-modal-desktop-steps"
        className="rounded-2xl bg-[#08111E] border border-white/10 p-3.5 space-y-2.5 animate-teolearn-fade"
      >
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#DFB858]">
          <Monitor className="w-3.5 h-3.5 shrink-0" />
          <span>Navegador no computador</span>
        </div>
        <ol className="space-y-2 text-xs text-slate-200 leading-snug">
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
              1
            </span>
            <span>
              No Chrome ou Edge, clique no ícone de instalação{' '}
              <Download className="w-3.5 h-3.5 inline align-text-bottom text-[#E5C66B]" /> na barra de endereços ou abra o menu do navegador.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
              2
            </span>
            <span>
              Selecione <strong>Instalar TEVOK</strong> (ou <strong>Aplicativos → Instalar este site como aplicativo</strong>).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-md bg-[#C89E3C]/20 text-[#E5C66B] font-semibold flex items-center justify-center shrink-0 text-[11px]">
              3
            </span>
            <span>
              Confirme para abrir o TEVOK em uma janela própria e rápida.
            </span>
          </li>
        </ol>
      </div>
    );
  };

  const primaryLabel = isPrompting
    ? 'Abrindo instalação...'
    : isNativeMode
      ? 'Instalar TEVOK'
      : showInstructions
        ? 'Entendi'
        : 'Como instalar';

  return createPortal(
    <div
      data-testid="pwa-install-modal-backdrop"
      onClick={() => {
        if (!isPrompting) onClose();
      }}
      style={
        viewportBounds
          ? {
              top: `${viewportBounds.top}px`,
              height: `${viewportBounds.height}px`,
              paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))',
              paddingRight: 'max(1rem, env(safe-area-inset-right, 1rem))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 1rem))',
              paddingLeft: 'max(1rem, env(safe-area-inset-left, 1rem))',
            }
          : {
              paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))',
              paddingRight: 'max(1rem, env(safe-area-inset-right, 1rem))',
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 1rem))',
              paddingLeft: 'max(1rem, env(safe-area-inset-left, 1rem))',
            }
      }
      className="fixed inset-x-0 top-0 z-[130] bg-[#040914]/75 backdrop-blur-[3px] flex items-end sm:items-center justify-center overscroll-contain animate-teolearn-backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwa-install-modal-title"
        aria-describedby="pwa-install-modal-desc"
        data-testid="pwa-install-modal"
        onClick={(e) => e.stopPropagation()}
        style={
          viewportBounds
            ? { maxHeight: `${viewportBounds.maxDialogHeight}px` }
            : { maxHeight: 'calc(100dvh - 2rem)' }
        }
        className="w-full max-w-md rounded-3xl bg-[#0E1A2E] border border-white/14 text-white shadow-2xl overflow-y-auto overscroll-contain animate-teolearn-modal"
      >
        {/* Top bar & Brand visual */}
        <div className="px-5 pt-5 pb-4 border-b border-white/10 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-13 h-13 rounded-2xl border border-[#C89E3C]/45 bg-[#08111E] shadow-md flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/pwa-192x192.png"
                alt="Ícone do aplicativo TEVOK"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DFB858]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Aplicativo TEVOK</span>
              </span>
              <h2
                id="pwa-install-modal-title"
                className="font-editorial text-lg sm:text-xl font-semibold text-white leading-snug"
              >
                Tenha o TEVOK no seu dispositivo.
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={isPrompting}
            onClick={onClose}
            aria-label="Fechar convite de instalação do TEVOK"
            className="min-w-[38px] min-h-[38px] rounded-xl bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0 transition disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body copy */}
        <div className="px-5 py-4 space-y-3.5">
          <p
            id="pwa-install-modal-desc"
            className="text-sm text-slate-200 leading-relaxed"
          >
            Instale o TEVOK para acessar seus estudos bíblicos com mais praticidade, diretamente pela tela inicial.
          </p>

          {!showInstructions && (
            <ul className="space-y-2 rounded-2xl bg-[#08111E] border border-white/8 p-3.5">
              <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-snug">
                <CheckCircle2 className="w-4 h-4 text-[#DFB858] shrink-0 mt-0.5" />
                <span>Abertura direta pela tela inicial, com visual limpo de aplicativo.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs text-slate-300 leading-snug">
                <CheckCircle2 className="w-4 h-4 text-[#DFB858] shrink-0 mt-0.5" />
                <span>Perfis, progresso e leitura sincronizados com a sua conta.</span>
              </li>
            </ul>
          )}

          {statusMessage && (
            <p className="text-xs text-[#E5C66B] leading-snug">{statusMessage}</p>
          )}

          {showInstructions && renderPlatformInstructions()}
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 pt-1 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              disabled={isPrompting}
              data-testid="pwa-install-primary-btn"
              onClick={() => void handlePrimaryAction()}
              className="min-h-[46px] flex-1 px-5 py-2.5 rounded-xl bg-[#C89E3C] hover:bg-[#DFB858] text-[#08111E] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60 shadow-sm"
            >
              {isPrompting ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : isNativeMode ? (
                <Download className="w-4 h-4 shrink-0" />
              ) : showInstructions ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Compass className="w-4 h-4 shrink-0" />
              )}
              <span>{primaryLabel}</span>
            </button>

            <button
              type="button"
              disabled={isPrompting}
              data-testid="pwa-install-later-btn"
              onClick={onLater}
              className="min-h-[44px] sm:min-w-[120px] px-4 py-2.5 rounded-xl border border-white/16 hover:bg-white/[0.06] text-xs sm:text-sm font-medium text-slate-200 cursor-pointer transition disabled:opacity-50"
            >
              Mais tarde
            </button>
          </div>

          <div className="flex justify-center pt-0.5">
            <button
              type="button"
              disabled={isPrompting}
              data-testid="pwa-install-never-btn"
              onClick={onNeverShow}
              className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] cursor-pointer transition disabled:opacity-50"
            >
              Não mostrar novamente
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
