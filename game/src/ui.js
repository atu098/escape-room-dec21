// ui.js — everything that is not the room: the top bar with timer and
// lock pips, the inventory tray, the message line, and the close-ups —
// keypad, chain dial, the keeper's note and the clue details — plus
// the dawn you walk into when the third lock opens.

import { rr, panel, gradient, brassPlate, drawItemIcon, drawGull } from './props.js';
import { ITEMS, ITEM_ORDER, OBJECTIVES, stageOf, locksOpen, elapsedSeconds, formatTime } from './state.js';
import { hotspotById } from './input.js';

export const HUD_BUTTONS = [
  { id: 'hint', x: 1006, y: 10, w: 82, h: 36, label: 'Hint  H' },
  { id: 'restart', x: 1096, y: 10, w: 92, h: 36, label: 'Restart  R' },
  { id: 'sound', x: 1196, y: 10, w: 72, h: 36, label: 'Sound' },
];

export function inventorySlots() {
  return ITEM_ORDER.map((item, i) => ({
    item, x: 168 + i * 92, y: 654, w: 82, h: 58,
  }));
}

export const KEYPAD_PANEL = { x: 440, y: 88, w: 400, h: 536 };
export function keypadButtons() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  const buttons = keys.map((key, i) => ({
    key,
    x: KEYPAD_PANEL.x + 52 + (i % 3) * 104,
    y: KEYPAD_PANEL.y + 192 + Math.floor(i / 3) * 62,
    w: 88, h: 52,
  }));
  buttons.push({
    key: 'ENTER',
    x: KEYPAD_PANEL.x + 52, y: KEYPAD_PANEL.y + 192 + 4 * 62,
    w: 296, h: 50,
  });
  return buttons;
}

export const DIAL_PANEL = { x: 380, y: 128, w: 520, h: 464 };
export function dialButtons() {
  const buttons = [];
  for (let wheel = 0; wheel < 3; wheel++) {
    const cx = DIAL_PANEL.x + 110 + wheel * 150;
    buttons.push({ wheel, dir: 1, x: cx - 34, y: DIAL_PANEL.y + 150, w: 68, h: 44 });
    buttons.push({ wheel, dir: -1, x: cx - 34, y: DIAL_PANEL.y + 286, w: 68, h: 44 });
  }
  buttons.push({ wheel: -1, dir: 0, x: DIAL_PANEL.x + 130, y: DIAL_PANEL.y + 368, w: 260, h: 54 });
  return buttons;
}

export function modalCloseRect(state) {
  const p = state.modal === 'keypad' ? KEYPAD_PANEL
    : state.modal === 'dial' ? DIAL_PANEL
      : { x: 340, y: 108, w: 600, h: 504 };
  return { x: p.x + p.w - 52, y: p.y + 14, w: 38, h: 38 };
}

export const ENDING_BUTTON = { x: 430, y: 470, w: 260, h: 54 };

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      if (lines >= maxLines) return lines;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
  return lines + 1;
}

