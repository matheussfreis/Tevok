/**
 * Pure identity, avatar resolution, timezone-aware creation date formatting,
 * birth-date validation, dynamic age calculation, and recent-activity helpers
 * for Tevok user profiles. Zero browser/Firebase side effects so all logic is
 * strictly unit-testable and isolated per profile.
 */

import { QuizAttempt, TeolearnState, UserProfile } from '../types/teolearn';
import { getLocalDateKey, getUserTimeZone } from './localDate';

export interface ProfileAvatarOption {
  readonly id: string;
  readonly label: string;
  readonly symbol: string;
  readonly accent: string;
}

export interface ResolvedProfileAvatar extends ProfileAvatarOption {
  /** True when the stored avatarId was missing or unrecognized (legacy fallback). Never mutates DB. */
  readonly isFallback: boolean;
}

export const MIN_BIRTH_YEAR = 1900;
export const MAX_SUPPORTED_AGE = 125;

/**
 * Single source of truth for the selectable Tevok profile avatars.
 * Re-exported as `PROFILE_AVATARS` from `src/services/tevokRepository.ts`.
 */
export const PROFILE_AVATAR_CATALOG: readonly ProfileAvatarOption[] = [
  { id: 'scroll-gold', label: 'Pergaminho', symbol: '📜', accent: '#D99B26' },
  { id: 'crown-navy', label: 'Coroa da Vida', symbol: '👑', accent: '#1D4ED8' },
  { id: 'olive-emerald', label: 'Oliveira', symbol: '🌿', accent: '#059669' },
  { id: 'flame-amber', label: 'Chama Viva', symbol: '🔥', accent: '#D97706' },
  { id: 'anchor-slate', label: 'Âncora Firme', symbol: '⚓', accent: '#475569' },
  { id: 'compass-indigo', label: 'Bússola', symbol: '🧭', accent: '#4338CA' },
] as const;

export const LEGACY_FALLBACK_AVATAR: ResolvedProfileAvatar = {
  id: 'legacy-fallback',
  label: 'Perfil Tevok',
  symbol: '📖',
  accent: '#C89E3C',
  isFallback: true,
};

/**
 * Resolves the exact visual avatar chosen by the user.
 * - If `avatarId` matches a known option, returns that exact avatar (`isFallback: false`).
 * - If `avatarId` is empty, null, undefined, or unrecognized (legacy profile),
 *   returns a safe non-mutating visual fallback (`isFallback: true`) without altering stored data.
 */
export function resolveProfileAvatar(avatarId?: string | null): ResolvedProfileAvatar {
  const normalized = typeof avatarId === 'string' ? avatarId.trim() : '';
  if (normalized) {
    const exact = PROFILE_AVATAR_CATALOG.find((item) => item.id === normalized);
    if (exact) {
      return { ...exact, isFallback: false };
    }
    return {
      ...LEGACY_FALLBACK_AVATAR,
      id: normalized,
    };
  }
  return LEGACY_FALLBACK_AVATAR;
}

