/**
 * shuffle.js
 * Responsibility: Fisher-Yates (Knuth) shuffle — nothing else.
 */

/**
 * Return a new array with the elements of `input` in uniformly random order.
 * The input array is never mutated.
 * @param {readonly unknown[]} input
 * @returns {unknown[]}
 */
export function fisherYatesShuffle(input) {
  const result = [...input];

  // Iterate from the last index down to 1; swap each position with a
  // uniformly random position at or before it.
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}
