// room.js — the one frame: a harbour keeper's chart room in a storm,
// drawn entirely in canvas. Everything the puzzle needs is in plain
// sight here — the plaque year, the tide gauge, the stopped clock and
// the three gulls on the rail — composed so the door and its three
// locks catch the eye second, after the window.

import { rr, panel, gradient, seeded, wood, brassPlate, drawBooks, drawCandle, drawPlant, drawGull, drawKey } from './props.js';
import { hotspotById } from './input.js';
import { has } from './state.js';

const WALL_TOP = 56;
const FLOOR_Y = 545;
const ROOM_BOTTOM = 648;

export function drawRoom(ctx, state, t, now) {
  drawWalls(ctx);
  drawFloor(ctx);
  drawRug(ctx, state);
  drawWindow(ctx, t);
  drawPlaque(ctx);
  drawBookshelf(ctx);
  drawChart(ctx, state);
  drawClock(ctx);
  drawTideGauge(ctx);
  drawDoor(ctx, state, t);
  drawDesk(ctx, state, t);
  drawChair(ctx);
  drawPlant(ctx, 1172, 560, t);
  drawDust(ctx, t);
  drawHover(ctx, state, t);
  drawFlash(ctx, state, now);
  drawVignette(ctx);
}

function drawWalls(ctx) {
  ctx.fillStyle = gradient(ctx, 0, WALL_TOP, 0, FLOOR_Y - WALL_TOP,
    [[0, '#2b4a4c'], [0.55, '#23403f'], [1, '#1b3333']]);
  ctx.fillRect(0, WALL_TOP, 1280, FLOOR_Y - WALL_TOP);
  // Faded diamond wallpaper, catching candlelight unevenly.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, WALL_TOP, 1280, FLOOR_Y - WALL_TOP);
  ctx.clip();
  ctx.strokeStyle = 'rgba(214,190,130,0.07)';
  ctx.lineWidth = 1;
  for (let x = -400; x < 1400; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, WALL_TOP);
    ctx.lineTo(x + 300, FLOOR_Y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 300, WALL_TOP);
    ctx.lineTo(x, FLOOR_Y);
    ctx.stroke();
  }
  const warm = ctx.createRadialGradient(430, 400, 60, 430, 400, 720);
  warm.addColorStop(0, 'rgba(255,190,100,0.14)');
  warm.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, WALL_TOP, 1280, FLOOR_Y - WALL_TOP);
  ctx.restore();
  // Picture rail and wainscot.
  ctx.fillStyle = '#14282a';
  ctx.fillRect(0, WALL_TOP, 1280, 10);
  ctx.fillStyle = 'rgba(232,200,126,0.35)';
  ctx.fillRect(0, WALL_TOP + 10, 1280, 2);
  wood(ctx, 0, 468, 1280, FLOOR_Y - 468, '#3a2c1e', '#241a10', 31);
  ctx.fillStyle = '#4c3a26';
  ctx.fillRect(0, 468, 1280, 7);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = 60; x < 1280; x += 150) {
    ctx.strokeRect(x, 486, 112, 44);
  }
  // Side walls fall into shadow so the frame feels like a room, not a set.
  const left = gradient(ctx, 0, 0, 150, 0, [[0, 'rgba(3,10,12,0.55)'], [1, 'rgba(3,10,12,0)']], false);
  ctx.fillStyle = left;
  ctx.fillRect(0, WALL_TOP, 150, ROOM_BOTTOM - WALL_TOP);
  const right = gradient(ctx, 1130, 0, 150, 0, [[0, 'rgba(3,10,12,0)'], [1, 'rgba(3,10,12,0.55)']], false);
  ctx.fillStyle = right;
  ctx.fillRect(1130, WALL_TOP, 150, ROOM_BOTTOM - WALL_TOP);
}