export function drawHUD(ctx, state, now) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, 56, [[0, '#12262c'], [1, '#0b1a1f']]);
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = 'rgba(232,200,126,0.55)';
  ctx.fillRect(0, 55, 1280, 1.5);
  ctx.fillStyle = '#f0dfae';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('THE TIDEGLASS ROOM', 18, 27);
  ctx.fillStyle = 'rgba(200,220,225,0.72)';
  ctx.font = '12.5px system-ui, sans-serif';
  ctx.fillText('One room · three locks · out before the tide bell', 19, 46);
  // Objective, centred.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dcebe8';
  ctx.font = '600 15.5px system-ui, sans-serif';
  ctx.fillText(OBJECTIVES[stageOf(state)], 598, 35);
  ctx.textAlign = 'left';
  // Timer and lock pips.
  ctx.fillStyle = '#f0dfae';
  ctx.font = '700 20px ui-monospace, monospace';
  ctx.fillText(formatTime(elapsedSeconds(state, now)), 872, 29);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(200,220,225,0.72)';
  ctx.fillText('LOCKS ' + locksOpen(state) + ' / 3', 874, 47);
  const lockStates = [state.locks.keypad, state.locks.chain, state.locks.deadbolt];
  lockStates.forEach((open, i) => {
    ctx.beginPath();
    ctx.arc(940 + i * 22, 40, 7, 0, Math.PI * 2);
    ctx.fillStyle = open ? '#57e389' : '#e05252';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
  for (const b of HUD_BUTTONS) {
    const label = b.id === 'sound' ? (state.muted ? 'Muted  M' : 'Sound  M') : b.label;
    panel(ctx, b.x, b.y, b.w, b.h, 8, 'rgba(38,66,72,0.95)', 'rgba(232,200,126,0.5)');
    ctx.fillStyle = '#f0dfae';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + b.w / 2, b.y + 23);
    ctx.textAlign = 'left';
  }
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = gradient(ctx, 0, 648, 0, 72, [[0, '#0e2026'], [1, '#08161b']]);
  ctx.fillRect(0, 648, 1280, 72);
  ctx.fillStyle = 'rgba(232,200,126,0.55)';
  ctx.fillRect(0, 648, 1280, 1.5);
  ctx.fillStyle = '#f0dfae';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('INVENTORY', 18, 678);
  ctx.fillStyle = 'rgba(200,220,225,0.7)';
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.fillText('what you have', 18, 694);
  ctx.fillText('found', 18, 708);
  for (const slot of inventorySlots()) {
    const owned = state.inventory.includes(slot.item);
    const selected = state.selected === slot.item;
    panel(ctx, slot.x, slot.y, slot.w, slot.h, 9,
      selected ? 'rgba(92,72,28,0.98)' : 'rgba(26,46,52,0.95)',
      selected ? '#ffd977' : 'rgba(160,190,195,0.35)');
    if (selected) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,205,110,0.8)';
      ctx.shadowBlur = 12;
      rr(ctx, slot.x, slot.y, slot.w, slot.h, 9);
      ctx.strokeStyle = '#ffd977';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    if (owned) {
      drawItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + 24, 0.72);
      ctx.fillStyle = selected ? '#ffe9a8' : '#dcebe8';
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[slot.item].name, slot.x + slot.w / 2, slot.y + 50);
      ctx.textAlign = 'left';
    } else {
      ctx.strokeStyle = 'rgba(160,190,195,0.22)';
      ctx.setLineDash([4, 5]);
      rr(ctx, slot.x + 9, slot.y + 8, slot.w - 18, slot.h - 16, 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // The message line: what just happened, or what the room is telling you.
  ctx.fillStyle = '#f4ecd2';
  ctx.font = '16px system-ui, sans-serif';
  wrapText(ctx, state.message, 556, 680, 700, 21, 2);
  ctx.fillStyle = 'rgba(180,205,210,0.62)';
  ctx.font = '11.5px system-ui, sans-serif';
  ctx.fillText('Click to search · select an item, then click where it belongs · H hint · R restart · M sound · Esc close', 556, 712);
}

export function drawTooltip(ctx, state) {
  if (!state.hover || state.modal || state.escaped) return;
  const h = hotspotById(state.hover);
  if (!h) return;
  ctx.font = '600 14px system-ui, sans-serif';
  const w = ctx.measureText(h.label).width + 22;
  let x = Math.min(state.mouse.x + 16, 1280 - w - 8);
  let y = Math.max(64, state.mouse.y - 40);
  panel(ctx, x, y, w, 28, 8, 'rgba(8,20,24,0.92)', 'rgba(255,217,119,0.75)');
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(h.label, x + 11, y + 19);
}

function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(4,12,15,0.62)';
  ctx.fillRect(0, 56, 1280, 592);
}

