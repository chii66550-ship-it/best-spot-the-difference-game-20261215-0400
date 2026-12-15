// paintKit.js — small canvas drawing primitives shared by the three scene painters.
// Everything in Twin Lanterns is drawn from shapes and gradients (no image files, no
// fonts beyond the system stack), so these helpers are the game's whole art toolbox:
// rounded shapes, soft glows, paper lanterns, gulls, stars and seeded scatter so a
// scene's freckles land in exactly the same place on both panels.

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

export function verticalGradient(ctx, y0, y1, stops) {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [offset, colour] of stops) gradient.addColorStop(offset, colour);
  return gradient;
}

export function glow(ctx, x, y, r, colour) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A paper lantern: ribbed oval body, caps, tassel, and a warm halo when lit. */
export function lantern(ctx, x, y, r, body, lit = true) {
  if (lit) glow(ctx, x, y, r * 2.6, 'rgba(255,190,90,0.35)');
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(120,40,20,0.28)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 1.5 + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.42, 'rgba(255,255,255,0.35)');
  ctx.restore();
  roundRect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, '#7a3b22');
  roundRect(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, 2, '#7a3b22');
  line(ctx, x, y + r + 4, x, y + r + 13, '#c94f30', 2.4);
  circle(ctx, x, y + r + 16, 3, '#e8a13a');
}

/** A gull in flight: two arcs and a dot of a body. */
export function gull(ctx, x, y, size, colour = 'rgba(40,36,60,0.85)') {
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(2, size * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - size * 0.52, y + size * 0.18, size * 0.55, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + size * 0.52, y + size * 0.18, size * 0.55, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

export function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Deterministic pseudo-random scatter: same seed, same freckles, both panels. */
export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function text(ctx, value, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
