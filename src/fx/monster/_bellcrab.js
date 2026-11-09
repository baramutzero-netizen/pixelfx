// Shared by the 용사 학원 원정 마물 '금 간 종게'(mon_bellcrab — 종탑 원정지 d3) effects: the green bronze of its fallen bell, the gold of the
// crack running down it. It also carries the small kit the d3 · d4 field monsters (bellcrab · clockcrow · choir · saltcrab · jelly · diver) draw with:
// a gravity spray, an upright shock ring, chevrons up or down, a crystal shard, floor cracks, rising bubbles, a music note, a gear.
// d draws everything chunky (데포르메 — ../holy/_chibi.js). Files starting with _ are helpers, not effects.
import { TAU, WHITE, clamp } from "../../core/index.js";
import { LINE, blob, band, star } from "../holy/_chibi.js";
import { shape, capsule } from "../arcane/_chibi_timemage.js";
export { floorRing, puff } from "../arcane/_gunner.js";
export { pow } from "./_muscle.js";
export { LINE, blob, band, star, shape, capsule, TAU, WHITE };

/** Bell bronze, verdigris dark to bright. */
export const BRONZE = ["#0e1a14", "#1c3a2c", "#2c5a40", "#4a7c4e", "#7ea25a", "#b8c87a", "#e6eab8", "#ffffff"];
/** The gold of the crack (and the ring of the toll), dark to bright. */
export const CRACKG = ["#2a1604", "#5c3608", "#9a6410", "#d0941c", "#f2c03a", "#ffe07a", "#fff4c4", "#ffffff"];

/** Particles flying from (x, y) under gravity: list [{a, v, r}], time u. c1 / c2 alternate. */
export function spray(p, x, y, list, u, c1, c2, k = 1, d = false, g = 170) {
  if (k <= 0 || u <= 0) return;
  list.forEach((q, i) => {
    const px = x + Math.cos(q.a) * q.v * u, py = y + Math.sin(q.a) * q.v * u + g * u * u;
    if (d) { blob(p, px, py, q.r || 1.8, i % 2 ? c1 : c2, 0, LINE); return; }
    p.disc(px, py, (q.r || 1.6) * 0.75, i % 2 ? c1 : c2, k);
  });
}

/** An upright ring (seen from the side — an ellipse rx × ry) at (x, y): dots, or a chunky band when d. keep(angle) picks the part. */
export function ringV(p, x, y, rx, ry, c, k = 1, d = false, w = 2, inner = null, keep = null) {
  if (k <= 0 || ry < 1 || (d && k < 0.35)) return;   // chunky rings can't fade — they just go a moment early
  if (d) { band(p, x, y, Math.max(1, rx), ry / Math.max(1, rx), w, c, inner == null ? c : inner, keep); return; }
  for (let a = 0; a < TAU; a += 0.6 / Math.max(rx, ry)) { if (keep && !keep(a)) continue; p.dot(x + Math.cos(a) * rx, y + Math.sin(a) * ry, c, k); }
}

/** n chevrons stacked from (x, y): dir -1 points up (a buff), +1 points down (a debuff); s half width, gap between them. */
export function chevs(p, x, y, n, dir, s, gap, c, c2, k = 1, d = false) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const cy = y + dir * i * gap, t = Math.max(1.2, s * 0.35);
    const pts = [[x - s, cy - dir * s * 0.6], [x, cy + dir * s * 0.1], [x + s, cy - dir * s * 0.6], [x + s, cy - dir * s * 0.6 + dir * t], [x, cy + dir * s * 0.1 + dir * t], [x - s, cy - dir * s * 0.6 + dir * t]];
    if (d) shape(p, pts, i % 2 ? c2 : c, LINE); else p.poly(pts, i % 2 ? c2 : c, k);
  }
}

/** A crystal shard: tip at (x, y) along angle a, length L, half width w; fill, a bright edge. */
export function shard(p, x, y, a, L, w, c, hi, k = 1, d = false) {
  if (L < 1 || k <= 0) return;
  const cx = Math.cos(a), sx = Math.sin(a), nx = -sx, ny = cx, bx = x - cx * L, by = y - sx * L;
  const pts = [[x, y], [bx + nx * w, by + ny * w], [bx - cx * L * 0.15, by - sx * L * 0.15], [bx - nx * w, by - ny * w]];
  if (d) { shape(p, pts, c, LINE); return; }
  p.poly(pts, c, k); p.line(x, y, bx + nx * w * 0.6, by + ny * w * 0.6, hi, k);
}

/** Floor cracks from (x, y): list [{a, L, j:[5 jitters]}], growth u (0..1), on a floor squashed by sy. */
export function cracks(p, x, y, list, u, sy, c, c2, k = 1, d = false) {
  if (k <= 0 || u <= 0) return;
  list.forEach((q) => {
    let px = x, py = y;
    for (let s = 0; s < 5; s++) {
      const L = (q.L * u) / 5, nx = px + Math.cos(q.a) * L, ny = py + Math.sin(q.a) * L * sy + q.j[s] * 0.3 * u;
      if (d) capsule(p, px, py, nx, ny, 1.1, c, false, LINE); else { p.line(px, py, nx, ny, c, k); if (c2) p.line(px, py + 1, nx, ny + 1, c2, k * 0.5); }
      px = nx; py = ny;
    }
  });
}

