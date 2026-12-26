/**
 * Tevok — Real Web Crypto API Authenticated Encryption (AES-GCM 256-bit)
 *
 * Security model & honest browser boundaries:
 * - Uses native `globalThis.crypto.subtle` (Web Crypto API) — zero simulated crypto.
 * - Derives a NON-EXTRACTABLE AES-GCM 256-bit `CryptoKey` via PBKDF2-SHA256
 *   (150,000 iterations) from authenticated user session identity (`uid` +
 *   stable account metadata) combined with a device-bound random 256-bit pepper
 *   and per-user 128-bit random salt stored in an isolated IndexedDB key-metadata
 *   store (never stored inside the encrypted operation records).
 * - Every operation gets a freshly generated 96-bit random IV (`12 bytes`).
 * - Additional Authenticated Data (AAD) cryptographically binds each ciphertext
 *   to `uid`, `profileSlot`, `opId`, and `schemaVersion`, preventing cross-account
 *   or cross-profile record swapping or tampering.
 * - SHA-256 integrity checksum is verified before enqueueing and before syncing.
 * - Strictly rejects/strips credential-like fields (tokens, passwords, secrets).
 *
 * Honest Web Platform Limitation:
 * - Client-side Web Crypto protects pending records at rest in IndexedDB against
 *   casual inspection, plaintext leakage, tampering, and cross-account access after
 *   logout. However, in any browser SPA, if a same-origin XSS vulnerability occurs
 *   while a user is actively signed in, malicious code running in the same origin
 *   can access runtime memory and IndexedDB. Therefore, XSS hygiene (React escaping,
 *   CSP headers, zero `dangerouslySetInnerHTML`) and Firestore Security Rules remain
 *   mandatory complementary layers.
 */

export const CRYPTO_SCHEMA_VERSION = 1;
export const PBKDF2_ITERATIONS = 150_000;
export const AES_GCM_IV_BYTES = 12;
export const SALT_BYTES = 16;
export const PEPPER_BYTES = 32;

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  'password',
  'passwd',
  'secret',
  'accesstoken',
  'refreshtoken',
  'idtoken',
  'oauthaccesstoken',
  'ststokenmanager',
  'apikey',
  'authorization',
  'bearer',
  'cookie',
  'sessiontoken',
  'privatekey',
  'credential',
]);

export interface CryptoSessionContext {
  uid: string;
  /** Stable non-secret account metadata from Firebase Auth (e.g. metadata.creationTime) */
  accountCreatedAt?: string | null;
}

export interface KeyDerivationMaterial {
  uid: string;
  saltBase64: string;
  pepperBase64: string;
  iterations: number;
  createdAt: string;
}

export interface EncryptedEnvelope {
  schemaVersion: number;
  ivBase64: string;
  aad: string;
  ciphertextBase64: string;
  checksumSha256: string;
}

function getCrypto(): Crypto {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
    throw new Error('Web Crypto API indisponível neste ambiente.');
  }
  return globalThis.crypto;
}

export function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(base64, 'base64');
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateRandomBytes(length: number): Uint8Array {
  const arr = new Uint8Array(length);
  getCrypto().getRandomValues(arr);
  return arr;
}

export function createKeyDerivationMaterial(uid: string): KeyDerivationMaterial {
  return {
    uid,
    saltBase64: bytesToBase64(generateRandomBytes(SALT_BYTES)),
    pepperBase64: bytesToBase64(generateRandomBytes(PEPPER_BYTES)),
    iterations: PBKDF2_ITERATIONS,
    createdAt: new Date().toISOString(),
  };
}

export function buildOperationAad(params: {
  uid: string;
  profileSlot: string;
  opId: string;
  schemaVersion?: number;
}): string {
  const version = params.schemaVersion ?? CRYPTO_SCHEMA_VERSION;
  return `tevok:sync:v${version}|uid:${params.uid}|slot:${params.profileSlot}|op:${params.opId}`;
}

/**
 * Recursively strips any forbidden credential/token keys from a payload object
 * before it is ever serialized or encrypted into IndexedDB.
 */
export function sanitizePayloadNoCredentials<T>(value: T): T {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePayloadNoCredentials(item)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const normalized = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (FORBIDDEN_CREDENTIAL_KEYS.has(normalized)) {
      continue;
    }
    out[k] = sanitizePayloadNoCredentials(v);
  }
  return out as T;
}

export function containsForbiddenCredentialKeys(value: unknown): boolean {
  if (value === null || value === undefined || typeof value !== 'object') {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => containsForbiddenCredentialKeys(item));
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const normalized = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (FORBIDDEN_CREDENTIAL_KEYS.has(normalized)) {
      return true;
    }
    if (containsForbiddenCredentialKeys(v)) {
      return true;
    }
  }
  return false;
}

export async function sha256Hex(text: string): Promise<string> {
  const encoded = new TextEncoder().encode(text);
  const digest = await getCrypto().subtle.digest('SHA-256', toArrayBuffer(encoded));
  return bytesToHex(new Uint8Array(digest));
}

// In-memory cache of non-extractable derived session CryptoKeys, cleared immediately on logout.
const sessionKeyCache = new Map<string, CryptoKey>();

