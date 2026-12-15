// paintGarden.js — paints scene 2, "Garden Tea Party", into a 580x580 panel.
// Same contract as paintHarbor.js: alt(id) is false everywhere for the original
// (left) panel and true for each difference in the altered (right) panel.

import { circle, ellipse, glow, gull, line, poly, roundRect, seeded, verticalGradient } from './paintKit.js';

export function paintGarden(ctx, alt) {
  paintSkyAndTrees(ctx, alt);
  paintBunting(ctx, alt);
  paintLawn(ctx, alt);
  paintTable(ctx, alt);
  paintCat(ctx, alt);
}

function paintSkyAndTrees(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 0, 360, [
    [0, '#a8d8ea'], [0.6, '#d8efdd'], [1, '#f6ecc8'],
  ]);
  ctx.fillRect(0, 0, 580, 360);

  glow(ctx, 74, 66, 78, 'rgba(255,230,150,0.7)');
  circle(ctx, 74, 66, 30, '#ffe9a0');
  circle(ctx, 74, 66, 24, '#fff3c4');
  const cloud = (x, y, w) => {
    ellipse(ctx, x, y, w, w * 0.3, 'rgba(255,255,255,0.92)');
    ellipse(ctx, x - w * 0.5, y + 8, w * 0.6, w * 0.22, 'rgba(255,255,255,0.9)');
    ellipse(ctx, x + w * 0.55, y + 9, w * 0.62, w * 0.24, 'rgba(255,255,255,0.9)');
  };
  cloud(300, 52, 52);
  cloud(500, 40, 40);
  gull(ctx, 210, 120, 11, 'rgba(70,90,110,0.7)');
  gull(ctx, 252, 104, 9, 'rgba(70,90,110,0.6)');

  // Picket fence behind the lawn.
  ctx.fillStyle = '#f2ead8';
  for (let x = 6; x < 580; x += 34) {
    poly(ctx, [[x, 300], [x + 8, 284], [x + 16, 300], [x + 16, 356], [x, 356]], '#f2ead8');
  }
  roundRect(ctx, 0, 308, 580, 8, 3, '#e2d4ba');
  roundRect(ctx, 0, 336, 580, 8, 3, '#e2d4ba');
  // Hedge blobs peeking over the fence.
  const rand = seeded(41);
  for (let i = 0; i < 26; i++) {
    circle(ctx, rand() * 580, 282 + rand() * 22, 14 + rand() * 16, i % 2 ? '#6fae62' : '#5d9c54');
  }

  tree(ctx, 66, 356, 1.05, '#5d9c54', '#e88aa8');
  tree(ctx, 518, 356, 1.15, '#4f8f4c', '#f2c14e');

  // The butterfly by the right-hand tree trades wing colours when altered.
  butterfly(ctx, 472, 128, 17, alt('butterfly') ? '#7a6fd0' : '#f28a4a', alt('butterfly') ? '#f2a7bb' : '#ffd97a');
  butterfly(ctx, 150, 210, 11, '#8fd0e8', '#ffffff');
}

function tree(ctx, x, baseY, scale, leaf, blossom) {
  poly(ctx, [[x - 11 * scale, baseY], [x - 5 * scale, baseY - 130 * scale], [x + 5 * scale, baseY - 130 * scale], [x + 12 * scale, baseY]], '#7a5638');
  line(ctx, x, baseY - 96 * scale, x - 44 * scale, baseY - 148 * scale, '#7a5638', 8 * scale);
  line(ctx, x, baseY - 106 * scale, x + 42 * scale, baseY - 156 * scale, '#7a5638', 8 * scale);
  const blobs = [[0, -196, 66], [-52, -162, 46], [52, -166, 48], [-24, -222, 44], [30, -226, 42], [0, -150, 52]];
  for (const [dx, dy, r] of blobs) circle(ctx, x + dx * scale, baseY + dy * scale, r * scale, leaf);
  for (const [dx, dy, r] of blobs) circle(ctx, x + (dx - 12) * scale, baseY + (dy - 14) * scale, r * 0.55 * scale, 'rgba(255,255,255,0.14)');
  const rand = seeded(Math.floor(x));
  for (let i = 0; i < 30; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * 74 * scale;
    circle(ctx, x + Math.cos(angle) * dist, baseY - 188 * scale + Math.sin(angle) * dist * 0.82, 3.4 * scale, blossom);
  }
}