function drawFloor(ctx) {
  ctx.fillStyle = gradient(ctx, 0, FLOOR_Y, 0, ROOM_BOTTOM - FLOOR_Y,
    [[0, '#4a3826'], [1, '#2c2013']]);
  ctx.fillRect(0, FLOOR_Y, 1280, ROOM_BOTTOM - FLOOR_Y);
  const rnd = seeded(97);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = FLOOR_Y + 12 + i * 22;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 1280;
    const y = FLOOR_Y + rnd() * (ROOM_BOTTOM - FLOOR_Y - 14);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 30 + rnd() * 90, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,205,130,0.06)';
  ctx.beginPath();
  ctx.ellipse(520, 600, 380, 46, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRug(ctx, state) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(462, 558);
  ctx.lineTo(838, 558);
  ctx.lineTo(892, 642);
  ctx.lineTo(408, 642);
  ctx.closePath();
  ctx.fillStyle = gradient(ctx, 0, 558, 0, 84, [[0, '#6e2f2c'], [1, '#4c1f22']]);
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(232,200,126,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(452, 566, 396, 68);
  ctx.strokeStyle = 'rgba(120,180,170,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(468, 574, 364, 52);
  ctx.fillStyle = 'rgba(232,200,126,0.55)';
  for (let i = 0; i < 7; i++) {
    const cx = 510 + i * 48;
    ctx.save();
    ctx.translate(cx, 600);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
  }
  ctx.restore();
  if (state.rugLifted) {
    // The near-left corner stays folded back where you found the key.
    ctx.beginPath();
    ctx.moveTo(408, 642);
    ctx.lineTo(520, 642);
    ctx.lineTo(470, 584);
    ctx.closePath();
    ctx.fillStyle = '#7d3a34';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,200,126,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(408, 642);
    ctx.lineTo(470, 584);
    ctx.lineTo(438, 642);
    ctx.closePath();
    ctx.fillStyle = '#2c2013';
    ctx.fill();
    if (!has(state, 'brassKey')) drawKey(ctx, 452, 626, 0.8, '#e0b95c', '#7a5a16');
  } else {
    // A corner that sits a fraction too high, and a glint beneath it.
    ctx.beginPath();
    ctx.moveTo(408, 642);
    ctx.lineTo(486, 642);
    ctx.lineTo(448, 600);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,220,150,0.10)';
    ctx.fill();
    ctx.fillStyle = '#ffd977';
    ctx.beginPath();
    ctx.arc(440, 632, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWindow(ctx, t) {
  const x = 372, y = 116, w = 188, h = 306;
  // Arched frame.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  // Storm sky and sea.
  ctx.fillStyle = gradient(ctx, x, y, w, h,
    [[0, '#0d2438'], [0.55, '#173d52'], [0.78, '#1d4d5c'], [1, '#123a44']]);
  ctx.fillRect(x, y, w, h);
  // Moon behind torn cloud.
  const moonGlow = ctx.createRadialGradient(x + 138, y + 58, 4, x + 138, y + 58, 62);
  moonGlow.addColorStop(0, 'rgba(230,240,245,0.5)');
  moonGlow.addColorStop(1, 'rgba(230,240,245,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(x + 70, y - 6, 140, 140);
  ctx.fillStyle = '#e8eef0';
  ctx.beginPath();
  ctx.arc(x + 138, y + 58, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,180,190,0.5)';
  ctx.beginPath();
  ctx.arc(x + 132, y + 52, 4, 0, Math.PI * 2);
  ctx.arc(x + 144, y + 64, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(16,34,48,0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = x + 30 + i * 46 + Math.sin(t * 0.14 + i * 2) * 9;
    ctx.beginPath();
    ctx.ellipse(cx, y + 42 + (i % 2) * 26, 42, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The light itself, far off, sweeping the water.
  const lx = x + 38, ly = y + 196;
  ctx.fillStyle = '#0a1a24';
  ctx.beginPath();
  ctx.moveTo(lx - 26, y + 238);
  ctx.lineTo(lx + 30, y + 238);
  ctx.lineTo(lx + 16, y + 214);
  ctx.lineTo(lx - 12, y + 214);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(lx - 8, y + 216);
  ctx.lineTo(lx + 8, y + 216);
  ctx.lineTo(lx + 5, ly);
  ctx.lineTo(lx - 5, ly);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a3b30';
  ctx.fillRect(lx - 7, y + 202, 14, 7);
  const beamAngle = Math.sin(t * 0.35) * 0.5;
  ctx.save();
  ctx.translate(lx, ly - 4);
  ctx.rotate(beamAngle);
  const beam = gradient(ctx, 0, 0, 190, 0,
    [[0, 'rgba(255,236,170,0.5)'], [1, 'rgba(255,236,170,0)']], false);
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(190, -26);
  ctx.lineTo(190, 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(lx, ly - 4, 5, 0, Math.PI * 2);
  ctx.fill();
  // Sea with whitecaps.
  ctx.fillStyle = '#14404e';
  ctx.fillRect(x, y + 238, w, h - 238);
  const rnd = seeded(53);
  ctx.strokeStyle = 'rgba(210,235,240,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const wy = y + 246 + rnd() * 52;
    const wx = x + rnd() * (w - 40) + Math.sin(t * 1.3 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 12, wy - 4, wx + 26, wy);
    ctx.stroke();
  }
  // Rain, slanting.
  ctx.strokeStyle = 'rgba(190,220,235,0.4)';
  ctx.lineWidth = 1.4;
  const rain = seeded(71);
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const rx = x + rain() * w;
    const ry = y + ((rain() * h + t * 340) % h);
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 15);
  }
  ctx.stroke();
  // The rail, and three gulls asleep on it through the storm.
  ctx.fillStyle = '#10262e';
  ctx.fillRect(x, y + 272, w, 7);
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 12 + i * 34, y + 272, 5, 34);
  drawGull(ctx, x + 44, y + 260, 0.92, false);
  drawGull(ctx, x + 98, y + 258, 1.02, true);
  drawGull(ctx, x + 150, y + 261, 0.88, false);
  ctx.restore();
  // Frame and mullions over the glass.
  ctx.strokeStyle = '#3d2c1a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 150);
  ctx.lineTo(x + w - 4, y + 150);
  ctx.stroke();
  ctx.fillStyle = 'rgba(200,230,240,0.07)';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h);
  ctx.lineTo(x + 84, y + 40);
  ctx.lineTo(x + 118, y + 40);
  ctx.lineTo(x + 58, y + h);
  ctx.closePath();
  ctx.fill();
  wood(ctx, x - 12, y + h, w + 24, 14, '#4c3a26', '#2c2013', 19);
}

function drawPlaque(ctx) {
  brassPlate(ctx, 366, 64, 208, 42, 6);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3a2a0c';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('T I D E G L A S S   L I G H T', 470, 82);
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('EST · 1874', 470, 101);
  ctx.textAlign = 'left';
}

function drawBookshelf(ctx) {
  const x = 164, y = 136, w = 160, h = 388;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 8, y + 10, w, h);
  wood(ctx, x, y, w, h, '#43301e', '#2a1d10', 23);
  panel(ctx, x + 10, y + 12, w - 20, h - 24, 3, '#241809', null);
  const shelfYs = [y + 104, y + 196, y + 288, y + 380];
  drawBooks(ctx, x + 16, y + 26, w - 32, 76, 11);
  drawBooks(ctx, x + 16, y + 118, w - 70, 76, 29);
  // Hourglass and a green bottle share the second shelf.
  ctx.strokeStyle = '#c8a24e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 112, y + 138);
  ctx.lineTo(x + 134, y + 138);
  ctx.lineTo(x + 116, y + 164);
  ctx.lineTo(x + 130, y + 164);
  ctx.closePath();
  ctx.moveTo(x + 112, y + 190);
  ctx.lineTo(x + 134, y + 190);
  ctx.lineTo(x + 116, y + 164);
  ctx.lineTo(x + 130, y + 164);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#e8c87e';
  ctx.beginPath();
  ctx.moveTo(x + 118, y + 186);
  ctx.lineTo(x + 128, y + 186);
  ctx.lineTo(x + 123, y + 168);
  ctx.closePath();
  ctx.fill();
  drawBooks(ctx, x + 16, y + 210, w - 32, 76, 47);
  drawBooks(ctx, x + 16, y + 302, w - 62, 76, 59);
  // Rolled charts in a crock on the bottom shelf.
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(x + 104, y + 338, 36, 40);
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(x + 112 + i * 10, y + 340);
    ctx.rotate(-0.16 + i * 0.15);
    panel(ctx, -4, -42, 8, 44, 3, '#e3d3ac', 'rgba(90,70,35,0.7)');
    ctx.restore();
  }
  for (const sy of shelfYs) {
    wood(ctx, x + 8, sy, w - 16, 9, '#543d24', '#332412', sy);
  }
  ctx.strokeStyle = 'rgba(232,200,126,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
}

function drawChart(ctx, state) {
  const x = 588, y = 124, w = 156, h = 176;
  if (state.chartOpen) {
    // The niche behind: dark, one hook, the iron key if still there.
    panel(ctx, x + 6, y + 6, w - 12, h - 12, 3, '#120d08', 'rgba(0,0,0,0.8)');
    ctx.strokeStyle = '#8a6524';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 44, y + 44, 7, Math.PI, Math.PI * 2.4);
    ctx.stroke();
    if (!has(state, 'ironKey')) {
      drawKey(ctx, x + 46, y + 86, 1.25, '#9aa3ab', '#454c53');
      ctx.fillStyle = 'rgba(255,233,168,0.9)';
      ctx.beginPath();
      ctx.arc(x + 66, y + 66, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(220,200,160,0.5)';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('empty hook', x + 18, y + 96);
    }
  }
  ctx.save();
  if (state.chartOpen) {
    ctx.translate(x, y);
    ctx.rotate(0.16);
    ctx.translate(-x + 34, -y + 8);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 7, y + 9, w, h);
  wood(ctx, x, y, w, h, '#4c3a26', '#2c2013', 37);
  panel(ctx, x + 10, y + 10, w - 20, h - 20, 2,
    gradient(ctx, x, y, w, h, [[0, '#16324a'], [1, '#0e2438']]), 'rgba(232,200,126,0.5)');
  // Constellation: a gull, if you squint — the keeper drew it that way.
  const stars = [[30, 46], [52, 34], [74, 44], [96, 30], [116, 48], [88, 66], [64, 78], [42, 70]];
  ctx.strokeStyle = 'rgba(190,220,240,0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  stars.forEach(([sx, sy], i) => {
    if (i === 0) ctx.moveTo(x + sx, y + sy);
    else ctx.lineTo(x + sx, y + sy);
  });
  ctx.stroke();
  for (const [sx, sy] of stars) {
    ctx.fillStyle = '#ffeeb8';
    ctx.beginPath();
    ctx.arc(x + sx, y + sy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const rnd = seeded(83);
  ctx.fillStyle = 'rgba(230,240,250,0.7)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(x + 14 + rnd() * (w - 28), y + 14 + rnd() * 96, 1.6, 1.6);
  }
  // Compass rose and title.
  ctx.save();
  ctx.translate(x + w - 36, y + h - 44);
  ctx.strokeStyle = 'rgba(232,200,126,0.9)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, i % 2 ? -13 : -20);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#e8c87e';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NORTHERN TIDES', x + w / 2 - 8, y + h - 24);
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = 'rgba(220,230,240,0.75)';
  ctx.fillText('winter stars, fair warning', x + w / 2 - 8, y + h - 40);
  ctx.textAlign = 'left';
  // Frame screws — newer than the wood, as the note says.
  for (const [sx, sy] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = state.chartOpen ? '#5a4630' : '#cfd6dc';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,20,0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx - 2.4, sy);
    ctx.lineTo(sx + 2.4, sy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawClock(ctx) {
  const x = 758, y = 114, w = 84, h = 232;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 6, y + 8, w, h);
  wood(ctx, x, y, w, h, '#43301e', '#2a1d10', 43);
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 52, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#5d4630';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 52, 34, 0, Math.PI * 2);
  ctx.fillStyle = gradient(ctx, x, y + 18, w, 68, [[0, '#f0e4c4'], [1, '#d9c69a']]);
  ctx.fill();
  ctx.strokeStyle = '#8a6524';
  ctx.lineWidth = 2;
  ctx.stroke();
  const cx = x + w / 2, cy = y + 52;
  ctx.fillStyle = '#3a2c1a';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  const spots = [[cx, cy - 22], [cx + 24, cy + 4], [cx, cy + 30], [cx - 24, cy + 4]];
  numerals.forEach((n, i) => ctx.fillText(n, spots[i][0], spots[i][1]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 29, cy - Math.cos(a) * 29, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stopped at seven exactly: hour hand on VII, minute hand straight up.
  ctx.strokeStyle = '#2c2013';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  const hourA = (7 / 12) * Math.PI * 2;
  ctx.lineTo(cx + Math.sin(hourA) * 19, cy - Math.cos(hourA) * 19);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 27);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6524';
  ctx.fill();
  // Pendulum case, glass, bob at rest — it has not ticked all evening.
  panel(ctx, x + 14, y + 104, w - 28, h - 124, 4, 'rgba(14,24,28,0.85)', 'rgba(232,200,126,0.35)');
  ctx.strokeStyle = '#c8a24e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, y + 108);
  ctx.lineTo(cx + 7, y + 196);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 8, y + 204, 13, 0, Math.PI * 2);
  ctx.fillStyle = gradient(ctx, cx - 5, y + 191, 26, 26, [[0, '#e8c87e'], [1, '#8a6524']]);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,230,240,0.10)';
  ctx.beginPath();
  ctx.moveTo(x + 22, y + h - 24);
  ctx.lineTo(x + 44, y + 108);
  ctx.lineTo(x + 56, y + 108);
  ctx.lineTo(x + 36, y + h - 24);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'left';
}

