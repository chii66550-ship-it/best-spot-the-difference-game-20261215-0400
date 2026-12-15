// paintHarbor.js — paints scene 1, "Harbor at Dusk", into a 580x580 panel.
// Called twice per frame: once with alt() always false (the original, left panel)
// and once with alt(id) true for every difference (the altered, right panel).
// The seven branches below are the whole trick — everything else is identical,
// which is what makes the pair fair to compare.

import { circle, ellipse, glow, gull, lantern, line, poly, roundRect, seeded, star, text, verticalGradient } from './paintKit.js';

export function paintHarbor(ctx, alt) {
  paintSky(ctx, alt);
  paintShoreAndCottages(ctx, alt);
  paintLighthouse(ctx, alt);
  paintWater(ctx, alt);
  paintBoats(ctx, alt);
  paintPier(ctx, alt);
}

function paintSky(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 0, 340, [
    [0, '#2c2a5c'], [0.45, '#7c4470'], [0.78, '#d96f5e'], [1, '#f6a45c'],
  ]);
  ctx.fillRect(0, 0, 580, 340);

  const rand = seeded(11);
  for (let i = 0; i < 46; i++) {
    const x = rand() * 580;
    const y = rand() * 150;
    circle(ctx, x, y, 0.8 + rand() * 1.3, `rgba(255,244,214,${0.25 + rand() * 0.55})`);
  }

  // Low sun, half-sunk into the horizon glow.
  glow(ctx, 298, 330, 150, 'rgba(255,170,80,0.55)');
  circle(ctx, 298, 332, 44, '#ffd98a');
  circle(ctx, 298, 332, 36, '#ffe9b0');

  // Banded dusk clouds.
  const cloud = (x, y, w, colour) => {
    ellipse(ctx, x, y, w, w * 0.16, colour);
    ellipse(ctx, x - w * 0.45, y + 5, w * 0.55, w * 0.12, colour);
    ellipse(ctx, x + w * 0.5, y + 6, w * 0.6, w * 0.13, colour);
  };
  cloud(120, 58, 86, 'rgba(70,52,105,0.75)');
  cloud(430, 44, 104, 'rgba(62,46,98,0.8)');
  cloud(250, 128, 120, 'rgba(150,80,105,0.55)');
  cloud(505, 150, 74, 'rgba(170,92,104,0.5)');
  cloud(84, 196, 70, 'rgba(196,110,102,0.45)');
  cloud(360, 214, 92, 'rgba(220,130,100,0.4)');

  // Gulls heading home; the altered panel gains one more.
  gull(ctx, 168, 84, 17);
  gull(ctx, 214, 66, 13);
  gull(ctx, 262, 96, 15);
  gull(ctx, 392, 78, 12);
  gull(ctx, 70, 140, 12);
  if (alt('extra-gull')) gull(ctx, 118, 92, 16);

  // Far headlands.
  poly(ctx, [[0, 340], [0, 292], [90, 268], [190, 300], [250, 340]], 'rgba(52,44,86,0.85)');
  poly(ctx, [[580, 340], [580, 282], [500, 262], [420, 306], [372, 340]], 'rgba(48,42,82,0.9)');
}

function cottage(ctx, x, y, w, h, wall, roof, windows) {
  roundRect(ctx, x, y, w, h, 3, wall);
  poly(ctx, [[x - 7, y + 2], [x + w / 2, y - h * 0.52], [x + w + 7, y + 2]], roof);
  roundRect(ctx, x + w - 18, y - h * 0.52, 10, 20, 2, '#5d4a52');
  ellipse(ctx, x + w - 12, y - h * 0.52 - 12, 7, 5, 'rgba(240,230,230,0.5)');
  ellipse(ctx, x + w - 6, y - h * 0.52 - 24, 9, 6, 'rgba(240,230,230,0.35)');
  for (const [wx, wy, lit] of windows) {
    roundRect(ctx, x + wx, y + wy, 13, 16, 2, lit ? '#ffd97a' : '#33405e');
    line(ctx, x + wx + 6.5, y + wy, x + wx + 6.5, y + wy + 16, 'rgba(70,45,40,0.8)', 1.6);
    line(ctx, x + wx, y + wy + 8, x + wx + 13, y + wy + 8, 'rgba(70,45,40,0.8)', 1.6);
    if (lit) glow(ctx, x + wx + 6, y + wy + 8, 20, 'rgba(255,205,110,0.4)');
  }
}

