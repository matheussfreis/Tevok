export type RuntimeLogCategory =
  | 'runtime'
  | 'load'
  | 'auth'
  | 'firestore'
  | 'translation'
  | 'integration'
  | 'navigation'
  | 'component'
  | 'admin'
  | 'config';

export type RuntimeLogSeverity = 'info' | 'warn' | 'error';

export interface RuntimeLogEntry {
  id: string;
  timestampIso: string;
  category: RuntimeLogCategory;
  module: string;
  severity: RuntimeLogSeverity;
  message: string;
  errorCode?: string;
  technicalDetails?: string;
  source: 'session';
}

const MAX_SESSION_LOGS = 200;
const sessionLogs: RuntimeLogEntry[] = [];
const listeners = new Set<() => void>();
let globalHooksInstalled = false;
let persistentErrorSink: ((entry: RuntimeLogEntry) => void) | null = null;

export function setPersistentErrorSink(sink: ((entry: RuntimeLogEntry) => void) | null): void {
  persistentErrorSink = sink;
}

function sanitizeText(raw: unknown, maxLen: number): string {
  const str = typeof raw === 'string' ? raw : raw instanceof Error ? raw.message : String(raw ?? '');
  return str
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[redacted-email]')
    .slice(0, maxLen);
}

function makeLogId(): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `log_${Date.now().toString(36)}_${rnd}`;
}

export function recordSessionLog(input: {
  category: RuntimeLogCategory;
  module: string;
  severity: RuntimeLogSeverity;
  message: string;
  errorCode?: string;
  technicalDetails?: string;
}): RuntimeLogEntry {
  const entry: RuntimeLogEntry = {
    id: makeLogId(),
    timestampIso: new Date().toISOString(),
    category: input.category,
    module: sanitizeText(input.module, 60) || 'sistema',
    severity: input.severity,
    message: sanitizeText(input.message, 320),
    errorCode: input.errorCode ? sanitizeText(input.errorCode, 60) : undefined,
    technicalDetails: input.technicalDetails ? sanitizeText(input.technicalDetails, 600) : undefined,
    source: 'session',
  };

  sessionLogs.unshift(entry);
  if (sessionLogs.length > MAX_SESSION_LOGS) {
    sessionLogs.length = MAX_SESSION_LOGS;
  }
  for (const cb of listeners) cb();
  if (entry.severity === 'error' && persistentErrorSink && entry.module !== 'adminManagementService') {
    try {
      persistentErrorSink(entry);
    } catch {
      // Non-blocking error sink
    }
  }
  return entry;
}

export function getSessionLogs(): RuntimeLogEntry[] {
  return [...sessionLogs];
}

export function clearSessionLogs(): void {
  sessionLogs.length = 0;
  for (const cb of listeners) cb();
}

export function subscribeSessionLogs(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function installGlobalRuntimeErrorListeners(): void {
  if (globalHooksInstalled || typeof window === 'undefined') return;
  globalHooksInstalled = true;

  window.addEventListener('error', (event) => {
    recordSessionLog({
      category: 'runtime',
      module: 'global',
      severity: 'error',
      message: event.message || 'Erro de execução capturado no navegador',
      technicalDetails: event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : undefined,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg = reason instanceof Error ? reason.message : String(reason ?? 'Promise rejeitada sem tratamento');
    const code = (reason as { code?: string } | null)?.code;
    const isFirestore = typeof code === 'string' && /permission|unavailable|firestore|quota/i.test(code);
    recordSessionLog({
      category: isFirestore ? 'firestore' : 'runtime',
      module: isFirestore ? 'firestore' : 'global',
      severity: 'error',
      message: msg,
      errorCode: code,
    });
  });
}

// ── Client-Session Firestore Operational Telemetry (Local Session Only) ──────
// Strictly tracks reads/writes/deletes initiated in THIS browser session.
// Never represents project-wide Firebase Cloud Billing / Cloud Monitoring totals.

export interface SessionFirestoreTelemetry {
  startedAtIso: string;
  reads: number;
  writes: number;
  deletes: number;
  errors: number;
  lastOpAtIso: string | null;
  byModule: Record<string, { reads: number; writes: number; deletes: number }>;
}

const sessionTelemetry: SessionFirestoreTelemetry = {
  startedAtIso: new Date().toISOString(),
  reads: 0,
  writes: 0,
  deletes: 0,
  errors: 0,
  lastOpAtIso: null,
  byModule: {},
};

export function trackSessionFirestoreOp(
  op: 'read' | 'write' | 'delete' | 'error',
  moduleName: string,
  count = 1,
): void {
  const safeCount = Math.max(0, Math.min(5000, Math.floor(count)));
  if (safeCount === 0) return;
  const modKey = sanitizeText(moduleName, 40) || 'geral';
  sessionTelemetry.lastOpAtIso = new Date().toISOString();
  if (op === 'error') {
    sessionTelemetry.errors += safeCount;
    return;
  }
  const bucket = sessionTelemetry.byModule[modKey] ?? { reads: 0, writes: 0, deletes: 0 };
  if (op === 'read') {
    sessionTelemetry.reads += safeCount;
    bucket.reads += safeCount;
  } else if (op === 'write') {
    sessionTelemetry.writes += safeCount;
    bucket.writes += safeCount;
  } else if (op === 'delete') {
    sessionTelemetry.deletes += safeCount;
    bucket.deletes += safeCount;
  }
  sessionTelemetry.byModule[modKey] = bucket;
}

export function getSessionFirestoreTelemetry(): SessionFirestoreTelemetry {
  return {
    startedAtIso: sessionTelemetry.startedAtIso,
    reads: sessionTelemetry.reads,
    writes: sessionTelemetry.writes,
    deletes: sessionTelemetry.deletes,
    errors: sessionTelemetry.errors,
    lastOpAtIso: sessionTelemetry.lastOpAtIso,
    byModule: Object.fromEntries(
      Object.entries(sessionTelemetry.byModule).map(([k, v]) => [k, { ...v }]),
    ),
  };
}

