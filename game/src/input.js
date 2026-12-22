// input.js — where things are. Every clickable thing in the room is a
// rectangle here, in canvas coordinates, listed front-most first so the
// keypad wins over the door it is bolted to. room.js draws to these same
// rectangles, so what glows under the cursor is what answers the click.

export const HOTSPOTS = [
  { id: 'keypad', x: 974, y: 148, w: 66, h: 96, label: 'Keypad bolt' },
  { id: 'chain', x: 1012, y: 312, w: 84, h: 84, label: 'Chain dial lock' },
  { id: 'deadbolt', x: 1066, y: 252, w: 44, h: 76, label: 'Iron deadbolt' },
  { id: 'drawer', x: 512, y: 448, w: 158, h: 74, label: 'Desk drawer' },
  { id: 'plaque', x: 366, y: 64, w: 208, h: 42, label: 'Brass plaque' },
  { id: 'chart', x: 588, y: 124, w: 156, h: 176, label: 'Star chart' },
  { id: 'clock', x: 758, y: 114, w: 84, h: 232, label: 'Stopped clock' },
  { id: 'tide', x: 848, y: 142, w: 60, h: 232, label: 'Tide gauge' },
  { id: 'window', x: 372, y: 116, w: 188, h: 306, label: 'Window — storm, sea, gulls' },
  { id: 'rug', x: 430, y: 556, w: 436, h: 84, label: 'Worn rug' },
  { id: 'desk', x: 330, y: 402, w: 348, h: 48, label: 'Charts and candle' },
  { id: 'bookshelf', x: 164, y: 136, w: 160, h: 388, label: 'Tide tables' },
  { id: 'door', x: 954, y: 100, w: 166, h: 446, label: 'The door — three locks' },
  { id: 'plant', x: 1124, y: 424, w: 96, h: 140, label: 'A patient fern' },
  { id: 'chair', x: 188, y: 456, w: 128, h: 150, label: "Keeper's chair" },
];

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Canvas pixels from a pointer event, whatever size the page scaled to.
export function toCanvas(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) * (canvas.width / box.width),
    y: (event.clientY - box.top) * (canvas.height / box.height),
  };
}

// Fit the 1280x720 frame into the window, keeping its shape.
export function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(720 * scale) + 'px';
}