/** Bubbles rising from around (x, y): list [{x, t0, v, r, w}], at time t; they wobble and pop after life. */
export function bubbles(p, x, y, list, t, c, hi, k = 1, d = false, life = 0.6) {
  if (k <= 0) return;
  list.forEach((b) => {
    const u = (t - b.t0) / life; if (u <= 0 || u >= 1) return;
    const bx = x + b.x + Math.sin(u * 6 + b.w) * 2, by = y - b.v * u * life, r = b.r * (u > 0.85 ? 1 + (u - 0.85) * 3 : 1);
    if (d) { blob(p, bx, by, r, c, hi, LINE); return; }
    p.circle(bx, by, r, c, k * (1 - u * 0.5)); p.dot(bx - r * 0.4, by - r * 0.4, hi, k);
  });
}

/** A music note (eighth note) at (x, y) — head bottom-left, stem up, a flag; size s. */
export function note(p, x, y, s, c, k = 1, d = false) {
  if (s < 2 || k <= 0) return;
  if (d) { capsule(p, x + s * 0.45, y, x + s * 0.45, y - s * 1.4, Math.max(0.8, s * 0.12), c, false, LINE); capsule(p, x + s * 0.45, y - s * 1.4, x + s * 1.0, y - s * 1.0, Math.max(0.8, s * 0.12), c, false, LINE); blob(p, x, y, s * 0.5, c, WHITE, LINE); return; }
  p.ellipse(x, y, s * 0.5, s * 0.38, c, k); p.disc(x, y, s * 0.36, c, k);
  p.line(x + s * 0.45, y, x + s * 0.45, y - s * 1.4, c, k); p.line(x + s * 0.45, y - s * 1.4, x + s * 1.0, y - s * 1.0, c, k); p.line(x + s * 0.45, y - s * 1.15, x + s * 0.95, y - s * 0.8, c, k * 0.7);
}

/** A gear at (x, y), radius r, n teeth, turned rot: rim, teeth, a hub. */
export function gear(p, x, y, r, n, rot, c, hub, k = 1, d = false) {
  if (r < 2 || k <= 0) return;
  const pts = [];
  for (let i = 0; i < n * 4; i++) { const a = rot + (i / (n * 4)) * TAU, rr = i % 4 < 2 ? r * 1.22 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  if (d) { shape(p, pts, c, LINE); blob(p, x, y, r * 0.42, hub, 0, LINE); return; }
  p.poly(pts, c, k); p.disc(x, y, r * 0.5, hub, k); p.disc(x, y, r * 0.2, c, k);
}

/** A soft flash disc (skipped when d — chunky things don't glow). */
export function flash(p, x, y, r, c, k, d) { if (!d && k > 0) p.glow(x, y, r, c, k); }

/** Pop size over d seconds after t0 (0 → overshoot → 1), shrink to 0 between a and b — chunky timing helpers. */
export const popIn = (v, dur = 0.12) => (v <= 0 ? 0 : v >= dur ? 1 : 1 + 2.2 * Math.pow(v / dur - 1, 3) + 1.2 * Math.pow(v / dur - 1, 2));
export const fade = (v, a, b) => 1 - clamp((v - a) / (b - a));

/** A bell (open mouth down) with its bottom rim at (x, y), height h: bronze body, a lip, a gold crack down it; tilt rot. */
export function bell(p, x, y, h, rot, B, G, k = 1, d = false, crack = true) {
  if (h < 3 || k <= 0) return;
  const w = h * 0.62, c = Math.cos(rot), s = Math.sin(rot), T = (px, py) => [x + px * c - py * s, y + px * s + py * c];
  const outline = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12, yy = -h * u, ww = w * (u < 0.15 ? 1.08 - u * 0.5 : 1 - 0.55 * Math.pow((u - 0.15) / 0.85, 1.4)); outline.push(T(-ww, yy)); }
  for (let i = 12; i >= 0; i--) { const u = i / 12, yy = -h * u, ww = w * (u < 0.15 ? 1.08 - u * 0.5 : 1 - 0.55 * Math.pow((u - 0.15) / 0.85, 1.4)); outline.push(T(ww, yy)); }
  if (d) { shape(p, outline, B[4], LINE); const [a0, b0] = T(-w * 0.95, -h * 0.08), [a1, b1] = T(w * 0.95, -h * 0.08); capsule(p, a0, b0, a1, b1, Math.max(1, h * 0.07), B[5], false, LINE);
    if (crack) { const q = [T(w * 0.1, -h * 0.9), T(-w * 0.12, -h * 0.6), T(w * 0.12, -h * 0.35), T(-w * 0.05, -h * 0.1)]; for (let i = 0; i < 3; i++) capsule(p, q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], 0.9, G[5], false, LINE); }
    const [hx, hy] = T(-w * 0.35, -h * 0.6); blob(p, hx, hy, Math.max(1, h * 0.08), WHITE, 0, LINE); return; }
  p.poly(outline, B[3], k);
  p.poly(outline.slice(0, 13).map(([px, py], i) => i < 13 ? [px + (x - px) * 0.35, py] : [px, py]).concat(outline.slice(0, 13).reverse()), B[4], k * 0.8);
  const [a0, b0] = T(-w * 1.05, -h * 0.07), [a1, b1] = T(w * 1.05, -h * 0.07); p.line(a0, b0, a1, b1, B[5], k); p.line(a0, b0 + 1, a1, b1 + 1, B[2], k);
  if (crack) { const q = [T(w * 0.1, -h * 0.9), T(-w * 0.12, -h * 0.6), T(w * 0.12, -h * 0.35), T(-w * 0.05, -h * 0.1)]; for (let i = 0; i < 3; i++) p.line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], G[5], k); }
  const [hx, hy] = T(-w * 0.4, -h * 0.65); p.dot(hx, hy, B[6], k); p.dot(hx, hy + 1, B[6], k * 0.7);
}
