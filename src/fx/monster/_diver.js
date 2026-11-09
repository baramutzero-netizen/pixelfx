// Shared by the 용사 학원 원정 마물 '침몰한 잠수병'(mon_diver — 균열 해안 원정지 d4) effects: the rust and old brass of the sunken diving suit and
// the dark blue of the rift water inside it, and its piece: a corroded trident. The rest of the kit is in ./_bellcrab.js.
import { LINE, shape, capsule, WHITE } from "./_bellcrab.js";

/** Rust and old brass, dark to bright. */
export const RUSTB = ["#1a0c06", "#3e1c0c", "#6e3414", "#a0561e", "#c88434", "#e4b464", "#f6e2b0", "#ffffff"];
/** Rift water, deep blue, dark to bright. */
export const DEEPW = ["#040a1a", "#081a3a", "#0e2e60", "#18488c", "#2a6cb8", "#5c9ede", "#a8d2f6", "#ffffff"];

/** A trident pointing along a with its middle tine tip at (x, y): shaft length L. */
export function trident(p, x, y, a, L, R, k = 1, d = false) {
  if (L < 4 || k <= 0) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, T = (u, o) => [x - c * u + nx * o, y - s * u + ny * o], w = Math.max(2.5, L * 0.12);
  if (d) {
    capsule(p, ...T(8, 0), ...T(L, 0), 1.3, R[3], false, LINE);
    capsule(p, ...T(9, -w), ...T(9, w), 1.2, R[4], false, LINE);
    for (const o of [-w, 0, w]) shape(p, [T(o ? 3 : 0, o), T(10, o - 1.6), T(10, o + 1.6)], R[5], LINE);
    return;
  }
  p.line(...T(8, 0), ...T(L, 0), R[3], k); p.line(...T(8, 1), ...T(L, 1), R[2], k);
  p.line(...T(9, -w), ...T(9, w), R[4], k);
  for (const o of [-w, 0, w]) { p.line(...T(o ? 3 : 0, o), ...T(9, o), R[5], k); p.dot(...T(o ? 3 : 0, o), WHITE, k); }
}
