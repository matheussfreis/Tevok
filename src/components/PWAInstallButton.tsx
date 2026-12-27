import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { PwaRuntimeSnapshot } from '../utils/pwaManager';

interface PWAInstallButtonProps {
  snapshot: PwaRuntimeSnapshot;
  isDismissedInCooldown?: boolean;
  onInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  variant?: 'compact' | 'sidebar' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  snapshot,
  isDismissedInCooldown = false,
  onInstall,
  variant = 'compact',
}) => {
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    document.body.classList.add('teolearn-modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('teolearn-modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [showIOSGuide]);

  const iosModal =
    showIOSGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-ios-guide-title"
            className="fixed inset-0 z-[130] bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-5 shadow-2xl space-y-4 animate-teolearn-modal"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-navy-900 text-gold-300 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3
                      id="pwa-ios-guide-title"
                      className="font-editorial text-base font-semibold text-slate-900 dark:text-white"
                    >
                      Instalar TEVOK no iOS
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Safari no iPhone ou iPad
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fechar instruções de instalação"
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-md bg-gold-500/20 text-gold-700 dark:text-gold-300 font-semibold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <span>
                    Toque no botão <strong>Compartilhar</strong>{' '}
                    <Share className="w-3.5 h-3.5 inline align-text-bottom text-navy-700 dark:text-gold-300" /> na barra do Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-md bg-gold-500/20 text-gold-700 dark:text-gold-300 font-semibold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <span>
                    Role as opções e selecione <strong>Adicionar à Tela de Início</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-md bg-gold-500/20 text-gold-700 dark:text-gold-300 font-semibold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <span>
                    Confirme tocando em <strong>Adicionar</strong> para abrir o TEVOK em tela dedicada.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-navy-900 dark:bg-gold-400 text-white dark:text-navy-950 text-xs font-semibold cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  // Já instalado em modo standalone
  if (snapshot.isInstalled) {
    if (variant === 'settings') {
      return (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Executando como aplicativo instalado</span>
        </div>
      );
    }
    return null;
  }

  // Em variantes discretas (header/sidebar), respeitar o período de silêncio após dispensa
  if (variant !== 'settings' && isDismissedInCooldown) {
    return null;
  }

  if (snapshot.isInstallable) {
    if (variant === 'sidebar') {
      return (
        <button
          type="button"
          onClick={() => void onInstall()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-gold-500/20 hover:bg-gold-500/30 border border-gold-400/35 text-xs font-medium text-gold-200 transition-colors cursor-pointer"
          aria-label="Instalar aplicativo Tevok"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Instalar aplicativo</span>
        </button>
      );
    }

    if (variant === 'compact') {
      return (
        <button
          type="button"
          onClick={() => void onInstall()}
          className="h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold bg-navy-900 text-gold-200 dark:bg-gold-400 dark:text-navy-950 hover:opacity-90 transition-opacity cursor-pointer shrink-0"
          aria-label="Instalar aplicativo Tevok"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Instalar app</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void onInstall()}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 dark:bg-gold-400 dark:hover:bg-gold-500 text-white dark:text-navy-950 text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar Tevok no dispositivo</span>
      </button>
    );
  }

  if (snapshot.isIOS) {
    if (variant === 'sidebar') {
      return (
        <>
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-gold-200 transition-colors cursor-pointer"
            aria-label="Como instalar o Tevok no iOS"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>Instalar no iOS</span>
          </button>
          {iosModal}
        </>
      );
    }

    if (variant === 'compact') {
      return (
        <>
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium border border-gold-400/50 text-navy-900 dark:text-gold-300 hover:bg-gold-50 dark:hover:bg-gold-500/10 cursor-pointer shrink-0"
            aria-label="Como instalar o Tevok no iOS"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Instalar</span>
          </button>
          {iosModal}
        </>
      );
    }

    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gold-400/70 bg-gold-50 dark:bg-gold-500/15 text-navy-900 dark:text-gold-200 text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Como instalar no iPhone / iPad</span>
        </button>
        {iosModal}
      </>
    );
  }

  if (variant === 'settings') {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        Quando acessado por navegador compatível (como Chrome ou Edge em Android, Windows, macOS ou Linux via HTTPS), o botão de instalação aparecerá aqui ou no menu do navegador (“Instalar aplicativo” / “Adicionar à tela inicial”).
      </p>
    );
  }

  return null;
};
