/**
 * ui.js
 * Responsibility: DOM rendering only. Reads from the app state passed to it,
 * never mutates raffle state and never touches storage directly.
 */

import { drawnNames, isComplete } from './raffle.js';

/** @typedef {{ names: string[], drawnCount: number }} Raffle */

const els = {
  setup: document.getElementById('setup-section'),
  drawArea: document.getElementById('draw-section'),
  nameInput: document.getElementById('name-input'),
  loadBtn: document.getElementById('load-btn'),
  drawBtn: document.getElementById('draw-btn'),
  resetBtn: document.getElementById('reset-btn'),
  newListBtn: document.getElementById('new-list-btn'),
  alert: document.getElementById('alert'),
  counter: document.getElementById('counter'),
  remaining: document.getElementById('remaining'),
  current: document.getElementById('current-name'),
  completeMsg: document.getElementById('complete-msg'),
  history: document.getElementById('history'),
};

/** Show a dismissible alert message (or hide it when message is empty). */
export function showAlert(message) {
  els.alert.textContent = message;
  els.alert.hidden = !message;
}

/** Switch between the setup view and the drawing view. */
export function showView(view) {
  const isSetup = view === 'setup';
  els.setup.hidden = !isSetup;
  els.drawArea.hidden = isSetup;
  if (isSetup) {
    els.nameInput.focus();
  } else {
    els.drawBtn.focus();
  }
}

/** Render the counter line and the full history list. */
export function renderStatus(raffle) {
  const total = raffle.names.length;
  const drawn = raffle.drawnCount;

  els.counter.textContent = `Sorteados: ${drawn} / Total: ${total}`;
  els.remaining.textContent = `Restantes: ${total - drawn}`;
  els.resetBtn.disabled = drawn === 0;

  els.history.replaceChildren(
    ...drawnNames(raffle).map((name, index) => {
      const li = document.createElement('li');
      li.textContent = `${index + 1}. ${name}`;
      return li;
    })
  );
}

/**
 * Render the result of a draw. Pass null to show the "list complete" state.
 * The newly revealed name gets a reveal animation via a CSS class.
 */
export function renderDraw(result) {
  if (result) {
    els.completeMsg.hidden = true;
    els.current.hidden = false;
    els.current.textContent = result.name;

    // Restart the reveal animation even when the same name repeats.
    els.current.classList.remove('reveal');
    void els.current.offsetWidth;
    els.current.classList.add('reveal');

    // Mark the newest entry in the history list.
    const items = els.history.querySelectorAll('li');
    const newest = items[items.length - 1];
    if (newest) {
      newest.classList.add('latest');
    }
  } else {
    els.current.hidden = true;
    els.completeMsg.hidden = false;
    els.drawBtn.disabled = true;
  }
}

/** Restore the "latest" highlight after a page reload. */
export function markLatestDrawn() {
  const items = els.history.querySelectorAll('li');
  const newest = items[items.length - 1];
  if (newest) newest.classList.add('latest');
}

/** Reset all drawing UI back to a freshly loaded list. */
export function renderFreshList(raffle) {
  els.drawBtn.disabled = isComplete(raffle);
  els.current.hidden = true;
  els.current.textContent = '';
  els.completeMsg.hidden = true;
  renderStatus(raffle);
}
