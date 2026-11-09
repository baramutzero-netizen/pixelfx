// Shared by the 용사 학원 원정 마물 '종탑 성가석'(mon_choir — 종탑 원정지 d3) effects: weathered chapel stone and the pale violet of the hymn still
// left in it, and its pieces: a stone chip and a singing stone mouth (an arch with an open O). The rest of the kit is in ./_bellcrab.js.
import { LINE, shape, blob, WHITE } from "./_bellcrab.js";

/** Chapel stone, dark to bright. */
export const STONE = ["#16141a", "#2e2a34", "#4a4552", "#6c6676", "#928b9c", "#bab4c2", "#e2dee8", "#ffffff"];
/** Hymn violet (the song in the stone), dark to bright. */
export const HYMN = ["#140a24", "#2e1650", "#4c2a84", "#7046b8", "#9a72de", "#c4a6f2", "#ebdcff", "#ffffff"];

/** A stone chip at (x, y), size s, turned rot. */
export function chip(p, x, y, s, rot, c, hi, k = 1, d = false) {
  if (s < 0.8 || k <= 0) return;
  const pts = [0, 1.7, 3.1, 4.6].map((a, i) => [x + Math.cos(rot + a) * s * (i % 2 ? 0.7 : 1), y + Math.sin(rot + a) * s * (i % 2 ? 0.7 : 1)]);
  if (d) { shape(p, pts, c, LINE); return; }
  p.poly(pts, c, k); p.dot(pts[0][0], pts[0][1], hi, k);
}

/** A singing stone face: a pointed arch niche (bottom at x, y, height h) with two hollow eyes and an open round mouth. */
export function singer(p, x, y, h, S, H, open, k = 1, d = false) {
  if (h < 4 || k <= 0) return;
  const w = h * 0.36, pts = [[x - w, y], [x - w, y - h * 0.62], [x - w * 0.55, y - h * 0.9], [x, y - h], [x + w * 0.55, y - h * 0.9], [x + w, y - h * 0.62], [x + w, y]];
  if (d) { shape(p, pts, S[4], LINE); blob(p, x - w * 0.42, y - h * 0.6, h * 0.08, S[1], 0, LINE); blob(p, x + w * 0.42, y - h * 0.6, h * 0.08, S[1], 0, LINE); blob(p, x, y - h * 0.32, h * (0.08 + 0.1 * open), H[3], H[6], LINE); return; }
  p.poly(pts, S[3], k); p.poly(pts.map(([px, py]) => [x + (px - x) * 0.8, y + (py - y) * 0.92]), S[4], k);
  p.disc(x - w * 0.42, y - h * 0.6, h * 0.07, S[1], k); p.disc(x + w * 0.42, y - h * 0.6, h * 0.07, S[1], k);
  p.ellipse(x, y - h * 0.32, h * (0.06 + 0.07 * open), h * (0.07 + 0.11 * open), S[1], k); p.disc(x, y - h * 0.32, h * (0.05 + 0.08 * open), H[3], k * 0.9);
  p.dot(x - w * 0.6, y - h * 0.8, WHITE, k * 0.6);
}
