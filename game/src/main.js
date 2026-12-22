// main.js — boot, the frame loop, and every verb in the room: search,
// select, use, type the year, turn the wheels, open three locks, leave.
// Drawing lives in room.js and ui.js; the puzzle's shape in state.js.

import { createState, has, give, say, locksOpen, takeHint, ITEMS, KEYPAD_CODE, DIAL_CODE } from './state.js';
import { drawRoom } from './room.js';
import { drawHUD, drawInventory, drawTooltip, drawModal, drawEnding, HUD_BUTTONS, inventorySlots, keypadButtons, dialButtons, modalCloseRect, ENDING_BUTTON } from './ui.js';
import { hotspotAt, inside, toCanvas, fitCanvas } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const audio = createAudio();
let state = createState(performance.now());

const params = new URLSearchParams(window.location.search);
applyShot(state, params.get('shot'), performance.now());
status.textContent = state.message;

function announce() {
  status.textContent = state.message;
}

function flash(id, now) {
  state.flash = { id, until: now + 650 };
}

function restart(now) {
  const muted = state.muted;
  state = createState(now);
  state.muted = muted;
  announce();
}

// Using an item: a selected item is tried first and can be wrong; with
// nothing selected the room is kind and uses what fits, if you carry it.
function tryUse(item) {
  if (state.selected && state.selected !== item) return 'wrong';
  return has(state, item) ? 'ok' : 'missing';
}

function wrongItemMessage(now) {
  const name = ITEMS[state.selected].name;
  say(state, 'The ' + name.toLowerCase() + ' does not belong here. Select something else, or click it again to put it away.', now);
  audio.denied();
}

function openLock(which, now, message) {
  state.locks[which] = true;
  state.lastProgressAt = now;
  state.hintLevel = 0;
  say(state, message, now);
  announce();
}

function escape(now) {
  state.escaped = true;
  state.finishedAt = now;
  state.modal = null;
  say(state, 'All three locks open. Dawn, wet stone, and the whole harbour below.', now);
  audio.creak();
  audio.dawn();
  announce();
}

function remainingLocks() {
  const left = [];
  if (!state.locks.keypad) left.push('the keypad bolt');
  if (!state.locks.chain) left.push('the chain');
  if (!state.locks.deadbolt) left.push('the deadbolt');
  return left;
}

