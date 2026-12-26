import React, { useState } from 'react';
import { Cookie, FileText, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { APP_NAME } from '../config/appMeta';
import {
  buildCookiePreferencesChoice,
  CookiePreferences,
} from '../services/cookieConsent';
import { LegalTabId } from './LegalModal';

interface PreAuthCookieGateProps {
  currentPreferences: CookiePreferences;
  onSaveChoice: (prefs: CookiePreferences) => void;
  onOpenLegal: (tab: LegalTabId) => void;
}

/**
 * Compact, accessible, zero-dark-pattern Cookie Consent Gate displayed on first access
 * strictly BEFORE the Terms of Use confirmation and landing page.
 */
export const PreAuthCookieGate: React.FC<PreAuthCookieGateProps> = ({
  currentPreferences,
  onSaveChoice,
  onOpenLegal,
}) => {
  const [customizing, setCustomizing] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(currentPreferences.analytics);
  const [marketingEnabled, setMarketingEnabled] = useState(currentPreferences.marketing);

  const handleAcceptAll = () => {
    onSaveChoice(
      buildCookiePreferencesChoice({
        preferences: true,
        analytics: true,
        marketing: true,
      }),
    );
  };

  const handleRejectOptional = () => {
    onSaveChoice(
      buildCookiePreferencesChoice({
        preferences: false,
        analytics: false,
        marketing: false,
      }),
    );
  };

  const handleSaveCustom = () => {
    onSaveChoice(
      buildCookiePreferencesChoice({
        preferences: analyticsEnabled,
        analytics: analyticsEnabled,
        marketing: marketingEnabled,
      }),
    );
  };

  return (
    <div
      data-testid="preauth-cookie-gate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-gate-title"
      className="h-[100dvh] w-full bg-[#0C1829] text-white flex flex-col items-center justify-center px-4 py-4 sm:py-6 overflow-y-auto relative"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(217,155,38,0.14),transparent_58%)]"
      />

      <main className="relative z-10 w-full max-w-md rounded-2xl bg-[#112238]/95 border border-amber-400/25 shadow-2xl p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
            <Cookie className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 id="cookie-gate-title" className="font-editorial text-lg font-bold leading-tight text-white">
              Preferências de cookies
            </h1>
            <p className="text-xs text-slate-300 leading-snug">
              Escolha como o {APP_NAME} pode utilizar cookies neste dispositivo.
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-2 text-xs">
          <div className="rounded-xl bg-[#0C1829]/80 border border-white/10 p-3 flex items-start justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Essenciais</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-snug">
                Firebase Auth (login Google), Cloud Firestore, segurança da sessão e esta escolha.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-300 shrink-0 mt-0.5">
              Sempre ativo
            </span>
          </div>

          {customizing && (
            <>
              <label className="rounded-xl bg-[#0C1829]/80 border border-white/10 p-3 flex items-start justify-between gap-3 cursor-pointer">
                <div className="space-y-0.5 min-w-0">
                  <div className="font-semibold text-white">Analíticos</div>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    Não utilizado no momento. Só seria ativado mediante seu consentimento.
                  </p>
                </div>
                <input
                  type="checkbox"
                  data-testid="gate-cookie-analytics-checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-amber-400 cursor-pointer shrink-0"
                />
              </label>

              <label className="rounded-xl bg-[#0C1829]/80 border border-white/10 p-3 flex items-start justify-between gap-3 cursor-pointer">
                <div className="space-y-0.5 min-w-0">
                  <div className="font-semibold text-white">Marketing</div>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    Não utilizado. Sem anúncios nem compartilhamento para publicidade.
                  </p>
                </div>
                <input
                  type="checkbox"
                  data-testid="gate-cookie-marketing-checkbox"
                  checked={marketingEnabled}
                  onChange={(e) => setMarketingEnabled(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-amber-400 cursor-pointer shrink-0"
                />
              </label>
            </>
          )}
        </div>

        {/* Concise transparency line */}
        {!customizing && (
          <p className="text-[11px] text-slate-300 leading-snug">
            Cookies analíticos e de marketing não são carregados sem sua autorização. Consulte a{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('cookies')}
              className="text-amber-300 hover:underline font-medium cursor-pointer"
            >
              Política de Cookies
            </button>{' '}
            e a{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('privacidade')}
              className="text-amber-300 hover:underline font-medium cursor-pointer"
            >
              Privacidade
            </button>
            .
          </p>
        )}

        {/* Balanced action buttons (reject is just as easy as accept) */}
        {customizing ? (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="gate-cookie-reject-btn"
                onClick={handleRejectOptional}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-white/25 hover:bg-white/10 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Rejeitar opcionais
              </button>
              <button
                type="button"
                data-testid="gate-cookie-save-custom-btn"
                onClick={handleSaveCustom}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] text-xs font-bold transition-colors cursor-pointer"
              >
                Salvar escolha
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCustomizing(false)}
              className="w-full py-1.5 text-[11px] text-slate-300 hover:text-white cursor-pointer"
            >
              Voltar
            </button>
          </div>
        ) : (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="gate-cookie-reject-btn"
                onClick={handleRejectOptional}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-white/30 bg-white/5 hover:bg-white/12 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Rejeitar cookies opcionais
              </button>
              <button
                type="button"
                data-testid="gate-cookie-accept-btn"
                onClick={handleAcceptAll}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] text-xs font-bold transition-colors cursor-pointer"
              >
                Aceitar todos
              </button>
            </div>
            <button
              type="button"
              data-testid="gate-cookie-customize-btn"
              onClick={() => setCustomizing(true)}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Personalizar</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

interface PreAuthTermsGateProps {
  onConfirmTerms: () => void;
  onOpenLegal: (tab: LegalTabId) => void;
  onChangeCookies: () => void;
}

/**
 * Compact, accessible Terms of Use & Privacy confirmation gate displayed after
 * cookie preferences and strictly BEFORE the landing page.
 */
export const PreAuthTermsGate: React.FC<PreAuthTermsGateProps> = ({
  onConfirmTerms,
  onOpenLegal,
  onChangeCookies,
}) => {
  const [checked, setChecked] = useState(false);

  return (
    <div
      data-testid="preauth-terms-gate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-gate-title"
      className="h-[100dvh] w-full bg-[#0C1829] text-white flex flex-col items-center justify-center px-4 py-4 sm:py-6 overflow-y-auto relative"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(217,155,38,0.14),transparent_58%)]"
      />

      <main className="relative z-10 w-full max-w-md rounded-2xl bg-[#112238]/95 border border-amber-400/25 shadow-2xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 id="terms-gate-title" className="font-editorial text-lg font-bold leading-tight text-white">
              Termos de Uso e Privacidade
            </h1>
            <p className="text-xs text-slate-300 leading-snug">
              Confirme antes de acessar o {APP_NAME}.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-200 leading-relaxed">
          O {APP_NAME} é uma plataforma online de estudo bíblico com login Google, até 3 perfis sincronizados na nuvem e proteção de dados conforme a LGPD (sem publicidade ou venda de dados).
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <button
            type="button"
            data-testid="terms-gate-read-termos"
            onClick={() => onOpenLegal('termos')}
            className="text-amber-300 hover:underline font-medium cursor-pointer"
          >
            Ler Termos de Uso
          </button>
          <button
            type="button"
            data-testid="terms-gate-read-privacidade"
            onClick={() => onOpenLegal('privacidade')}
            className="text-amber-300 hover:underline font-medium cursor-pointer"
          >
            Política de Privacidade
          </button>
        </div>

        <label className="rounded-xl bg-[#0C1829]/80 border border-white/15 p-3 flex items-start gap-2.5 cursor-pointer text-xs text-slate-100 leading-snug">
          <input
            type="checkbox"
            data-testid="terms-gate-checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-amber-400 cursor-pointer shrink-0"
          />
          <span>
            Li e concordo com os Termos de Uso e a Política de Privacidade do {APP_NAME}.
          </span>
        </label>

        <div className="space-y-2 pt-0.5">
          <button
            type="button"
            data-testid="terms-gate-confirm-btn"
            disabled={!checked}
            onClick={onConfirmTerms}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-600/50 disabled:text-slate-300 disabled:cursor-not-allowed text-[#0C1829] text-sm font-bold transition-colors cursor-pointer"
          >
            Confirmar e continuar
          </button>
          <button
            type="button"
            data-testid="terms-gate-cookies-btn"
            onClick={onChangeCookies}
            className="w-full py-1.5 text-[11px] text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
          >
            Alterar preferências de cookies
          </button>
        </div>
      </main>
    </div>
  );
};
