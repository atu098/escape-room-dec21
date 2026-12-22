# The Tideglass Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/atu098/escape-room-dec21/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/atu098/escape-room-dec21/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game in a single frame. A storm has locked you into a
harbour keeper's chart room — the Tideglass Light's shore office — and the
door carries **three locks**: a keypad bolt, a chain with a three-wheel
dial, and a heavy iron deadbolt. Everything needed to open them is in the
room, and most of it is hiding in plain sight.

![The room, mid-search](screenshots/1-cover.jpg)

## How to play

- **Click** anything that glows under the cursor to search or examine it.
  Plaques, the clock, the tide gauge and the window open as close-ups.
- **Inventory** sits along the bottom: click an item to hold it, then click
  where it belongs. Click the keeper's note to read it again. With nothing
  selected, the room kindly uses what fits if you carry it.
- **Keypad**: click the digits, or type `0`–`9`, `Enter`, `Backspace`.
- **Chain dial**: click ▲ ▼ on each wheel, or keys `1`–`3` (Shift turns
  back), `Enter` to try the chain.
- `H` asks for a hint (a nudge first, the plain answer if you ask again),
  `R` restarts, `M` mutes, `Esc` closes a close-up.
- The timer runs from your first look around; the ending reports your
  time, hints and wrong tries.

## The puzzle chain (hints, not answers)

1. Keepers hide small things low, where feet pass over them. The desk
   drawer wants what you find there.
2. The drawer holds a note and a tool. Read the note — it names the order
   of everything that follows — and look for screws that are newer than
   the wood around them.
3. The keypad wants a year the room itself remembers. It is carved where
   everyone looks and nobody reads.
4. The chain counts what the room already shows, in the note's order:
   **tide, time, gulls**. The gauge, the stopped clock and the sleepers
   on the window rail each hold one digit.
5. The heavy key opens the heavy lock. Then the door is just a door.

## What's in the frame

- One room, one frame: arched storm window with a sweeping lighthouse
  beam, rain, whitecaps and three gulls asleep on the rail; bookshelf of
  tide tables; star chart; stopped pendulum clock; brass tide gauge;
  candlelit desk; worn rug; and the three-lock door.
- Canvas-drawn art throughout (no image files), animated rain, beam,
  candle flicker and dust motes, hover glow with labels, click flashes,
  and WebAudio-generated rain, sea, keys, dial ticks and locks — no audio
  files either.
- Pure static files, no build step, no library, no network requests:
  open `game/index.html` in desktop Chrome (via any static server) and
  play offline.

## Run and verify

```sh
node serve.ts            # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Screenshots in `screenshots/` are real renders of the game in a browser,
taken at the `?shot=cover|keypad|dial|escape` states listed in
`shots.json` (see `game/src/shots.js`).

## Layout

- `game/index.html` — the page and canvas.
- `game/src/main.js` — boot, frame loop, and every verb in the room.
- `game/src/state.js` — inventory, locks, puzzle stages and hints.
- `game/src/room.js` — the one frame, drawn in canvas.
- `game/src/ui.js` — HUD, inventory tray, keypad/dial/note close-ups, ending.
- `game/src/input.js` — hotspot rectangles the drawing and clicks share.
- `game/src/props.js` — drawing tools, item icons, gulls, candle, fern.
- `game/src/audio.js` — all sound, generated with WebAudio.
- `game/src/shots.js` — screenshot state presets.
- `main.ts` / `serve.ts` / `vendor/makefun-game.ts` — hand-in and local
  serving, from the competition kit.
