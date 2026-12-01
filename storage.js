/**
 * storage.js
 * Responsibility: read/write raffle state to localStorage.
 * State shape: { names: string[], drawnCount: number }
 */

const STORAGE_KEY = 'raffle-state';

/** Save raffle state. Returns true on success, false if storage unavailable. */
export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/** Load raffle state. Returns null when nothing is stored or data is invalid. */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const state = JSON.parse(raw);
    if (
      state &&
      Array.isArray(state.names) &&
      state.names.every((n) => typeof n === 'string') &&
      typeof state.drawnCount === 'number' &&
      state.drawnCount >= 0 &&
      state.drawnCount <= state.names.length
    ) {
      return state;
    }
    return null;
  } catch {
    return null;
  }
}

/** Remove the stored raffle state. */
export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable; nothing to clear */
  }
}
