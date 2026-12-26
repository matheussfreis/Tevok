/**
 * Pure identity, avatar resolution, date formatting, and recent-activity helpers
 * for Tevok user profiles. Zero browser or Firebase runtime side effects so all
 * logic is strictly unit-testable and isolated per profile.
 */

import { QuizAttempt, TeolearnState } from '../types/teolearn';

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

/**
 * Formats an ISO date/datetime string (e.g. `2026-04-12T15:00:00.000Z` or `2026-04-12`)
 * as Brazilian Portuguese `DD/MM/YYYY`. Returns `'Data não registrada'` when absent or invalid.
 */
export function formatProfileJoinedDate(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return 'Data não registrada';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw.trim());
  if (match) {
    const [, yyyy, mm, dd] = match;
    const year = Number(yyyy);
    const month = Number(mm);
    const day = Number(dd);
    if (year >= 1970 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${dd}/${mm}/${yyyy}`;
    }
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return 'Data não registrada';
  const dd = String(parsed.getUTCDate()).padStart(2, '0');
  const mm = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = String(parsed.getUTCFullYear());
  return `${dd}/${mm}/${yyyy}`;
}

export function formatShortActivityDate(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw.trim());
  if (match) {
    const [, , mm, dd] = match;
    return `${dd}/${mm}`;
  }
  return '';
}

export type RecentActivityKind = 'reading' | 'quiz' | 'journal';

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
  state: Pick<TeolearnState, 'readingHistory' | 'attempts' | 'journal'>,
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

  events.sort((a, b) => b.sortMs - a.sortMs || b.timestampIso.localeCompare(a.timestampIso));
  return events.slice(0, limit).map(({ sortMs: _ignored, ...rest }) => rest);
}

/**
 * Validates and normalizes an editable profile display name.
 */
export function normalizeProfileDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 60);
}