function isValidCivilYmd(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Formats a pure `YYYY-MM-DD` civil calendar date string directly into `DD/MM/YYYY`
 * without converting through UTC `Date` (so local date strings never shift backward).
 */
export function formatLocalDateKeyPtBr(dateKey?: string | null): string | null {
  if (!dateKey || typeof dateKey !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;
  const [, yyyy, mm, dd] = match;
  if (!isValidCivilYmd(Number(yyyy), Number(mm), Number(dd))) return null;
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Generates separated creation metadata:
 * - `joinedAt`: exact UTC ISO instant for auditing and chronological tie-breaking.
 * - `createdLocalDate`: user's local civil calendar day (`YYYY-MM-DD`) in their device timezone.
 */
export function createProfileCreationTimestamps(
  now: Date = new Date(),
  timeZone?: string,
): { joinedAt: string; createdLocalDate: string } {
  return {
    joinedAt: now.toISOString(),
    createdLocalDate: getLocalDateKey(now, timeZone),
  };
}

/**
 * Formats a stored date or ISO timestamp as Brazilian Portuguese `DD/MM/YYYY`
 * in the user's local timezone.
 *
 * - Pure `YYYY-MM-DD` strings are treated as civil calendar dates (no timezone shift).
 * - Full ISO timestamps (e.g. `2026-12-27T00:07:00.000Z`) are converted to the user's
 *   local timezone (`America/Sao_Paulo` -> `26/12/2026`) instead of slicing UTC!
 * - Returns `'Data não registrada'` when absent or invalid.
 */
export function formatProfileJoinedDate(
  raw?: string | null,
  timeZone: string = getUserTimeZone(),
): string {
  if (!raw || typeof raw !== 'string') return 'Data não registrada';
  const trimmed = raw.trim();

  // 1. Pure civil calendar date (YYYY-MM-DD) — preserve exact calendar day
  const pureDate = formatLocalDateKeyPtBr(trimmed);
  if (pureDate) return pureDate;

  // 2. Full timestamp with time/timezone — render in user's local timezone
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const localKey = getLocalDateKey(parsed, timeZone);
    const formatted = formatLocalDateKeyPtBr(localKey);
    if (formatted) return formatted;
  }

  return 'Data não registrada';
}

/**
 * Resolves the user-facing creation date label (`DD/MM/YYYY`) while honoring legacy profiles:
 * 1. If `createdLocalDate` was explicitly captured at creation, always display that civil day.
 * 2. Otherwise (legacy profiles), format `joinedAt` in the user's local timezone so pre-midnight
 *    profiles saved with late-evening UTC timestamps automatically render their true local date
 *    without mutating historical database records.
 */
export function resolveProfileCreationDateLabel(
  profile: Pick<UserProfile, 'joinedAt' | 'createdLocalDate'>,
  timeZone: string = getUserTimeZone(),
): string {
  const fromLocalField = formatLocalDateKeyPtBr(profile.createdLocalDate);
  if (fromLocalField) return fromLocalField;
  return formatProfileJoinedDate(profile.joinedAt, timeZone);
}

function parseCivilYmdToUtcMs(dateKey?: string | null): number | null {
  if (!dateKey || typeof dateKey !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (!isValidCivilYmd(y, m, d)) return null;
  return Date.UTC(y, m - 1, d);
}

/**
 * Resolves the canonical civil creation date (`YYYY-MM-DD`) in the user's timezone:
 * 1. Explicit `createdLocalDate` if valid.
 * 2. Pure `YYYY-MM-DD` or ISO timestamp in `joinedAt` converted to `timeZone`.
 */
export function resolveCreationDateKey(
  profile: Pick<Partial<UserProfile>, 'joinedAt' | 'createdLocalDate'>,
  timeZone: string = getUserTimeZone(),
): string | null {
  if (
    typeof profile.createdLocalDate === 'string' &&
    parseCivilYmdToUtcMs(profile.createdLocalDate) !== null
  ) {
    return profile.createdLocalDate.trim();
  }
  const raw = typeof profile.joinedAt === 'string' ? profile.joinedAt.trim() : '';
  if (!raw) return null;
  if (parseCivilYmdToUtcMs(raw) !== null) return raw;

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  const localKey = getLocalDateKey(parsed, timeZone);
  return parseCivilYmdToUtcMs(localKey) !== null ? localKey : null;
}

/**
 * Computes exact elapsed civil calendar days between profile creation and `nowMs`
 * in `timeZone` (so yesterday at 23:00 vs today at 08:00 is always 1 day, never 0).
 */
export function computeDaysSinceCreation(
  profile: Pick<Partial<UserProfile>, 'joinedAt' | 'createdLocalDate'>,
  nowMs: number = Date.now(),
  timeZone: string = getUserTimeZone(),
): number | null {
  const startKey = resolveCreationDateKey(profile, timeZone);
  const startUtcMs = parseCivilYmdToUtcMs(startKey);
  if (startUtcMs === null) return null;

  const safeNowMs = Number.isFinite(nowMs) ? nowMs : Date.now();
  const todayKey = getLocalDateKey(new Date(safeNowMs), timeZone);
  const todayUtcMs = parseCivilYmdToUtcMs(todayKey);
  if (todayUtcMs === null) return null;

  return Math.max(0, Math.round((todayUtcMs - startUtcMs) / 86_400_000));
}

export function formatCreationAgeLabel(
  profile: Pick<Partial<UserProfile>, 'joinedAt' | 'createdLocalDate'>,
  nowMs: number = Date.now(),
  timeZone: string = getUserTimeZone(),
): string {
  const diffDays = computeDaysSinceCreation(profile, nowMs, timeZone);
  if (diffDays === null) return 'Recente';
  if (diffDays === 0) return 'Criado hoje';
  if (diffDays === 1) return 'há 1 dia';
  if (diffDays < 30) return `há ${diffDays} dias`;
  const months = Math.floor(diffDays / 30);
  if (months === 1) return 'há 1 mês';
  if (months < 12) return `há ${months} meses`;
  const years = Math.floor(diffDays / 365);
  if (years === 1) return 'há 1 ano';
  return `há ${years} anos`;
}

export function formatShortActivityDate(
  raw?: string | null,
  timeZone: string = getUserTimeZone(),
): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [, mm, dd] = trimmed.split('-');
    return `${dd}/${mm}`;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return '';
  const localKey = getLocalDateKey(parsed, timeZone);
  const parts = localKey.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : '';
}

export type BirthDateValidationResult =
  | { ok: true; isoDate: string; age: number }
  | { ok: false; error: string };

/**
 * Strictly validates a birth date (`YYYY-MM-DD`):
 * - Rejects malformed strings and impossible calendar dates (e.g. Feb 30, month 13, non-leap Feb 29).
 * - Rejects future dates relative to the user's local calendar date.
 * - Rejects dates before 1900-01-01 or ages exceeding MAX_SUPPORTED_AGE.
 */
export function validateBirthDate(
  raw: string,
  now: Date = new Date(),
  timeZone: string = getUserTimeZone(),
): BirthDateValidationResult {
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return { ok: false, error: 'Informe uma data de nascimento válida (DD/MM/AAAA).' };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!isValidCivilYmd(year, month, day)) {
    return { ok: false, error: 'Essa data de nascimento não existe no calendário.' };
  }

  if (year < MIN_BIRTH_YEAR) {
    return { ok: false, error: `Informe um ano a partir de ${MIN_BIRTH_YEAR}.` };
  }

  const todayKey = getLocalDateKey(now, timeZone);
  if (trimmed > todayKey) {
    return { ok: false, error: 'A data de nascimento não pode estar no futuro.' };
  }

  const age = computeAgeFromBirthDate(trimmed, now, timeZone);
  if (age === null || age > MAX_SUPPORTED_AGE) {
    return { ok: false, error: 'Verifique o ano de nascimento informado.' };
  }

  return { ok: true, isoDate: trimmed, age };
}

/**
 * Dynamically calculates current age from a stored `birthDate` (`YYYY-MM-DD`)
 * using exact year, month, and day comparison in the user's local timezone.
 * Properly keeps the previous age if this year's birthday has not occurred yet,
 * and handles Feb 29 births safely. Returns `null` if invalid or in the future.
 */
export function computeAgeFromBirthDate(
  birthDateIso?: string | null,
  now: Date = new Date(),
  timeZone: string = getUserTimeZone(),
): number | null {
  if (!birthDateIso || typeof birthDateIso !== 'string') return null;
  const trimmed = birthDateIso.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]);
  const birthDay = Number(match[3]);
  if (!isValidCivilYmd(birthYear, birthMonth, birthDay)) return null;
  if (birthYear < MIN_BIRTH_YEAR) return null;

  const todayKey = getLocalDateKey(now, timeZone);
  if (trimmed > todayKey) return null;

  const [todayYStr, todayMStr, todayDStr] = todayKey.split('-');
  const todayYear = Number(todayYStr);
  const todayMonth = Number(todayMStr);
  const todayDay = Number(todayDStr);

  let age = todayYear - birthYear;
  const birthdayPendingThisYear =
    todayMonth < birthMonth || (todayMonth === birthMonth && todayDay < birthDay);
  if (birthdayPendingThisYear) {
    age -= 1;
  }

  return age >= 0 && age <= MAX_SUPPORTED_AGE ? age : null;
}

