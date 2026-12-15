// state.js — the rules of Twin Lanterns: what a level is, what counts as a find,
// what a hint costs, and how stars are earned. Rendering and input read this state;
// only the functions here change it, so the game can be reasoned about (and tested)
// without a canvas.

import { SCENES } from './scenes.js';

export const HINTS_PER_LEVEL = 3;
export const HINT_TIME_PENALTY = 15; // seconds added to the clock per hint

export function createGame() {
  return {
    phase: 'start', // 'start' | 'playing' | 'complete' | 'gamecomplete'
    levelIndex: 0,
    found: new Set(), // difference ids found this level
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    elapsed: 0, // seconds on the clock, penalties included
    hint: null, // { id, x, y, until } — the pulsing hint circle
    effects: [], // transient rings, ripples and sparkles for the renderer
    shakeUntil: 0,
    lastFindAt: -10, // clock time of the last find, for the counter pulse
    message: '',
    starsByLevel: [0, 0, 0],
    reticle: { panel: 0, x: 290, y: 290, visible: false },
    frozen: false, // screenshot mode: clock and animations hold still
    frozenNow: 0,
  };
}

export function currentScene(game) {
  return SCENES[game.levelIndex];
}

export function remainingCount(game) {
  return currentScene(game).differences.length - game.found.size;
}

export function startLevel(game, levelIndex, now) {
  game.levelIndex = Math.max(0, Math.min(SCENES.length - 1, levelIndex));
  game.found = new Set();
  game.mistakes = 0;
  game.hintsLeft = HINTS_PER_LEVEL;
  game.hintsUsed = 0;
  game.elapsed = 0;
  game.hint = null;
  game.effects = [];
  game.message = '';
  game.phase = 'playing';
  game.levelStartedAt = now;
}

/**
 * Mark a point (panel coordinates) as a guessed difference.
 * Returns 'found', 'already', 'wrong', or null when not playing.
 */
export function markAt(game, x, y, now) {
  if (game.phase !== 'playing') return null;
  const scene = currentScene(game);
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of scene.differences) {
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist < nearestDist) {
      nearest = diff;
      nearestDist = dist;
    }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (game.found.has(nearest.id)) return 'already';
    game.found.add(nearest.id);
    game.lastFindAt = game.elapsed;
    game.message = nearest.label;
    if (game.hint && game.hint.id === nearest.id) game.hint = null;
    game.effects.push({ kind: 'ring', x: nearest.x, y: nearest.y, born: now });
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      game.effects.push({
        kind: 'spark', x: nearest.x, y: nearest.y,
        vx: Math.cos(angle) * (40 + (i % 3) * 22), vy: Math.sin(angle) * (40 + (i % 3) * 22) - 18,
        born: now,
      });
    }
    if (game.found.size === scene.differences.length) {
      game.starsByLevel[game.levelIndex] = starsFor(game);
      game.phase = game.levelIndex === SCENES.length - 1 ? 'gamecomplete' : 'complete';
    }
    return 'found';
  }
  game.mistakes += 1;
  game.shakeUntil = now + 0.32;
  game.message = 'Not there — keep looking.';
  game.effects.push({ kind: 'ripple', x, y, born: now });
  return 'wrong';
}

/** Spend a hint: pulse near a random unfound difference, at a time cost. */
export function useHint(game, now) {
  if (game.phase !== 'playing' || game.hintsLeft <= 0) return null;
  const unfound = currentScene(game).differences.filter((d) => !game.found.has(d.id));
  if (unfound.length === 0) return null;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.elapsed += HINT_TIME_PENALTY;
  // The pulse sits near, not exactly on, the difference — a nudge, not an answer.
  const angle = Math.random() * Math.PI * 2;
  game.hint = {
    id: diff.id,
    x: diff.x + Math.cos(angle) * 26,
    y: diff.y + Math.sin(angle) * 26,
    until: now + 2.6,
  };
  game.message = `A lantern glows nearby… (+${HINT_TIME_PENALTY}s)`;
  return diff;
}

/** Stars for the level just finished: pace against par, mistakes, hints. */
export function starsFor(game) {
  const scene = currentScene(game);
  let score = 3;
  if (game.elapsed > scene.parSeconds) score -= 1;
  if (game.elapsed > scene.parSeconds * 1.9) score -= 1;
  if (game.mistakes >= 4) score -= 1;
  if (game.hintsUsed >= 2) score -= 1;
  return Math.max(1, Math.min(3, score));
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
