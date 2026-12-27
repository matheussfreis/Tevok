/**
 * Tevok — Centralized Local Calendar Date Utility
 *
 * Single source of truth for daily task dates, rollover checks, and streak day math.
 * Always resolves dates using the user's real device IANA timezone via
 * `Intl.DateTimeFormat().resolvedOptions().timeZone` (never raw UTC slices).
 */

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns the device's real IANA timezone (e.g. "America/Sao_Paulo", "Asia/Shanghai").
 * Falls back to "UTC" only if the runtime environment throws.
 */
export function getUserTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && typeof tz === 'string' ? tz : 'UTC';
  } catch {
    return 'UTC';
  }
}

export function isValidDateKey(value: unknown): value is string {
  return typeof value === 'string' && DATE_KEY_REGEX.test(value);
}

/**
 * Formats a JS Date instant into a canonical `YYYY-MM-DD` calendar key
 * inside the specified IANA timezone (defaults to the user's real device timezone).
 */
export function formatDateKeyInTimeZone(
  date: Date = new Date(),
  timeZone: string = getUserTimeZone(),
): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);

    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;

    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback below if an invalid timezone string was explicitly passed
  }

  // Local wall-clock fallback (still avoids UTC toISOString shift)
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Canonical "today" key (`YYYY-MM-DD`) in the user's local timezone.
 * Optional `now` and `timeZone` parameters support deterministic testing across timezones.
 */
export function getLocalDateKey(
  now: Date = new Date(),
  timeZone: string = getUserTimeZone(),
): string {
  return formatDateKeyInTimeZone(now, timeZone);
}

/**
 * Extracts the day-of-month (1–31) directly from a `YYYY-MM-DD` key
 * without constructing a `Date` object (immune to timezone offsets).
 */
export function getLocalDayOfMonth(dateKey: string): number {
  if (!isValidDateKey(dateKey)) {
    return getLocalDayOfMonthNow();
  }
  const day = Number(dateKey.slice(8, 10));
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    return getLocalDayOfMonthNow();
  }
  return day;
}

/**
 * Returns the local day-of-month (1–31) for the provided instant and timezone.
 */
export function getLocalDayOfMonthNow(
  now: Date = new Date(),
  timeZone: string = getUserTimeZone(),
): number {
  const key = formatDateKeyInTimeZone(now, timeZone);
  const day = Number(key.slice(8, 10));
  return Number.isInteger(day) && day >= 1 && day <= 31 ? day : now.getDate();
}

/**
 * Computes the previous calendar date (`YYYY-MM-DD`) purely via calendar math
 * so DST shifts and timezone boundaries never skip or repeat a day.
 */
export function getPreviousDateKey(dateKey: string): string {
  if (!isValidDateKey(dateKey)) {
    const yesterday = new Date(Date.now() - 86_400_000);
    return formatDateKeyInTimeZone(yesterday);
  }
  const year = Number(dateKey.slice(0, 4));
  const month = Number(dateKey.slice(5, 7));
  const day = Number(dateKey.slice(8, 10));
  const prevUtc = new Date(Date.UTC(year, month - 1, day - 1));
  const py = String(prevUtc.getUTCFullYear()).padStart(4, '0');
  const pm = String(prevUtc.getUTCMonth() + 1).padStart(2, '0');
  const pd = String(prevUtc.getUTCDate()).padStart(2, '0');
  return `${py}-${pm}-${pd}`;
}

/**
 * Returns milliseconds remaining until the next `00:00:00` local midnight
 * inside the given timezone (clamped safely for `setTimeout`).
 * Used to roll over daily tasks automatically at midnight without polling Firestore.
 */
export function getMsUntilNextLocalMidnight(
  now: Date = new Date(),
  timeZone: string = getUserTimeZone(),
): number {
  const startKey = formatDateKeyInTimeZone(now, timeZone);
  const baseMs = now.getTime();

  // Coarse search in 1-minute steps isn't needed: use 15-minute bounds then binary search to 1s
  const maxAheadMs = 26 * 60 * 60 * 1000;
  let hi = 0;
  const step = 15 * 60 * 1000;
  let found = false;
  for (let delta = step; delta <= maxAheadMs; delta += step) {
    if (formatDateKeyInTimeZone(new Date(baseMs + delta), timeZone) !== startKey) {
      hi = delta;
      found = true;
      break;
    }
  }
  if (!found) {
    return 60 * 60 * 1000;
  }

  let lo = Math.max(0, hi - step);
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (formatDateKeyInTimeZone(new Date(baseMs + mid), timeZone) !== startKey) {
      hi = mid;
    } else {
      lo = mid;
    }
  }

  // Add a tiny buffer (+1.5s) so the timer always fires strictly after 00:00:00 local time
  return Math.max(1500, hi + 1500);
}