function butterfly(ctx, x, y, size, wing, spot) {
  ellipse(ctx, x - size * 0.55, y - size * 0.3, size * 0.62, size * 0.42, wing, -0.6);
  ellipse(ctx, x + size * 0.55, y - size * 0.3, size * 0.62, size * 0.42, wing, 0.6);
  ellipse(ctx, x - size * 0.45, y + size * 0.38, size * 0.48, size * 0.34, wing, 0.5);
  ellipse(ctx, x + size * 0.45, y + size * 0.38, size * 0.48, size * 0.34, wing, -0.5);
  circle(ctx, x - size * 0.6, y - size * 0.34, size * 0.16, spot);
  circle(ctx, x + size * 0.6, y - size * 0.34, size * 0.16, spot);
  ellipse(ctx, x, y, size * 0.14, size * 0.62, '#4a3a52');
  line(ctx, x, y - size * 0.6, x - size * 0.4, y - size * 1.05, '#4a3a52', 1.8);
  line(ctx, x, y - size * 0.6, x + size * 0.4, y - size * 1.05, '#4a3a52', 1.8);
}

function paintBunting(ctx, alt) {
  // Two sagging strings of flags between the trees.
  const strings = [
    { from: [92, 128], control: [290, 196], to: [492, 122], flags: 11, diffIndex: -1 },
    { from: [108, 66], control: [290, 128], to: [478, 58], flags: 11, diffIndex: 3 },
  ];
  const colours = ['#e86a7a', '#f2c14e', '#6fb5a8', '#7a9fd0', '#f2a7bb'];
  for (const s of strings) {
    ctx.strokeStyle = 'rgba(90,70,60,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.from[0], s.from[1]);
    ctx.quadraticCurveTo(s.control[0], s.control[1], s.to[0], s.to[1]);
    ctx.stroke();
    for (let i = 0; i < s.flags; i++) {
      const t = (i + 0.5) / s.flags;
      const x = (1 - t) * (1 - t) * s.from[0] + 2 * (1 - t) * t * s.control[0] + t * t * s.to[0];
      const y = (1 - t) * (1 - t) * s.from[1] + 2 * (1 - t) * t * s.control[1] + t * t * s.to[1];
      let colour = colours[i % colours.length];
      // One flag on the top string changes colour in the altered panel.
      if (i === s.diffIndex && alt('bunting-flag')) colour = '#7a6fd0';
      poly(ctx, [[x - 13, y], [x + 13, y], [x, y + 30]], colour);
      poly(ctx, [[x - 13, y], [x, y + 30], [x, y]], 'rgba(255,255,255,0.18)');
    }
  }
}

