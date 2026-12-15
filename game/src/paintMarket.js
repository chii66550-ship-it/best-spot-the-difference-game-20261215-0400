// paintMarket.js — paints scene 3, "Night Market", into a 580x580 panel.
// Same contract as the other painters: alt(id) false for the original (left)
// panel, true for each difference in the altered (right) panel. This is the
// busiest scene on purpose — the differences hide among a hundred lights.

import { circle, ellipse, glow, lantern, line, poly, roundRect, seeded, star, text, verticalGradient } from './paintKit.js';

export function paintMarket(ctx, alt) {
  paintNightSky(ctx, alt);
  paintRooftops(ctx);
  paintStalls(ctx, alt);
  paintCrowd(ctx, alt);
}

function paintNightSky(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 0, 580, [
    [0, '#141a3d'], [0.4, '#232a55'], [0.75, '#3a2f5c'], [1, '#2a2145'],
  ]);
  ctx.fillRect(0, 0, 580, 580);

  const rand = seeded(67);
  for (let i = 0; i < 110; i++) {
    const x = rand() * 580;
    const y = rand() * 250;
    circle(ctx, x, y, 0.7 + rand() * 1.5, `rgba(255,246,220,${0.3 + rand() * 0.7})`);
  }
  // The bright star beside the moon winks out in the altered panel.
  if (!alt('moon-star')) star(ctx, 486, 74, 9, '#ffeeb8');
  star(ctx, 96, 52, 6, '#ffeeb8');
  star(ctx, 330, 40, 5, '#fff6d8');

  // Crescent moon with a sleepy face.
  glow(ctx, 528, 66, 62, 'rgba(255,238,190,0.4)');
  circle(ctx, 528, 66, 30, '#f6e7bc');
  circle(ctx, 514, 56, 26, '#1a2048');
  circle(ctx, 540, 74, 3, '#8a7a5c');
  ctx.beginPath();
  ctx.arc(538, 84, 5, Math.PI * 0.1, Math.PI * 0.8);
  ctx.strokeStyle = '#8a7a5c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Strings of lanterns sagging across the street.
  lanternString(ctx, [-10, 84], [290, 168], [590, 70], 9, alt, 2);
  lanternString(ctx, [-10, 150], [290, 222], [590, 138], 11, alt, -1);
}

function lanternString(ctx, from, control, to, count, alt, diffIndex) {
  ctx.strokeStyle = 'rgba(16,14,36,0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.quadraticCurveTo(control[0], control[1], to[0], to[1]);
  ctx.stroke();
  const colours = ['#e86a4a', '#e8a13a', '#e84a7a', '#f2c14e', '#d95f43'];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * control[0] + t * t * to[0];
    const y = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * control[1] + t * t * to[1];
    line(ctx, x, y, x, y + 8, 'rgba(16,14,36,0.85)', 2);
    // One lantern on the top string turns teal in the altered panel.
    const colour = i === diffIndex && alt('string-lantern') ? '#2e9e8f' : colours[i % colours.length];
    lantern(ctx, x, y + 24, 13, colour);
  }
}