function drawTideGauge(ctx) {
  const x = 848, y = 142, w = 60, h = 232;
  brassPlate(ctx, x, y, w, 30, 6);
  ctx.fillStyle = '#3a2a0c';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE', x + w / 2, y + 20);
  wood(ctx, x + 6, y + 34, w - 12, h - 40, '#3d2c1a', '#241a10', 61);
  // Glass column, water standing at the 4 mark.
  const colX = x + 24, colY = y + 48, colW = 16, colH = h - 74;
  panel(ctx, colX, colY, colW, colH, 7, 'rgba(180,220,230,0.16)', 'rgba(220,240,245,0.55)');
  const level = colY + colH * (1 - 4 / 6.6);
  ctx.save();
  rr(ctx, colX + 1, colY + 1, colW - 2, colH - 2, 6);
  ctx.clip();
  ctx.fillStyle = gradient(ctx, colX, level, colW, colY + colH - level,
    [[0, '#3f9db8'], [1, '#1d5a74']]);
  ctx.fillRect(colX, level, colW, colY + colH - level);
  ctx.fillStyle = 'rgba(230,250,255,0.8)';
  ctx.fillRect(colX, level, colW, 2.5);
  ctx.restore();
  ctx.font = '700 13px Georgia, serif';
  for (let n = 1; n <= 6; n++) {
    const my = colY + colH * (1 - n / 6.6);
    ctx.strokeStyle = n === 4 ? '#ffd977' : 'rgba(232,220,190,0.75)';
    ctx.lineWidth = n === 4 ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.moveTo(colX - 7, my);
    ctx.lineTo(colX + colW + 7, my);
    ctx.stroke();
    ctx.fillStyle = n === 4 ? '#ffd977' : '#e8dcbe';
    ctx.fillText(String(n), colX - 15, my + 4);
  }
  // Brass pointer resting on the water line.
  ctx.fillStyle = '#e8c87e';
  ctx.beginPath();
  ctx.moveTo(colX + colW + 12, level);
  ctx.lineTo(colX + colW + 22, level - 6);
  ctx.lineTo(colX + colW + 22, level + 6);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'left';
}