function paintShoreAndCottages(ctx, alt) {
  // Rocky shore the cottages stand on.
  poly(ctx, [[0, 368], [0, 330], [210, 330], [252, 352], [238, 380], [120, 392], [0, 392]], '#3d3554');
  poly(ctx, [[0, 368], [60, 352], [150, 360], [238, 380], [120, 392], [0, 392]], '#4a4066');

  cottage(ctx, 26, 282, 62, 52, '#e8d8c4', '#8c4356', [[10, 14, true], [36, 14, true]]);
  // The middle cottage holds the window that goes dark in the altered panel.
  cottage(ctx, 104, 292, 56, 44, '#dcc7e8', '#5d4a7a', [[-12 + 12, 8, !alt('lit-window')], [32, 8, true]]);
  cottage(ctx, 168, 300, 48, 38, '#f0dfba', '#a8553f', [[8, 10, true], [28, 10, false]]);

  // Doors and a path of stepping stones.
  roundRect(ctx, 50, 308, 14, 26, 6, '#6b4632');
  roundRect(ctx, 124, 312, 13, 24, 6, '#54406e');
  const rand = seeded(23);
  for (let i = 0; i < 16; i++) {
    ellipse(ctx, 14 + rand() * 220, 342 + rand() * 40, 4 + rand() * 7, 2.5 + rand() * 3, 'rgba(190,175,205,0.35)');
  }
  // Grass tufts along the shore.
  ctx.strokeStyle = '#5d7a52';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = 8 + rand() * 232;
    const y = 336 + rand() * 34;
    line(ctx, x, y, x - 3, y - 8, '#5d7a52', 1.8);
    line(ctx, x + 3, y, x + 6, y - 7, '#6d8a5c', 1.8);
  }
}

function paintLighthouse(ctx, alt) {
  // Rocks at the tower's foot.
  poly(ctx, [[428, 420], [452, 384], [520, 378], [556, 402], [580, 420], [580, 448], [440, 448]], '#38304e');
  poly(ctx, [[452, 384], [520, 378], [540, 404], [470, 410]], '#4a4066');

  // Tapered tower with painted stripes; one stripe is the difference.
  const tower = [[472, 392], [478, 176], [510, 176], [518, 392]];
  ctx.save();
  poly(ctx, tower, '#f2ead8');
  ctx.beginPath();
  ctx.moveTo(tower[0][0], tower[0][1]);
  for (let i = 1; i < 4; i++) ctx.lineTo(tower[i][0], tower[i][1]);
  ctx.closePath();
  ctx.clip();
  const stripes = [
    [196, '#c94f42'], [238, alt('lighthouse-stripe') ? '#3f6fb5' : '#c94f42'],
    [282, '#c94f42'], [330, '#c94f42'],
  ];
  for (const [y, colour] of stripes) ctx.fillStyle = colour, ctx.fillRect(466, y - 17, 60, 34);
  ctx.fillStyle = 'rgba(90,60,90,0.18)';
  ctx.fillRect(500, 170, 22, 230);
  ctx.restore();
  roundRect(ctx, 488, 352, 14, 26, 6, '#54406e');
  roundRect(ctx, 489, 300, 11, 14, 2, '#ffd97a');

  // Gallery, lamp room and beam.
  poly(ctx, [[494, 150], [300, 108], [300, 196]], 'rgba(255,224,150,0.13)');
  roundRect(ctx, 468, 168, 52, 9, 3, '#3d3554');
  roundRect(ctx, 480, 140, 28, 30, 3, '#ffe9a8');
  glow(ctx, 494, 155, 46, 'rgba(255,220,140,0.65)');
  circle(ctx, 494, 155, 9, '#fff6d8');
  line(ctx, 487, 140, 487, 170, '#3d3554', 2.4);
  line(ctx, 501, 140, 501, 170, '#3d3554', 2.4);
  poly(ctx, [[474, 142], [494, 118], [514, 142]], '#8c4356');
  circle(ctx, 494, 114, 4, '#e8a13a');
}

