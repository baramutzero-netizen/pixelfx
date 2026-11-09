// Shared by the 용사 학원 원정 마물 '심해 염수해파리'(mon_jelly — 균열 해안 원정지 d4) effects: the sickly green of its brine venom and the violet ·
// cyan glow of the deep, and its pieces: a jellyfish bell and a stinging tentacle. The rest of the kit is in ./_bellcrab.js.
import { LINE, shape, blob, capsule, WHITE } from "./_bellcrab.js";

/** Brine venom green, dark to bright. */
export const TOX = ["#0a1606", "#1c3410", "#34581a", "#548424", "#7eb030", "#b2d85a", "#e2f6a8", "#ffffff"];
/** Deep glow (violet into cyan), dark to bright. */
export const BIO = ["#0c0a26", "#1e1c56", "#323a8e", "#3c68c0", "#4ca6e0", "#86dcf2", "#d0f6ff", "#ffffff"];

/** A jellyfish bell with its rim at (x, y), radius r, squash sq: translucent dome, a bright rim, glow dots. */
export function dome(p, x, y, r, sq, B, k = 1, d = false) {
  if (r < 2 || k <= 0) return;
  const ry = r * 0.8 * sq;
  if (d) { const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * ry]); } shape(p, pts, B[4], LINE); blob(p, x - r * 0.35, y - ry * 0.55, r * 0.16, WHITE, 0, LINE); return; }
  p.shade(x - r - 1, y - ry - 1, x + r + 1, y + 1, (px, py) => { const dx = (px - x) / r, dy = (py - y) / ry; if (py > y || dx * dx + dy * dy > 1) return; return dx * dx + dy * dy > 0.7 ? B[5] : B[3]; }, k * 0.75);
  p.dot(x - r * 0.35, y - ry * 0.55, WHITE, k); p.dot(x + r * 0.3, y - ry * 0.4, B[6], k);
}

/** A tentacle from (x0, y0) to (x1, y1), waving by wave, phase ph: a thin wavy strand (chunky capsules when d). */
export function tentacle(p, x0, y0, x1, y1, wave, ph, c, k = 1, d = false) {
  if (k <= 0) return;
  const n = 10, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  let px = x0, py = y0;
  for (let i = 1; i <= n; i++) { const u = i / n, o = Math.sin(u * 5 + ph) * wave * u, qx = x0 + dx * u + nx * o, qy = y0 + dy * u + ny * o;
    if (d) capsule(p, px, py, qx, qy, 1.1, c, false, LINE); else p.line(px, py, qx, qy, c, k); px = qx; py = qy; }
}
