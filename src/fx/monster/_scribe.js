// Shared by the 용사 학원 원정 마물 '묘실 기록관'(mon_scribe — 용사의 무덤 d5) effects: grave ink (indigo-black going violet where it is wet),
// old parchment, and the wine-red of the life it writes away. Pieces: an ink rune letter, an ink blot, a parchment strip, an open book.
// d draws them chunky (데포르메). Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";
import { LINE, blob } from "../holy/_chibi.js";
import { shape, capsule } from "../arcane/_chibi_timemage.js";
export { floorRing } from "../arcane/_gunner.js";

/** Grave ink, dark to bright (indigo → violet sheen). */
export const INK = ["#06040e", "#120c24", "#22163e", "#38245e", "#563888", "#8058b6", "#b896e2", "#ffffff"];
/** Old parchment, dark to bright. */
export const PARCH = ["#1a1208", "#3a2a14", "#6a5028", "#9c7c44", "#c8a868", "#e6d09a", "#f8eccc", "#ffffff"];
/** The life it writes away: wine-red, dark to bright. */
export const LIFE = ["#160408", "#3a0a14", "#681424", "#9a2236", "#c83c4e", "#ea7280", "#fcb8be", "#ffffff"];

/** An ink rune letter at (x, y), s px tall, turned rot, one of a few shapes picked by n. k fades it. */
export function glyph(p, x, y, s, rot, n, c, c2, k = 1, d = false) {
  if (k <= 0 || s < 2) return;
  const C = Math.cos(rot), S = Math.sin(rot), at = (u, v) => [x + (u * C - v * S) * s, y + (u * S + v * C) * s];
  const forms = [[[0, -0.5, 0, 0.5], [0, -0.1, 0.35, -0.45], [0, 0.1, 0.35, -0.2]], [[-0.3, -0.5, -0.3, 0.5], [0.3, -0.5, 0.3, 0.5], [-0.3, 0, 0.3, 0]],
    [[0, -0.5, 0, 0.5], [-0.35, -0.2, 0.35, 0.2]], [[-0.3, 0.5, 0, -0.5], [0, -0.5, 0.3, 0.5], [-0.15, 0.1, 0.15, 0.1]]][n % 4];
  forms.forEach(([a, b, e, f]) => { const [x0, y0] = at(a, b), [x1, y1] = at(e, f);
    if (d) capsule(p, x0, y0, x1, y1, Math.max(0.8, s * 0.09), c, false, LINE); else { p.line(x0, y0, x1, y1, c, k); p.line(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, c2, k * 0.6); } });
}

/** An ink blot at (x, y), radius r, with a few splatter specks (seeded by n). */
export function blot(p, x, y, r, I, k = 1, d = false, n = 0) {
  if (k <= 0 || r < 0.6) return;
  if (d) { blob(p, x, y, r, I[3], I[5], LINE); return; }
  p.disc(x, y, r, I[2], k); p.disc(x - r * 0.25, y - r * 0.25, r * 0.5, I[4], k * 0.8); p.dot(x - r * 0.35, y - r * 0.4, I[6], k);
  for (let i = 0; i < 4; i++) { const a = (n * 2.3 + i * 1.7) % TAU, q = r * (1.4 + ((n + i) % 3) * 0.3); p.dot(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7, I[3], k * 0.8); }
}

/** An open book seen from the front at (x, y) (spine bottom), w wide (both pages), open 0..1 (pages lift from flat), flip 0..1 a page turning. */
export function book(p, x, y, w, open, flip, I, Pa, k = 1, d = false) {
  if (k <= 0 || w < 4) return;
  const h = w * 0.36, lift = h * 0.5 * open, hw = w / 2;
  const page = (sx) => [[x, y], [x + sx * hw, y - lift * 0.4], [x + sx * hw, y - lift * 0.4 - h], [x, y - h * 0.9]];
  if (d) {
    shape(p, [[x - hw - 2, y + 2], [x + hw + 2, y + 2], [x + hw + 2, y - h * 0.3], [x - hw - 2, y - h * 0.3]], I[2], LINE);
    shape(p, page(-1), Pa[5], LINE); shape(p, page(1), Pa[5], LINE);
    if (flip > 0 && flip < 1) { const sx = Math.cos(flip * Math.PI); shape(p, [[x, y], [x + sx * hw * 0.95, y - lift * 0.4 - h * 0.15 * Math.sin(flip * Math.PI)], [x + sx * hw * 0.95, y - lift * 0.4 - h - h * 0.15 * Math.sin(flip * Math.PI)], [x, y - h * 0.9]], Pa[6], LINE); }
    return;
  }
  for (let u = -hw - 2; u <= hw + 2; u += 0.5) for (let v = 0; v <= 2.5; v += 0.5) p.dot(x + u, y + v - Math.abs(u) / hw * lift * 0.4, I[v > 1.5 ? 1 : 3], k);
  for (const sx of [-1, 1]) for (let u = 0; u <= hw; u += 0.5) {
    const base = y - (u / hw) * lift * 0.4, tall = h * (0.9 + 0.1 * u / hw);
    for (let v = 0; v <= tall; v += 0.5) {
      const line = Math.abs(((v / tall) * 9) % 1 - 0.5) < 0.08 && u > 3 && u < hw - 2 && v > tall * 0.12 && v < tall * 0.9;
      p.dot(x + sx * u, base - v, line ? I[3] : u > hw - 1 || v > tall - 1 ? Pa[3] : u < 1.5 ? Pa[4] : Pa[5], k);
    }
  }
  if (flip > 0 && flip < 1) {
    const sx = Math.cos(flip * Math.PI), bend = Math.sin(flip * Math.PI);
    for (let u = 0; u <= hw * 0.95; u += 0.5) for (let v = 0; v <= h * 0.9; v += 0.7) p.dot(x + sx * u, y - (u / hw) * lift * 0.4 - v - bend * u * 0.25, Pa[6], k * 0.9);
  }
}
export { TAU, WHITE };
