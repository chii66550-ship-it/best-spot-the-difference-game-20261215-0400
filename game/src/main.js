// main.js — boots Twin Lanterns: sizes the canvas to the window (1280x800 logical
// units, letterboxed), runs the clock and the frame loop, and sets up the fixed
// screenshot states (?shot=cover|garden|market|win) that shots.json lists. In a
// shot state the clock and animations freeze on a good-looking frame so the
// screenshots are identical on every capture.

import { SCENES } from './scenes.js';
import { createGame, startLevel, starsFor } from './state.js';
import { VIEW_W, VIEW_H, drawFrame } from './render.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const game = createGame();
applyShotState(game, new URLSearchParams(location.search).get('shot'));

function announce(message) {
  status.textContent = message;
}

attachInput(canvas, game, announce);

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
  canvas.style.width = `${Math.round(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.round(VIEW_H * scale)}px`;
  canvas.style.left = `${Math.round((window.innerWidth - VIEW_W * scale) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - VIEW_H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resize);
resize();

let lastTick = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.1, now - lastTick);
  lastTick = now;
  if (!game.frozen && game.phase === 'playing') game.elapsed += dt;
  game.effects = game.effects.filter((effect) => (game.frozen ? true : now - effect.born < 1.2));

  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  drawFrame(ctx, game, game.frozen ? game.frozenNow : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/**
 * Deterministic mid-game states for screenshots. Each one freezes the clock at a
 * plausible moment with some differences already ringed and several still hiding —
 * exactly what the game looks like while being played.
 */
function applyShotState(game, shot) {
  const presets = {
    cover: { level: 0, foundIds: ['extra-gull', 'sail-colour', 'lighthouse-stripe'], elapsed: 74, mistakes: 1, hintsLeft: 3 },
    garden: { level: 1, foundIds: ['bunting-flag', 'teapot-colour'], elapsed: 96, mistakes: 0, hintsLeft: 2 },
    market: { level: 2, foundIds: ['moon-star', 'string-lantern', 'tea-sign', 'fish-sign'], elapsed: 131, mistakes: 2, hintsLeft: 1, hintId: 'umbrella' },
    win: { level: 0, foundIds: SCENES[0].differences.map((d) => d.id), elapsed: 118, mistakes: 1, hintsLeft: 2, complete: true },
  };
  const preset = presets[shot];
  if (!preset) return;

  const frozenNow = 1000;
  startLevel(game, preset.level, frozenNow);
  game.frozen = true;
  game.frozenNow = frozenNow;
  game.elapsed = preset.elapsed;
  game.mistakes = preset.mistakes;
  game.hintsLeft = preset.hintsLeft;
  game.hintsUsed = 3 - preset.hintsLeft;
  game.lastFindAt = preset.elapsed - 2;

  const scene = SCENES[preset.level];
  // Ring a spread-out subset so markers read across the whole picture.
  for (const id of preset.foundIds) {
    const diff = scene.differences.find((d) => d.id === id);
    game.found.add(diff.id);
    game.effects.push({ kind: 'ring', x: diff.x, y: diff.y, born: frozenNow - 1 });
    game.message = diff.label;
  }

  if (preset.hintId) {
    const diff = scene.differences.find((d) => d.id === preset.hintId);
    game.hint = { id: diff.id, x: diff.x + 18, y: diff.y - 14, until: frozenNow + 60 };
    game.message = 'A lantern glows nearby… (+15s)';
  }
  if (preset.complete) {
    game.starsByLevel[preset.level] = starsFor(game);
    game.phase = 'complete';
    game.message = '';
  }
}
