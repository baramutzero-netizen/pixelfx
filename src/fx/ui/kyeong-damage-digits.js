// The damage numbers' digits (combat_lab.gd: damage_numbers.gd), brush-stroked and slanted, drawn at their own size
// for each style — never scaled, so a pixel is a pixel. One frame a glyph: 12 rows of 10 digits (0-9), a 24 x 30
// cell, the digit's foot at (12, 24). Rows come in pairs, the style as it is and its white hit-flash:
//   0 ivory (a first blow) · 1 yellow · 2 orange · 3 red, cracked · 4 crimson, white-hot core, cracked, dripping
//   5 violet: what Kime takes.
// The further up, the larger and the more it hurts (a chain of blows climbs them).
import { hex, Rng } from "../../core/index.js";

export const CELL = [24, 30];
export const STYLES = [
  { h: 10, w: 1.9, slant: 0.0, pal: ["#a89878", "#efe6cf", "#ffffff", "#ffffff"] },
  { h: 11, w: 2.2, slant: 0.08, pal: ["#c07a10", "#ffd23e", "#fff2a0", "#ffffff"] },
  { h: 13, w: 2.6, slant: 0.14, pal: ["#b03c0a", "#ff8a1e", "#ffc45a", "#fff0c0"] },
  { h: 16, w: 3.2, slant: 0.2, pal: ["#7c0f14", "#e22a24", "#ff6a48", "#ffc0a0"], crack: "#3a060a" },
  { h: 19, w: 3.9, slant: 0.24, pal: ["#5a0008", "#c80f1e", "#ff3a30", "#ffd8c0"], crack: "#2a0006", core: "#fff0d8", rim: "#4a0010", drip: true },
  { h: 13, w: 2.6, slant: 0.1, pal: ["#5a1a8c", "#b450e6", "#e09aff", "#ffffff"] },
];

export const meta = {
  name: "Kyeong damage digits",
  desc: "Brushy slanted digits in six styles from a light ivory tap to a cracked, dripping crimson blow, each with its white hit-flash.",
  tags: ["ui", "damage", "number", "digits", "font", "combat"],
  size: CELL,
  origin: [0, 0],
  duration: (STYLES.length * 2 * 10) / 20,
  loop: true,
  fps: 20,
  bg: "dark",
  options: { seed: 4 },
};

const INK = hex("#160a0c");
const WHITE = hex("#ffffff");
// the strokes, in a unit box (x right, y down)
const STROKES = [
  [[[0.22, 0], [0.78, 0], [1, 0.2], [1, 0.8], [0.78, 1], [0.22, 1], [0, 0.8], [0, 0.2], [0.22, 0]]],
  [[[0.15, 0.28], [0.55, 0], [0.55, 1]], [[0.15, 1], [0.95, 1]]],
  [[[0, 0.2], [0.22, 0], [0.78, 0], [1, 0.2], [1, 0.42], [0, 1], [1, 1]]],
  [[[0, 0.1], [0.22, 0], [0.78, 0], [1, 0.15], [1, 0.34], [0.75, 0.48], [0.35, 0.48]], [[0.75, 0.48], [1, 0.62], [1, 0.85], [0.78, 1], [0.22, 1], [0, 0.9]]],
  [[[0.76, 1], [0.76, 0], [0, 0.7], [1, 0.7]]],
  [[[0.98, 0], [0.12, 0], [0.05, 0.45], [0.72, 0.42], [1, 0.58], [1, 0.84], [0.78, 1], [0.22, 1], [0, 0.9]]],
  [[[0.9, 0.06], [0.7, 0], [0.26, 0], [0, 0.26], [0, 0.8], [0.22, 1], [0.78, 1], [1, 0.82], [1, 0.62], [0.78, 0.46], [0.22, 0.46], [0, 0.62]]],
  [[[0, 0], [1, 0], [0.38, 1]]],
  [[[0.26, 0], [0.74, 0], [0.94, 0.15], [0.94, 0.33], [0.74, 0.47], [0.26, 0.47], [0.06, 0.33], [0.06, 0.15], [0.26, 0]], [[0.26, 0.47], [0, 0.62], [0, 0.85], [0.22, 1], [0.78, 1], [1, 0.85], [1, 0.62], [0.74, 0.47]]],
  [[[0.1, 0.94], [0.3, 1], [0.74, 1], [1, 0.74], [1, 0.2], [0.78, 0], [0.22, 0], [0, 0.18], [0, 0.38], [0.22, 0.54], [0.78, 0.54], [1, 0.38]]],
];

const distSeg = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const u = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
  return Math.hypot(px - ax - dx * u, py - ay - dy * u);
};

