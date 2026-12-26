/**
 * TEVOK — Central Firebase Initialization, Authentication, Firestore & App Check
 *
 * Uses provisioned `firebase-applet-config.json` with optional `VITE_FIREBASE_*`
 * environment variable overrides for Vercel production portability.
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  Auth,
  signInWithPopup,
  signOut as firebaseSignOut,
  reauthenticateWithPopup,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  AppCheck,
} from 'firebase/app-check';
import appletConfig from '../../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export interface ResolvedFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId: string;
  recaptchaSiteKey: string;
  configSource: 'env-vars' | 'applet-config';
}

function readEnv(key: string): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const raw = env?.[key];
    return typeof raw === 'string' ? raw.trim() : '';
  } catch {
    return '';
  }
}

export function resolveFirebaseConfig(): ResolvedFirebaseConfig {
  const envApiKey = readEnv('VITE_FIREBASE_API_KEY');
  const envProjectId = readEnv('VITE_FIREBASE_PROJECT_ID');
  const useEnv = Boolean(envApiKey && envProjectId);

  return {
    apiKey: useEnv ? envApiKey : appletConfig.apiKey,
    authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN') || appletConfig.authDomain,
    projectId: useEnv ? envProjectId : appletConfig.projectId,
    storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET') || appletConfig.storageBucket,
    messagingSenderId:
      readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || appletConfig.messagingSenderId,
    appId: readEnv('VITE_FIREBASE_APP_ID') || appletConfig.appId,
    firestoreDatabaseId:
      readEnv('VITE_FIREBASE_DATABASE_ID') || appletConfig.firestoreDatabaseId || '(default)',
    recaptchaSiteKey:
      readEnv('VITE_FIREBASE_APPCHECK_SITE_KEY') || appletConfig.recaptchaSiteKey || '',
    configSource: useEnv ? 'env-vars' : 'applet-config',
  };
}

export const firebaseConfigResolved: ResolvedFirebaseConfig = resolveFirebaseConfig();

export function isFirebaseConfigured(cfg: ResolvedFirebaseConfig = firebaseConfigResolved): boolean {
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let appCheckInstance: AppCheck | null = null;
let appCheckStatus: 'active' | 'awaiting-site-key' | 'error' = 'awaiting-site-key';

function ensureInitialized() {
  if (!isFirebaseConfigured(firebaseConfigResolved)) {
    throw new Error('Configuração do Firebase incompleta. Verifique as variáveis de ambiente.');
  }

  if (!appInstance) {
    const existing = getApps();
    appInstance =
      existing.length > 0
        ? existing[0]
        : initializeApp({
            apiKey: firebaseConfigResolved.apiKey,
            authDomain: firebaseConfigResolved.authDomain,
            projectId: firebaseConfigResolved.projectId,
            storageBucket: firebaseConfigResolved.storageBucket,
            messagingSenderId: firebaseConfigResolved.messagingSenderId,
            appId: firebaseConfigResolved.appId,
          });
  }

  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }

  if (!dbInstance) {
    dbInstance =
      firebaseConfigResolved.firestoreDatabaseId &&
      firebaseConfigResolved.firestoreDatabaseId !== '(default)'
        ? getFirestore(appInstance, firebaseConfigResolved.firestoreDatabaseId)
        : getFirestore(appInstance);
  }

  // Firebase App Check (reCAPTCHA v3) — ativado automaticamente quando site key está configurada
  if (
    typeof window !== 'undefined' &&
    !appCheckInstance &&
    firebaseConfigResolved.recaptchaSiteKey
  ) {
    try {
      const debugToken = readEnv('VITE_FIREBASE_APPCHECK_DEBUG_TOKEN');
      if (debugToken) {
        (self as unknown as Record<string, unknown>).FIREBASE_APPCHECK_DEBUG_TOKEN =
          debugToken === 'true' ? true : debugToken;
      }
      appCheckInstance = initializeAppCheck(appInstance, {
        provider: new ReCaptchaV3Provider(firebaseConfigResolved.recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
      appCheckStatus = 'active';
    } catch (err) {
      appCheckStatus = 'error';
      console.warn('[Tevok] Falha ao inicializar Firebase App Check:', err);
    }
  }
}

ensureInitialized();

export const firebaseApp: FirebaseApp = appInstance!;
export const auth: Auth = authInstance!;
export const db: Firestore = dbInstance!;
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function getAppCheckStatus(): 'active' | 'awaiting-site-key' | 'error' {
  return appCheckStatus;
}

export async function signInWithGooglePopup(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  if (!credential.user.emailVerified) {
    await firebaseSignOut(auth);
    throw new Error('Sua conta Google precisa ter um e-mail verificado para acessar o Tevok.');
  }
  return credential.user;
}

export async function reauthenticateGoogleUser(user: User): Promise<void> {
  await reauthenticateWithPopup(user, googleProvider);
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

export interface FirestoreConnectionCheck {
  reachable: boolean;
  reason?: string;
}

/**
 * Verifies real reachability to the configured Cloud Firestore instance.
 * Note: `permission-denied` when unauthenticated still confirms the Firestore
 * backend responded over the network; only offline/unavailable/config failures fail.
 */
export async function testFirestoreConnection(): Promise<FirestoreConnectionCheck> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { reachable: true };
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code ?? '';
    const message = error instanceof Error ? error.message : String(error);

    if (code === 'permission-denied' || message.toLowerCase().includes('missing or insufficient permissions')) {
      return { reachable: true };
    }
    if (
      code === 'unavailable' ||
      message.toLowerCase().includes('the client is offline') ||
      message.toLowerCase().includes('failed to get document because the client is offline')
    ) {
      return {
        reachable: false,
        reason:
          'Não foi possível conectar ao banco de dados na nuvem (Cloud Firestore). Verifique sua conexão com a internet ou tente novamente em instantes.',
      };
    }
    return {
      reachable: false,
      reason:
        'O serviço de banco de dados online está temporariamente indisponível. Tente novamente em instantes.',
    };
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function mapFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'O login com o Google foi cancelado antes de ser concluído. Tente novamente quando desejar.';
    case 'auth/popup-blocked':
      return 'Seu navegador bloqueou a janela de login do Google. Permita pop-ups para este site e tente novamente.';
    case 'auth/network-request-failed':
      return 'Falha de rede durante o login com o Google. Verifique sua conexão com a internet e tente novamente.';
    case 'auth/unauthorized-domain':
      return 'Este domínio ainda não está autorizado no Firebase Authentication. Adicione o domínio da Vercel em Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'O provedor Google precisa estar ativado no console do Firebase Authentication.';
    case 'auth/user-disabled':
      return 'Esta conta foi desativada. Entre em contato com o suporte do Tevok.';
    case 'auth/requires-recent-login':
      return 'Por segurança, confirme sua identidade novamente com sua conta Google antes de concluir esta ação.';
    default:
      if (error instanceof Error && error.message) {
        return error.message;
      }
      return 'Não foi possível concluir a autenticação com o Google agora. Tente novamente.';
  }
}
