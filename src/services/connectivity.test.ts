import test from 'node:test';
import assert from 'node:assert/strict';
import {
  verifyRealConnectivity,
  getConnectivityStatusLabel,
  getConnectivitySubtext,
  buildProbeUrl,
} from './connectivity';
import {
  getCloudArchitectureSummary,
  CLOUD_ARCHITECTURE_SUMMARY,
} from './cloudArchitecture';

test('buildProbeUrl appends cache-busting query parameters safely', () => {
  const plain = buildProbeUrl('/connectivity.json', 1700000000000);
  assert.match(plain, /^\/connectivity\.json\?_ping=1700000000000&r=[a-z0-9]+$/);

  const withQuery = buildProbeUrl('/connectivity.json?v=1', 1700000000000);
  assert.match(withQuery, /^\/connectivity\.json\?v=1&_ping=1700000000000&r=[a-z0-9]+$/);
});

test('verifyRealConnectivity returns ok: true for valid JSON probe response', async () => {
  let receivedCacheMode: RequestCache | undefined;
  const mockFetch = (async (_url: RequestInfo | URL, init?: RequestInit) => {
    receivedCacheMode = init?.cache;
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, service: 'tevok', probe: 'network-check' }),
    } as Response;
  }) as typeof fetch;

  const result = await verifyRealConnectivity({ fetchImpl: mockFetch, timeoutMs: 1000 });
  assert.equal(result.ok, true);
  assert.equal(result.status, 200);
  assert.equal(result.reason, undefined);
  assert.equal(receivedCacheMode, 'no-store');
});

test('verifyRealConnectivity rejects HTTP error responses honestly', async () => {
  const mockFetch = (async () => ({
    ok: false,
    status: 503,
    json: async () => ({ ok: false }),
  }) as Response) as typeof fetch;

  const result = await verifyRealConnectivity({ fetchImpl: mockFetch, timeoutMs: 1000 });
  assert.equal(result.ok, false);
  assert.equal(result.status, 503);
  assert.equal(result.reason, 'http-error');
});

test('verifyRealConnectivity rejects SPA HTML fallback or invalid JSON payload', async () => {
  const htmlFallbackFetch = (async () => ({
    ok: true,
    status: 200,
    json: async () => {
      throw new SyntaxError('Unexpected token < in JSON');
    },
  }) as unknown as Response) as typeof fetch;

  const htmlRes = await verifyRealConnectivity({ fetchImpl: htmlFallbackFetch, timeoutMs: 1000 });
  assert.equal(htmlRes.ok, false);
  assert.equal(htmlRes.reason, 'invalid-payload');

  const wrongServiceFetch = (async () => ({
    ok: true,
    status: 200,
    json: async () => ({ ok: true, service: 'other-app' }),
  }) as Response) as typeof fetch;

  const wrongRes = await verifyRealConnectivity({ fetchImpl: wrongServiceFetch, timeoutMs: 1000 });
  assert.equal(wrongRes.ok, false);
  assert.equal(wrongRes.reason, 'invalid-payload');
});

test('verifyRealConnectivity aborts on timeout and never hangs', async () => {
  const hangingFetch = (async (_url: RequestInfo | URL, init?: RequestInit) => {
    return await new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        const abortErr = new Error('The operation was aborted.');
        abortErr.name = 'AbortError';
        reject(abortErr);
      });
    });
  }) as typeof fetch;

  const result = await verifyRealConnectivity({ fetchImpl: hangingFetch, timeoutMs: 250 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'timeout');
});

test('verifyRealConnectivity handles network rejection cleanly', async () => {
  const offlineFetch = (async () => {
    throw new TypeError('Failed to fetch');
  }) as typeof fetch;

  const result = await verifyRealConnectivity({ fetchImpl: offlineFetch, timeoutMs: 1000 });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'network-error');
});

test('connectivity phase labels and subtexts cover all required startup states', () => {
  assert.equal(getConnectivityStatusLabel('initializing'), 'Inicializando');
  assert.equal(getConnectivityStatusLabel('checking'), 'Verificando conexão');
  assert.equal(getConnectivityStatusLabel('connected'), 'Conexão estabelecida');
  assert.equal(getConnectivityStatusLabel('offline'), 'Falha de conexão');
  assert.equal(getConnectivityStatusLabel('retrying'), 'Tentando novamente');
  assert.ok(getConnectivitySubtext('offline', 'timeout').includes('tempo limite'));
});

test('cloudArchitecture reports active Firebase Auth & Firestore integration honestly', () => {
  const summary = getCloudArchitectureSummary();
  assert.equal(summary.mode, 'firebase-connected');
  assert.equal(summary.firebaseReady, true);
  assert.equal(summary.firebaseConnected, true);
  assert.ok(summary.projectId.length > 0);
  assert.ok(summary.databaseId.length > 0);
  assert.ok(summary.activePersistence.includes('Cloud Firestore'));
  assert.ok(summary.publicBibleCache.includes('IndexedDB'));
  assert.equal(summary.services.length, 4);
  assert.equal(CLOUD_ARCHITECTURE_SUMMARY.mode, 'firebase-connected');
});
