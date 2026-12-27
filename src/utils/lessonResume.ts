/**
 * Lightweight, UID/profileSlot-scoped lesson resume storage for AT & NT Bible Schools.
 * Stored locally in browser localStorage so students resume the exact step they paused
 * without introducing extra Firestore reads/writes or schema changes.
 */

const STORAGE_PREFIX = 'tevok:lesson-resume:v1:';

interface ResumeEntry {
  stepIdx: number;
  updatedAt: string;
}

type ResumeBucket = Record<string, ResumeEntry>;

function safeScope(scopeKey?: string): string {
  const raw = (scopeKey ?? 'local').trim();
  return raw ? raw.replace(/[^a-zA-Z0-9:_-]/g, '_') : 'local';
}

function readBucket(scopeKey?: string): ResumeBucket {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${safeScope(scopeKey)}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ResumeBucket) : {};
  } catch {
    return {};
  }
}

function writeBucket(scopeKey: string | undefined, bucket: ResumeBucket): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${safeScope(scopeKey)}`, JSON.stringify(bucket));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function getLessonResumeStep(scopeKey: string | undefined, lessonId: string): number {
  const bucket = readBucket(scopeKey);
  const entry = bucket[lessonId];
  if (!entry || typeof entry.stepIdx !== 'number' || entry.stepIdx < 0) return 0;
  return Math.floor(entry.stepIdx);
}

export function saveLessonResumeStep(
  scopeKey: string | undefined,
  lessonId: string,
  stepIdx: number,
): void {
  if (!lessonId) return;
  const bucket = readBucket(scopeKey);
  bucket[lessonId] = {
    stepIdx: Math.max(0, Math.floor(stepIdx)),
    updatedAt: new Date().toISOString(),
  };

  // Keep bucket bounded to the 80 most recent lessons
  const entries = Object.entries(bucket);
  if (entries.length > 80) {
    entries.sort((a, b) => (b[1].updatedAt || '').localeCompare(a[1].updatedAt || ''));
    writeBucket(scopeKey, Object.fromEntries(entries.slice(0, 80)));
    return;
  }
  writeBucket(scopeKey, bucket);
}

export function clearLessonResumeStep(scopeKey: string | undefined, lessonId: string): void {
  if (!lessonId) return;
  const bucket = readBucket(scopeKey);
  if (!(lessonId in bucket)) return;
  delete bucket[lessonId];
  writeBucket(scopeKey, bucket);
}

export function getLastResumedLessonForTestament(
  scopeKey: string | undefined,
  testament: 'AT' | 'NT',
): { lessonId: string; stepIdx: number } | null {
  const prefix = testament === 'AT' ? 'ot-' : 'nt-';
  const bucket = readBucket(scopeKey);
  let best: { lessonId: string; stepIdx: number; updatedAt: string } | null = null;
  for (const [lessonId, entry] of Object.entries(bucket)) {
    if (!lessonId.startsWith(prefix)) continue;
    if (!entry || typeof entry.stepIdx !== 'number' || entry.stepIdx <= 0) continue;
    if (!best || (entry.updatedAt || '') > best.updatedAt) {
      best = { lessonId, stepIdx: entry.stepIdx, updatedAt: entry.updatedAt || '' };
    }
  }
  return best ? { lessonId: best.lessonId, stepIdx: best.stepIdx } : null;
}

export function buildLessonResumeScope(uid?: string | null, profileSlot?: string | null): string {
  const u = (uid ?? 'guest').trim() || 'guest';
  const p = (profileSlot ?? 'default').trim() || 'default';
  return `${u}:${p}`;
}