function actOnHotspot(id, now) {
  flash(id, now);
  if (id === 'rug') {
    if (!state.rugLifted) {
      state.rugLifted = true;
      give(state, 'brassKey', now);
      state.selected = 'brassKey';
      say(state, 'Under the rug corner: a small brass key, still warm. Taken.', now);
      audio.paper();
      audio.pickup();
    } else {
      say(state, 'Just floorboards and old dust now. The key was the rug\'s only secret.', now);
      audio.click();
    }
  } else if (id === 'drawer') {
    if (state.drawerOpen) {
      say(state, 'The drawer holds tide tables and a smell of pipe smoke. You took what mattered.', now);
      audio.click();
    } else if (tryUse('brassKey') === 'wrong') {
      wrongItemMessage(now);
    } else if (tryUse('brassKey') === 'ok') {
      state.drawerOpen = true;
      give(state, 'note', now);
      give(state, 'screwdriver', now);
      state.selected = 'note';
      say(state, 'The brass key turns. Inside: the keeper\'s note and a screwdriver. Click the note to read it.', now);
      audio.keyTurn();
      audio.drawer();
    } else {
      say(state, 'Locked. A small brass lock — it wants a small brass key.', now);
      audio.denied();
      state.shakeUntil = now + 220;
    }
  } else if (id === 'chart') {
    if (!state.chartOpen) {
      if (tryUse('screwdriver') === 'wrong') {
        wrongItemMessage(now);
      } else if (tryUse('screwdriver') === 'ok') {
        state.chartOpen = true;
        state.lastProgressAt = now;
        say(state, 'Four new screws out, and the star chart swings open. A heavy iron key hangs behind it — click it.', now);
        audio.screw();
      } else {
        say(state, 'Northern Tides, winter stars. The frame screws are bright and new — someone opened this recently.', now);
        audio.click();
      }
    } else if (!has(state, 'ironKey')) {
      give(state, 'ironKey', now);
      state.selected = 'ironKey';
      say(state, 'Iron key taken. Heavy enough to mean the door.', now);
      audio.pickup();
    } else {
      say(state, 'An empty hook and a rectangle of cleaner wall.', now);
      audio.click();
    }
  } else if (id === 'keypad') {
    if (state.locks.keypad) {
      say(state, 'The keypad bolt stands open, its light a calm green.', now);
      audio.click();
    } else {
      state.modal = 'keypad';
      audio.click();
    }
  } else if (id === 'chain') {
    if (state.locks.chain) {
      say(state, 'The chain hangs slack. Whatever it guarded, it guards no longer.', now);
      audio.click();
    } else {
      state.modal = 'dial';
      audio.click();
    }
  } else if (id === 'deadbolt') {
    if (state.locks.deadbolt) {
      say(state, 'The deadbolt is withdrawn. One lock fewer between you and the harbour.', now);
      audio.click();
    } else if (tryUse('ironKey') === 'wrong') {
      wrongItemMessage(now);
    } else if (tryUse('ironKey') === 'ok') {
      openLock('deadbolt', now, 'The iron key turns with a deep clunk. Deadbolt open — ' + (locksOpen(state) + 1) + ' of 3 locks.');
      audio.keyTurn();
      audio.unlock();
    } else {
      say(state, 'A heavy iron deadbolt. It wants a heavy iron key, not optimism.', now);
      audio.denied();
      state.shakeUntil = now + 220;
    }
  } else if (id === 'door') {
    if (locksOpen(state) === 3) {
      escape(now);
    } else {
      say(state, 'The door holds fast: ' + remainingLocks().join(', ') + ' still shut.', now);
      audio.denied();
      state.shakeUntil = now + 260;
    }
  } else if (id === 'plaque' || id === 'clock' || id === 'tide' || id === 'window') {
    state.modal = id;
    audio.click();
  } else if (id === 'bookshelf') {
    say(state, 'Tide tables back to 1874, chart folios, a logbook in a careful hand. Nothing here unlocks.', now);
    audio.paper();
  } else if (id === 'desk') {
    say(state, 'A chart of the harbour, a candle burning low, ink still wet. The keeper left in a hurry.', now);
    audio.click();
  } else if (id === 'chair') {
    say(state, 'The keeper\'s chair, a damp coat over its arm. He means to come back. You mean to be gone.', now);
    audio.click();
  } else if (id === 'plant') {
    say(state, 'A fern, thriving on storm light and neglect. It offers no key.', now);
    audio.click();
  }
  announce();
}

function pressKeypad(key, now) {
  if (state.locks.keypad) return;
  if (key === 'C') {
    state.keypadEntry = '';
    audio.beep(0);
  } else if (key === '⌫') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    audio.beep(0);
  } else if (key === 'ENTER') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadEntry = '';
      state.modal = null;
      openLock('keypad', now, '1874. The bolt slides back with a satisfied clunk — ' + (locksOpen(state) + 1) + ' of 3 locks open.');
      audio.unlock();
      flash('keypad', now);
    } else {
      state.wrongTries += 1;
      state.keypadEntry = '';
      state.shakeUntil = now + 300;
      say(state, 'A flat buzz. Wrong year. The room remembers a different one.', now);
      audio.denied();
    }
  } else if (state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    audio.beep(Number(key));
  }
  announce();
}

function tryChain(now) {
  if (state.locks.chain) return;
  if (state.dial.every((v, i) => v === DIAL_CODE[i])) {
    state.modal = null;
    openLock('chain', now, '4-7-3. The dial clicks, the shackle springs, the chain pours to the floor — ' + (locksOpen(state) + 1) + ' of 3 locks open.');
    audio.chain();
    audio.unlock();
    flash('chain', now);
  } else {
    state.wrongTries += 1;
    state.shakeUntil = now + 300;
    say(state, 'The dial refuses. Tide, time, gulls — count what the room shows.', now);
    audio.denied();
  }
  announce();
}

