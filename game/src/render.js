// render.js — draws one frame of Twin Lanterns: the header with its big counter,
// the two framed panels (painted by the scene painters), found markers on both
// pictures, hint pulses, the footer, and the start / level-complete overlays.
// It also owns the layout constants and button rectangles, so input.js hit-tests
// exactly what is drawn here.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { currentScene, formatClock, remainingCount } from './state.js';
import { circle, ellipse, glow, lantern, line, roundRect, seeded, star, text, verticalGradient } from './paintKit.js';
import { paintHarbor } from './paintHarbor.js';
import { paintGarden } from './paintGarden.js';
import { paintMarket } from './paintMarket.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANELS = [
  { x: 36, y: 112 },
  { x: 664, y: 112 },
];

const PAINTERS = { harbor: paintHarbor, garden: paintGarden, market: paintMarket };
const INK = '#f4ecd8';
const DIM = '#b9b3d0';
const GOLD = '#f2c14e';

/** Every clickable rectangle, in view coordinates, for input.js. */
export function layoutButtons(game) {
  return {
    hint: { x: 1092, y: 26, w: 152, h: 52 },
    levels: SCENES.map((scene, i) => ({ x: 36 + i * 204, y: 722, w: 194, h: 54, index: i })),
    primary: { x: 520, y: 556, w: 240, h: 62 },
  };
}

export function drawFrame(ctx, game, now) {
  drawBackdrop(ctx);
  drawHeader(ctx, game, now);
  const shake = now < game.shakeUntil ? Math.sin(now * 90) * 5 * (game.shakeUntil - now) : 0;
  PANELS.forEach((panel, index) => drawPanel(ctx, game, panel, index, now, shake));
  drawFooter(ctx, game);
  if (game.phase === 'start') drawStartOverlay(ctx, game);
  if (game.phase === 'complete' || game.phase === 'gamecomplete') drawCompleteOverlay(ctx, game, now);
}

function drawBackdrop(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, VIEW_H, [
    [0, '#171b33'], [0.55, '#1e2142'], [1, '#141830'],
  ]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const rand = seeded(7);
  for (let i = 0; i < 90; i++) {
    circle(ctx, rand() * VIEW_W, rand() * VIEW_H, 0.7 + rand() * 1.2, `rgba(255,244,214,${0.05 + rand() * 0.16})`);
  }
}

function drawHeader(ctx, game, now) {
  const scene = currentScene(game);
  lantern(ctx, 58, 50, 21, '#e86a4a');
  lantern(ctx, 96, 42, 14, '#e8a13a');
  text(ctx, 'Twin Lanterns', 126, 40, '700 37px Georgia, "Times New Roman", serif', INK, 'left');
  text(ctx, `Level ${game.levelIndex + 1} · ${scene.name}`, 128, 74, '600 19px Georgia, serif', GOLD, 'left');

  // The counter: the heart of the game, big enough to read across the room.
  const found = game.found.size;
  const total = scene.differences.length;
  const remain = remainingCount(game);
  const sinceFind = game.elapsed - game.lastFindAt;
  const pulse = sinceFind < 0.5 ? 1 + Math.sin((sinceFind / 0.5) * Math.PI) * 0.07 : 1;
  ctx.save();
  ctx.translate(640, 52);
  ctx.scale(pulse, pulse);
  roundRect(ctx, -218, -36, 436, 72, 36, 'rgba(38,42,78,0.92)');
  ctx.strokeStyle = 'rgba(242,193,78,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-218, -36, 436, 72, 36);
  ctx.stroke();
  // Progress pips.
  for (let i = 0; i < total; i++) {
    circle(ctx, -150 + i * 26, 20, 7, i < found ? GOLD : 'rgba(244,236,216,0.22)');
    if (i < found) star(ctx, -150 + i * 26, 20, 5, '#7a4a12');
  }
  text(ctx, `Found ${found} of ${total} · ${remain} remain`, 26, -8, '700 33px Georgia, serif', INK);
  ctx.restore();

  // Clock, par and mistakes.
  const overPar = game.elapsed > scene.parSeconds;
  text(ctx, formatClock(game.elapsed), 952, 38, '700 34px Georgia, serif', overPar ? '#f28a6a' : INK);
  text(ctx, `par ${formatClock(scene.parSeconds)} · mistakes ${game.mistakes}`, 952, 70, '600 16px Georgia, serif', DIM);

  // Hint button.
  const button = layoutButtons(game).hint;
  const enabled = game.phase === 'playing' && game.hintsLeft > 0;
  roundRect(ctx, button.x, button.y, button.w, button.h, 16, enabled ? '#c94f42' : 'rgba(90,90,120,0.55)');
  roundRect(ctx, button.x, button.y, button.w, button.h / 2, 16, 'rgba(255,255,255,0.14)');
  lantern(ctx, button.x + 30, button.y + 26, 11, '#ffd97a', enabled);
  text(ctx, `Hint × ${game.hintsLeft}`, button.x + 92, button.y + 27, '700 23px Georgia, serif', '#fff6e0');
}

