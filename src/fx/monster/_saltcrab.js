// Shared by the 용사 학원 원정 마물 '염정 소라게'(mon_saltcrab — 균열 해안 원정지 d4) effects: rock-salt crystal (white with a pink cast) and the
// teal of the brine it grows from, and its pieces: a salt crystal cluster and a crystal pincer. The rest of the kit is in ./_bellcrab.js.
import { LINE, shape, WHITE } from "./_bellcrab.js";

/** Rock salt, dark to bright (pink cast). */
export const SALT = ["#2a1620", "#54303e", "#86566a", "#b88a9a", "#dcb8c4", "#f2dce2", "#fff4f6", "#ffffff"];
/** Sea teal (brine), dark to bright. */
export const SEA = ["#04161a", "#0a3236", "#125458", "#1e7e7c", "#36aaa0", "#78d2c4", "#c4f0e6", "#ffffff"];

/** A crystal: a six-sided prism standing at (x, y), height h, half width w, leaning lean (radians): faces in two tones, a white edge. */
export function crystal(p, x, y, h, w, lean, C, k = 1, d = false) {
  if (h < 2 || k <= 0) return;
  const c = Math.sin(lean), s = Math.cos(lean), T = (u, o) => [x + c * h * u + s * o, y - s * h * u + c * o];
  const pts = [T(0, -w), T(0.78, -w), T(1, 0), T(0.78, w), T(0, w)];
  if (d) { shape(p, pts, C[4], LINE); return; }
  p.poly(pts, C[3], k); p.poly([T(0, 0), T(0.78, 0), T(1, 0), T(0.78, w), T(0, w)], C[5], k); p.line(...T(0.05, 0), ...T(0.95, 0), WHITE, k * 0.7);
}

/** A crystal pincer (one jaw) hinged at (x, y), pointing along a, length L, opened by o radians (+ up jaw, - low jaw by side). */
export function jaw(p, x, y, a, L, side, C, k = 1, d = false) {
  if (L < 3 || k <= 0) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s * side, ny = c * side, T = (u, q) => [x + c * L * u + nx * q * L, y + s * L * u + ny * q * L];
  const pts = [T(0, 0.05), T(0.35, -0.22), T(0.75, -0.25), T(1.02, -0.06), T(0.92, 0.02), T(0.7, -0.08), T(0.5, -0.02), T(0.3, 0.06), T(0, 0.12)];
  if (d) { shape(p, pts, C[4], LINE); return; }
  p.poly(pts, C[3], k); p.line(...T(0.15, -0.08), ...T(0.8, -0.18), C[5], k); p.dot(...T(0.95, -0.08), WHITE, k);
}