function handleModalClick(x, y, now) {
  if (inside(x, y, modalCloseRect(state))) {
    state.modal = null;
    audio.click();
    return;
  }
  if (state.modal === 'keypad') {
    for (const b of keypadButtons()) {
      if (inside(x, y, b)) {
        pressKeypad(b.key, now);
        return;
      }
    }
  } else if (state.modal === 'dial') {
    for (const b of dialButtons()) {
      if (inside(x, y, b)) {
        if (b.wheel === -1) tryChain(now);
        else {
          state.dial[b.wheel] = (state.dial[b.wheel] + b.dir + 10) % 10;
          audio.dialTick();
        }
        return;
      }
    }
  }
}

function handleClick(x, y, now) {
  audio.wake();
  if (state.escaped) {
    if (inside(x, y, ENDING_BUTTON)) {
      restart(now);
      audio.click();
    }
    return;
  }
  for (const b of HUD_BUTTONS) {
    if (inside(x, y, b)) {
      if (b.id === 'hint') {
        takeHint(state, now);
        audio.paper();
        announce();
      } else if (b.id === 'restart') {
        restart(now);
        audio.click();
      } else if (b.id === 'sound') {
        state.muted = audio.toggleMute();
        say(state, state.muted ? 'Sound off. The rain keeps its own counsel.' : 'Sound on: rain, sea, and locks.', now);
        announce();
      }
      return;
    }
  }
  if (state.modal) {
    handleModalClick(x, y, now);
    return;
  }
  for (const slot of inventorySlots()) {
    if (inside(x, y, slot) && has(state, slot.item)) {
      if (slot.item === 'note') {
        state.modal = 'note';
        audio.paper();
      } else if (state.selected === slot.item) {
        state.selected = null;
        say(state, 'You put the ' + ITEMS[slot.item].name.toLowerCase() + ' away.', now);
        audio.click();
      } else {
        state.selected = slot.item;
        say(state, ITEMS[slot.item].name + ' in hand. ' + ITEMS[slot.item].blurb, now);
        audio.click();
      }
      announce();
      return;
    }
  }
  const spot = hotspotAt(x, y);
  if (spot) actOnHotspot(spot.id, now);
}

canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(canvas, event);
  state.mouse = p;
  if (!state.modal && !state.escaped) {
    const spot = hotspotAt(p.x, p.y);
    state.hover = spot ? spot.id : null;
  }
  const overButton = HUD_BUTTONS.some((b) => inside(p.x, p.y, b))
    || inventorySlots().some((s) => inside(p.x, p.y, s) && has(state, s.item))
    || (state.escaped && inside(p.x, p.y, ENDING_BUTTON));
  canvas.style.cursor = state.hover || overButton || state.modal ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(canvas, event);
  handleClick(p.x, p.y, performance.now());
});

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key;
  if (key === 'Escape' && state.modal) {
    state.modal = null;
    return;
  }
  if (state.modal === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypad(key, now);
    else if (key === 'Enter') pressKeypad('ENTER', now);
    else if (key === 'Backspace') pressKeypad('⌫', now);
    return;
  }
  if (state.modal === 'dial') {
    if (key === '1' || key === '2' || key === '3') {
      const wheel = Number(key) - 1;
      state.dial[wheel] = (state.dial[wheel] + (event.shiftKey ? 9 : 1)) % 10;
      audio.dialTick();
    } else if (key === 'Enter') {
      tryChain(now);
    }
    return;
  }
  if (key === 'h' || key === 'H') {
    audio.wake();
    takeHint(state, now);
    audio.paper();
    announce();
  } else if (key === 'r' || key === 'R') {
    restart(now);
  } else if (key === 'm' || key === 'M') {
    audio.wake();
    state.muted = audio.toggleMute();
    announce();
  }
});

window.addEventListener('resize', () => fitCanvas(canvas));
fitCanvas(canvas);

function frame(now) {
  const t = now / 1000;
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 300;
    ctx.translate(Math.sin(now * 0.09) * 5 * k, Math.cos(now * 0.11) * 3 * k);
  }
  drawRoom(ctx, state, t, now);
  drawModal(ctx, state, t);
  if (state.escaped) drawEnding(ctx, state, now);
  ctx.restore();
  drawHUD(ctx, state, now);
  drawInventory(ctx, state);
  drawTooltip(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A quiet flag for local checks: the page booted and is drawing.
window.__tideglassReady = true;
