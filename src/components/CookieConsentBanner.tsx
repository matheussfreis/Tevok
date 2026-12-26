import React, { useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import {
  buildCookiePreferencesChoice,
  CookiePreferences,
} from '../services/cookieConsent';
import { LegalTabId } from './LegalModal';

interface CookieConsentBannerProps {
  visible: boolean;
  customizeOpen: boolean;
  currentPreferences: CookiePreferences;
  onSaveChoice: (prefs: CookiePreferences) => void;
  onCloseCustomize: () => void;
  onOpenLegal: (tab: LegalTabId) => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  visible,
  customizeOpen,
  currentPreferences,
  onSaveChoice,
  onCloseCustomize,
  onOpenLegal,
}) => {
  const [showCustomize, setShowCustomize] = useState(false);
  const [prefEnabled, setPrefEnabled] = useState(currentPreferences.preferences);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(currentPreferences.analytics);
  const [marketingEnabled, setMarketingEnabled] = useState(currentPreferences.marketing);

  const isModalOpen = customizeOpen || showCustomize;

  React.useEffect(() => {
    if (isModalOpen) {
      setPrefEnabled(currentPreferences.preferences);
      setAnalyticsEnabled(currentPreferences.analytics);
      setMarketingEnabled(currentPreferences.marketing);
    }
  }, [isModalOpen, currentPreferences]);

  const handleAcceptAll = () => {
    const choice = buildCookiePreferencesChoice({
      preferences: true,
      analytics: true,
      marketing: true,
    });
    setShowCustomize(false);
    onCloseCustomize();
    onSaveChoice(choice);
  };

  const handleRejectNonEssential = () => {
    const choice = buildCookiePreferencesChoice({
      preferences: false,
      analytics: false,
      marketing: false,
    });
    setShowCustomize(false);
    onCloseCustomize();
    onSaveChoice(choice);
  };

  const handleSaveCustom = () => {
    const choice = buildCookiePreferencesChoice({
      preferences: prefEnabled,
      analytics: analyticsEnabled,
      marketing: marketingEnabled,
    });
    setShowCustomize(false);
    onCloseCustomize();
    onSaveChoice(choice);
  };

  if (!visible && !isModalOpen) return null;

  return (
    <>
      {/* Customization Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-custom-title"
          data-testid="cookie-customize-modal"
          className="fixed inset-0 z-[115] bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111C30] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl space-y-4 animate-teolearn-modal max-h-[92dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0C1829] text-amber-400 flex items-center justify-center shrink-0">
                  <Cookie className="w-4 h-4" />
                </div>
                <div>
                  <h2 id="cookie-custom-title" className="font-editorial text-lg font-bold text-slate-900 dark:text-white">
                    Preferências de Cookies
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Consulte, altere ou revogue sua escolha a qualquer momento.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Fechar preferências de cookies"
                onClick={() => {
                  setShowCustomize(false);
                  onCloseCustomize();
                }}
                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Essenciais</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Firebase Auth (login Google), Cloud Firestore, segurança da sessão e registro desta escolha. Sempre ativos.
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold shrink-0">
                  Sempre ativo
                </span>
              </div>

              <label className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 cursor-pointer">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Analíticos (Opcional)
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Não utilizado no momento. Só seria ativado mediante consentimento explícito.
                  </p>
                </div>
                <input
                  type="checkbox"
                  data-testid="modal-cookie-analytics-checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => {
                    setAnalyticsEnabled(e.target.checked);
                    setPrefEnabled(e.target.checked);
                  }}
                  className="mt-1 w-4 h-4 accent-[#0C1829] dark:accent-amber-400 cursor-pointer shrink-0"
                />
              </label>

              <label className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 cursor-pointer">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    Marketing (Opcional)
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Não utilizado. O Tevok não exibe anúncios nem compartilha dados para publicidade.
                  </p>
                </div>
                <input
                  type="checkbox"
                  data-testid="modal-cookie-marketing-checkbox"
                  checked={marketingEnabled}
                  onChange={(e) => setMarketingEnabled(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#0C1829] dark:accent-amber-400 cursor-pointer shrink-0"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => onOpenLegal('cookies')}
                className="text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
              >
                Ler Política de Cookies
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="modal-cookie-reject-btn"
                  onClick={handleRejectNonEssential}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  Rejeitar opcionais
                </button>
                <button
                  type="button"
                  data-testid="modal-cookie-accept-all-btn"
                  onClick={handleAcceptAll}
                  className="px-3 py-2 rounded-xl border border-amber-500/50 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                >
                  Aceitar todos
                </button>
                <button
                  type="button"
                  data-testid="modal-cookie-save-btn"
                  onClick={handleSaveCustom}
                  className="px-4 py-2 rounded-xl bg-[#0C1829] dark:bg-amber-400 text-white dark:text-[#0C1829] text-xs font-bold cursor-pointer"
                >
                  Salvar preferências
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Cookie Consent Banner */}
      {visible && !isModalOpen && (
        <div
          role="region"
          aria-label="Consentimento de cookies"
          data-testid="cookie-consent-banner"
          className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-6 lg:max-w-3xl lg:mx-auto z-[90] rounded-2xl bg-[#0C1829]/97 text-white border border-amber-400/35 shadow-2xl p-4 sm:p-5 backdrop-blur-md"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Cookie className="w-4 h-4 shrink-0" />
                <span>Sua privacidade no Tevok</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Usamos cookies essenciais para autenticação Google e segurança da sessão. Cookies opcionais ficam desativados sem sua permissão.{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacidade')}
                  className="text-amber-300 underline font-semibold cursor-pointer"
                >
                  Política de Privacidade
                </button>{' '}
                e{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal('cookies')}
                  className="text-amber-300 underline font-semibold cursor-pointer"
                >
                  Cookies
                </button>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="cookie-customize-btn"
                onClick={() => setShowCustomize(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/20 hover:bg-white/10 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Personalizar</span>
              </button>
              <button
                type="button"
                data-testid="cookie-reject-btn"
                onClick={handleRejectNonEssential}
                className="px-3 py-2 rounded-xl border border-white/25 hover:bg-white/10 text-xs font-semibold text-white cursor-pointer"
              >
                Rejeitar não essenciais
              </button>
              <button
                type="button"
                data-testid="cookie-accept-btn"
                onClick={handleAcceptAll}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] text-xs font-bold cursor-pointer"
              >
                Aceitar todos
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
