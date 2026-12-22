// props.js — small drawing tools and the objects themselves: rounded
// panels, wood, brass, the keys and tools you carry, book spines, gulls.
// room.js composes these into the one frame; ui.js reuses the icons so
// what you pick up looks like what sits in your inventory.

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, r, fill, stroke) {
  rr(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export function gradient(ctx, x, y, w, h, stops, vertical) {
  const g = vertical === false
    ? ctx.createLinearGradient(x, y, x + w, y)
    : ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// Deterministic jitter so grain, rain and dust hold still between frames
// instead of boiling. Same seed, same speckle, every frame.
export function seeded(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function wood(ctx, x, y, w, h, base, dark, seed) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(seed || 7);
  ctx.strokeStyle = dark;
  for (let i = 0; i < Math.max(3, h / 9); i++) {
    const gy = y + 4 + rnd() * (h - 8);
    ctx.globalAlpha = 0.16 + rnd() * 0.2;
    ctx.lineWidth = 1 + rnd() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 2, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + rnd() * 4 - 2, x + w * 0.7, gy + rnd() * 4 - 2, x + w - 2, gy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function brassPlate(ctx, x, y, w, h, r) {
  panel(ctx, x, y, w, h, r || 5,
    gradient(ctx, x, y, w, h, [[0, '#e8c87e'], [0.45, '#b98f3e'], [1, '#8a6524']]),
    'rgba(46,32,8,0.85)');
  ctx.fillStyle = 'rgba(255,244,200,0.5)';
  ctx.fillRect(x + 3, y + 2, w - 6, 2);
  for (const [sx, sy] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#6d4f16';
    ctx.fill();
  }
}

// A key drawn lying diagonally. scale ~1 fits a 64px inventory slot.
export function drawKey(ctx, cx, cy, scale, metal, dark) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.6);
  ctx.scale(scale, scale);
  ctx.strokeStyle = metal;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-16, 0, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-16, 0, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = metal;
  ctx.fillRect(-7, -3, 34, 6);
  ctx.fillRect(17, 3, 5, 9);
  ctx.fillRect(25, 3, 5, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(-7, -3, 34, 2);
  ctx.restore();
}

export function drawNoteIcon(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);
  ctx.scale(scale, scale);
  panel(ctx, -17, -22, 34, 44, 3, '#e9dcbc', 'rgba(90,70,35,0.8)');
  ctx.fillStyle = 'rgba(120,90,40,0.25)';
  ctx.beginPath();
  ctx.moveTo(17, -22);
  ctx.lineTo(17, -10);
  ctx.lineTo(5, -22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(74,58,32,0.75)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const w = i === 4 ? 14 : 24 - (i % 2) * 5;
    ctx.beginPath();
    ctx.moveTo(-12, -12 + i * 7);
    ctx.lineTo(-12 + w, -12 + i * 7);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScrewdriverIcon(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.7);
  ctx.scale(scale, scale);
  panel(ctx, -7, -26, 14, 26, 6,
    gradient(ctx, -7, -26, 14, 26, [[0, '#a83c2e'], [1, '#6e2118']], false),
    'rgba(40,10,6,0.8)');
  ctx.fillStyle = 'rgba(255,210,180,0.35)';
  ctx.fillRect(-5, -24, 3, 22);
  ctx.fillStyle = '#c9ced4';
  ctx.fillRect(-2.5, 0, 5, 22);
  ctx.fillStyle = '#8d949c';
  ctx.beginPath();
  ctx.moveTo(-2.5, 22);
  ctx.lineTo(2.5, 22);
  ctx.lineTo(1.4, 28);
  ctx.lineTo(-1.4, 28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawItemIcon(ctx, item, cx, cy, scale) {
  if (item === 'brassKey') drawKey(ctx, cx, cy, scale, '#e0b95c', '#7a5a16');
  else if (item === 'ironKey') drawKey(ctx, cx, cy, scale * 1.12, '#9aa3ab', '#454c53');
  else if (item === 'note') drawNoteIcon(ctx, cx, cy, scale);
  else if (item === 'screwdriver') drawScrewdriverIcon(ctx, cx, cy, scale);
}

// One gull, asleep on a rail: body, folded wing, head tucked, tail flick.
// Three of these sit outside the window — count them for the chain dial.
export function drawGull(ctx, x, y, scale, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((flip ? -1 : 1) * scale, scale);
  ctx.fillStyle = '#d7dde2';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 10, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#aeb9c2';
  ctx.beginPath();
  ctx.ellipse(-3, -2, 13, 6.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eef2f5';
  ctx.beginPath();
  ctx.arc(14, -8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0a83c';
  ctx.beginPath();
  ctx.moveTo(20, -8);
  ctx.lineTo(29, -6);
  ctx.lineTo(20, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#33414c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(15, -9, 2.6, 0.2, Math.PI - 0.4);
  ctx.stroke();
  ctx.fillStyle = '#8d9aa5';
  ctx.beginPath();
  ctx.moveTo(-15, -2);
  ctx.lineTo(-27, -7);
  ctx.lineTo(-24, 1);
  ctx.lineTo(-15, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const BOOK_COLORS = ['#7a3b2e', '#2e5a54', '#8a6524', '#3c4a6b', '#5d3a5e', '#71563a', '#274156', '#83392f'];

// A shelf of cloth-bound tide tables and chart folios. A few spines carry
// gilt bands; one leans. Deterministic so the shelf never reshuffles.
export function drawBooks(ctx, x, y, w, h, seed) {
  const rnd = seeded(seed);
  let bx = x;
  while (bx < x + w - 12) {
    const bw = 13 + rnd() * 13;
    const bh = h * (0.78 + rnd() * 0.22);
    const color = BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
    ctx.fillStyle = color;
    ctx.fillRect(bx, y + h - bh, bw - 2, bh);
    ctx.fillStyle = 'rgba(255,235,190,0.16)';
    ctx.fillRect(bx, y + h - bh, 3, bh);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(bx + bw - 5, y + h - bh, 3, bh);
    if (rnd() > 0.45) {
      ctx.fillStyle = 'rgba(232,200,126,0.85)';
      ctx.fillRect(bx + 2, y + h - bh + 8, bw - 6, 2);
      ctx.fillRect(bx + 2, y + h - 14, bw - 6, 2);
    }
    bx += bw;
  }
}

export function drawCandle(ctx, x, y, t) {
  const flicker = Math.sin(t * 11) * 0.5 + Math.sin(t * 23 + 1.7) * 0.5;
  const glow = ctx.createRadialGradient(x, y - 26, 4, x, y - 26, 150);
  glow.addColorStop(0, 'rgba(255,196,96,0.34)');
  glow.addColorStop(0.5, 'rgba(255,166,66,0.12)');
  glow.addColorStop(1, 'rgba(255,166,66,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 150, y - 176, 300, 300);
  // brass dish and wax
  ctx.fillStyle = '#8a6524';
  ctx.beginPath();
  ctx.ellipse(x, y, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  panel(ctx, x - 7, y - 34, 14, 34, 3,
    gradient(ctx, x - 7, y - 34, 14, 34, [[0, '#f3e6c8'], [1, '#cdb488']], false), null);
  ctx.fillStyle = '#e8d9b4';
  ctx.beginPath();
  ctx.ellipse(x - 4, y - 20, 3, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // flame, leaning with the draught
  ctx.save();
  ctx.translate(x + flicker * 1.6, y - 34);
  ctx.rotate(flicker * 0.08);
  const flame = ctx.createRadialGradient(0, -8, 1, 0, -8, 16);
  flame.addColorStop(0, '#fff6d8');
  flame.addColorStop(0.4, '#ffc85e');
  flame.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(0, -24 - flicker * 2);
  ctx.bezierCurveTo(7, -12, 6, -2, 0, 0);
  ctx.bezierCurveTo(-6, -2, -7, -12, 0, -24 - flicker * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPlant(ctx, x, y, t) {
  ctx.fillStyle = '#7a4630';
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 44);
  ctx.lineTo(x + 24, y - 44);
  ctx.lineTo(x + 17, y);
  ctx.lineTo(x - 17, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#93573a';
  ctx.fillRect(x - 27, y - 54, 54, 12);
  const rnd = seeded(41);
  for (let i = 0; i < 11; i++) {
    const angle = -Math.PI / 2 + (rnd() - 0.5) * 1.7 + Math.sin(t * 0.8 + i) * 0.02;
    const len = 52 + rnd() * 58;
    const ex = x + Math.cos(angle) * len;
    const ey = y - 50 + Math.sin(angle) * len;
    ctx.strokeStyle = i % 2 ? '#2f6b4a' : '#3d8560';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - 50);
    ctx.quadraticCurveTo(x + Math.cos(angle) * len * 0.5, y - 50 + Math.sin(angle) * len * 0.7, ex, ey);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#357a54' : '#49976c';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 13, 6, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = 'butt';
}