function drawPanel(ctx, game, panel, index, now, shake) {
  const scene = currentScene(game);
  const x = panel.x + shake;
  const y = panel.y;

  // Frame and soft shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, x - 6, y - 6, PANEL_W + 12, PANEL_H + 12, 22, '#2c3057');
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,193,78,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 6, PANEL_W + 12, PANEL_H + 12, 22);
  ctx.stroke();

  // The picture itself, clipped to the frame.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL_W, PANEL_H, 16);
  ctx.clip();
  ctx.translate(x, y);
  const paint = PAINTERS[scene.id];
  if (index === 0) paint(ctx, () => false);
  else paint(ctx, () => true);

  drawHintPulse(ctx, game, now);
  drawMarkers(ctx, game, now);
  drawEffects(ctx, game, now);
  if (game.reticle.visible && game.reticle.panel === index) drawReticle(ctx, game.reticle);
  ctx.restore();

  // Name chip: which twin is which.
  const label = index === 0 ? 'ORIGINAL' : 'ALTERED';
  roundRect(ctx, x + 14, y + 12, 118, 30, 15, 'rgba(18,20,42,0.72)');
  text(ctx, label, x + 73, y + 28, '700 15px Georgia, serif', '#ffe9b0');
}

function drawMarkers(ctx, game, now) {
  const scene = currentScene(game);
  for (const diff of scene.differences) {
    if (!game.found.has(diff.id)) continue;
    const effect = game.effects.find((e) => e.kind === 'ring' && e.x === diff.x && e.y === diff.y);
    const age = effect ? now - effect.born : 1;
    const grow = Math.min(1, age / 0.45);
    const ease = 1 - (1 - grow) * (1 - grow);
    const r = (diff.r * 0.92 + 8) * (0.4 + 0.6 * ease);
    glow(ctx, diff.x, diff.y, r * 1.7, 'rgba(255,210,90,0.35)');
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(30,24,10,0.55)';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r - 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // A small check badge at the ring's shoulder.
    const bx = diff.x + r * 0.72;
    const by = diff.y - r * 0.72;
    circle(ctx, bx, by, 11, '#3f9e5f');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 5, by);
    ctx.lineTo(bx - 1.5, by + 4);
    ctx.lineTo(bx + 5.5, by - 4.5);
    ctx.stroke();
  }
}

