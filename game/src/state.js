// state.js — the whole puzzle in one place: what the room holds, what you
// carry, which of the three door locks are open, and what a hint may say.
// The chain, in order:
//   rug corner -> brass key -> desk drawer -> keeper's note + screwdriver
//   screwdriver -> star-chart frame screws -> iron key behind the chart
//   plaque year over the window (in plain sight) -> keypad bolt
//   tide gauge, stopped clock, gulls on the rail -> chain dial
//   iron key -> deadbolt -> door.

export const KEYPAD_CODE = '1874'; // carved on the plaque over the window
export const DIAL_CODE = [4, 7, 3]; // tide mark, clock hour, gulls

export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Small, warm from under the rug.' },
  note: { name: "Keeper's note", blurb: 'Click to read it again.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head, well used.' },
  ironKey: { name: 'Iron key', blurb: 'Heavy. This one means the door.' },
};
export const ITEM_ORDER = ['brassKey', 'note', 'screwdriver', 'ironKey'];

export function createState(now) {
  return {
    startedAt: now,
    finishedAt: 0,
    lastProgressAt: now,
    inventory: [],
    selected: null,
    rugLifted: false,
    drawerOpen: false,
    chartOpen: false,
    locks: { keypad: false, chain: false, deadbolt: false },
    escaped: false,
    modal: null, // 'keypad' | 'dial' | 'note' | 'plaque' | 'chart' | 'clock' | 'tide'
    keypadEntry: '',
    dial: [0, 0, 0],
    message: 'The door has three locks. The storm is rising — search the room.',
    messageAt: now,
    hintsUsed: 0,
    hintLevel: 0,
    wrongTries: 0,
    muted: false,
    shakeUntil: 0,
    flash: null, // { id, until } — a hotspot that just answered
    hover: null,
    mouse: { x: -99, y: -99 },
    frozenClock: null, // screenshots pin the timer to a readable value
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item, now) {
  if (!has(state, item)) state.inventory.push(item);
  state.lastProgressAt = now;
  state.hintLevel = 0;
}

export function say(state, text, now) {
  state.message = text;
  state.messageAt = now;
}

export function locksOpen(state) {
  return [state.locks.keypad, state.locks.chain, state.locks.deadbolt]
    .filter(Boolean).length;
}

export function elapsedSeconds(state, now) {
  if (state.frozenClock !== null) return state.frozenClock;
  const end = state.escaped ? state.finishedAt : now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// The next thing the room wants from you, as a stage name. Hints, the
// objective line and the stall timer all read from this one ladder.
export function stageOf(state) {
  if (state.escaped) return 'escaped';
  if (!has(state, 'brassKey')) return 'rug';
  if (!state.drawerOpen) return 'drawer';
  if (!has(state, 'ironKey')) return 'chart';
  if (!state.locks.keypad) return 'keypad';
  if (!state.locks.chain) return 'chain';
  if (!state.locks.deadbolt) return 'deadbolt';
  return 'door';
}

export const OBJECTIVES = {
  rug: 'Objective: get into the locked desk drawer',
  drawer: 'Objective: open the desk drawer',
  chart: 'Objective: something hides behind the star chart',
  keypad: 'Objective: the keypad wants a year in plain sight',
  chain: 'Objective: the chain counts tide, time and gulls',
  deadbolt: 'Objective: one lock left — the iron deadbolt',
  door: 'Objective: all three locks are open. Leave.',
  escaped: 'You are out. The tide bell can ring without you.',
};

// Two rungs per stage: a nudge first, the plain answer only if you ask
// again. A hint asked for too soon after progress stays a nudge, so the
// room gets a chance to speak first.
const HINTS = {
  rug: [
    'Keepers hide small things low, where feet pass over them.',
    'Click the near corner of the rug. Something glints under it.',
  ],
  drawer: [
    'The brass key is not for the door. It is far too small.',
    'Select the brass key, then click the desk drawer.',
  ],
  chart: [
    'Read the note. Then look at the star chart\'s frame — its screws are newer than the wood.',
    'Use the screwdriver on the star chart. The iron key hangs behind it.',
  ],
  keypad: [
    'The keeper changed the code to a year carved where everyone looks.',
    'The plaque over the window reads EST. 1874. Type 1874 on the keypad.',
  ],
  chain: [
    'The note gives the order: tide, time, gulls. All three are on display.',
    'Tide gauge rests at 4, the clock stopped at 7, three gulls sit on the rail: 4-7-3.',
  ],
  deadbolt: [
    'The heavy key has been waiting for the heavy lock.',
    'Select the iron key and click the deadbolt on the door.',
  ],
  door: ['Nothing holds it now. Click the door.'],
  escaped: ['Press R to play again and beat your time.'],
};

export function takeHint(state, now) {
  const stage = stageOf(state);
  const rungs = HINTS[stage];
  const stalled = now - state.lastProgressAt > 45000;
  const rung = Math.min(state.hintLevel, rungs.length - 1);
  if (!stalled && state.hintLevel === 0 && rungs.length > 1) {
    say(state, 'Hint: ' + rungs[0], now);
  } else {
    say(state, 'Hint: ' + rungs[rung], now);
    state.hintLevel += 1;
  }
  state.hintsUsed += 1;
  return state.message;
}
