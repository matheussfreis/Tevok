/**
 * Tevok — Centralized Real Connectivity & Service Availability Monitor
 *
 * Verifies real internet reachability (`/connectivity.json` with anti-cache headers)
 * AND real Firebase / Cloud Firestore reachability (`testFirestoreConnection`),
 * distinguishing:
 * - `connected`            : Internet + Firebase operational
 * - `disconnected`         : No internet / network unreachable
 * - `firebase_unavailable` : Internet works, but Firebase / Firestore is unreachable
 * - `auth_error`           : Session expired / unauthenticated / email not verified
 * - `permission_error`     : Firestore security rules denied the request
 * - `transient_error`      : Temporary backend / timeout failure
 * - `recovering`           : Re-probing network & Firebase before restoring app
 *
 * Never trusts `navigator.onLine` alone and implements progressive backoff retries
 * without blocking or entering infinite loading states.
 */

import {
  ConnectivityCheckResult,
  ConnectivityFailureReason,
  verifyRealConnectivity,
} from './connectivity';
import { FirestoreConnectionCheck } from './firebase';

export type ConnectivityState =
  | 'initializing'
  | 'connected'
  | 'disconnected'
  | 'firebase_unavailable'
  | 'auth_error'
  | 'permission_error'
  | 'transient_error'
  | 'recovering';

export type ErrorClassification =
  | 'disconnected'
  | 'firebase_unavailable'
  | 'auth_error'
  | 'permission_error'
  | 'transient_error';

export interface ConnectivitySnapshot {
  state: ConnectivityState;
  internetReachable: boolean;
  firebaseReachable: boolean;
  isProbing: boolean;
  attemptCount: number;
  lastAttemptAt: string | null;
  lastConnectedAt: string | null;
  nextRetryAt: string | null;
  nextRetryDelayMs: number | null;
  failureReason: ConnectivityFailureReason | null;
  detailMessage: string | null;
  latencyMs: number | null;
}

export interface ConnectivityMonitorDependencies {
  checkInternet?: () => Promise<ConnectivityCheckResult>;
  checkFirebase?: () => Promise<FirestoreConnectionCheck>;
  nowImpl?: () => number;
  backoffScheduleMs?: readonly number[];
  onRecovered?: () => Promise<void> | void;
}

export const DEFAULT_BACKOFF_SCHEDULE_MS: readonly number[] = [
  3_000,
  6_000,
  12_000,
  24_000,
  30_000,
];

export function computeBackoffDelayMs(
  attemptCount: number,
  schedule: readonly number[] = DEFAULT_BACKOFF_SCHEDULE_MS,
): number {
  if (schedule.length === 0) return 5_000;
  const idx = Math.max(0, Math.min(schedule.length - 1, attemptCount - 1));
  return schedule[idx];
}

export function isFailureConnectivityState(state: ConnectivityState): boolean {
  return (
    state === 'disconnected' ||
    state === 'firebase_unavailable' ||
    state === 'auth_error' ||
    state === 'permission_error' ||
    state === 'transient_error'
  );
}

/**
 * Classifies runtime Firebase / network errors accurately so the UI
 * and sync engine react properly instead of treating every error as offline.
 */
export function classifyServiceError(error: unknown): {
  category: ErrorClassification;
  permanent: boolean;
  message: string;
} {
  const code = String((error as { code?: string })?.code ?? '').toLowerCase();
  const rawMessage =
    error instanceof Error ? error.message : typeof error === 'string' ? error : String(error ?? '');
  const lower = rawMessage.toLowerCase();

  // Authentication errors
  if (
    code.startsWith('auth/') ||
    code === 'unauthenticated' ||
    lower.includes('unauthenticated') ||
    lower.includes('auth/user-token-expired') ||
    lower.includes('auth/id-token-expired') ||
    lower.includes('e-mail verificado')
  ) {
    if (code === 'auth/network-request-failed') {
      return {
        category: 'disconnected',
        permanent: false,
        message: 'Falha de rede ao se comunicar com o serviço de autenticação Google.',
      };
    }
    return {
      category: 'auth_error',
      permanent: true,
      message: 'Sua sessão de autenticação precisa ser validada novamente com o Google.',
    };
  }

  // Permission errors
  if (
    code === 'permission-denied' ||
    lower.includes('permission-denied') ||
    lower.includes('missing or insufficient permissions')
  ) {
    return {
      category: 'permission_error',
      permanent: true,
      message:
        'O servidor recusou a operação por regra de permissão ou validação de segurança.',
    };
  }

  // Invalid / malformed data errors (permanent until fixed/intervened)
  if (
    code === 'invalid-argument' ||
    code === 'failed-precondition' ||
    code === 'out-of-range' ||
    lower.includes('invalid-argument')
  ) {
    return {
      category: 'transient_error',
      permanent: true,
      message: 'A operação não pôde ser aceita pelo servidor devido ao formato dos dados.',
    };
  }

  // Network / browser offline errors
  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed') ||
    lower.includes('err_internet_disconnected') ||
    lower.includes('the client is offline') ||
    lower.includes('client is offline')
  ) {
    return {
      category: 'disconnected',
      permanent: false,
      message: 'Sem conexão ativa com a internet no momento.',
    };
  }

  // Firebase / Cloud Firestore backend unavailable
  if (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    code === 'resource-exhausted' ||
    code === 'internal' ||
    code === 'aborted' ||
    lower.includes('unavailable') ||
    lower.includes('firestore') ||
    lower.includes('timeout')
  ) {
    return {
      category: 'firebase_unavailable',
      permanent: false,
      message: 'Os serviços online do Firebase estão temporariamente indisponíveis.',
    };
  }

  return {
    category: 'transient_error',
    permanent: false,
    message: 'Ocorreu uma falha temporária de comunicação com o servidor.',
  };
}