function drawHintPulse(ctx, game, now) {
  if (!game.hint || now > game.hint.until) return;
  const { x, y } = game.hint;
  for (let i = 0; i < 3; i++) {
    const phase = ((now * 0.9 + i / 3) % 1);
    const r = 18 + phase * 52;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,74,${0.75 * (1 - phase)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  glow(ctx, x, y, 44, 'rgba(255,210,90,0.4)');
  lantern(ctx, x, y, 12, '#ffd97a');
}

function drawEffects(ctx, game, now) {
  for (const effect of game.effects) {
    const age = now - effect.born;
    if (effect.kind === 'spark' && age < 0.7) {
      const x = effect.x + effect.vx * age;
      const y = effect.y + effect.vy * age + 90 * age * age;
      star(ctx, x, y, 5 * (1 - age / 0.7) + 1.5, `rgba(255,222,110,${1 - age / 0.7})`);
    }
    if (effect.kind === 'ripple' && age < 0.55) {
      const r = 8 + age * 70;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(240,90,80,${0.85 * (1 - age / 0.55)})`;
      ctx.lineWidth = 4;
      ctx.stroke();
      const s = 10;
      line(ctx, effect.x - s, effect.y - s, effect.x + s, effect.y + s, `rgba(240,90,80,${1 - age / 0.55})`, 5);
      line(ctx, effect.x + s, effect.y - s, effect.x - s, effect.y + s, `rgba(240,90,80,${1 - age / 0.55})`, 5);
    }
  }
}

function drawReticle(ctx, reticle) {
  const { x, y } = reticle;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 23, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(30,24,60,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
    line(ctx, x + dx * 0.75, y + dy * 0.75, x + dx, y + dy, 'rgba(255,255,255,0.95)', 3);
  }
  circle(ctx, x, y, 3, '#ffd94a');
}

function drawFooter(ctx, game) {
  const buttons = layoutButtons(game).levels;
  buttons.forEach((button, i) => {
    const active = i === game.levelIndex;
    roundRect(ctx, button.x, button.y, button.w, button.h, 16, active ? '#3a3f73' : 'rgba(38,42,78,0.75)');
    ctx.strokeStyle = active ? GOLD : 'rgba(185,179,208,0.4)';
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.w, button.h, 16);
    ctx.stroke();
    lantern(ctx, button.x + 26, button.y + 27, 11, active ? '#e86a4a' : '#8a86a8', active);
    text(ctx, `${i + 1}. ${SCENES[i].name}`, button.x + 46, button.y + 20, '700 16.5px Georgia, serif', active ? INK : DIM, 'left');
    const stars = game.starsByLevel[i];
    for (let s = 0; s < 3; s++) {
      star(ctx, button.x + 54 + s * 20, button.y + 41, 7, s < stars ? GOLD : 'rgba(244,236,216,0.2)');
    }
  });

  if (game.message) {
    text(ctx, game.message, 920, 738, 'italic 600 19px Georgia, serif', '#ffe9b0');
  }
  text(ctx, 'Click either picture · Arrows + Enter · H hint · R restart · 1–3 levels', 920, 766, '600 16px Georgia, serif', DIM);
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(12,14,32,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  roundRect(ctx, x, y, w, h, 28, '#232750');
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,193,78,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.stroke();
  return { x, y, w, h };
}

function primaryButton(ctx, game, label) {
  const button = layoutButtons(game).primary;
  roundRect(ctx, button.x, button.y, button.w, button.h, 20, '#c94f42');
  roundRect(ctx, button.x, button.y, button.w, button.h / 2, 20, 'rgba(255,255,255,0.16)');
  lantern(ctx, button.x + 38, button.y + 31, 13, '#ffd97a');
  text(ctx, label, button.x + button.w / 2 + 16, button.y + 32, '700 27px Georgia, serif', '#fff6e0');
}

function drawStartOverlay(ctx, game) {
  const card = overlayCard(ctx, 680, 520);
  lantern(ctx, 402, 200, 30, '#e86a4a');
  lantern(ctx, 878, 200, 30, '#e8a13a');
  text(ctx, 'Twin Lanterns', 640, 200, '700 58px Georgia, serif', INK);
  text(ctx, 'S P O T   T H E   D I F F E R E N C E', 640, 244, '700 19px Georgia, serif', GOLD);
  const lines = [
    'Two pictures, lit by the same lanterns —',
    'but seven small things have changed between them.',
    '',
    'Click a difference in either picture to ring it.',
    'Beat the par time, mind your mistakes,',
    'and spend your three hints wisely (+15s each).',
  ];
  lines.forEach((value, i) => {
    text(ctx, value, 640, 300 + i * 32, '600 21px Georgia, serif', i === 3 ? INK : DIM);
  });
  SCENES.forEach((scene, i) => {
    const x = 430 + i * 210;
    lantern(ctx, x, 502, 15, ['#e86a4a', '#e8a7bb', '#f2c14e'][i]);
    text(ctx, scene.name, x, 534, '700 16px Georgia, serif', INK);
  });
  primaryButton(ctx, game, 'Play');
  text(ctx, 'Keyboard: arrows move the reticle, Enter marks, H hints', 640, card.y + card.h - 24, '600 15px Georgia, serif', DIM);
}

function drawCompleteOverlay(ctx, game, now) {
  const scene = currentScene(game);
  const finishedAll = game.phase === 'gamecomplete';
  overlayCard(ctx, 620, 470);
  lantern(ctx, 384, 220, 24, '#e86a4a');
  lantern(ctx, 896, 220, 24, '#e8a13a');
  text(ctx, finishedAll ? 'All Lanterns Lit!' : 'Level Complete!', 640, 220, '700 46px Georgia, serif', INK);
  text(ctx, finishedAll ? 'You spotted every difference in all three scenes.' : scene.name, 640, 262, '600 20px Georgia, serif', GOLD);

  const stars = game.starsByLevel[game.levelIndex];
  for (let i = 0; i < 3; i++) {
    const x = 560 + i * 80;
    const lit = i < stars;
    if (lit) glow(ctx, x, 330, 52, 'rgba(255,210,90,0.45)');
    star(ctx, x, 330, i === 1 ? 40 : 32, lit ? GOLD : 'rgba(244,236,216,0.18)');
    if (lit) star(ctx, x - 6, 322, 12, 'rgba(255,255,255,0.55)');
  }

  const stats = [
    `Time ${formatClock(game.elapsed)}  ·  par ${formatClock(scene.parSeconds)}`,
    `Mistakes ${game.mistakes}  ·  hints used ${game.hintsUsed}`,
  ];
  if (finishedAll) {
    const total = game.starsByLevel.reduce((sum, s) => sum + s, 0);
    stats.push(`Total ${total} of 9 stars`);
  }
  stats.forEach((value, i) => text(ctx, value, 640, 404 + i * 34, '600 21px Georgia, serif', DIM));

  primaryButton(ctx, game, finishedAll ? 'Play Again' : 'Next Level');
}
