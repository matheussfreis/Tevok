/**
 * TEOLEARN — Real Network Connectivity Verification Service
 *
 * Performs an actual anti-cache HTTP probe against `/connectivity.json`
 * with strict timeout handling and payload verification, never trusting
 * `navigator.onLine` alone and never hanging indefinitely.
 */

export type ConnectivityPhase =
  | 'initializing'
  | 'checking'
  | 'connected'
  | 'offline'
  | 'retrying';

export type ConnectivityFailureReason =
  | 'timeout'
  | 'http-error'
  | 'invalid-payload'
  | 'network-error';

export interface ConnectivityCheckResult {
  ok: boolean;
  latencyMs: number;
  checkedAt: string;
  status?: number;
  reason?: ConnectivityFailureReason;
}

export interface ConnectivityCheckOptions {
  timeoutMs?: number;
  endpoint?: string;
  fetchImpl?: typeof fetch;
  nowImpl?: () => number;
}

export const DEFAULT_CONNECTIVITY_ENDPOINT = '/connectivity.json';
export const DEFAULT_CONNECTIVITY_TIMEOUT_MS = 4500;

export function buildProbeUrl(endpoint: string, nowMs: number): string {
  const separator = endpoint.includes('?') ? '&' : '?';
  const nonce = Math.random().toString(36).slice(2, 8);
  return `${endpoint}${separator}_ping=${nowMs}&r=${nonce}`;
}

export async function verifyRealConnectivity(
  options: ConnectivityCheckOptions = {},
): Promise<ConnectivityCheckResult> {
  const {
    timeoutMs = DEFAULT_CONNECTIVITY_TIMEOUT_MS,
    endpoint = DEFAULT_CONNECTIVITY_ENDPOINT,
    fetchImpl = typeof fetch !== 'undefined' ? fetch.bind(globalThis) : undefined,
    nowImpl = () => Date.now(),
  } = options;

  const startedAt = nowImpl();
  const checkedAt = new Date(startedAt).toISOString();

  if (!fetchImpl) {
    return {
      ok: false,
      latencyMs: 0,
      checkedAt,
      reason: 'network-error',
    };
  }

  const controller = new AbortController();
  let timedOut = false;

  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, Math.max(250, timeoutMs));

  try {
    const url = buildProbeUrl(endpoint, startedAt);
    const response = await fetchImpl(url, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    const latencyMs = Math.max(0, nowImpl() - startedAt);

    if (!response.ok) {
      return {
        ok: false,
        latencyMs,
        checkedAt,
        status: response.status,
        reason: 'http-error',
      };
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return {
        ok: false,
        latencyMs,
        checkedAt,
        status: response.status,
        reason: 'invalid-payload',
      };
    }

    const validPayload =
      typeof payload === 'object' &&
      payload !== null &&
      (payload as Record<string, unknown>).ok === true &&
      (payload as Record<string, unknown>).service === 'tevok';

    if (!validPayload) {
      return {
        ok: false,
        latencyMs,
        checkedAt,
        status: response.status,
        reason: 'invalid-payload',
      };
    }

    return {
      ok: true,
      latencyMs,
      checkedAt,
      status: response.status,
    };
  } catch (error: unknown) {
    const latencyMs = Math.max(0, nowImpl() - startedAt);
    const isAbort =
      timedOut ||
      (error instanceof Error && error.name === 'AbortError');

    return {
      ok: false,
      latencyMs,
      checkedAt,
      reason: isAbort ? 'timeout' : 'network-error',
    };
  } finally {
    clearTimeout(timerId);
  }
}

export function getConnectivityStatusLabel(phase: ConnectivityPhase): string {
  switch (phase) {
    case 'initializing':
      return 'Inicializando';
    case 'checking':
      return 'Verificando conexão';
    case 'connected':
      return 'Conexão estabelecida';
    case 'offline':
      return 'Falha de conexão';
    case 'retrying':
      return 'Tentando novamente';
  }
}

export function getConnectivitySubtext(
  phase: ConnectivityPhase,
  reason?: ConnectivityFailureReason,
): string {
  switch (phase) {
    case 'initializing':
      return 'Preparando ambiente seguro, autenticação e módulos de estudo do Tevok...';
    case 'checking':
      return 'Confirmando acesso real à internet e disponibilidade dos serviços online...';
    case 'connected':
      return 'Tudo pronto. Carregando sua conta e perfis no Tevok.';
    case 'retrying':
      return 'Realizando nova verificação de rede...';
    case 'offline':
      if (reason === 'timeout') {
        return 'A verificação de rede excedeu o tempo limite. Verifique seu sinal de internet e tente novamente.';
      }
      if (reason === 'http-error' || reason === 'invalid-payload') {
        return 'Não foi possível validar a resposta do servidor agora. Verifique sua conexão e tente novamente.';
      }
      return 'Não detectamos conexão ativa com a internet. O Tevok requer conexão para autenticação e sincronização na nuvem.';
  }
}
