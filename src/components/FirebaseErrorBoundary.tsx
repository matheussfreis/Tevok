import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { APP_NAME } from '../config/appMeta';

interface FirebaseErrorBoundaryState {
  hasError: boolean;
  friendlyMessage: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  FirebaseErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, friendlyMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): FirebaseErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error);
    let friendlyMessage =
      'Ocorreu uma falha inesperada de comunicação ou execução. Seus dados sincronizados na nuvem permanecem protegidos.';

    if (raw.toLowerCase().includes('permission-denied') || raw.toLowerCase().includes('insufficient permissions')) {
      friendlyMessage =
        'Sua sessão não possui permissão para esta operação ou expirou. Recarregue o aplicativo e entre novamente com sua conta Google.';
    } else if (raw.toLowerCase().includes('offline') || raw.toLowerCase().includes('network')) {
      friendlyMessage =
        'Conexão instável com o servidor na nuvem. Verifique sua internet e tente recarregar.';
    }

    return { hasError: true, friendlyMessage };
  }

  componentDidCatch(error: unknown) {
    console.error('[TEVOK ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0C1829] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#112238] border border-amber-400/30 p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-editorial text-xl font-bold text-white">
              Algo interrompeu o {APP_NAME}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {this.state.friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C1829] font-bold text-sm cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Recarregar {APP_NAME}</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