function buildCacheKey(session: CryptoSessionContext, material: KeyDerivationMaterial): string {
  return `${session.uid}|${session.accountCreatedAt ?? ''}|${material.saltBase64}|${material.iterations}`;
}

export function clearSessionCryptoKeys(uid?: string): void {
  if (!uid) {
    sessionKeyCache.clear();
    return;
  }
  for (const key of sessionKeyCache.keys()) {
    if (key.startsWith(`${uid}|`)) {
      sessionKeyCache.delete(key);
    }
  }
}

/**
 * Derives a non-extractable AES-GCM 256-bit key using PBKDF2-SHA256.
 * Never exports raw key bytes into storage.
 */
export async function deriveUserAesGcmKey(
  session: CryptoSessionContext,
  material: KeyDerivationMaterial,
): Promise<CryptoKey> {
  if (!session.uid || session.uid !== material.uid) {
    throw new Error('Sessão inválida ou incompatível com o material de derivação de chave.');
  }

  const cacheKey = buildCacheKey(session, material);
  const cached = sessionKeyCache.get(cacheKey);
  if (cached) return cached;

  const subtle = getCrypto().subtle;
  const passphrase = `tevok-aes256:${session.uid}:${session.accountCreatedAt ?? 'v1'}:${material.pepperBase64}`;
  const rawPassphraseBytes = new TextEncoder().encode(passphrase);

  const baseKey = await subtle.importKey(
    'raw',
    toArrayBuffer(rawPassphraseBytes),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  const saltBytes = base64ToBytes(material.saltBase64);
  const derivedKey = await subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(saltBytes),
      iterations: Math.max(100_000, material.iterations),
      hash: 'SHA-256',
    },
    baseKey,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false, // NON-EXTRACTABLE!
    ['encrypt', 'decrypt'],
  );

  sessionKeyCache.set(cacheKey, derivedKey);
  return derivedKey;
}

/**
 * Encrypts a JSON-serializable payload with AES-GCM 256-bit, fresh 96-bit IV,
 * AAD binding, credential scrubbing, and SHA-256 plaintext integrity digest.
 */
export async function encryptPendingPayload<T>(
  payload: T,
  key: CryptoKey,
  aadParams: {
    uid: string;
    profileSlot: string;
    opId: string;
    schemaVersion?: number;
  },
): Promise<EncryptedEnvelope> {
  const sanitized = sanitizePayloadNoCredentials(payload);
  const plaintext = JSON.stringify(sanitized);
  const checksumSha256 = await sha256Hex(plaintext);

  const schemaVersion = aadParams.schemaVersion ?? CRYPTO_SCHEMA_VERSION;
  const aad = buildOperationAad({ ...aadParams, schemaVersion });
  const iv = generateRandomBytes(AES_GCM_IV_BYTES);

  const subtle = getCrypto().subtle;
  const plaintextBytes = new TextEncoder().encode(plaintext);
  const aadBytes = new TextEncoder().encode(aad);

  const cipherBuffer = await subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(aadBytes),
      tagLength: 128,
    },
    key,
    toArrayBuffer(plaintextBytes),
  );

  return {
    schemaVersion,
    ivBase64: bytesToBase64(iv),
    aad,
    ciphertextBase64: bytesToBase64(new Uint8Array(cipherBuffer)),
    checksumSha256,
  };
}

/**
 * Decrypts an `EncryptedEnvelope` verifying:
 * 1. Exact AAD match against expected `(uid, profileSlot, opId, schemaVersion)`
 * 2. AES-GCM authentication tag integrity
 * 3. SHA-256 payload integrity checksum
 */
export async function decryptPendingPayload<T>(
  envelope: EncryptedEnvelope,
  key: CryptoKey,
  expectedAadParams: {
    uid: string;
    profileSlot: string;
    opId: string;
  },
): Promise<T> {
  const expectedAad = buildOperationAad({
    uid: expectedAadParams.uid,
    profileSlot: expectedAadParams.profileSlot,
    opId: expectedAadParams.opId,
    schemaVersion: envelope.schemaVersion,
  });

  if (envelope.aad !== expectedAad) {
    throw new Error('Falha de integridade: AAD não corresponde ao proprietário ou perfil esperado.');
  }

  const subtle = getCrypto().subtle;
  const ivBytes = base64ToBytes(envelope.ivBase64);
  const cipherBytes = base64ToBytes(envelope.ciphertextBase64);
  const aadBytes = new TextEncoder().encode(expectedAad);

  let plainBuffer: ArrayBuffer;
  try {
    plainBuffer = await subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(ivBytes),
        additionalData: toArrayBuffer(aadBytes),
        tagLength: 128,
      },
      key,
      toArrayBuffer(cipherBytes),
    );
  } catch {
    throw new Error('Falha ao descriptografar operação pendente: chave inválida ou registro adulterado.');
  }

  const plaintext = new TextDecoder().decode(plainBuffer);
  const actualChecksum = await sha256Hex(plaintext);
  if (actualChecksum !== envelope.checksumSha256) {
    throw new Error('Falha de verificação de integridade SHA-256 na operação pendente.');
  }

  return JSON.parse(plaintext) as T;
}