export class ConnectivityMonitor {
  private snapshot: ConnectivitySnapshot;
  private listeners = new Set<(snap: ConnectivitySnapshot) => void>();
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private activeProbe: Promise<ConnectivitySnapshot> | null = null;
  private deps: Required<Pick<ConnectivityMonitorDependencies, 'nowImpl' | 'backoffScheduleMs'>> & {
    checkInternet: () => Promise<ConnectivityCheckResult>;
    checkFirebase: () => Promise<FirestoreConnectionCheck>;
    onRecovered?: () => Promise<void> | void;
  };
  private destroyed = false;

  constructor(deps: ConnectivityMonitorDependencies = {}) {
    this.deps = {
      checkInternet: deps.checkInternet ?? (() => verifyRealConnectivity()),
      checkFirebase:
        deps.checkFirebase ??
        (async () => {
          const { testFirestoreConnection } = await import('./firebase');
          return testFirestoreConnection();
        }),
      nowImpl: deps.nowImpl ?? (() => Date.now()),
      backoffScheduleMs: deps.backoffScheduleMs ?? DEFAULT_BACKOFF_SCHEDULE_MS,
      onRecovered: deps.onRecovered,
    };

    this.snapshot = {
      state: 'initializing',
      internetReachable: false,
      firebaseReachable: false,
      isProbing: false,
      attemptCount: 0,
      lastAttemptAt: null,
      lastConnectedAt: null,
      nextRetryAt: null,
      nextRetryDelayMs: null,
      failureReason: null,
      detailMessage: null,
      latencyMs: null,
    };
  }

  getSnapshot(): ConnectivitySnapshot {
    return { ...this.snapshot };
  }