function paintLawn(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 352, 580, [
    [0, '#8fc46a'], [0.5, '#6fae52'], [1, '#4f8f42'],
  ]);
  ctx.fillRect(0, 352, 580, 228);

  // Mowing stripes.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 352, 580, 228);
  ctx.clip();
  for (let i = 0; i < 7; i++) {
    if (i % 2 === 0) continue;
    poly(ctx, [[i * 96 - 60, 580], [i * 96 + 20, 352], [i * 96 + 96, 352], [i * 96 + 36, 580]], 'rgba(255,255,255,0.07)');
  }
  ctx.restore();

  // Stepping-stone path to the table.
  for (const [x, y, rx] of [[290, 566, 44], [286, 528, 36], [292, 496, 30]]) {
    ellipse(ctx, x, y, rx, rx * 0.3, '#d8cbb2');
    ellipse(ctx, x - rx * 0.2, y - 3, rx * 0.6, rx * 0.18, '#e8dcc4');
  }

  // Flower beds left and right, with seeded scatter so both panels match.
  const rand = seeded(53);
  const petalColours = ['#f28aa8', '#ffffff', '#f2c14e', '#b49ae0', '#f28a6a'];
  for (let i = 0; i < 90; i++) {
    const side = rand() < 0.5;
    const x = side ? 12 + rand() * 150 : 418 + rand() * 150;
    const y = 420 + rand() * 148;
    if (!side && Math.abs(x - 504) < 34 && Math.abs(y - 486) < 40) continue;
    const colour = petalColours[Math.floor(rand() * petalColours.length)];
    for (let p = 0; p < 5; p++) {
      const angle = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(angle) * 4, y + Math.sin(angle) * 4, 3.6, colour);
    }
    circle(ctx, x, y, 2.6, '#f6c945');
  }
  // Grass tufts.
  for (let i = 0; i < 70; i++) {
    const x = rand() * 580;
    const y = 366 + rand() * 206;
    line(ctx, x, y, x - 3, y - 9, 'rgba(46,110,44,0.8)', 1.8);
    line(ctx, x + 4, y, x + 7, y - 8, 'rgba(66,140,58,0.8)', 1.8);
  }

  sunflower(ctx, 452, 520, 20, '#6b4a2a');
  sunflower(ctx, 540, 540, 23, '#6b4a2a');
  // The tall sunflower whose centre pales in the altered panel.
  sunflower(ctx, 504, 486, 26, alt('sunflower') ? '#d8c9a0' : '#6b4a2a');
  sunflower(ctx, 44, 536, 21, '#6b4a2a');

  // Watering can and a forgotten book on the grass.
  roundRect(ctx, 392, 516, 40, 30, 6, '#6fb5a8');
  poly(ctx, [[392, 524], [368, 506], [374, 500], [394, 514]], '#5d9c90');
  ctx.beginPath();
  ctx.arc(412, 512, 14, Math.PI, 0);
  ctx.strokeStyle = '#5d9c90';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.save();
  ctx.translate(196, 534);
  ctx.rotate(-0.18);
  roundRect(ctx, -24, -8, 48, 16, 3, '#c94f6a');
  roundRect(ctx, -20, -5, 40, 10, 2, '#fff6e0');
  line(ctx, 0, -5, 0, 5, '#d8c9a8', 2);
  ctx.restore();
}

function sunflower(ctx, x, y, r, centre) {
  line(ctx, x, y + r, x - 4, y + r + 52, '#3f7a38', 5);
  ellipse(ctx, x - 14, y + r + 30, 14, 6, '#4f8f42', -0.5);
  for (let p = 0; p < 12; p++) {
    const angle = (p / 12) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(angle) * r * 0.95, y + Math.sin(angle) * r * 0.95, r * 0.52, r * 0.26, '#f6c945', angle);
  }
  circle(ctx, x, y, r * 0.62, centre);
  const rand = seeded(Math.floor(x + y));
  for (let i = 0; i < 16; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * r * 0.45;
    circle(ctx, x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, 1.8, 'rgba(60,40,20,0.55)');
  }
}

function paintTable(ctx, alt) {
  // Chairs first, tucked either side.
  chair(ctx, 138, 452, 1);
  chair(ctx, 442, 452, -1);

  // Table with a checked cloth.
  ellipse(ctx, 290, 492, 168, 16, 'rgba(40,80,40,0.3)');
  roundRect(ctx, 196, 452, 10, 40, 3, '#7a5638');
  roundRect(ctx, 374, 452, 10, 40, 3, '#7a5638');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(158, 378);
  ctx.lineTo(422, 378);
  ctx.lineTo(404, 466);
  ctx.quadraticCurveTo(290, 484, 176, 466);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#fff6ec';
  ctx.fillRect(150, 370, 280, 120);
  ctx.fillStyle = 'rgba(232,106,122,0.4)';
  for (let x = 158; x < 430; x += 34) ctx.fillRect(x, 370, 17, 120);
  for (let y = 378; y < 490; y += 30) ctx.fillRect(150, y, 280, 15);
  ctx.restore();
  ellipse(ctx, 290, 378, 132, 17, '#fffaf0');
  ellipse(ctx, 290, 376, 132, 16, '#fff2e2');

  cakeStand(ctx, alt);
  teapot(ctx, alt);
  cupAndSaucer(ctx, 262, 384, '#7a9fd0');
  // The right-hand cup is simply not there in the altered panel.
  if (!alt('missing-cup')) cupAndSaucer(ctx, 402, 384, '#e86a7a');
  else ellipse(ctx, 402, 390, 20, 5, 'rgba(190,160,140,0.35)');

  // Vase of daisies and a plate of sandwiches.
  poly(ctx, [[352, 378], [358, 348], [372, 348], [378, 378]], '#6fb5a8');
  for (const [dx, dy] of [[-14, -34], [0, -44], [15, -32]]) {
    line(ctx, 365, 350, 365 + dx, 350 + dy, '#4f8f42', 2.4);
    for (let p = 0; p < 6; p++) {
      const angle = (p / 6) * Math.PI * 2;
      circle(ctx, 365 + dx + Math.cos(angle) * 5, 350 + dy + Math.sin(angle) * 5, 4, '#ffffff');
    }
    circle(ctx, 365 + dx, 350 + dy, 3.4, '#f6c945');
  }
  ellipse(ctx, 196, 392, 30, 8, '#ffffff');
  poly(ctx, [[178, 390], [196, 374], [214, 390]], '#f6e3ba');
  poly(ctx, [[182, 388], [196, 378], [210, 388]], '#a8d88a');
}

