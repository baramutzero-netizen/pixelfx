// Shared by the 용사 학원 룬술사(enchanter) effects: lapis rune-light (her hair), star gold (the star in her hair), wax-seal crimson
// (마력 봉인), a set of rune letters drawn stroke by stroke, a hexagonal rune stone and a floor rune circle.
// Files starting with _ are helpers, not effects.
import { TAU, WHITE, clamp } from "../../core/index.js";

/** Lapis rune light, dark to bright: night ink, lapis, cobalt, cornflower, periwinkle, ice, white. */
export const LAPIS = ["#070a22", "#131c50", "#1d3488", "#2952c0", "#3c7ae6", "#6ea8ff", "#b6d8ff", "#ffffff"];
/** Star gold (the hairpin) — the engraving sparks. */
export const STAR = ["#1c1204", "#46300a", "#7c5610", "#bc8a1e", "#e8bc36", "#ffe076", "#fff4c4", "#ffffff"];
/** Wax-seal crimson — the binding seal of 마력 봉인. */
export const WAX = ["#14040a", "#380814", "#680e20", "#9a1a2c", "#cc3038", "#ec6a58", "#ffb6a2", "#ffffff"];

/**
 * Rune letters as polylines in a box x ∈ [-0.6, 0.6], y ∈ [-1, 1] (y down). Names follow the elder futhark.
 * 0 fehu · 1 uruz · 2 thurisaz · 3 ansuz · 4 raido · 5 kenaz · 6 gebo · 7 algiz · 8 tiwaz · 9 sowilo · 10 othala · 11 dagaz · 12 nauthiz · 13 inguz · 14 hagalaz
 */
export const GLYPHS = [
  [[[-0.35, 1], [-0.35, -1]], [[-0.35, -0.15], [0.5, -0.8]], [[-0.35, 0.35], [0.5, -0.3]]],
  [[[-0.45, 1], [-0.45, -1], [0.45, -0.4], [0.45, 1]]],
  [[[-0.35, 1], [-0.35, -1]], [[-0.35, -0.5], [0.45, 0], [-0.35, 0.5]]],
  [[[-0.35, 1], [-0.35, -1]], [[-0.35, -1], [0.45, -0.45]], [[-0.35, -0.4], [0.45, 0.15]]],
  [[[-0.35, 1], [-0.35, -1], [0.4, -0.55], [-0.35, -0.1], [0.45, 1]]],
  [[[0.4, -0.7], [-0.35, 0], [0.4, 0.7]]],
  [[[-0.55, -1], [0.55, 1]], [[0.55, -1], [-0.55, 1]]],
  [[[0, 1], [0, -1]], [[0, -0.15], [-0.55, -0.9]], [[0, -0.15], [0.55, -0.9]]],
  [[[0, 1], [0, -1]], [[-0.55, -0.4], [0, -1], [0.55, -0.4]]],
  [[[-0.4, -1], [0.4, -0.3], [-0.4, 0.3], [0.4, 1]]],
  [[[-0.55, 1], [0.45, -0.25], [0, -1], [-0.45, -0.25], [0.55, 1]]],
  [[[-0.55, -1], [-0.55, 1], [0.55, -1], [0.55, 1], [-0.55, -1]]],
  [[[0, 1], [0, -1]], [[-0.5, -0.45], [0.5, 0.25]]],
  [[[0, -1], [0.55, 0], [0, 1], [-0.55, 0], [0, -1]]],
  [[[-0.45, 1], [-0.45, -1]], [[0.45, 1], [0.45, -1]], [[-0.45, -0.35], [0.45, 0.25]]],
];

/** The strokes of glyph g at (x, y), half height s, drawn up to prog (0..1 of the total length) — a stylus tracing it in. */
export function runeSegs(g, x, y, s, prog = 1, lean = 0) {
  const lines = GLYPHS[((g % GLYPHS.length) + GLYPHS.length) % GLYPHS.length], segs = [];
  let total = 0;
  for (const pl of lines) for (let i = 1; i < pl.length; i++) total += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]);
  let left = total * clamp(prog);
  const P = ([u, v]) => [x + u * s + v * lean * s, y + v * s];
  for (const pl of lines) for (let i = 1; i < pl.length && left > 0; i++) {
    const L = Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]), f = Math.min(1, left / L);
    const a = P(pl[i - 1]), b = P([pl[i - 1][0] + (pl[i][0] - pl[i - 1][0]) * f, pl[i - 1][1] + (pl[i][1] - pl[i - 1][1]) * f]);
    segs.push([a[0], a[1], b[0], b[1], f < 1]);
    left -= L;
  }
  return segs;
}

/** A glowing rune letter: core c (width w), soft halo glo; the stylus tip (when tracing) is a white spark. */
export function rune(p, g, x, y, s, c, k = 1, prog = 1, w = 1.2, glo = null, lean = 0) {
  if (k <= 0 || s < 1) return;
  const segs = runeSegs(g, x, y, s, prog, lean);
  for (const [x0, y0, x1, y1] of segs) {
    if (glo) p.glowLine(x0, y0, x1, y1, Math.max(2, s * 0.45), glo, 0.35 * k);
    if (w <= 1.05) p.line(x0, y0, x1, y1, c, k); else p.beam(x0, y0, x1, y1, w, c, k);
  }
  const last = segs[segs.length - 1];
  if (last && last[4]) { p.disc(last[2], last[3], Math.max(1, w * 0.8), WHITE, k); p.glow(last[2], last[3], 5, glo || c, 0.6 * k); }
}

/** A hexagonal rune stone (radius r, turned rot) with a carved glyph g lit by lit (0..1). */
export function stone(p, x, y, r, rot, body, rim, glyphC, g, lit, k = 1) {
  if (k <= 0 || r < 2) return;
  const pts = Array.from({ length: 6 }, (_, i) => { const a = rot + (i / 6) * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  p.poly(pts, body, k);
  for (let i = 0; i < 6; i++) p.line(pts[i][0], pts[i][1], pts[(i + 1) % 6][0], pts[(i + 1) % 6][1], rim, k);
  rune(p, g, x, y, r * 0.55, glyphC, k * (0.45 + 0.55 * lit), 1, 1, lit > 0.2 ? glyphC : null);
}

/** A floor ellipse (radius r, squash sy) — back (far, sin ≤ 0) / front (near) halves, near half brighter. */
export function floorRing(p, x, y, r, sy, c, k = 1, keep = null, w = 1, a0 = 0, span = TAU) {
  if (r < 1 || k <= 0) return;
  for (let g = a0; g < a0 + span; g += 0.5 / r) {
    const s = Math.sin(g); if (keep === "back" && s > 0) continue; if (keep === "front" && s <= 0) continue;
    for (let o = 0; o < w; o += 0.7) p.dot(x + Math.cos(g) * (r + o), y + s * (r + o) * sy, c, k * (s > 0 ? 1 : 0.65));
  }
}

/** n small runes standing round a floor ellipse (radius r, squash sy), turned by spin; keep picks the far / near half. */
export function runeCircle(p, x, y, r, sy, n, spin, s, c, k = 1, keep = null, glo = null, lit = null) {
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * TAU, sn = Math.sin(a);
    if (keep === "back" && sn > 0) continue; if (keep === "front" && sn <= 0) continue;
    const L = lit ? lit(i) : 0;
    rune(p, i * 3 + 1, x + Math.cos(a) * r, y + sn * r * sy, s, L > 0.4 ? WHITE : c, k * (sn > 0 ? 1 : 0.7) * (0.6 + 0.4 * L), 1, 1, glo);
  }
}

export { WHITE };
