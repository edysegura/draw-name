/**
 * app.js
 * Responsibility: wire event listeners, hold the single raffle instance,
 * and coordinate storage <-> raffle <-> ui.
 */

import {
  loadState,
  saveState,
  clearState,
} from './storage.js';
import {
  createRaffle,
  restoreRaffle,
  draw,
  resetRaffle,
  isComplete,
} from './raffle.js';
import {
  showAlert,
  showView,
  renderStatus,
  renderDraw,
  renderFreshList,
  markLatestDrawn,
} from './ui.js';

/** @type {{ names: string[], drawnCount: number } | null} */
let raffle = null;

/* ------------------------------------------------------------------ */
/* Input validation                                                    */
/* ------------------------------------------------------------------ */

/**
 * Parse the textarea content: one name per line, ignore empty lines,
 * trim whitespace, collapse double spaces.
 * @param {string} raw
 * @returns {string[]}
 */
function parseNames(raw) {
  return raw
    .split('\n')
    .map((line) => line.trim().replace(/\s+/g, ' '))
    .filter((line) => line.length > 0);
}

/* ------------------------------------------------------------------ */
/* Event handlers                                                      */
/* ------------------------------------------------------------------ */

/** Confirm the textarea contents and start a new raffle. */
function handleLoad() {
  const names = parseNames(document.getElementById('name-input').value);

  if (names.length < 2) {
    showAlert('Please enter at least 2 names, one per line.');
    return;
  }

  raffle = createRaffle(names);
  saveState(raffle);

  showAlert('');
  renderFreshList(raffle);
  showView('draw');
}

/** Draw the next name. */
function handleDraw() {
  if (!raffle) return;

  const result = draw(raffle);
  if (!result) {
    // Already complete; nothing to do.
    return;
  }

  saveState(raffle);
  renderStatus(raffle);
  renderDraw(result);
}

/** Restart: clear history and reshuffle the same list. */
function handleReset() {
  if (!raffle) return;

  raffle = resetRaffle(raffle);
  saveState(raffle);

  renderFreshList(raffle);
  showView('draw');
}

/** Discard the current raffle and return to the setup screen. */
function handleNewList() {
  clearState();
  raffle = null;

  document.getElementById('name-input').value = '';
  showAlert('');
  showView('setup');
}

/* ------------------------------------------------------------------ */
/* Initialization                                                      */
/* ------------------------------------------------------------------ */

/** Restore a previously saved raffle, if any. */
function initFromStorage() {
  const saved = loadState();
  if (!saved) return false;

  raffle = restoreRaffle(saved);
  renderStatus(raffle);

  // Reproduce the correct end state when the saved raffle was complete.
  if (isComplete(raffle)) {
    renderDraw(null);
  } else {
    // Show nothing in the "current" slot until the next draw happens.
    markLatestDrawn();
  }

  return true;
}

function init() {
  document.getElementById('load-btn').addEventListener('click', handleLoad);
  document.getElementById('draw-btn').addEventListener('click', handleDraw);
  document.getElementById('reset-btn').addEventListener('click', handleReset);
  document
    .getElementById('new-list-btn')
    .addEventListener('click', handleNewList);

  const restored = initFromStorage();
  showView(restored ? 'draw' : 'setup');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register(new URL('./sw.js', document.baseURI))
      .catch((error) => {
        console.error('Service worker registration failed:', error);
      });
  }
}

init();