function lockTag(ctx, x, y, open, label) {
  panel(ctx, x, y, 74, 20, 10,
    open ? 'rgba(24,74,44,0.92)' : 'rgba(66,26,22,0.92)',
    open ? 'rgba(120,230,160,0.8)' : 'rgba(240,150,130,0.7)');
  ctx.fillStyle = open ? '#b8f2cc' : '#f6c9bc';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((open ? '✓ ' : '● ') + label, x + 37, y + 14);
  ctx.textAlign = 'left';
}

function drawDoor(ctx, state, t) {
  const x = 954, y = 100, w = 166, h = 446;
  // Stone-ish frame.
  panel(ctx, x - 12, y - 12, w + 24, h + 12, 6, '#2e3b3a', 'rgba(0,0,0,0.6)');
  if (state.escaped) {
    // Dawn through the open door.
    const dawn = gradient(ctx, x, y, w, h,
      [[0, '#ffe9b0'], [0.5, '#f7c873'], [1, '#c97e4a']]);
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,252,230,0.9)';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 150, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a34';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 50, y + h - 90);
    ctx.lineTo(x + 104, y + h - 40);
    ctx.lineTo(x + w, y + h - 110);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    // The door itself, swung toward us.
    ctx.save();
    ctx.translate(x + w, y);
    ctx.transform(0.42, 0.06, 0, 1, 0, 0);
    wood(ctx, -w, 0, w, h, '#4c3a26', '#2c2013', 67);
    ctx.restore();
    return;
  }
  wood(ctx, x, y, w, h, '#4a3620', '#2c2013', 67);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2.5;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 4) * i, y + 6);
    ctx.lineTo(x + (w / 4) * i, y + h - 6);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(232,200,126,0.22)';
  ctx.strokeRect(x + 14, y + 16, w - 28, 150);
  ctx.strokeRect(x + 14, y + h - 150, w - 28, 128);
  // Iron strap hinges.
  ctx.fillStyle = '#23282c';
  ctx.fillRect(x, y + 44, 58, 12);
  ctx.fillRect(x, y + h - 62, 58, 12);

  // Lock 1: the keypad bolt, upper left of the door.
  const kx = 974, ky = 148;
  panel(ctx, kx, ky, 66, 96, 7, '#1c242a', 'rgba(200,220,230,0.45)');
  panel(ctx, kx + 8, ky + 8, 50, 20, 3, state.locks.keypad ? '#173d28' : '#2c1a14', null);
  ctx.fillStyle = state.locks.keypad ? '#8ff0b0' : '#ffb37a';
  ctx.font = '700 13px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(state.locks.keypad ? 'OPEN' : '····', kx + 33, ky + 22);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      panel(ctx, kx + 9 + c * 17, ky + 34 + r * 15, 13, 11, 2.5, '#39454e', 'rgba(0,0,0,0.6)');
    }
  }
  ctx.beginPath();
  ctx.arc(kx + 58, ky + 12, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = state.locks.keypad ? '#57e389' : '#e05252';
  ctx.fill();
  lockTag(ctx, kx - 4, ky + 104, state.locks.keypad, 'KEYPAD');

  // Lock 3: the iron deadbolt, right side.
  const dx = 1066, dy = 252;
  panel(ctx, dx, dy, 44, 76, 6,
    gradient(ctx, dx, dy, 44, 76, [[0, '#6b747c'], [1, '#3c434a']], false),
    'rgba(0,0,0,0.7)');
  ctx.beginPath();
  ctx.arc(dx + 22, dy + 26, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#2c3136';
  ctx.fill();
  ctx.strokeStyle = '#aeb6bd';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#0c0e10';
  ctx.beginPath();
  ctx.arc(dx + 22, dy + 23, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(dx + 19.5, dy + 23, 5, 11);
  // Bolt tongue: shot home when locked, withdrawn when open.
  ctx.fillStyle = '#9aa3ab';
  if (!state.locks.deadbolt) ctx.fillRect(dx + 44, dy + 30, 16, 13);
  ctx.beginPath();
  ctx.arc(dx + 22, dy + 58, 8, 0, Math.PI * 2);
  ctx.fillStyle = state.locks.deadbolt ? '#c8a24e' : '#565e66';
  ctx.fill();
  lockTag(ctx, dx - 80, dy + 28, state.locks.deadbolt, 'DEADBOLT');

  // Lock 2: the chain and its dial padlock, across the middle.
  const chainY = 346;
  ctx.strokeStyle = '#20262b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 4, chainY - 14);
  ctx.quadraticCurveTo(x + w / 2, chainY + (state.locks.chain ? 66 : 18), x + w + 4, chainY - 14);
  ctx.stroke();
  ctx.strokeStyle = '#7d868e';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.moveTo(x - 4, chainY - 14);
  ctx.quadraticCurveTo(x + w / 2, chainY + (state.locks.chain ? 66 : 18), x + w + 4, chainY - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  if (!state.locks.chain) {
    const px = 1054, py = 354;
    ctx.strokeStyle = '#9aa3ab';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(px, py - 16, 17, Math.PI, Math.PI * 2);
    ctx.stroke();
    panel(ctx, px - 30, py - 18, 60, 58, 9,
      gradient(ctx, px - 30, py - 18, 60, 58, [[0, '#8a6524'], [0.5, '#c8a24e'], [1, '#7a5a16']]),
      'rgba(46,32,8,0.9)');
    ctx.beginPath();
    ctx.arc(px, py + 12, 19, 0, Math.PI * 2);
    ctx.fillStyle = '#2c2c30';
    ctx.fill();
    ctx.strokeStyle = '#e8c87e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e8dcbe';
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    for (let n = 0; n < 10; n += 2) {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), px + Math.cos(a) * 13.5, py + 12 + Math.sin(a) * 13.5 + 3.5);
    }
    ctx.fillStyle = '#ffd977';
    ctx.beginPath();
    ctx.moveTo(px, py - 9);
    ctx.lineTo(px - 4, py - 2);
    ctx.lineTo(px + 4, py - 2);
    ctx.closePath();
    ctx.fill();
  }
  lockTag(ctx, 1016, 404, state.locks.chain, 'CHAIN');
  ctx.textAlign = 'left';
  void t;
}

function drawDesk(ctx, state, t) {
  const topY = 430;
  // Legs and body first, top slab over them.
  wood(ctx, 338, topY + 16, 344, 108, '#3d2c1a', '#241a10', 73);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(338, topY + 116, 344, 10);
  // Left cupboard with a knob that does nothing. Every room needs one.
  panel(ctx, 354, 452, 138, 72, 4, '#46331f', 'rgba(0,0,0,0.55)');
  ctx.beginPath();
  ctx.arc(478, 488, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a24e';
  ctx.fill();
  // The drawer.
  const dx = 512, dy = 448, dw = 158, dh = 74;
  if (state.drawerOpen) {
    panel(ctx, dx, dy, dw, dh, 4, '#2e2113', 'rgba(0,0,0,0.7)');
    // Tide tables left behind, edges catching the candlelight.
    panel(ctx, dx + 16, dy + 14, 58, 44, 2, '#d9c69a', 'rgba(90,70,35,0.8)');
    panel(ctx, dx + 84, dy + 20, 52, 38, 2, '#cbb582', 'rgba(90,70,35,0.8)');
    ctx.strokeStyle = 'rgba(90,70,35,0.65)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(dx + 24, dy + 26 + i * 9);
      ctx.lineTo(dx + 66, dy + 26 + i * 9);
      ctx.stroke();
    }
    // Pulled tray toward the viewer, papers inside.
    ctx.beginPath();
    ctx.moveTo(dx + 6, dy + dh);
    ctx.lineTo(dx + dw - 6, dy + dh);
    ctx.lineTo(dx + dw + 14, dy + dh + 34);
    ctx.lineTo(dx - 14, dy + dh + 34);
    ctx.closePath();
    ctx.fillStyle = '#5d4630';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    panel(ctx, dx + 26, dy + dh + 6, 96, 20, 2, '#e3d3ac', 'rgba(90,70,35,0.7)');
    wood(ctx, dx - 16, dy + dh + 30, dw + 32, 16, '#543d24', '#332412', 79);
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh + 38, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#c8a24e';
    ctx.fill();
  } else {
    wood(ctx, dx, dy, dw, dh, '#4c3a26', '#2c2013', 79);
    ctx.strokeStyle = 'rgba(232,200,126,0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx + 10, dy + 10, dw - 20, dh - 20);
    // Small brass lock plate, waiting for a small brass key.
    brassPlate(ctx, dx + dw / 2 - 15, dy + 14, 30, 34, 5);
    ctx.fillStyle = '#241a08';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + 27, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(dx + dw / 2 - 2.4, dy + 27, 4.8, 11);
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + 60, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#c8a24e';
    ctx.fill();
  }
  // Top slab with a chart, candle, ink and magnifier.
  wood(ctx, 322, topY, 374, 18, '#5d4630', '#3a2c1a', 89);
  ctx.fillStyle = 'rgba(255,220,160,0.14)';
  ctx.fillRect(322, topY, 374, 3);
  ctx.save();
  ctx.translate(492, topY + 2);
  ctx.rotate(-0.03);
  panel(ctx, -86, -16, 172, 30, 2, '#e9dcbc', 'rgba(90,70,35,0.8)');
  ctx.strokeStyle = 'rgba(70,110,130,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-78, 6);
  ctx.bezierCurveTo(-40, -12, -6, 10, 34, -6);
  ctx.bezierCurveTo(52, -13, 66, -4, 78, -9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150,60,50,0.8)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(-70, 10);
  ctx.quadraticCurveTo(0, -16, 70, 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#8a3b30';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('✕', 62, 2);
  ctx.restore();
  drawCandle(ctx, 386, topY + 2, t);
  // Ink bottle and quill.
  panel(ctx, 606, topY - 16, 20, 18, 3, '#141c22', 'rgba(200,220,230,0.4)');
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(614, topY - 14);
  ctx.quadraticCurveTo(636, topY - 44, 652, topY - 50);
  ctx.stroke();
  // Magnifier resting on the chart's edge.
  ctx.beginPath();
  ctx.arc(560, topY - 4, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(190,225,240,0.20)';
  ctx.fill();
  ctx.strokeStyle = '#c8a24e';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(571, topY + 7);
  ctx.lineTo(588, topY + 16);
  ctx.stroke();
}

function drawChair(ctx) {
  const x = 196, y = 456;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 58, y + 146, 66, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // High back, worn leather.
  panel(ctx, x + 8, y, 100, 104, 16,
    gradient(ctx, x, y, 116, 104, [[0, '#6e3a2c'], [1, '#4c261c']]),
    'rgba(20,8,4,0.8)');
  ctx.strokeStyle = 'rgba(232,200,126,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 20, y + 12, 76, 80);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      ctx.beginPath();
      ctx.arc(x + 38 + i * 20, y + 30 + j * 24, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  panel(ctx, x, y + 100, 118, 26, 9, '#5d3024', 'rgba(20,8,4,0.8)');
  wood(ctx, x + 8, y + 124, 10, 28, '#3d2c1a', '#241a10', 3);
  wood(ctx, x + 100, y + 124, 10, 28, '#3d2c1a', '#241a10', 5);
  // A coat over one arm, still damp.
  ctx.fillStyle = '#2e4a4c';
  ctx.beginPath();
  ctx.moveTo(x + 96, y + 78);
  ctx.quadraticCurveTo(x + 128, y + 92, x + 122, y + 140);
  ctx.lineTo(x + 100, y + 140);
  ctx.quadraticCurveTo(x + 92, y + 104, x + 96, y + 78);
  ctx.fill();
}

function drawDust(ctx, t) {
  const rnd = seeded(101);
  ctx.fillStyle = 'rgba(255,230,180,0.35)';
  for (let i = 0; i < 36; i++) {
    const baseX = 300 + rnd() * 520;
    const baseY = 150 + rnd() * 380;
    const x = baseX + Math.sin(t * 0.24 + i * 1.7) * 14;
    const y = baseY + Math.cos(t * 0.18 + i * 2.3) * 10;
    ctx.globalAlpha = 0.12 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.9 + i));
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHover(ctx, state, t) {
  if (!state.hover || state.modal || state.escaped) return;
  const h = hotspotById(state.hover);
  if (!h) return;
  const pulse = 0.55 + 0.3 * Math.sin(t * 5);
  ctx.save();
  ctx.shadowColor = 'rgba(255,205,110,0.9)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(255,217,119,' + pulse.toFixed(3) + ')';
  ctx.lineWidth = 2.6;
  rr(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 10);
  ctx.stroke();
  ctx.restore();
}

function drawFlash(ctx, state, now) {
  if (!state.flash || now > state.flash.until) return;
  const h = hotspotById(state.flash.id);
  if (!h) return;
  const k = 1 - (state.flash.until - now) / 650;
  ctx.save();
  ctx.globalAlpha = 0.75 * (1 - k);
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, 24 + k * h.w * 0.55, 16 + k * h.h * 0.55, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 350, 380, 640, 350, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,8,10,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, WALL_TOP, 1280, ROOM_BOTTOM - WALL_TOP);
}
