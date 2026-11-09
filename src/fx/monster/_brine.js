// Shared by the 용사 학원 원정 보스 '소금 심연의 촉수'(mon_brine) effects: the deep-sea navy of its tentacles, the aqua of their suckers,
// the pink-white of the salt crystals on its back, and the pieces it needs: a curling tentacle, a salt crystal, a splash of brine.
// Every function takes d (데포르메 — chunky flat shapes with a 1 px dark outline, ../holy/_chibi.js) or not (the original look).
// Files starting with _ are helpers, not effects.
import { TAU, WHITE, clamp } from "../../core/index.js";
import { LINE, blob } from "../holy/_chibi.js";
import { capsule, shape } from "../arcane/_chibi_timemage.js";
export { floorRing, puff } from "../arcane/_gunner.js";

/** The tentacles, deep-sea navy, dark to bright. */
export const DEEP = ["#040a16", "#0a1830", "#12284a", "#1c3c68", "#28588a", "#3a7aaa", "#7ab0d4", "#ffffff"];
/** The suckers and the brine, aqua, dark to bright. */
export const AQUA = ["#06262c", "#0c4a52", "#127a80", "#1cb0b0", "#3cdcd2", "#8cf4ea", "#d4fff8", "#ffffff"];
/** The salt crystals, plum shadow to pink white. */
export const SALT = ["#2a1626", "#5a3048", "#92607a", "#c495a8", "#e4c0c8", "#f6e0e2", "#fff6f4", "#ffffff"];

/** The spine of a tentacle: from (x, y) heading h, length L, curling by c rad/px (more toward the tip by tip). → [[x, y, a]…] every 1.5 px. */
export function spine(x, y, h, L, c, tip = 1.6) {
  const out = [];
  for (let s = 0; s <= L; s += 1.5) {
    out.push([x, y, h]);
    const u = s / L;
    h += c * 1.5 * (1 + (tip - 1) * u * u);
    x += Math.cos(h) * 1.5; y += Math.sin(h) * 1.5;
  }
  return out;
}

/**
 * A tentacle along spine pts, w0 thick at the base to a point: navy body, a lit back edge, aqua suckers along the inner (curl) side.
 * k fades it; d draws it chunky (outlined capsules and round suckers). sucker side: +1 the right of the heading, -1 the left.
 */
export function tentacle(p, pts, w0, D, A, k = 1, d = false, side = 1) {
  if (k <= 0 || pts.length < 2) return;
  const n = pts.length;
  if (d) {
    for (let i = 0; i < n - 1; i += 2) {
      const [x, y] = pts[i], [x1, y1] = pts[Math.min(n - 1, i + 2)], w = Math.max(0.8, w0 * (1 - i / n));
      capsule(p, x, y, x1, y1, w, D[4], false, LINE);
    }
    for (let i = 0; i < n - 1; i += 2) {
      const [x, y] = pts[i], w = Math.max(0.5, w0 * (1 - i / n));
      p.dot(x - Math.sin(pts[i][2]) * -side * w * 0.4, y + Math.cos(pts[i][2]) * -side * w * 0.4, D[5]);
    }
    for (let i = 4; i < n - 4; i += 7) {
      const [x, y, a] = pts[i], w = w0 * (1 - i / n), nx = -Math.sin(a) * side, ny = Math.cos(a) * side;
      blob(p, x + nx * w * 0.7, y + ny * w * 0.7, Math.max(1, w * 0.42), A[4], WHITE, LINE);
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    const [x, y, a] = pts[i], w = Math.max(0.6, w0 * (1 - i / n)), nx = -Math.sin(a), ny = Math.cos(a);
    for (let o = -w; o <= w; o += 0.6) {
      const e = o / w, c = e * side < -0.6 ? D[5] : e * side < -0.2 ? D[4] : e * side > 0.75 ? D[1] : D[3];
      p.dot(x + nx * o, y + ny * o, c, k);
    }
  }
  for (let i = 3; i < n - 2; i += 4) {
    const [x, y, a] = pts[i], w = w0 * (1 - i / n), nx = -Math.sin(a) * side, ny = Math.cos(a) * side, r = Math.max(0.6, w * 0.35);
    p.disc(x + nx * w * 0.6, y + ny * w * 0.6, r, A[3], k);
    p.dot(x + nx * w * 0.6, y + ny * w * 0.6, A[6], k);
  }
}

/** A salt crystal standing at (x, y): height h, half width w, leaning by lean — a pink-white shard with a white edge. */
export function crystal(p, x, y, h, w, lean, S, k = 1, d = false) {
  if (h < 1.5 || k <= 0) return;
  const tip = [x + lean, y - h];
  if (d) { shape(p, [[x - w, y], tip, [x + w, y], [x, y + w * 0.5]], S[4], LINE); p.line(x + lean * 0.5 - w * 0.2, y - h * 0.5, tip[0], tip[1] + 1.5, WHITE, 1); return; }
  p.poly([[x - w - 0.8, y + 0.5], [tip[0], tip[1] - 1], [x + w + 0.8, y + 0.5]], S[1], k);
  p.poly([[x - w, y], tip, [x + w, y]], S[3], k);
  p.poly([[x - w * 0.15, y], tip, [x + w, y]], S[4], k);
  p.line(x + lean * 0.4, y - h * 0.4, tip[0], tip[1], S[6], k);
  p.dot(tip[0], tip[1], WHITE, k);
}

/** A burst of brine drops from (x, y): drops [{a, v}] after time u (s) under gravity — aqua with white foam. */
export function drops(p, x, y, list, u, A, k = 1, d = false, g = 160) {
  if (k <= 0 || u <= 0) return;
  list.forEach((q, i) => {
    const px = x + Math.cos(q.a) * q.v * u, py = y + Math.sin(q.a) * q.v * u + g * u * u;
    if (d) { blob(p, px, py, q.r || 1.6, i % 3 ? A[4] : A[5], 0, LINE); return; }
    p.dot(px, py, i % 3 ? A[4] : A[6], k); p.dot(px - Math.cos(q.a), py - Math.sin(q.a), A[3], k * 0.6);
  });
}

/** keep() for a floor ring: the far half ("back"), the near half ("front") or all. */
export const halfOf = (half) => (half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
/** Whether a point on a floor ellipse at angle a belongs to half. */
export const inHalf = (a, half) => !half || (half === "back" ? Math.sin(a) <= 0 : Math.sin(a) > 0);
export const fade = (t, a, b) => 1 - clamp((t - a) / (b - a));
export { TAU };