// the width a digit of this style takes in a number (damage_numbers.gd ADVANCE)
export const advance = (s) => Math.round(s.h * 0.6 + s.w) + 1;

const cache = new Map();
function glyph(si, d, seed) {
  const key = si + ":" + d;
  if (cache.has(key)) return cache.get(key);
  const s = STYLES[si], [CW, CH] = CELL, R = new Rng(seed * 100 + si * 10 + d);
  const gw = s.h * 0.6, top = 24 - s.h, left = 12 - gw / 2 - (s.slant * s.h) / 2;
  const dist = new Float32Array(CW * CH).fill(99);
  for (const line of STROKES[d])
    for (let i = 0; i + 1 < line.length; i++) {
      const pt = ([x, y]) => [left + x * gw + (1 - y) * s.slant * s.h, top + s.w / 2 + y * (s.h - s.w)];
      const [ax, ay] = pt(line[i]), [bx, by] = pt(line[i + 1]);
      for (let y = 0; y < CH; y++)
        for (let x = 0; x < CW; x++) dist[y * CW + x] = Math.min(dist[y * CW + x], distSeg(x + 0.5, y + 0.5, ax, ay, bx, by));
    }
  const fill = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && dist[y * CW + x] <= s.w / 2;
  const px = new Array(CW * CH).fill(null);   // null: empty · else a colour key
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      if (!fill(x, y)) continue;
      const v = (y - top) / s.h;
      let c = v < 0.34 ? 2 : v < 0.72 ? 1 : 0;
      if (!fill(x - 1, y) || !fill(x, y - 1)) c = Math.min(3, c + 1);   // lit from the top left
      if (!fill(x + 1, y) && !fill(x, y + 1)) c = Math.max(0, c - 1);
      if (s.core && v < 0.55 && dist[y * CW + x] <= s.w * 0.2) c = "core";   // white-hot at the top, running to crimson
      px[y * CW + x] = c;
    }
  if (s.crack) {
    // a jagged crack or two across the digit
    for (let k = 0; k < 1; k++) {
      let x = 12 + R.range(-3, 3), y = top + R.range(0, s.h * 0.2), dir = R.range(-0.5, 0.5);
      while (y < 24) {
        if (fill(Math.round(x), Math.round(y))) px[Math.round(y) * CW + Math.round(x)] = "crack";
        y += 1;
        x += dir + R.range(-0.6, 0.6);
        if (R.range(0, 1) < 0.25) dir = -dir;
      }
    }
  }
  if (s.drip) {
    // it runs: a few drips off the foot
    for (let k = 0; k < 2; k++) {
      const x = Math.round(12 + R.range(-gw / 2, gw / 2));
      let y = 23;
      while (y > top && !fill(x, y)) y--;
      if (y <= top) continue;
      const len = Math.round(R.range(2, 4));
      for (let i = 1; i <= len && y + i < CH - 1; i++) px[(y + i) * CW + x] = i === len ? 1 : 0;
    }
  }
  // the ink line round it, and for the worst blow a dark red rim round that
  const has = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && px[y * CW + x] !== null && px[y * CW + x] !== "ink" && px[y * CW + x] !== "rim";
  const near = (x, y, r, f) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (f(x + dx, y + dy)) return true; return false; };
  const body = px.slice();
  const bodyHas = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && body[y * CW + x] !== null;
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++)
      if (!bodyHas(x, y)) {
        if (near(x, y, 1, bodyHas)) px[y * CW + x] = "ink";
        else if (s.rim && Math.abs(x - 12) < 12 && [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dy]) => bodyHas(x + dx, y + dy))) px[y * CW + x] = "rim";
      }
  void has;
  const out = { px, cols: { 0: hex(s.pal[0]), 1: hex(s.pal[1]), 2: hex(s.pal[2]), 3: hex(s.pal[3]), ink: INK, crack: s.crack ? hex(s.crack) : INK, core: s.core ? hex(s.core) : WHITE, rim: s.rim ? hex(s.rim) : INK } };
  cache.set(key, out);
  return out;
}

export function draw(p, t, o) {
  const f = Math.floor(t * meta.fps + 0.5) % (STYLES.length * 20);
  const row = Math.floor(f / 10), d = f % 10, si = row >> 1, flash = row & 1;
  const g = glyph(si, d, o.seed), [CW, CH] = CELL;
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      const k = g.px[y * CW + x];
      if (k === null) continue;
      // the flash: the whole digit white inside its line (the line itself the style's light colour)
      p.px(x, y, flash ? (k === "ink" || k === "rim" ? g.cols[1] : WHITE) : g.cols[k]);
    }
}
