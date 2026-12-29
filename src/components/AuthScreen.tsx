import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { APP_NAME } from '../config/appMeta';
import { mapFirebaseAuthError, signInWithGooglePopup } from '../services/firebase';
import { LegalTabId } from './LegalModal';
import { TevokBrandMark } from './TevokBrandMark';

interface AuthScreenProps {
  onOpenLegal: (tab: LegalTabId) => void;
  onOpenCookieSettings: () => void;
  initialError?: string | null;
}

/**
 * Compact, welcoming, no-scroll landing page displayed strictly AFTER
 * cookie consent and Terms of Use confirmation. Focuses on calm, human,
 * beginner-friendly invitation with zero technical specifications.
 */
export const AuthScreen: React.FC<AuthScreenProps> = ({
  onOpenLegal,
  onOpenCookieSettings,
  initialError = null,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithGooglePopup();
    } catch (err: unknown) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="auth-screen"
      className="min-h-[100dvh] w-full bg-[#0C1829] text-white flex flex-col justify-between items-center px-4 sm:px-5 py-5 sm:py-9 gap-4 relative overflow-y-auto overflow-x-clip"
    >
      {/* Subtle Navy & Gold radial focus */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(217,155,38,0.16),transparent_58%)]"
      />

      {/* Top spacer for balanced vertical rhythm */}
      <div className="shrink-0 h-1 sm:h-4" aria-hidden="true" />

      {/* Centered compact welcoming stack */}
      <main className="relative z-10 w-full max-w-sm flex flex-col items-center text-center gap-5 sm:gap-7">
        {/* Logo & Brand Name */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl border border-amber-400/40 bg-[#12233B] overflow-hidden shadow-2xl shadow-amber-950/30">
            <TevokBrandMark withContainer className="w-full h-full" title={APP_NAME} />
          </div>
          <span className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none">
            Te<span className="text-amber-400">vok</span>
          </span>
        </div>

        {/* Human, calm, welcoming invitation (1 headline + 1 complementary sentence) */}
        <div className="space-y-3 px-1">
          <h1
            className="font-editorial text-2xl sm:text-[28px] font-bold leading-snug text-white"
            style={{ textWrap: 'balance' }}
          >
            Estude com calma. Tudo no seu tempo.
          </h1>
          <p className="text-sm text-slate-300/95 leading-relaxed max-w-[33ch] mx-auto">
            Explore as Escrituras passo a passo, aprofunde sua compreensão e evolua no seu ritmo.
          </p>
        </div>

        {/* Error banner (shown only on auth failure) */}
        {errorMsg && (
          <div
            role="alert"
            data-testid="auth-error-banner"
            className="w-full rounded-xl bg-rose-950/70 border border-rose-500/45 px-3 py-2 flex items-start gap-2 text-left text-[11px] text-rose-200 leading-snug"
          >
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Primary Google sign-in button */}
        <div className="w-full pt-1">
          <button
            type="button"
            data-testid="google-signin-btn"
            disabled={loading}
            onClick={() => void handleGoogleSignIn()}
            className="w-full min-h-[50px] sm:min-h-[54px] px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 active:bg-slate-200 text-[#0C1829] font-bold text-sm sm:text-base shadow-xl shadow-black/25 flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-65"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-[#0C1829]" />
                <span>Conectando com o Google...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>Entrar com Google</span>
              </>
            )}
          </button>
        </div>
      </main>

      {/* Discreet legal & cookie links */}
      <footer className="relative z-10 shrink-0 w-full max-w-sm flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-slate-400 pt-2 pb-safe">
        <button
          type="button"
          data-testid="auth-legal-termos"
          onClick={() => onOpenLegal('termos')}
          className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          Termos de Uso
        </button>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <button
          type="button"
          data-testid="auth-legal-privacidade"
          onClick={() => onOpenLegal('privacidade')}
          className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          Política de Privacidade
        </button>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <button
          type="button"
          data-testid="auth-cookie-settings"
          onClick={onOpenCookieSettings}
          className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          Cookies
        </button>
      </footer>
    </div>
  );
};