function chair(ctx, x, y, facing) {
  roundRect(ctx, x - 26, y - 78, 52, 12, 5, '#a87a4e');
  for (const dx of [-20, -7, 7, 20]) roundRect(ctx, x + dx - 3, y - 68, 6, 52, 3, '#96683f');
  roundRect(ctx, x - 28, y - 18, 56, 10, 4, '#b98a58');
  roundRect(ctx, x - 24, y - 8, 8, 40, 3, '#8a5f3a');
  roundRect(ctx, x + 16, y - 8, 8, 40, 3, '#8a5f3a');
  ellipse(ctx, x, y - 22, 24, 7, facing > 0 ? '#e8a7bb' : '#a7c8e8');
}

function cakeStand(ctx, alt) {
  // Three-tier cake on a stand; the crowning cherry is eaten when altered.
  line(ctx, 222, 378, 222, 356, '#b8c4cc', 5);
  ellipse(ctx, 222, 380, 30, 6, '#cfdae2');
  ellipse(ctx, 222, 356, 46, 9, '#e8f0f4');
  roundRect(ctx, 184, 326, 76, 30, 8, '#f6e3ba');
  roundRect(ctx, 184, 326, 76, 12, 6, '#f2a7bb');
  roundRect(ctx, 194, 302, 56, 26, 8, '#fff0d8');
  roundRect(ctx, 194, 302, 56, 11, 6, '#ffffff');
  for (const x of [200, 222, 244]) {
    circle(ctx, x, 340, 5, '#c94f6a');
    circle(ctx, x - 1.5, 338, 1.8, '#f2a7bb');
  }
  if (!alt('cake-cherry')) {
    circle(ctx, 222, 296, 7.5, '#c92a44');
    circle(ctx, 219.5, 293.5, 2.4, '#f28aa8');
    ctx.beginPath();
    ctx.arc(228, 288, 7, Math.PI * 0.9, Math.PI * 1.7);
    ctx.strokeStyle = '#4f7a38';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function teapot(ctx, alt) {
  const body = alt('teapot-colour') ? '#8fd0b8' : '#e86a7a';
  const shade = alt('teapot-colour') ? '#6fb59a' : '#c94f63';
  // Steam curls.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const dx of [-8, 6]) {
    ctx.beginPath();
    ctx.moveTo(316 + dx, 302);
    ctx.bezierCurveTo(308 + dx, 288, 324 + dx, 282, 316 + dx, 268);
    ctx.stroke();
  }
  ellipse(ctx, 316, 384, 40, 7, 'rgba(190,160,140,0.4)');
  ellipse(ctx, 316, 348, 40, 34, body);
  ellipse(ctx, 300, 336, 16, 20, 'rgba(255,255,255,0.3)');
  poly(ctx, [[282, 338], [254, 322], [250, 334], [280, 356]], shade);
  ctx.beginPath();
  ctx.arc(360, 346, 17, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.strokeStyle = shade;
  ctx.lineWidth = 7;
  ctx.stroke();
  ellipse(ctx, 316, 318, 19, 8, shade);
  circle(ctx, 316, 310, 6.5, '#f6c945');
  // Painted dots around the belly.
  for (const dx of [-24, -8, 8, 24]) circle(ctx, 316 + dx, 356, 3.6, 'rgba(255,255,255,0.85)');
}

function cupAndSaucer(ctx, x, y, colour) {
  ellipse(ctx, x, y + 8, 24, 6, '#ffffff');
  ellipse(ctx, x, y + 7, 17, 4, '#e8e2d2');
  poly(ctx, [[x - 15, y - 12], [x + 15, y - 12], [x + 11, y + 6], [x - 11, y + 6]], colour);
  ellipse(ctx, x, y - 12, 15, 4.5, '#8a5a3a');
  ctx.beginPath();
  ctx.arc(x + 18, y - 3, 7, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 20);
  ctx.bezierCurveTo(x - 9, y - 28, x + 2, y - 32, x - 3, y - 40);
  ctx.stroke();
}

function paintCat(ctx, alt) {
  // A ginger cat sitting in the flower bed, very pleased with itself.
  const x = 118;
  const y = 496;
  ellipse(ctx, x, y + 42, 46, 10, 'rgba(40,80,40,0.3)');
  // Tail curled round.
  ctx.beginPath();
  ctx.arc(x + 34, y + 30, 22, Math.PI * 0.1, Math.PI * 1.15);
  ctx.strokeStyle = '#e89a4a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 34, y + 30, 22, Math.PI * 0.95, Math.PI * 1.15);
  ctx.strokeStyle = '#c9742e';
  ctx.stroke();
  ellipse(ctx, x, y + 8, 34, 38, '#f0a856');
  ellipse(ctx, x, y + 20, 20, 26, '#fbe3c2');
  ellipse(ctx, x - 20, y + 42, 15, 8, '#f0a856');
  ellipse(ctx, x + 20, y + 42, 15, 8, '#f0a856');
  circle(ctx, x, y - 38, 27, '#f0a856');
  poly(ctx, [[x - 24, y - 52], [x - 20, y - 76], [x - 4, y - 60]], '#f0a856');
  poly(ctx, [[x + 24, y - 52], [x + 20, y - 76], [x + 4, y - 60]], '#f0a856');
  poly(ctx, [[x - 20, y - 56], [x - 18, y - 70], [x - 9, y - 59]], '#f2a7bb');
  poly(ctx, [[x + 20, y - 56], [x + 18, y - 70], [x + 9, y - 59]], '#f2a7bb');
  // Stripes.
  for (const dx of [-12, 0, 12]) line(ctx, x + dx, y - 62, x + dx, y - 52, '#c9742e', 3.4);
  // Closed, contented eyes and a small smile.
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const dx of [-11, 11]) {
    ctx.beginPath();
    ctx.arc(x + dx, y - 40, 5.5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  poly(ctx, [[x - 3.5, y - 30], [x + 3.5, y - 30], [x, y - 25]], '#e86a7a');
  ctx.beginPath();
  ctx.arc(x - 4, y - 24, 4.5, 0, Math.PI * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 4, y - 24, 4.5, Math.PI * 0.2, Math.PI);
  ctx.stroke();
  for (const side of [-1, 1]) {
    line(ctx, x + side * 16, y - 30, x + side * 30, y - 33, 'rgba(93,64,48,0.7)', 1.6);
    line(ctx, x + side * 16, y - 26, x + side * 30, y - 24, 'rgba(93,64,48,0.7)', 1.6);
  }
  // The bow by its ear — present in the original, gone when altered.
  if (!alt('cat-bow')) {
    poly(ctx, [[x + 18, y - 62], [x + 34, y - 72], [x + 34, y - 52]], '#e84a7a');
    poly(ctx, [[x + 18, y - 62], [x + 4, y - 72], [x + 4, y - 52]], '#f06a92');
    circle(ctx, x + 18, y - 62, 5, '#c92a5a');
  }
}
