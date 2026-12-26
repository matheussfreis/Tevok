// Non-PII UI layout collapse/expand preferences for TEVOK (never stores user data or progress).

const STORAGE_KEY = 'tevok_ui_prefs_v1';
const memoryStorage = new Map<string, string>();

const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(key);
      }
      return memoryStorage.get(key) ?? null;
    } catch {
      return memoryStorage.get(key) ?? null;
    }
  },
  setItem: (key: string, val: string): void => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, val);
      } else {
        memoryStorage.set(key, val);
      }
    } catch {
      memoryStorage.set(key, val);
    }
  },
};

export function getAllUiPrefs(): Record<string, any> {
  try {
    const raw = safeStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function getUiPref<T>(key: string, defaultValue: T): T {
  const prefs = getAllUiPrefs();
  if (Object.prototype.hasOwnProperty.call(prefs, key)) {
    return prefs[key] as T;
  }
  return defaultValue;
}

export function setUiPref<T>(key: string, value: T): void {
  try {
    const prefs = getAllUiPrefs();
    prefs[key] = value;
    safeStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save UI preference:', err);
  }
}

import { useState, useEffect } from 'react';

export function useUiPref<T>(key: string, defaultValue: T): [T, (val: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => getUiPref(key, defaultValue));

  useEffect(() => {
    setUiPref(key, value);
  }, [key, value]);

  return [value, setValue];
}
