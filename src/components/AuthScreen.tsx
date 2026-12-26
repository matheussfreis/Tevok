import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Cloud,
  Loader2,
  Users,
} from 'lucide-react';
import { APP_NAME } from '../config/appMeta';
import { mapFirebaseAuthError, signInWithGooglePopup } from '../services/firebase';
import { LegalTabId } from './LegalModal';

interface AuthScreenProps {
  onOpenLegal: (tab: LegalTabId) => void;
  onOpenCookieSettings: () => void;
  initialError?: string | null;
}

const COMPACT_BENEFITS = [
  { icon: BookOpen, label: '21 traduções bíblicas e Escola do NT' },
  { icon: Users, label: 'Até 3 perfis independentes na mesma conta' },
  { icon: Cloud, label: 'Sincronização segura na nuvem Firebase' },
] as const;

/**
 * Ultra-compact, balanced, no-scroll landing page displayed strictly AFTER
 * cookie consent and Terms of Use confirmation. Every essential element fits
 * simultaneously in the viewport on common mobile and desktop screens.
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
      className="h-[100dvh] w-full bg-[#0C1829] text-white flex flex-col justify-between items-center px-5 py-5 sm:py-8 relative overflow-hidden"
    >
      {/* Subtle Navy & Gold radial focus */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(217,155,38,0.16),transparent_56%)]"
      />

      {/* Top spacer for balanced vertical rhythm */}
      <div className="shrink-0 h-1 sm:h-2" aria-hidden="true" />

      {/* Centered compact landing stack */}
      <main className="relative z-10 w-full max-w-sm flex flex-col items-center text-center gap-4 sm:gap-5">
        {/* Logo & Name */}
        <div className="flex flex-col items-center gap-2">
          <img
            src="/icon.svg"
            alt={APP_NAME}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-amber-400/40 bg-[#12233B] object-contain shadow-xl"
          />
          <span className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none">
            Te<span className="text-amber-400">vok</span>
          </span>
        </div>

        {/* Short impactful headline + max 2-line description */}
        <div className="space-y-2">
          <h1
            className="font-editorial text-xl sm:text-2xl font-bold leading-snug text-white"
            style={{ textWrap: 'balance' }}
          >
            Estude a Bíblia com profundidade todos os dias.
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 max-w-[34ch] mx-auto">
            Ensino teológico, leitura guiada, quizzes e oração em um espaço online feito para sua jornada.
          </p>
        </div>

        {/* Max 3 discrete benefits */}
        <ul
          aria-label="Principais benefícios"
          className="w-full space-y-2 pt-0.5 text-left max-w-[300px] mx-auto"
        >
          {COMPACT_BENEFITS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-2.5 text-xs text-slate-200/95"
            >
              <Icon className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ul>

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
        <button
          type="button"
          data-testid="google-signin-btn"
          disabled={loading}
          onClick={() => void handleGoogleSignIn()}
          className="w-full min-h-[48px] sm:min-h-[52px] px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 active:bg-slate-200 text-[#0C1829] font-bold text-sm sm:text-base shadow-lg flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-65 mt-1"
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
      </main>

      {/* Discreet legal & cookie links */}
      <footer className="relative z-10 shrink-0 w-full max-w-sm flex items-center justify-center gap-3 text-[11px] text-slate-400 pt-2">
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
