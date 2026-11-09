// Chunky (데포르메) shapes for the 용사 학원 마법검사 -d effects, in the style of ../holy/_chibi.js: flat fills, a 1 px dark outline, a white edge —
// a chunky crescent cut, a chunky straight cut and a chunky sword. Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";
import { LINE } from "../holy/_chibi.js";
import { shape, capsule } from "./_chibi_timemage.js";
export { LINE, pop, shrink, blob, star, band, chevron, petal } from "../holy/_chibi.js";
export { capsule, shape } from "./_chibi_timemage.js";
export { SPELL, STEEL, COBALT, ROSE, CUTS } from "./_spellsword.js";

const O = 1.15;

/** keep() for band(): the far half of a floor ring ("back"), the near half ("front") or all (null). */
export const halfOf = (half) => (half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);

/** A chunky crescent cut round (x, y), radius r, squash sy, from a0 to a1, w thick in the middle: fill, a white outer edge, outline. head / tail 0..1. */
export function crescentC(p, x, y, r, sy, a0, a1, w, fill, head = 1, tail = 0, line = LINE) {
  if (r < 2 || head <= tail) return;
  const span = a1 - a0, pad = w + 3;
  p.shade(x - r - pad, y - (r + pad) * sy - pad, x + r + pad, y + (r + pad) * sy + pad, (px, py) => {
    const dx = px - x, dy = (py - y) / sy, d = Math.hypot(dx, dy), g = Math.atan2(dy, dx);
    const u = span > 0 ? ((((g - a0) % TAU) + TAU) % TAU) / span : -((((a0 - g) % TAU) + TAU) % TAU) / span;
    if (u < tail - 0.03 || u > head + 0.03 || u < -0.03 || u > 1.03) return;
    const uu = Math.min(Math.max(u, tail), head), th = Math.max(0.8, w * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, uu))), 0.8)), e = d - r;
    const inside = u >= tail && u <= head && e <= 0 && e >= -th;
    if (inside) return e > -1.6 ? WHITE : fill;
    if (e <= O && e >= -th - O) return line;
  });
}

/** A chunky straight cut from (x0, y0) to (x1, y1), w thick in the middle: fill, a white core, outline. head / tail 0..1. */
export function slashC(p, x0, y0, x1, y1, w, fill, head = 1, tail = 0, line = LINE) {
  if (head <= tail) return;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pad = w + 3;
  p.shade(Math.min(x0, x1) - pad, Math.min(y0, y1) - pad, Math.max(x0, x1) + pad, Math.max(y0, y1) + pad, (px, py) => {
    const u = ((px - x0) * dx + (py - y0) * dy) / (L * L); if (u < tail - 0.02 || u > head + 0.02) return;
    const uu = Math.min(Math.max(u, tail), head), th = Math.max(0.8, (w * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, uu))), 0.7)) / 2), e = Math.abs((px - x0) * nx + (py - y0) * ny);
    if (u >= tail && u <= head && e <= th) return e < th * 0.4 ? WHITE : fill;
    if (e <= th + O) return line;
  });
}

/** A chunky sword, tip at (x, y), pointing along a, blade L long, w half wide: a pointed blade (fill, white fuller), a crossguard and a grip. */
export function swordC(p, x, y, a, L, w, fill, guard, line = LINE) {
  if (L < 4) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, bx = x - c * L, by = y - s * L, sh = x - c * w * 2, sy = y - s * w * 2;
  shape(p, [[x, y], [sh + nx * w, sy + ny * w], [bx + nx * w, by + ny * w], [bx - nx * w, by - ny * w], [sh - nx * w, sy - ny * w]], fill, line);
  for (let d = w * 2.4; d < L - 1; d += 0.5) p.dot(x - c * d, y - s * d, WHITE);
  capsule(p, bx + nx * w * 2.4, by + ny * w * 2.4, bx - nx * w * 2.4, by - ny * w * 2.4, 1.2, guard, false, line);
  capsule(p, bx - c * 1.5, by - s * 1.5, bx - c * (w * 3 + 1), by - s * (w * 3 + 1), 1.1, guard, false, line);
}