function paintRooftops(ctx) {
  // Rooftop silhouettes with lit windows behind the stalls.
  const buildings = [
    [0, 196, 120, 210, '#1d2347'], [104, 168, 130, 238, '#232a55'],
    [356, 176, 118, 230, '#1d2347'], [462, 204, 118, 202, '#252c58'],
  ];
  const rand = seeded(71);
  for (const [x, y, w, h, colour] of buildings) {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
    poly(ctx, [[x - 6, y + 4], [x + w / 2, y - 30], [x + w + 6, y + 4]], '#161c3d');
    for (let wy = y + 22; wy < y + h - 24; wy += 34) {
      for (let wx = x + 14; wx < x + w - 18; wx += 30) {
        const lit = rand() < 0.62;
        roundRect(ctx, wx, wy, 15, 20, 2, lit ? '#ffd97a' : '#2e3866');
        if (lit) glow(ctx, wx + 7, wy + 10, 16, 'rgba(255,210,120,0.3)');
      }
    }
  }
  // A cat silhouette asleep on the left roof.
  ellipse(ctx, 64, 160, 22, 10, '#10142e');
  circle(ctx, 84, 154, 9, '#10142e');
  poly(ctx, [[78, 148], [80, 138], [86, 146]], '#10142e');
  poly(ctx, [[86, 146], [92, 138], [93, 149]], '#10142e');
  ctx.beginPath();
  ctx.arc(44, 158, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.strokeStyle = '#10142e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  text(ctx, 'z', 102, 138, '700 15px Georgia, serif', 'rgba(220,226,255,0.8)');
  text(ctx, 'z', 112, 126, '700 11px Georgia, serif', 'rgba(220,226,255,0.6)');
}

function stall(ctx, x, w, awningA, awningB, counter) {
  // Posts, striped awning with a scalloped edge, counter and hanging bulbs.
  roundRect(ctx, x + 4, 268, 8, 196, 3, '#4a3628');
  roundRect(ctx, x + w - 12, 268, 8, 196, 3, '#4a3628');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 10, 282);
  ctx.lineTo(x + 16, 226);
  ctx.lineTo(x + w - 16, 226);
  ctx.lineTo(x + w + 10, 282);
  ctx.closePath();
  ctx.clip();
  const stripeW = (w + 20) / 8;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.fillRect(x - 10 + i * stripeW, 220, stripeW, 70);
  }
  ctx.fillStyle = 'rgba(20,16,50,0.22)';
  ctx.fillRect(x - 10, 262, w + 20, 28);
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const cx = x - 10 + (i + 0.5) * ((w + 20) / 8);
    ctx.beginPath();
    ctx.arc(cx, 282, (w + 20) / 16, 0, Math.PI);
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.fill();
  }
  // Warm interior glow and counter.
  const interior = verticalGradient(ctx, 290, 470, [[0, 'rgba(255,190,100,0.34)'], [1, 'rgba(255,150,80,0.1)']]);
  ctx.fillStyle = interior;
  ctx.fillRect(x + 10, 290, w - 20, 176);
  roundRect(ctx, x - 4, 428, w + 8, 16, 4, counter);
  roundRect(ctx, x + 2, 444, w - 4, 34, 3, '#5d4430');
  for (let i = 0; i < 5; i++) {
    const bx = x + 22 + i * ((w - 44) / 4);
    line(ctx, bx, 292, bx, 304, 'rgba(16,14,36,0.8)', 1.8);
    circle(ctx, bx, 309, 5, '#ffe2a0');
    glow(ctx, bx, 309, 17, 'rgba(255,210,120,0.45)');
  }
}

function paintStalls(ctx, alt) {
  // Left stall: pickles and jars. One jar is missing when altered.
  stall(ctx, 18, 168, '#2e9e8f', '#f2ead8', '#7a5638');
  sign(ctx, 102, 330, 'PICKLES', '#2e6f63');
  const jar = (x, y, fill) => {
    roundRect(ctx, x - 11, y - 26, 22, 30, 6, 'rgba(220,238,240,0.85)');
    roundRect(ctx, x - 8, y - 18, 16, 20, 5, fill);
    roundRect(ctx, x - 9, y - 31, 18, 7, 2, '#c94f42');
    ellipse(ctx, x - 4, y - 8, 3, 9, 'rgba(255,255,255,0.55)');
  };
  jar(48, 428, '#7ab648');
  if (!alt('missing-jar')) jar(104, 428, '#e88a4a');
  jar(152, 428, '#c94f6a');
  jar(76, 392, '#e8c14a');
  jar(128, 392, '#7ab648');
  roundRect(ctx, 34, 396, 138, 6, 3, '#6b4a30');

  // Centre stall: hot tea under a red awning; one stripe and the sign change.
  stall(ctx, 202, 180, alt('awning-stripe') ? '#e8a13a' : '#c94f42', '#f6ecd4', '#7a5638');
  sign(ctx, 292, 330, alt('tea-sign') ? 'HOT PEA' : 'HOT TEA', '#8c3430');
  // Steaming pots and cups on the counter.
  for (const px of [244, 292, 340]) {
    ellipse(ctx, px, 414, 24, 16, '#8a94a8');
    ellipse(ctx, px, 402, 24, 8, '#aeb8c8');
    ellipse(ctx, px, 401, 17, 5.5, '#6b4a30');
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px - 5, 392);
    ctx.bezierCurveTo(px - 12, 378, px + 4, 372, px - 4, 358);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px + 7, 392);
    ctx.bezierCurveTo(px + 1, 380, px + 13, 374, px + 7, 362);
    ctx.stroke();
  }
  for (const cx of [222, 266, 318, 362]) {
    poly(ctx, [[cx - 8, 420], [cx + 8, 420], [cx + 6, 430], [cx - 6, 430]], '#f2ead8');
  }

  // Right stall: grilled fish, with a hanging fish sign that flips.
  stall(ctx, 398, 166, '#3f6fb5', '#f2ead8', '#7a5638');
  sign(ctx, 456, 330, 'GRILL', '#2e4a78');
  // Grill with skewers and embers.
  roundRect(ctx, 420, 404, 122, 26, 5, '#3a3f52');
  const rand = seeded(83);
  for (let i = 0; i < 26; i++) {
    circle(ctx, 428 + rand() * 106, 410 + rand() * 14, 2.4, rand() < 0.5 ? '#e86a3a' : '#f2a13a');
  }
  for (let i = 0; i < 5; i++) {
    const sx = 438 + i * 24;
    line(ctx, sx, 430, sx + 8, 384, '#c9a86a', 2.6);
    ellipse(ctx, sx + 6, 392, 8, 12, i % 2 ? '#e8a13a' : '#d97a4a', 0.35);
    ellipse(ctx, sx + 4, 404, 7, 10, '#c94f42', 0.35);
  }
  glow(ctx, 481, 412, 52, 'rgba(255,150,70,0.35)');
  hangingFish(ctx, alt);
}

