// Shared by the 용사 학원 희귀 마물 '그뉵이용'(mon_muscle — 분홍 드래곤 슬라임) effects: the bubblegum pink of its jelly, the yellow of its
// eyes, and the comic pieces it needs: a jelly fist, a jagged POW star, a jelly drop. d draws them chunky (데포르메 — ../holy/_chibi.js).
// Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";
import { LINE, blob } from "../holy/_chibi.js";
import { shape } from "../arcane/_chibi_timemage.js";
export { floorRing, puff } from "../arcane/_gunner.js";

/** Jelly pink, dark to bright. */
export const PINK = ["#3a0a20", "#741840", "#b42c66", "#e44e8e", "#ff7eb0", "#ffb2d2", "#ffe2ee", "#ffffff"];
/** Eye yellow, dark to bright (the POW stars). */
export const YEL = ["#2e2004", "#6a4a0a", "#b08414", "#e8bc22", "#ffdc4a", "#fff08a", "#fffad0", "#ffffff"];
/** Dust, warm grey. */
export const DUST = ["#1c1814", "#3a332c", "#5c5248", "#827668", "#a89a8a", "#cabeb0", "#ebe4dc", "#ffffff"];

/** A jelly fist facing right at (x, y), size r: a round mitt with three knuckle bumps and a thumb, a white shine. squash < 1 flattens it on contact. */
export function fist(p, x, y, r, P, k = 1, d = false, squash = 1) {
  if (r < 2 || k <= 0) return;
  const rx = r * (2 - squash), ry = r * squash;
  if (d) {
    blob(p, x - rx * 0.2, y, Math.max(rx, ry) * 0.9, P[4], P[6], LINE);
    for (let i = 0; i < 3; i++) blob(p, x + rx * 0.62, y - ry * 0.55 + i * ry * 0.55, ry * 0.32, P[4], 0, LINE);
    blob(p, x - rx * 0.1, y + ry * 0.75, ry * 0.32, P[3], 0, LINE);
    return;
  }
  p.shade(x - rx * 1.3, y - ry * 1.3, x + rx * 1.3, y + ry * 1.3, (px, py) => {
    const dx = (px - x) / rx, dy = (py - y) / ry, q = dx * dx + dy * dy;
    const kn = dx > 0.5 && Math.abs(Math.sin(dy * 4.7)) > 0.25 ? 0.12 : 0;
    if (q > 1 + kn) return;
    if (q > 0.78 + kn) return P[2];
    return dx < -0.25 && dy < -0.2 && q < 0.45 ? P[6] : dy > 0.35 ? P[3] : P[4];
  }, k);
  p.dot(x - rx * 0.35, y - ry * 0.45, WHITE, k);
}

/** A jagged comic star at (x, y): n points, outer s, inner s * 0.55, turned rot — fill with a pale middle. */
export function pow(p, x, y, s, n, rot, fill, mid, k = 1, d = false) {
  if (s < 2 || k <= 0) return;
  const pts = [];
  for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU, r = i % 2 ? s * 0.55 : s * (0.85 + 0.15 * ((i * 7) % 3) / 2); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  if (d) { shape(p, pts, fill, LINE); blob(p, x, y, s * 0.32, mid, WHITE, LINE); return; }
  p.poly(pts, fill, k);
  p.poly(pts.map(([px, py]) => [x + (px - x) * 0.6, y + (py - y) * 0.6]), mid, k);
  p.disc(x, y, s * 0.18, WHITE, k);
}

/** Jelly drops flying from (x, y): list [{a, v, r}], time u under gravity g. */
export function jelly(p, x, y, list, u, P, k = 1, d = false, g = 170) {
  if (k <= 0 || u <= 0) return;
  list.forEach((q, i) => {
    const px = x + Math.cos(q.a) * q.v * u, py = y + Math.sin(q.a) * q.v * u + g * u * u;
    if (d) { blob(p, px, py, q.r || 1.8, i % 2 ? P[4] : P[5], 0, LINE); return; }
    p.disc(px, py, (q.r || 1.6) * 0.8, i % 2 ? P[4] : P[3], k); p.dot(px - 0.5, py - 0.5, P[6], k);
  });
}
export { TAU, WHITE };
