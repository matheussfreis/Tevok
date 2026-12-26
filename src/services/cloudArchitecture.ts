/**
 * TEVOK — Cloud Architecture Status & Contracts
 *
 * Reflects the active Firebase Authentication (Google) + Cloud Firestore
 * persistence architecture and public IndexedDB Bible translation cache.
 */

import { firebaseConfigResolved, getAppCheckStatus } from './firebase';

export type CloudArchitectureMode = 'firebase-connected';

export interface CloudArchitectureSummary {
  mode: CloudArchitectureMode;
  firebaseReady: boolean;
  firebaseConnected: boolean;
  projectId: string;
  databaseId: string;
  activePersistence: string;
  publicBibleCache: string;
  appCheckStatus: 'active' | 'awaiting-site-key' | 'error';
  services: ReadonlyArray<{
    id: 'auth' | 'firestore' | 'appcheck' | 'bible-cache';
    name: string;
    status: string;
    purpose: string;
  }>;
}

export function getCloudArchitectureSummary(): CloudArchitectureSummary {
  const appCheckStatus = getAppCheckStatus();
  return {
    mode: 'firebase-connected',
    firebaseReady: true,
    firebaseConnected: true,
    projectId: firebaseConfigResolved.projectId,
    databaseId: firebaseConfigResolved.firestoreDatabaseId,
    activePersistence: 'Cloud Firestore (até 3 perfis isolados por conta Google)',
    publicBibleCache: 'IndexedDB (exclusivamente cache público de textos bíblicos sob demanda)',
    appCheckStatus,
    services: [
      {
        id: 'auth',
        name: 'Firebase Authentication (Google)',
        status: 'Ativo (OAuth Google com verificação de e-mail)',
        purpose: 'Autenticação segura, gestão de sessão real e suporte a até 3 perfis independentes por conta.',
      },
      {
        id: 'firestore',
        name: 'Cloud Firestore + Regras de Segurança',
        status: 'Ativo (regras restritivas implantadas)',
        purpose: 'Armazenamento centralizado de contas, perfis, progresso, quizzes, anotações, diário e sermões.',
      },
      {
        id: 'appcheck',
        name: 'Firebase App Check (reCAPTCHA v3)',
        status:
          appCheckStatus === 'active'
            ? 'Ativo no cliente'
            : 'Integrado no SDK (aguardando chave reCAPTCHA v3 no console)',
        purpose: 'Proteção adicional contra tráfego automatizado e abuso de cota na camada web.',
      },
      {
        id: 'bible-cache',
        name: 'Biblioteca Bíblica (21 Traduções)',
        status: 'Cache público sob demanda em IndexedDB',
        purpose: 'Leitura ágil dos textos bíblicos públicos sem armazenar dados privados no dispositivo.',
      },
    ],
  };
}

export const CLOUD_ARCHITECTURE_SUMMARY: CloudArchitectureSummary = getCloudArchitectureSummary();