export type RecentActivityKind = 'reading' | 'quiz' | 'journal' | 'prayer';

export interface RecentProfileActivity {
  id: string;
  kind: RecentActivityKind;
  title: string;
  subtitle: string;
  timestampIso: string;
  dateLabel: string;
  chapterId?: string;
}

const QUIZ_SOURCE_LABELS: Record<QuizAttempt['source'], string> = {
  diagnostic: 'Diagnóstico',
  quiz: 'Quiz',
  review: 'Revisão',
  daily: 'Questão do dia',
  fixation: 'Teste de fixação',
};

const OUTCOME_LABELS: Record<QuizAttempt['outcome'], string> = {
  correct: 'Acerto',
  wrong: 'Erro',
  idk: 'Marcada como Não sei',
};

function toComparableTimestamp(iso?: string | null): number {
  if (!iso || typeof iso !== 'string') return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

/**
 * Extracts strictly real, timestamped recent events belonging ONLY to the supplied profile state.
 * Combines Bible reading history, quiz attempts, and journal entries, sorted newest-first.
 * Never fabricates entries or dates; returns `[]` for fresh/empty profiles.
 */
export function buildRecentProfileActivities(
  state: Pick<TeolearnState, 'readingHistory' | 'attempts' | 'journal'> & {
    dailyPsalmPrayedDates?: string[];
  },
  maxItems = 5
): RecentProfileActivity[] {
  const limit = Math.max(0, Math.floor(maxItems));
  if (limit === 0) return [];

  const events: Array<RecentProfileActivity & { sortMs: number }> = [];

  for (const item of state.readingHistory ?? []) {
    if (!item?.chapterId || !item?.visitedAt) continue;
    const sortMs = toComparableTimestamp(item.visitedAt);
    if (sortMs <= 0) continue;
    const refLabel = item.reference?.trim() || item.chapterId;
    events.push({
      id: `reading:${item.chapterId}:${item.visitedAt}`,
      kind: 'reading',
      title: `Leitura de ${refLabel}`,
      subtitle: 'Capítulo aberto na Bíblia',
      timestampIso: item.visitedAt,
      dateLabel: formatShortActivityDate(item.visitedAt),
      chapterId: item.chapterId,
      sortMs,
    });
  }

  for (const attempt of state.attempts ?? []) {
    if (!attempt?.id || !attempt?.timestamp) continue;
    const sortMs = toComparableTimestamp(attempt.timestamp);
    if (sortMs <= 0) continue;
    const sourceLabel = QUIZ_SOURCE_LABELS[attempt.source] ?? 'Quiz';
    const outcomeLabel = OUTCOME_LABELS[attempt.outcome] ?? 'Respondida';
    const category = attempt.category?.trim();
    events.push({
      id: `quiz:${attempt.id}`,
      kind: 'quiz',
      title: category ? `${sourceLabel} · ${category}` : sourceLabel,
      subtitle: outcomeLabel,
      timestampIso: attempt.timestamp,
      dateLabel: formatShortActivityDate(attempt.timestamp),
      sortMs,
    });
  }

  for (const entry of state.journal ?? []) {
    if (!entry?.id || !entry?.createdAt) continue;
    const sortMs = toComparableTimestamp(entry.createdAt);
    if (sortMs <= 0) continue;
    const title = entry.title?.trim() || 'Registro no diário';
    const refPart = entry.reference?.trim() ? ` · ${entry.reference.trim()}` : '';
    events.push({
      id: `journal:${entry.id}`,
      kind: 'journal',
      title,
      subtitle: `${entry.kind}${refPart}`,
      timestampIso: entry.createdAt,
      dateLabel: formatShortActivityDate(entry.createdAt),
      sortMs,
    });
  }

  for (const dateKey of state.dailyPsalmPrayedDates ?? []) {
    if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey.trim())) continue;
    const cleanDate = dateKey.trim();
    const syntheticIso = `${cleanDate}T12:00:00.000Z`;
    const sortMs = toComparableTimestamp(syntheticIso);
    if (sortMs <= 0) continue;
    events.push({
      id: `prayer:daily-psalm:${cleanDate}`,
      kind: 'prayer',
      title: 'Oração do Salmo do Dia',
      subtitle: 'Oração diária concluída',
      timestampIso: syntheticIso,
      dateLabel: formatShortActivityDate(cleanDate),
      sortMs,
    });
  }

  events.sort((a, b) => b.sortMs - a.sortMs || b.timestampIso.localeCompare(a.timestampIso));
  return events.slice(0, limit).map(({ sortMs: _ignored, ...rest }) => rest);
}

/**
 * Validates and normalizes an editable profile display name.
 */
export function normalizeProfileDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 60);
}
