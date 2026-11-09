// Shared by the 용사 학원 룬술사 데포르메(-d) effects: the holy/_chibi.js shapes plus a chunky outlined rune letter, a chunky hexagonal
// rune stone, a chunky wax seal and a down chevron — flat fills, a 1 px dark outline, a white highlight.
// Files starting with _ are helpers, not effects.
import { TAU, WHITE, clamp } from "../../core/index.js";
import { LINE } from "../holy/_chibi.js";
import { runeSegs } from "./_enchanter.js";
export { LINE, pop, shrink, blob, star, band, petal, chevron, plus } from "../holy/_chibi.js";
export { capsule } from "./_chibi_timemage.js";
export { LAPIS, STAR, WAX } from "./_enchanter.js";

const O = 1.15;
const segD = (px, py, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, u = clamp(((px - x0) * dx + (py - y0) * dy) / L); return Math.hypot(px - x0 - dx * u, py - y0 - dy * u); };

/** A chunky rune letter g at (x, y), half height s, strokes w thick: fill, a white core on thick strokes, outline. prog traces it in. */
export function runeC(p, g, x, y, s, w, fill, core = false, prog = 1, lean = 0, line = LINE) {
  if (s < 1.5) return;
  const segs = runeSegs(g, x, y, s, prog, lean), r = w / 2;
  if (!segs.length) return;
  const xs = segs.flatMap((q) => [q[0], q[2]]), ys = segs.flatMap((q) => [q[1], q[3]]);
  p.shade(Math.min(...xs) - r - 2, Math.min(...ys) - r - 2, Math.max(...xs) + r + 2, Math.max(...ys) + r + 2, (px, py) => {
    let d = 1e9; for (const q of segs) d = Math.min(d, segD(px, py, q[0], q[1], q[2], q[3]));
    if (d <= r) return core && r >= 1.2 && d < r * 0.45 ? WHITE : fill;
    if (d <= r + O) return line;
  });
}

/** A chunky hexagonal stone (radius r, turned rot): body with a lit upper rim, outline; a rune g carved in glyph (lit whitens it). */
export function stoneC(p, x, y, r, rot, body, rim, glyph, g, lit = 0, line = LINE) {
  if (r < 2) return;
  const inside = (px, py) => { const dx = px - x, dy = py - y; let m = -1e9; for (let i = 0; i < 6; i++) { const a = rot + (i / 6) * TAU + Math.PI / 6; m = Math.max(m, dx * Math.cos(a) + dy * Math.sin(a)); } return m - r * Math.cos(Math.PI / 6); };
  p.shade(x - r - 3, y - r - 3, x + r + 3, y + r + 3, (px, py) => {
    const e = inside(px, py);
    if (e <= -1.6) return body;
    if (e <= 0) return py < y ? rim : body;
    if (e <= O) return line;
  });
  runeC(p, g, x, y, r * 0.5, Math.max(1.6, r * 0.2), lit > 0.4 ? WHITE : glyph, false, 1, 0, line);
}

/** A chunky wax seal at (x, y), radius r: crimped rim, a pale highlight, drips below (drip 0..1), a dark rune g pressed in. */
export function sealC(p, x, y, r, fill, rim, hi, dark, g, drip = 0, line = LINE) {
  if (r < 1.5) return;
  const D = [[-r * 0.45, r * 0.55 * drip], [r * 0.3, r * 0.85 * drip]];
  p.shade(x - r - 3, y - r - 3, x + r + 3, y + r * 2 + 3, (px, py) => {
    const dx = px - x, dy = py - y, a = Math.atan2(dy, dx), rr = r * (1 + 0.08 * Math.sin(a * 9)), d = Math.hypot(dx, dy);
    let inD = false; for (const [ox, L] of D) if (L > 0.5 && Math.abs(dx - ox) <= r * 0.17 && dy > 0 && dy <= r * 0.8 + L) inD = true;
    if (d <= rr || inD) return d < rr * 0.35 && dx < 0 && dy < 0 ? hi : d > rr - 1.3 && d <= rr ? rim : fill;
    let near = false; for (const [ox, L] of D) if (L > 0.5 && Math.abs(dx - ox) <= r * 0.17 + O && dy > 0 && dy <= r * 0.8 + L + O) near = true;
    if (d <= rr + O || near) return line;
  });
  runeC(p, g, x, y, r * 0.5, Math.max(1.4, r * 0.2), dark, false, 1, 0, dark);
}

/** A down chevron: tip at (x, y + s), arms s wide, t thick. */
export function chevD(p, x, y, s, t, fill, line = LINE) {
  p.shade(x - s - 2, y - t - 2, x + s + 2, y + s + 2, (px, py) => {
    const dx = Math.abs(px - x); if (dx > s + O) return;
    const bot = y + s - dx, v = bot - py;
    if (dx <= s && v >= 0 && v <= t) return fill;
    if (v >= -O && v <= t + O) return line;
  });
}

export { WHITE };