function sign(ctx, x, y, label, board) {
  line(ctx, x - 34, y - 34, x - 30, y - 16, 'rgba(16,14,36,0.85)', 2);
  line(ctx, x + 34, y - 34, x + 30, y - 16, 'rgba(16,14,36,0.85)', 2);
  roundRect(ctx, x - 52, y - 17, 104, 34, 7, board);
  roundRect(ctx, x - 52, y - 17, 104, 34, 7, 'rgba(255,255,255,0)');
  ctx.strokeStyle = '#f6d98a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 47, y - 12, 94, 24, 5);
  ctx.stroke();
  text(ctx, label, x, y + 1, '700 19px Georgia, "Times New Roman", serif', '#ffe9b0');
}

function hangingFish(ctx, alt) {
  // A wooden fish hanging by the grill stall; it faces the other way when altered.
  const x = 538;
  const y = 322;
  const flip = alt('fish-sign') ? -1 : 1;
  line(ctx, x, 282, x, y - 16, 'rgba(16,14,36,0.85)', 2.2);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ellipse(ctx, 0, 0, 30, 14, '#e8a13a');
  poly(ctx, [[26, 0], [44, -14], [44, 14]], '#d97a2e');
  ellipse(ctx, -6, -12, 12, 6, '#d97a2e', -0.4);
  circle(ctx, -18, -3, 3.6, '#2a2145');
  ctx.beginPath();
  ctx.arc(2, 0, 12, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.strokeStyle = 'rgba(140,80,30,0.7)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

function paintCrowd(ctx, alt) {
  // Street and the crowd's silhouettes, backs to us, lanterns in hand.
  ctx.fillStyle = verticalGradient(ctx, 470, 580, [[0, '#241c42'], [1, '#171233']]);
  ctx.fillRect(0, 470, 580, 110);
  const rand = seeded(97);
  for (let i = 0; i < 40; i++) {
    ellipse(ctx, rand() * 580, 486 + rand() * 88, 16 + rand() * 26, 4.5, 'rgba(255,200,130,0.06)');
  }

  person(ctx, 66, 548, 1.06, '#1c1740', '#e86a7a');
  person(ctx, 150, 560, 0.92, '#221a4a', null);
  person(ctx, 238, 544, 1.12, '#191238', '#f2c14e');
  person(ctx, 330, 562, 0.95, '#201848', null);
  // The umbrella over the right-hand pair changes colour when altered.
  umbrella(ctx, 424, 512, alt('umbrella') ? '#2e9e8f' : '#c94f6a');
  person(ctx, 404, 556, 1.0, '#1c1740', null);
  person(ctx, 448, 560, 0.9, '#241c4e', '#8fd0c2');
  person(ctx, 532, 546, 1.08, '#191238', '#f28a6a');
}

function person(ctx, x, baseY, scale, body, lanternColour) {
  ellipse(ctx, x, baseY + 4, 26 * scale, 6, 'rgba(0,0,0,0.4)');
  poly(ctx, [
    [x - 20 * scale, baseY], [x - 13 * scale, baseY - 62 * scale],
    [x + 13 * scale, baseY - 62 * scale], [x + 20 * scale, baseY],
  ], body);
  circle(ctx, x, baseY - 76 * scale, 14 * scale, body);
  ellipse(ctx, x, baseY - 86 * scale, 17 * scale, 6 * scale, body);
  if (lanternColour) {
    line(ctx, x + 14 * scale, baseY - 52 * scale, x + 30 * scale, baseY - 38 * scale, body, 7 * scale);
    lantern(ctx, x + 34 * scale, baseY - 24 * scale, 10 * scale, lanternColour);
  }
}

function umbrella(ctx, x, y, colour) {
  line(ctx, x, y + 6, x, y + 52, '#10142e', 3.4);
  ctx.beginPath();
  ctx.arc(x, y + 8, 52, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y + 8, 52, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (const dx of [-38, -13, 13, 38]) ctx.fillRect(x + dx - 6, y - 46, 12, 56);
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const cx = x - 52 + (i + 0.5) * (104 / 6);
    ctx.beginPath();
    ctx.arc(cx, y + 8, 104 / 12, 0, Math.PI);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  circle(ctx, x, y - 46, 4, '#f6d98a');
}
