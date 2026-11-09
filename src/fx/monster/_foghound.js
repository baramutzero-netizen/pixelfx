// Shared by the 용사 학원 마물 '안개 사냥개'(mon_foghound — 원정지 d2 안개 성터) effects: frost blue of its fangs, the white of the fog it runs
// in, and a pair of snapping jaws. Files starting with _ are helpers, not effects.
import { WHITE, hex } from "../../core/index.js";
import { LINE, shape } from "./_d12kit.js";

/** Frost, dark to bright. */
export const FROST = ["#06141e", "#0c2a3e", "#16506e", "#2a80a2", "#50aecc", "#8ad4e8", "#cceef6", "#ffffff"];
/** Fog, cold grey, dark to bright. */
export const FOG = ["#14181e", "#2a3038", "#465058", "#6c7680", "#98a2aa", "#c2cad0", "#e6eaee", "#ffffff"];
/** Warmth drawn out of a body (온기). */
export const EMBER = ["#200a04", "#4a1606", "#8a2c0c", "#c84c18", "#f07c2e", "#ffb060", "#ffe0b0", "#ffffff"];

/** Jaws at (x, y): open 0..1 (1 = wide), w wide — an upper and a lower row of fangs closing on the middle. */
const FROST_ = FROST.map(hex);
const FOG_ = FOG.map(hex);

export function jaws(p, x, y, w, open, k = 1, d = false) {
  if (k <= 0) return;
  const gap = 4 + 14 * open, n = 4;
  for (const s of [-1, 1]) {
    const yy = y + s * gap;
    if (d) { for (let i = 0; i < n; i++) { const fx = x - w / 2 + (i + 0.5) * (w / n); shape(p, [[fx - 3.5, yy], [fx, yy - s * 8], [fx + 3.5, yy]], i % 2 ? FROST_[5] : WHITE, LINE); } continue; }
    p.line(x - w / 2, yy, x + w / 2, yy, FROST_[3], k);
    for (let i = 0; i < n; i++) { const fx = x - w / 2 + (i + 0.5) * (w / n); p.tri(fx - 2.6, yy, fx, yy - s * 7, fx + 2.6, yy, i % 2 ? FROST_[5] : FROST_[6], k); p.dot(fx, yy - s * 5, WHITE, k); }
  }
}
