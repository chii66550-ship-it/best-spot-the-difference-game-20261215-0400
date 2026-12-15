// input.js — mouse and keyboard for Twin Lanterns. Clicks land on either panel
// (both twins accept marks), on the hint button, on the level buttons, or on an
// overlay's main button. The keyboard drives a visible reticle across the panels:
// arrows move it (Shift for fine steps), Enter or Space marks, H hints, R restarts
// the level, 1–3 jump between levels, N moves on after a level is complete.

import { PANEL_W, PANEL_H } from './scenes.js';
import { PANELS, VIEW_W, VIEW_H, layoutButtons } from './render.js';
import { markAt, startLevel, useHint } from './state.js';
import { ensureAudio, playClick, playFound, playHint, playLevelComplete, playMistake } from './audio.js';

export function attachInput(canvas, game, announce) {
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };
  const inside = (point, rect) =>
    point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;

  function doMark(x, y) {
    const result = markAt(game, x, y, performance.now() / 1000);
    if (result === 'found') {
      playFound(game.found.size);
      announce(`${game.message} Found ${game.found.size} of 7.`);
      if (game.phase !== 'playing') playLevelComplete();
    } else if (result === 'wrong') {
      playMistake();
      announce(`Not there. ${game.mistakes} mistakes.`);
    }
    return result;
  }

  function doHint() {
    if (useHint(game, performance.now() / 1000)) {
      playHint();
      announce(`Hint used. ${game.hintsLeft} hints left.`);
    }
  }

  function doPrimary() {
    playClick();
    if (game.phase === 'start') startLevel(game, 0, performance.now() / 1000);
    else if (game.phase === 'complete') startLevel(game, game.levelIndex + 1, performance.now() / 1000);
    else if (game.phase === 'gamecomplete') startLevel(game, 0, performance.now() / 1000);
    announce(`Level ${game.levelIndex + 1} started.`);
  }

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const point = toView(event);
    const buttons = layoutButtons(game);

    if (game.phase !== 'playing' && inside(point, buttons.primary)) {
      doPrimary();
      return;
    }
    if (inside(point, buttons.hint)) {
      doHint();
      return;
    }
    for (const button of buttons.levels) {
      if (inside(point, button)) {
        playClick();
        startLevel(game, button.index, performance.now() / 1000);
        announce(`Level ${button.index + 1} started.`);
        return;
      }
    }
    if (game.phase !== 'playing') return;
    PANELS.forEach((panel, index) => {
      const x = point.x - panel.x;
      const y = point.y - panel.y;
      if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) {
        game.reticle = { panel: index, x, y, visible: false };
        doMark(x, y);
      }
    });
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const reticle = game.reticle;
    const step = event.shiftKey ? 6 : 22;

    if (key.startsWith('arrow')) {
      ensureAudio();
      reticle.visible = true;
      if (key === 'arrowleft') reticle.x -= step;
      if (key === 'arrowright') reticle.x += step;
      if (key === 'arrowup') reticle.y -= step;
      if (key === 'arrowdown') reticle.y += step;
      // Crossing a panel edge carries the reticle into the other twin.
      if (reticle.x < 0 && reticle.panel === 1) { reticle.panel = 0; reticle.x += PANEL_W; }
      if (reticle.x > PANEL_W && reticle.panel === 0) { reticle.panel = 1; reticle.x -= PANEL_W; }
      reticle.x = Math.max(0, Math.min(PANEL_W, reticle.x));
      reticle.y = Math.max(0, Math.min(PANEL_H, reticle.y));
      event.preventDefault();
    } else if (key === 'enter' || key === ' ') {
      ensureAudio();
      if (game.phase !== 'playing') doPrimary();
      else if (reticle.visible) doMark(reticle.x, reticle.y);
      event.preventDefault();
    } else if (key === 'h') {
      ensureAudio();
      doHint();
    } else if (key === 'r' && game.phase === 'playing') {
      startLevel(game, game.levelIndex, performance.now() / 1000);
      announce('Level restarted.');
    } else if (['1', '2', '3'].includes(key)) {
      startLevel(game, Number(key) - 1, performance.now() / 1000);
      announce(`Level ${key} started.`);
    } else if (key === 'n' && game.phase === 'complete') {
      doPrimary();
    }
  });
}