  subscribe(listener: (snap: ConnectivitySnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  setOnRecovered(handler?: () => Promise<void> | void): void {
    this.deps.onRecovered = handler;
  }

  private emit(patch: Partial<ConnectivitySnapshot>): ConnectivitySnapshot {
    this.snapshot = { ...this.snapshot, ...patch };
    const snapCopy = this.getSnapshot();
    for (const listener of this.listeners) {
      try {
        listener(snapCopy);
      } catch {
        // Isolate subscriber errors
      }
    }
    return snapCopy;
  }

  clearScheduledRetry(): void {
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  private scheduleRetry(): void {
    if (this.destroyed) return;
    this.clearScheduledRetry();
    const delayMs = computeBackoffDelayMs(
      Math.max(1, this.snapshot.attemptCount),
      this.deps.backoffScheduleMs,
    );
    const nextRetryAt = new Date(this.deps.nowImpl() + delayMs).toISOString();
    this.emit({
      nextRetryAt,
      nextRetryDelayMs: delayMs,
    });
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      if (!this.destroyed) {
        void this.probeNow({ isAutoRetry: true });
      }
    }, delayMs);
  }

  /**
   * Executes a real dual-stage probe:
   * 1. Real HTTP probe (`/connectivity.json`, `no-store`)
   * 2. Real Firestore backend reachability probe (`testFirestoreConnection`)
   */
  async probeNow(options?: {
    isAutoRetry?: boolean;
    skipFirebaseProbe?: boolean;
  }): Promise<ConnectivitySnapshot> {
    if (this.activeProbe) {
      return this.activeProbe;
    }

    const wasFailure = isFailureConnectivityState(this.snapshot.state);
    this.clearScheduledRetry();

    const run = async (): Promise<ConnectivitySnapshot> => {
      const nowIso = new Date(this.deps.nowImpl()).toISOString();
      const nextAttempt = this.snapshot.attemptCount + 1;

      this.emit({
        state: wasFailure ? 'recovering' : this.snapshot.state === 'connected' ? 'connected' : 'initializing',
        isProbing: true,
        attemptCount: nextAttempt,
        lastAttemptAt: nowIso,
        nextRetryAt: null,
        nextRetryDelayMs: null,
      });

      // Stage 1: Real internet probe
      let netResult: ConnectivityCheckResult;
      try {
        netResult = await this.deps.checkInternet();
      } catch {
        netResult = {
          ok: false,
          latencyMs: 0,
          checkedAt: nowIso,
          reason: 'network-error',
        };
      }

      if (!netResult.ok) {
        const snap = this.emit({
          state: 'disconnected',
          internetReachable: false,
          firebaseReachable: false,
          isProbing: false,
          failureReason: netResult.reason ?? 'network-error',
          detailMessage:
            netResult.reason === 'timeout'
              ? 'A verificação de rede excedeu o tempo limite. Verifique seu sinal de internet.'
              : 'Não foi possível alcançar a internet neste momento.',
          latencyMs: netResult.latencyMs,
        });
        this.scheduleRetry();
        return this.getSnapshot();
      }

      // Stage 2: Real Firebase / Cloud Firestore probe
      if (!options?.skipFirebaseProbe) {
        let fbCheck: FirestoreConnectionCheck;
        try {
          fbCheck = await this.deps.checkFirebase();
        } catch (err) {
          const classified = classifyServiceError(err);
          fbCheck = { reachable: false, reason: classified.message };
        }

        if (!fbCheck.reachable) {
          const snap = this.emit({
            state: 'firebase_unavailable',
            internetReachable: true,
            firebaseReachable: false,
            isProbing: false,
            failureReason: null,
            detailMessage:
              fbCheck.reason ||
              'Sua internet está ativa, mas o serviço na nuvem do Firebase está temporariamente indisponível.',
            latencyMs: netResult.latencyMs,
          });
          this.scheduleRetry();
          return this.getSnapshot();
        }
      }

      // Both internet and Firebase confirmed reachable!
      const connectedAt = new Date(this.deps.nowImpl()).toISOString();
      const recoveredSnap = this.emit({
        state: 'connected',
        internetReachable: true,
        firebaseReachable: true,
        isProbing: false,
        attemptCount: 0,
        lastConnectedAt: connectedAt,
        nextRetryAt: null,
        nextRetryDelayMs: null,
        failureReason: null,
        detailMessage: null,
        latencyMs: netResult.latencyMs,
      });

      if (wasFailure && this.deps.onRecovered) {
        try {
          await this.deps.onRecovered();
        } catch {
          // Recovery callbacks report their own sync errors cleanly
        }
      }

      return recoveredSnap;
    };

    this.activeProbe = run().finally(() => {
      this.activeProbe = null;
    });

    return this.activeProbe;
  }

  /**
   * Called when browser fires `offline` event or a runtime Firestore operation fails.
   * Immediately updates status and triggers automatic backoff retries (except for auth/permission errors).
   */
  reportFailure(
    category: ErrorClassification,
    detailMessage?: string,
  ): ConnectivitySnapshot {
    const nowIso = new Date(this.deps.nowImpl()).toISOString();
    const attemptCount = Math.max(1, this.snapshot.attemptCount + 1);
    const internetReachable = category !== 'disconnected';
    const firebaseReachable = category === 'auth_error' || category === 'permission_error';

    const snap = this.emit({
      state: category,
      internetReachable,
      firebaseReachable,
      isProbing: false,
      attemptCount,
      lastAttemptAt: nowIso,
      detailMessage: detailMessage ?? this.snapshot.detailMessage,
    });

    if (
      category === 'disconnected' ||
      category === 'firebase_unavailable' ||
      category === 'transient_error'
    ) {
      this.scheduleRetry();
    } else {
      this.clearScheduledRetry();
    }

    return snap;
  }

  reportRuntimeError(error: unknown): ConnectivitySnapshot {
    const classified = classifyServiceError(error);
    return this.reportFailure(classified.category, classified.message);
  }

  /**
   * Attaches browser `online`, `offline`, and `visibilitychange` listeners.
   * Returns a cleanup function.
   */
  attachBrowserListeners(): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const handleOffline = () => {
      this.reportFailure(
        'disconnected',
        'Conexão com a internet interrompida neste dispositivo.',
      );
    };

    const handleOnline = () => {
      void this.probeNow();
    };

    const handleVisibility = () => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'visible' &&
        isFailureConnectivityState(this.snapshot.state)
      ) {
        void this.probeNow();
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }

  destroy(): void {
    this.destroyed = true;
    this.clearScheduledRetry();
    this.listeners.clear();
  }
}

export const connectivityMonitor = new ConnectivityMonitor();
