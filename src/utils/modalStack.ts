/**
 * Deterministic modal stack manager (v0.6.4).
 *
 * Ensures that when a modal opens above another modal (e.g. Share modal opened from
 * LeaderboardProfileModal or EditProfileModal), each layer gets a deterministic
 * ascending z-index and only the topmost modal handles Escape key dismissal.
 */

const BASE_MODAL_Z_INDEX = 80;
const LAYER_Z_STEP = 10;

interface ModalStackEntry {
  readonly id: string;
  readonly onEscape?: () => void;
}

const activeStack: ModalStackEntry[] = [];
const listeners = new Set<() => void>();

function notifyStackListeners(): void {
  listeners.forEach((fn) => fn());
}

export function registerModalInStack(id: string, onEscape?: () => void): number {
  const existingIdx = activeStack.findIndex((entry) => entry.id === id);
  if (existingIdx >= 0) {
    activeStack[existingIdx] = { id, onEscape };
    return BASE_MODAL_Z_INDEX + existingIdx * LAYER_Z_STEP;
  }
  activeStack.push({ id, onEscape });
  notifyStackListeners();
  return BASE_MODAL_Z_INDEX + (activeStack.length - 1) * LAYER_Z_STEP;
}

export function unregisterModalFromStack(id: string): void {
  const idx = activeStack.findIndex((entry) => entry.id === id);
  if (idx < 0) return;
  activeStack.splice(idx, 1);
  notifyStackListeners();
}

export function updateModalEscapeHandler(id: string, onEscape?: () => void): void {
  const idx = activeStack.findIndex((entry) => entry.id === id);
  if (idx < 0) return;
  activeStack[idx] = { id, onEscape };
}

export function isTopMostModal(id: string): boolean {
  if (activeStack.length === 0) return false;
  return activeStack[activeStack.length - 1].id === id;
}

export function getModalStackZIndex(id: string, minZIndex = BASE_MODAL_Z_INDEX): number {
  const idx = activeStack.findIndex((entry) => entry.id === id);
  if (idx < 0) return minZIndex;
  return Math.max(minZIndex, BASE_MODAL_Z_INDEX + idx * LAYER_Z_STEP);
}

export function getActiveModalStackDepth(): number {
  return activeStack.length;
}

export function subscribeModalStack(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Handles a global Escape press strictly for the topmost registered modal.
 * Returns true if a modal consumed the Escape key.
 */
export function dispatchTopModalEscape(): boolean {
  if (activeStack.length === 0) return false;
  const top = activeStack[activeStack.length - 1];
  if (top.onEscape) {
    top.onEscape();
    return true;
  }
  return false;
}

/** Test utility only — clears the in-memory stack between isolated unit tests. */
export function __resetModalStackForTests(): void {
  activeStack.length = 0;
  notifyStackListeners();
}
