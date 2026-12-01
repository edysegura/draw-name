/**
 * raffle.js
 * Responsibility: raffle state and draw logic (pure, no DOM, no storage).
 * State shape: { names: string[], drawnCount: number }
 */

import { fisherYatesShuffle } from './shuffle.js';

/**
 * Create a new raffle from a list of names (already validated/trimmed).
 * The list is shuffled once; draws reveal names in that fixed order.
 * @param {string[]} names
 * @returns {{ names: string[], drawnCount: number }}
 */
export function createRaffle(names) {
  return { names: fisherYatesShuffle(names), drawnCount: 0 };
}

/**
 * Restore a raffle from previously saved state.
 * @param {{ names: string[], drawnCount: number }} state
 */
export function restoreRaffle(state) {
  return { names: [...state.names], drawnCount: state.drawnCount };
}

/**
 * Draw the next name.
 * @param {{ names: string[], drawnCount: number }} raffle
 * @returns {{ name: string, position: number } | null}
 *   The drawn name and its 1-based position, or null when the list is complete.
 */
export function draw(raffle) {
  if (raffle.drawnCount >= raffle.names.length) return null;

  const name = raffle.names[raffle.drawnCount];
  raffle.drawnCount += 1;
  return { name, position: raffle.drawnCount };
}

/**
 * Reset the raffle: clear drawn history and reshuffle the same names.
 * @param {{ names: string[], drawnCount: number }} raffle
 * @returns {{ names: string[], drawnCount: number }} a fresh raffle state
 */
export function resetRaffle(raffle) {
  return createRaffle(raffle.names);
}

/** True when every name has been drawn. */
export function isComplete(raffle) {
  return raffle.drawnCount >= raffle.names.length;
}

/**
 * Names drawn so far, in draw order.
 * @param {{ names: string[], drawnCount: number }} raffle
 * @returns {string[]}
 */
export function drawnNames(raffle) {
  return raffle.names.slice(0, raffle.drawnCount);
}
