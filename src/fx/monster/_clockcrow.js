// Shared by the 용사 학원 원정 마물 '태엽 까마귀'(mon_clockcrow — 종탑 원정지 d3) effects: clock brass, blued steel of its beak and gear feathers,
// and its pieces: a gear-toothed feather blade and a clock hand. The rest of the kit is in ./_bellcrab.js. Files starting with _ are helpers.
import { LINE, shape, capsule, blob, WHITE } from "./_bellcrab.js";

/** Clock brass, dark to bright. */
export const BRASSC = ["#1c1206", "#46300c", "#7e5a16", "#b88a26", "#e2b640", "#f8da7a", "#fff2c2", "#ffffff"];
/** Blued steel (beak, feathers), dark to bright. */
export const STEEL = ["#0a0e1c", "#1a2440", "#2c3e6a", "#46609a", "#6e8cc6", "#a4bce4", "#dce6f8", "#ffffff"];

/** A feather blade pointing along a, tip at (x, y), length L: a steel vane with three gear notches on its back edge and a brass quill. */
export function feather(p, x, y, a, L, S, B, k = 1, d = false) {
  if (L < 3 || k <= 0) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, w = L * 0.22, T = (u, o) => [x - c * L * u + nx * o, y - s * L * u + ny * o];
  const pts = [T(0, 0), T(0.25, w), T(0.6, w * 1.05), T(0.85, w * 0.7), T(1, 0), T(0.85, -w * 0.5), T(0.7, -w * 0.25), T(0.62, -w * 0.6), T(0.5, -w * 0.3), T(0.4, -w * 0.65), T(0.3, -w * 0.3), T(0.2, -w * 0.55)];
  const [qx, qy] = T(1, 0), [ex, ey] = T(1.25, 0);
  if (d) { shape(p, pts, S[4], LINE); capsule(p, qx, qy, ex, ey, Math.max(0.8, w * 0.25), B[5], false, LINE); return; }
  p.poly(pts, S[4], k); p.line(...T(0.05, 0), ...T(0.95, 0), S[6], k); p.line(qx, qy, ex, ey, B[4], k); p.dot(x, y, WHITE, k);
}

/** A clock hand from (x, y) along a, length L: a brass arrow with a ring at the pivot. */
export function hand(p, x, y, a, L, B, k = 1, d = false, w = 2) {
  if (L < 3 || k <= 0) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, tx = x + c * L, ty = y + s * L;
  const head = [[tx, ty], [tx - c * w * 3 + nx * w * 1.8, ty - s * w * 3 + ny * w * 1.8], [tx - c * w * 3 - nx * w * 1.8, ty - s * w * 3 - ny * w * 1.8]];
  if (d) { capsule(p, x, y, tx - c * w * 2, ty - s * w * 2, w * 0.7, B[4], false, LINE); shape(p, head, B[5], LINE); blob(p, x, y, w * 1.4, B[3], WHITE, LINE); return; }
  p.beam(x, y, tx - c * w * 2, ty - s * w * 2, w * 0.9, B[4], k); p.poly(head, B[5], k); p.circle(x, y, w * 1.4, B[5], k); p.dot(x, y, B[2], k);
}