function paintWater(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 340, 580, [
    [0, '#8a5a72'], [0.14, '#4a4a78'], [0.45, '#2c4470'], [1, '#182a48'],
  ]);
  ctx.fillRect(0, 340, 580, 240);

  // Sun glitter path.
  const rand = seeded(37);
  for (let i = 0; i < 70; i++) {
    const y = 348 + rand() * 220;
    const spread = 14 + (y - 340) * 0.32;
    const x = 298 + (rand() - 0.5) * 2 * spread;
    const w = 6 + rand() * 26;
    roundRect(ctx, x - w / 2, y, w, 2.6, 1.3, `rgba(255,${170 + Math.floor(rand() * 50)},110,${0.16 + rand() * 0.4})`);
  }
  // General wave strokes.
  for (let i = 0; i < 90; i++) {
    const x = rand() * 580;
    const y = 352 + rand() * 218;
    const w = 8 + rand() * 30;
    roundRect(ctx, x, y, w, 2.2, 1.1, `rgba(170,205,240,${0.08 + rand() * 0.2})`);
  }
  // Cottage and lighthouse reflections.
  for (let i = 0; i < 26; i++) {
    const y = 396 + rand() * 120;
    roundRect(ctx, 30 + rand() * 180, y, 5 + rand() * 14, 2.4, 1.2, `rgba(255,205,120,${0.12 + rand() * 0.3})`);
    roundRect(ctx, 468 + rand() * 56, 448 + rand() * 110, 5 + rand() * 12, 2.4, 1.2, `rgba(255,220,150,${0.12 + rand() * 0.3})`);
  }

  // The buoy, bobbing left of the pier; its stripe swaps colour.
  ellipse(ctx, 300, 556, 26, 6, 'rgba(10,20,40,0.35)');
  poly(ctx, [[282, 552], [290, 526], [310, 526], [318, 552]], '#e8e2d2');
  poly(ctx, [[286, 542], [314, 542], [318, 552], [282, 552]], alt('buoy-stripe') ? '#2e9e8f' : '#c94f42');
  roundRect(ctx, 296, 514, 8, 14, 2, '#5d4a52');
  circle(ctx, 300, 510, 5, '#ffd97a');
  glow(ctx, 300, 510, 18, 'rgba(255,210,120,0.5)');
}

