import { useEffect, useState } from 'react';
import { getLocalDateKey, getMsUntilNextLocalMidnight } from '../utils/localDate';

/**
 * Returns the user's current local calendar date (`YYYY-MM-DD`) and automatically
 * rolls over strictly at local midnight (`00:00` in the device's timezone) or when
 * the app regains focus/visibility — zero network or Firestore calls.
 */
export function useLocalDateKey(): string {
  const [dateKey, setDateKey] = useState<string>(() => getLocalDateKey());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const syncDate = () => {
      const next = getLocalDateKey();
      setDateKey((prev) => (prev === next ? prev : next));
    };

    const scheduleMidnightTick = () => {
      if (timer) clearTimeout(timer);
      const delayMs = getMsUntilNextLocalMidnight();
      timer = setTimeout(() => {
        syncDate();
        scheduleMidnightTick();
      }, delayMs);
    };

    scheduleMidnightTick();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncDate();
        scheduleMidnightTick();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  return dateKey;
}
