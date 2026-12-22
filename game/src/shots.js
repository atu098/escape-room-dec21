// shots.js — ?shot= presets so screenshots are real renders of real
// game states: the cover mid-search, the keypad mid-entry, the chain
// dial one wheel from open, and the dawn after the third lock.
// Without the parameter the game starts clean, as a player meets it.

import { give, say } from './state.js';

export function applyShot(state, name, now) {
  if (!name) return false;
  if (name === 'cover') {
    state.rugLifted = true;
    state.drawerOpen = true;
    give(state, 'brassKey', now);
    give(state, 'note', now);
    give(state, 'screwdriver', now);
    state.selected = 'screwdriver';
    state.hover = 'chart';
    state.mouse = { x: 700, y: 330 };
    state.frozenClock = 134; // 02:14
    say(state, 'Drawer open: the keeper\'s note and a screwdriver. The star chart\'s screws look newer than the wood…', now);
    return true;
  }
  if (name === 'keypad') {
    state.rugLifted = true;
    state.drawerOpen = true;
    give(state, 'brassKey', now);
    give(state, 'note', now);
    give(state, 'screwdriver', now);
    state.modal = 'keypad';
    state.keypadEntry = '187';
    state.frozenClock = 201; // 03:21
    say(state, 'The plaque over the window: EST · 1874. One more digit…', now);
    return true;
  }
  if (name === 'dial') {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.chartOpen = true;
    give(state, 'brassKey', now);
    give(state, 'note', now);
    give(state, 'screwdriver', now);
    give(state, 'ironKey', now);
    state.locks.keypad = true;
    state.locks.deadbolt = true;
    state.dial = [4, 7, 2];
    state.modal = 'dial';
    state.frozenClock = 268; // 04:28
    say(state, 'Keypad and deadbolt open. Tide 4, time 7 — now count the gulls.', now);
    return true;
  }
  if (name === 'escape') {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.chartOpen = true;
    give(state, 'brassKey', now);
    give(state, 'note', now);
    give(state, 'screwdriver', now);
    give(state, 'ironKey', now);
    state.locks.keypad = true;
    state.locks.chain = true;
    state.locks.deadbolt = true;
    state.dial = [4, 7, 3];
    state.escaped = true;
    state.finishedAt = now;
    state.hintsUsed = 1;
    state.wrongTries = 1;
    state.frozenClock = 277; // 04:37
    say(state, 'All three locks open. Dawn, wet stone, and the whole harbour below.', now);
    return true;
  }
  return false;
}