function paintBoats(ctx, alt) {
  // Big sailboat, centre-left. Its mainsail blushes pink in the altered panel.
  ellipse(ctx, 212, 466, 74, 8, 'rgba(10,20,40,0.35)');
  line(ctx, 212, 322, 212, 452, '#4a3628', 4);
  poly(ctx, [[218, 330], [218, 442], [272, 442]], alt('sail-colour') ? '#f2a7bb' : '#f6ecd4');
  poly(ctx, [[206, 344], [206, 442], [162, 442]], '#e9dcc0');
  poly(ctx, [[218, 330], [218, 442], [272, 442]], 'rgba(160,90,90,0.12)');
  line(ctx, 212, 322, 272, 442, 'rgba(40,32,52,0.6)', 1.6);
  line(ctx, 212, 322, 162, 442, 'rgba(40,32,52,0.6)', 1.6);
  poly(ctx, [[212, 322], [212, 336], [232, 329]], '#c94f42');
  poly(ctx, [[146, 446], [282, 446], [262, 468], [168, 468]], '#7a4632');
  roundRect(ctx, 146, 442, 136, 8, 3, '#96603f');
  circle(ctx, 196, 458, 5, '#ffd97a');
  circle(ctx, 222, 458, 5, '#ffd97a');
  lantern(ctx, 262, 430, 8, '#e86a4a');

  // Little fishing boat to the right; it loses its flag in the altered panel.
  ellipse(ctx, 432, 492, 52, 7, 'rgba(10,20,40,0.35)');
  line(ctx, 432, 428, 432, 484, '#4a3628', 3.4);
  if (!alt('boat-flag')) poly(ctx, [[432, 428], [432, 444], [456, 436]], '#3f9e8f');
  poly(ctx, [[438, 452], [438, 482], [468, 482]], '#e9dcc0');
  poly(ctx, [[384, 482], [482, 482], [466, 500], [400, 500]], '#3f6f8f');
  roundRect(ctx, 384, 478, 98, 7, 3, '#5d8fae');
  circle(ctx, 414, 492, 4.5, '#f2ead8');
  circle(ctx, 440, 492, 4.5, '#f2ead8');
  lantern(ctx, 392, 466, 7, '#e8a13a');
  // Crates and a coiled rope on deck.
  roundRect(ctx, 452, 464, 16, 14, 2, '#a87a4e');
  ctx.beginPath();
  ctx.arc(406, 474, 7, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function paintPier(ctx, alt) {
  // Wooden pier reaching in from the right, lanterns along it.
  for (const x of [338, 392, 446, 500, 548]) {
    roundRect(ctx, x, 528, 9, 44, 3, '#4a3628');
  }
  roundRect(ctx, 324, 520, 256, 12, 4, '#7a5638');
  for (let x = 332; x < 576; x += 18) line(ctx, x, 521, x, 531, 'rgba(50,32,20,0.55)', 2);
  roundRect(ctx, 324, 516, 256, 6, 3, '#96683f');

  // Crates, barrels and a mooring rope on the boards.
  roundRect(ctx, 516, 490, 30, 28, 3, '#a87a4e');
  line(ctx, 516, 504, 546, 504, 'rgba(80,52,30,0.7)', 2.4);
  roundRect(ctx, 486, 496, 24, 22, 6, '#8a5f3a');
  ellipse(ctx, 498, 496, 12, 4, '#a87a4e');

  const post = (x) => {
    roundRect(ctx, x - 3, 470, 6, 48, 3, '#4a3628');
    line(ctx, x, 470, x, 462, '#4a3628', 3);
  };
  post(356);
  post(452);
  // Middle lantern is lit in the original and dark (but present) when altered.
  const dark = alt('pier-lantern');
  lantern(ctx, 356, 448, 13, dark ? '#8a7a72' : '#e86a4a', !dark);
  lantern(ctx, 452, 448, 13, '#e8a13a');

  // A string of small lights from the pier post toward the cottages.
  ctx.strokeStyle = 'rgba(30,26,48,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(356, 466);
  ctx.quadraticCurveTo(250, 512, 150, 452);
  ctx.stroke();
  const bulbColours = ['#ffd97a', '#f28a6a', '#8fd0c2', '#f2a7bb'];
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    const x = (1 - t) * (1 - t) * 356 + 2 * (1 - t) * t * 250 + t * t * 150;
    const y = (1 - t) * (1 - t) * 466 + 2 * (1 - t) * t * 512 + t * t * 452;
    line(ctx, x, y, x, y + 6, 'rgba(30,26,48,0.7)', 1.4);
    circle(ctx, x, y + 10, 4, bulbColours[i % 4]);
    glow(ctx, x, y + 10, 13, 'rgba(255,205,120,0.35)');
  }

  // Foreground rocks, bottom-left corner.
  poly(ctx, [[0, 580], [0, 540], [44, 522], [96, 542], [118, 580]], '#2c2742');
  poly(ctx, [[44, 522], [96, 542], [70, 562], [30, 552]], '#3d3554');
  star(ctx, 58, 556, 7, '#e88a5e');
}