function closeButton(ctx, state) {
  const r = modalCloseRect(state);
  panel(ctx, r.x, r.y, r.w, r.h, 9, 'rgba(38,66,72,0.98)', 'rgba(232,200,126,0.6)');
  ctx.strokeStyle = '#f0dfae';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(r.x + 12, r.y + 12);
  ctx.lineTo(r.x + r.w - 12, r.y + r.h - 12);
  ctx.moveTo(r.x + r.w - 12, r.y + 12);
  ctx.lineTo(r.x + 12, r.y + r.h - 12);
  ctx.stroke();
}

export function drawModal(ctx, state, t) {
  if (!state.modal) return;
  dimRoom(ctx);
  if (state.modal === 'keypad') drawKeypad(ctx, state);
  else if (state.modal === 'dial') drawDial(ctx, state);
  else if (state.modal === 'note') drawNote(ctx);
  else drawCloseup(ctx, state, t);
  closeButton(ctx, state);
}

function drawKeypad(ctx, state) {
  const p = KEYPAD_PANEL;
  panel(ctx, p.x, p.y, p.w, p.h, 16,
    gradient(ctx, p.x, p.y, p.w, p.h, [[0, '#26333b'], [1, '#141e24']]),
    'rgba(232,200,126,0.65)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0dfae';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText('KEYPAD BOLT', p.x + p.w / 2, p.y + 48);
  ctx.fillStyle = 'rgba(200,220,225,0.78)';
  ctx.font = '14.5px system-ui, sans-serif';
  ctx.fillText('Four digits. The keeper chose a year', p.x + p.w / 2, p.y + 74);
  ctx.fillText('the room itself remembers.', p.x + p.w / 2, p.y + 94);
  // Display with the digits so far.
  panel(ctx, p.x + 52, p.y + 112, 296, 62, 10,
    state.locks.keypad ? '#14301f' : '#0d1a20', 'rgba(160,220,200,0.5)');
  ctx.font = '700 38px ui-monospace, monospace';
  const shown = state.locks.keypad ? 'OPEN' : (state.keypadEntry + '····').slice(0, 4);
  ctx.fillStyle = state.locks.keypad ? '#8ff0b0' : '#ffd977';
  ctx.fillText(shown.split('').join(' '), p.x + p.w / 2, p.y + 155);
  ctx.beginPath();
  ctx.arc(p.x + p.w - 40, p.y + 40, 7, 0, Math.PI * 2);
  ctx.fillStyle = state.locks.keypad ? '#57e389' : '#e05252';
  ctx.fill();
  for (const b of keypadButtons()) {
    const isEnter = b.key === 'ENTER';
    panel(ctx, b.x, b.y, b.w, b.h, 10,
      isEnter ? gradient(ctx, b.x, b.y, b.w, b.h, [[0, '#8a6524'], [1, '#6d4f16']]) : '#33424c',
      'rgba(0,0,0,0.65)');
    ctx.fillStyle = isEnter ? '#fff3cf' : '#e6f0ee';
    ctx.font = '700 ' + (isEnter ? 19 : 23) + 'px system-ui, sans-serif';
    ctx.fillText(b.key, b.x + b.w / 2, b.y + b.h / 2 + 8);
  }
  ctx.fillStyle = 'rgba(180,205,210,0.65)';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Keyboard works too: 0–9, Enter, Backspace', p.x + p.w / 2, p.y + p.h - 14);
  ctx.textAlign = 'left';
}

function drawDial(ctx, state) {
  const p = DIAL_PANEL;
  panel(ctx, p.x, p.y, p.w, p.h, 16,
    gradient(ctx, p.x, p.y, p.w, p.h, [[0, '#3a2f1c'], [1, '#221a0e']]),
    'rgba(232,200,126,0.7)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0dfae';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText('CHAIN DIAL', p.x + p.w / 2, p.y + 48);
  ctx.fillStyle = 'rgba(230,220,195,0.82)';
  ctx.font = '14.5px system-ui, sans-serif';
  ctx.fillText('Three wheels, in the note\'s order:', p.x + p.w / 2, p.y + 74);
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = '#ffd977';
  ctx.fillText('tide  ·  time  ·  gulls', p.x + p.w / 2, p.y + 98);
  const labels = ['TIDE', 'TIME', 'GULLS'];
  const sub = ['gauge mark', 'clock hour', 'on the rail'];
  for (let wheel = 0; wheel < 3; wheel++) {
    const cx = p.x + 110 + wheel * 150;
    ctx.fillStyle = '#f0dfae';
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText(labels[wheel], cx, p.y + 136);
    ctx.fillStyle = 'rgba(220,210,185,0.7)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(sub[wheel], cx, p.y + 354);
    // Wheel drum with neighbours peeking above and below.
    panel(ctx, cx - 44, p.y + 202, 88, 78, 10, '#14100a', 'rgba(232,200,126,0.65)');
    ctx.font = '700 20px ui-monospace, monospace';
    ctx.fillStyle = 'rgba(230,220,195,0.4)';
    ctx.fillText(String((state.dial[wheel] + 9) % 10), cx, p.y + 224);
    ctx.fillText(String((state.dial[wheel] + 1) % 10), cx, p.y + 272);
    ctx.font = '700 44px ui-monospace, monospace';
    ctx.fillStyle = state.locks.chain ? '#8ff0b0' : '#ffd977';
    ctx.fillText(String(state.dial[wheel]), cx, p.y + 257);
  }
  for (const b of dialButtons()) {
    if (b.wheel === -1) {
      panel(ctx, b.x, b.y, b.w, b.h, 11,
        gradient(ctx, b.x, b.y, b.w, b.h, [[0, '#8a6524'], [1, '#6d4f16']]),
        'rgba(0,0,0,0.65)');
      ctx.fillStyle = '#fff3cf';
      ctx.font = '700 19px system-ui, sans-serif';
      ctx.fillText(state.locks.chain ? 'CHAIN OPEN ✓' : 'TRY THE CHAIN', b.x + b.w / 2, b.y + 35);
    } else {
      panel(ctx, b.x, b.y, b.w, b.h, 9, '#4c3d22', 'rgba(232,200,126,0.55)');
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText(b.dir > 0 ? '▲' : '▼', b.x + b.w / 2, b.y + 30);
    }
  }
  ctx.fillStyle = 'rgba(220,210,185,0.6)';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Click ▲ ▼ or use keys 1–3 to turn a wheel, Enter to try', p.x + p.w / 2, p.y + p.h - 14);
  ctx.textAlign = 'left';
}

export const NOTE_LINES = [
  'If you are reading this, the storm',
  'has locked you in with my locks.',
  'Forgive an old keeper his habits.',
  '',
  'The keypad wants the year carved',
  'over the window — everyone looks',
  'at it, nobody reads it.',
  '',
  'The chain counts what the room',
  'already shows, in this order:',
  'tide, time, gulls.',
  '',
  'And the heavy key? Behind the',
  'star chart. Mind the new screws.',
  '',
  '— E. Vane, keeper',
];

function drawNote(ctx) {
  const p = { x: 400, y: 96, w: 480, h: 528 };
  ctx.save();
  ctx.translate(640, 360);
  ctx.rotate(-0.015);
  ctx.translate(-640, -360);
  panel(ctx, p.x + 8, p.y + 10, p.w, p.h, 4, 'rgba(0,0,0,0.45)', null);
  panel(ctx, p.x, p.y, p.w, p.h, 4,
    gradient(ctx, p.x, p.y, p.w, p.h, [[0, '#f2e5c2'], [1, '#e2d0a4']]),
    'rgba(90,70,35,0.8)');
  ctx.strokeStyle = 'rgba(150,120,70,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 15; i++) {
    ctx.beginPath();
    ctx.moveTo(p.x + 36, p.y + 78 + i * 29);
    ctx.lineTo(p.x + p.w - 36, p.y + 78 + i * 29);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3a20';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("THE KEEPER'S NOTE", 640, p.y + 48);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.textAlign = 'left';
  NOTE_LINES.forEach((line, i) => {
    ctx.fillText(line, p.x + 52, p.y + 96 + i * 29);
  });
  ctx.restore();
}

function drawCloseup(ctx, state, t) {
  const p = { x: 340, y: 108, w: 600, h: 504 };
  panel(ctx, p.x, p.y, p.w, p.h, 16,
    gradient(ctx, p.x, p.y, p.w, p.h, [[0, '#1d3338'], [1, '#102227']]),
    'rgba(232,200,126,0.6)');
  ctx.textAlign = 'center';
  if (state.modal === 'plaque') {
    brassPlate(ctx, 440, 210, 400, 150, 10);
    ctx.fillStyle = '#3a2a0c';
    ctx.font = '700 30px Georgia, serif';
    ctx.fillText('T I D E G L A S S   L I G H T', 640, 268);
    ctx.font = '700 52px Georgia, serif';
    ctx.fillText('EST · 1874', 640, 330);
    caption(ctx, 'Cast when the light was lit. Everyone looks at it.', 'Nobody reads it — until a keypad asks for a year.');
  } else if (state.modal === 'clock') {
    ctx.beginPath();
    ctx.arc(640, 300, 128, 0, Math.PI * 2);
    ctx.fillStyle = '#f0e4c4';
    ctx.fill();
    ctx.strokeStyle = '#8a6524';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#3a2c1a';
    ctx.font = '700 30px Georgia, serif';
    const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    numerals.forEach((n, i) => {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillText(n, 640 + Math.sin(a) * 96, 300 - Math.cos(a) * 96 + 10);
    });
    ctx.strokeStyle = '#2c2013';
    ctx.lineCap = 'round';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(640, 300);
    const hourA = (7 / 12) * Math.PI * 2;
    ctx.lineTo(640 + Math.sin(hourA) * 66, 300 - Math.cos(hourA) * 66);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(640, 300);
    ctx.lineTo(640, 208);
    ctx.stroke();
    ctx.lineCap = 'butt';
    caption(ctx, 'The clock stopped at seven, sharp,', 'when the storm took the light. It has not ticked since.');
  } else if (state.modal === 'tide') {
    brassPlate(ctx, 520, 150, 240, 56, 8);
    ctx.fillStyle = '#3a2a0c';
    ctx.font = '700 30px Georgia, serif';
    ctx.fillText('T I D E', 640, 188);
    const colX = 612, colY = 226, colW = 56, colH = 300;
    panel(ctx, colX, colY, colW, colH, 16, 'rgba(180,220,230,0.14)', 'rgba(220,240,245,0.6)');
    const level = colY + colH * (1 - 4 / 6.6);
    ctx.save();
    rr(ctx, colX + 2, colY + 2, colW - 4, colH - 4, 14);
    ctx.clip();
    ctx.fillStyle = gradient(ctx, colX, level, colW, colY + colH - level, [[0, '#3f9db8'], [1, '#1d5a74']]);
    ctx.fillRect(colX, level, colW, colY + colH - level);
    ctx.restore();
    ctx.font = '700 26px Georgia, serif';
    for (let n = 1; n <= 6; n++) {
      const my = colY + colH * (1 - n / 6.6);
      ctx.strokeStyle = n === 4 ? '#ffd977' : 'rgba(232,220,190,0.8)';
      ctx.lineWidth = n === 4 ? 4 : 2.4;
      ctx.beginPath();
      ctx.moveTo(colX - 26, my);
      ctx.lineTo(colX + colW + 26, my);
      ctx.stroke();
      ctx.fillStyle = n === 4 ? '#ffd977' : '#e8dcbe';
      ctx.fillText(String(n), colX - 52, my + 9);
    }
    caption(ctx, 'High water, standing at the 4 mark.', 'The chain dial may care about that.');
  } else {
    // window close-up: the rail and its sleepers, big enough to count
    panel(ctx, 400, 150, 480, 330, 12,
      gradient(ctx, 400, 150, 480, 330, [[0, '#0d2438'], [0.7, '#1d4d5c'], [1, '#123a44']]),
      'rgba(160,200,210,0.5)');
    ctx.fillStyle = '#e8eef0';
    ctx.beginPath();
    ctx.arc(792, 214, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,220,240,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 46; i++) {
      const rx = 410 + ((i * 67) % 460);
      const ry = 160 + ((i * 91 + Math.floor(t * 300)) % 310);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 20);
    }
    ctx.stroke();
    ctx.fillStyle = '#10262e';
    ctx.fillRect(400, 416, 480, 12);
    for (let i = 0; i < 8; i++) ctx.fillRect(428 + i * 60, 416, 8, 64);
    drawGull(ctx, 512, 392, 1.7, false);
    drawGull(ctx, 640, 388, 1.9, true);
    drawGull(ctx, 768, 394, 1.6, false);
    caption(ctx, 'Three gulls asleep on the rail,', 'riding out the storm like it is nothing.');
  }
  ctx.textAlign = 'left';
}

function caption(ctx, line1, line2) {
  ctx.fillStyle = '#f4ecd2';
  ctx.font = '19px Georgia, serif';
  ctx.fillText(line1, 640, 548);
  ctx.fillStyle = 'rgba(210,228,230,0.85)';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(line2, 640, 576);
}

export function drawEnding(ctx, state, now) {
  ctx.fillStyle = 'rgba(30,18,8,0.34)';
  ctx.fillRect(0, 56, 1280, 592);
  const p = { x: 210, y: 132, w: 620, h: 408 };
  panel(ctx, p.x, p.y, p.w, p.h, 18,
    gradient(ctx, p.x, p.y, p.w, p.h, [[0, 'rgba(26,42,44,0.97)'], [1, 'rgba(14,28,30,0.97)']]),
    'rgba(255,217,119,0.85)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd977';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('YOU ESCAPED', p.x + p.w / 2, p.y + 76);
  ctx.fillStyle = '#f4ecd2';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('The Tideglass Room lets you go as the storm breaks.', p.x + p.w / 2, p.y + 112);
  ctx.fillText('Behind you: three open locks, three sleeping gulls,', p.x + p.w / 2, p.y + 140);
  ctx.fillText('and a plaque everyone will go on not reading.', p.x + p.w / 2, p.y + 166);
  const stats = [
    ['TIME', formatTime(elapsedSeconds(state, now))],
    ['HINTS', String(state.hintsUsed)],
    ['WRONG TRIES', String(state.wrongTries)],
  ];
  stats.forEach(([label, value], i) => {
    const cx = p.x + 130 + i * 180;
    panel(ctx, cx - 76, p.y + 196, 152, 92, 12, 'rgba(38,66,72,0.9)', 'rgba(232,200,126,0.5)');
    ctx.fillStyle = 'rgba(200,220,225,0.78)';
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.fillText(label, cx, p.y + 226);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 34px ui-monospace, monospace';
    ctx.fillText(value, cx, p.y + 268);
  });
  const rank = state.hintsUsed === 0 && state.wrongTries === 0
    ? 'Keeper-grade: no hints, no wrong tries.'
    : state.hintsUsed <= 2 ? 'A clean escape. The keeper would approve.'
      : 'Out is out. The gulls saw everything.';
  ctx.fillStyle = '#dcebe8';
  ctx.font = '16.5px system-ui, sans-serif';
  ctx.fillText(rank, p.x + p.w / 2, p.y + 322);
  const b = ENDING_BUTTON;
  panel(ctx, b.x, b.y, b.w, b.h, 12,
    gradient(ctx, b.x, b.y, b.w, b.h, [[0, '#a87e2e'], [1, '#7a5a16']]),
    'rgba(255,233,168,0.9)');
  ctx.fillStyle = '#fff6da';
  ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('Play again  (R)', b.x + b.w / 2, b.y + 35);
  ctx.textAlign = 'left';
}
