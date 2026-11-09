// Shared by the 용사 학원 원정지 d1 · d2 일반 마물 effects (1107 둘째 — 목검 훈련병 · 마력 표적구 · 안개 창병 · 안개 사냥개 · 길 잃은 등불):
// a slash crescent, a contact burst, flying bits, a floor ring (halves for back / front), rising motes and chevrons — each with a chunky
// (데포르메 — ../holy/_chibi.js) form when d. Files starting with _ are helpers, not effects.
import { TAU, WHITE, clamp, ease } from "../../core/index.js";
import { LINE, blob, star, band, chevron } from "../holy/_chibi.js";
import { floorRing, puff } from "../arcane/_gunner.js";
import { capsule, shape } from "../arcane/_chibi_timemage.js";
export { TAU, WHITE, LINE, blob, star, band, chevron, floorRing, puff, capsule, shape };

/** The floor tilt every ring uses. */
export const SY = 0.3;
const O = 1.15;

/** keep(angle) for a half: back = far half (sin <= 0), front = near half. */
export const keepOf = (half) => (half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);

/** A slash crescent round (x, y): radius r, sweeping a0 → a1 (u of the way, 0..1), w thick in the middle and pointed at both ends.
 *  C is the palette (edge C[4], core C[6] / white). d — flat fill with the dark outline. */
export function slash(p, x, y, r, a0, a1, w, u, k, C, d = false) {
  if (u <= 0 || k <= 0 || r < 2) return;
  const span = (a1 - a0) * clamp(u), lo = Math.min(a0, a0 + span), hi = Math.max(a0, a0 + span), full = Math.abs(a1 - a0);
  const R = r + w + 2;
  p.shade(x - R, y - R, x + R, y + R, (px, py) => {
    const dx = px - x, dy = py - y, rr = Math.hypot(dx, dy);
    let a = Math.atan2(dy, dx);
    while (a < lo - Math.PI) a += TAU; while (a > lo + Math.PI) a -= TAU;
    if (a < lo - 0.12 || a > hi + 0.12) return;
    const q = clamp((a - Math.min(a0, a1)) / Math.max(full, 1e-4)), half = (w / 2) * Math.pow(Math.sin(Math.PI * clamp(q)), 0.6), e = Math.abs(rr - r);
    if (a >= lo && a <= hi && e <= half) return d ? (rr < r - half * 0.2 ? C[6] : C[4]) : (rr > r + half * 0.35 ? C[4] : rr > r - half * 0.2 ? WHITE : C[5]);
    if (d && a >= lo - 0.06 && a <= hi + 0.06 && e <= half + O) return LINE;
  }, d ? 1 : k);
}

/** A contact burst at (x, y): v seconds after the hit — a star / spikes that pop and shrink, a ring that opens, s its size. */
export function burst(p, x, y, s, v, C, d = false, rot = 0) {
  if (v < 0) return;
  const ps = (v < 0.04 ? v / 0.04 : 1) * (1 - ease.inQuad(clamp(v / 0.24)));
  if (ps > 0) {
    if (d) star(p, x, y, s * (0.6 + 0.4 * ps), C[5], rot);
    else {
      p.glow(x, y, s * 1.4, C[5], 0.55 * ps);
      for (let i = 0; i < 8; i++) { const a = rot + (i / 8) * TAU, L = s * (i % 2 ? 0.55 : 1.05) * (0.6 + 0.4 * ps); p.line(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, i % 2 ? C[5] : WHITE, ps); }
      p.disc(x, y, s * 0.28 * ps + 0.6, WHITE, ps);
    }
  }
  const rv = clamp(v / 0.32);
  if (rv < 1) { const rr = s * 0.5 + s * 1.1 * ease.outCubic(rv); if (d) { if (rv < 0.7) band(p, x, y, rr, 1, 2.4 * (1 - rv) + 0.8, C[5], WHITE); } else p.ring(x, y, rr, 1.2, C[5], 1 - rv); }
}

/** Bits flying from (x, y): list [{a, v, r}], u seconds, gravity g, fading after f. */
export function bits(p, x, y, list, u, C, d = false, g = 160, f = 0.3) {
  if (u <= 0) return;
  const k = 1 - clamp((u - f) / 0.18);
  if (k <= 0) return;
  const w = Math.min(u, f + 0.18);
  list.forEach((q, i) => {
    const px = x + Math.cos(q.a) * q.v * w, py = y + Math.sin(q.a) * q.v * w + g * w * w;
    if (d) blob(p, px, py, q.r || 1.6, i % 2 ? C[4] : C[5], 0);
    else { p.disc(px, py, (q.r || 1.5) * 0.7, i % 2 ? C[4] : C[3], k); p.dot(px - 0.5, py - 0.5, C[6], k); }
  });
}

/** A floor ring at (x, y): radius r, the half asked for, w thick. d — a flat band with the outline. */
export function ring(p, x, y, r, c, inner, k, half, d = false, w = 1.4) {
  if (r < 1 || k <= 0) return;
  if (d) band(p, x, y, r, SY, w + 1.6, c, inner, keepOf(half));
  else floorRing(p, x, y, r, SY, c, k, half, w);
}

/** Motes rising round (x, y): list [{x, s, ph}], t seconds, h how high; front / back halves by list order. */
export function motes(p, x, y, list, t, h, C, k, d = false) {
  if (k <= 0) return;
  list.forEach((m, i) => {
    const u = ((t * (0.9 + (i % 3) * 0.2) + m.ph) % 1), py = y - u * h, px = x + m.x + Math.sin(u * 6 + i) * 2, kk = k * Math.sin(Math.PI * u);
    if (kk <= 0.05) return;
    if (d) blob(p, px, py, m.s * 0.9, C[5], WHITE);
    else { p.glow(px, py, m.s * 1.6, C[5], 0.35 * kk); p.dot(px, py, C[6], kk); }
  });
}

/** An up chevron (dir 1) or a down one (dir -1) at (x, y), size s. */
export function chev(p, x, y, s, dir, c, k, d = false) {
  if (k <= 0 || s < 1) return;
  if (d) {
    if (dir > 0) chevron(p, x, y, s, Math.max(2, s * 0.45), c);
    else shape(p, [[x - s, y - s], [x, y], [x + s, y - s], [x + s, y - s + s * 0.5], [x, y + s * 0.5], [x - s, y - s + s * 0.5]], c, LINE);
    return;
  }
  for (let q = 0; q < Math.max(2, s * 0.45); q += 0.7) {
    const yy = y + (dir > 0 ? q : -q);
    p.line(x - s, yy + dir * s * 0.0 + (dir > 0 ? 0 : 0), x, yy - dir * s, c, k);
    p.line(x, yy - dir * s, x + s, yy, c, k);
  }
}

/** Speed streaks: n horizontal lines round (x, y) moving left with time t. */
export function streaks(p, x, y, list, t, c, k, d = false) {
  if (k <= 0) return;
  list.forEach((s, i) => {
    const u = (t * 2.2 + s.ph) % 1, x0 = x + s.x - u * 30, L = s.l * (1 - u * 0.5);
    if (d) capsule(p, x0, y + s.y, x0 + L, y + s.y, 1.1, c, false, LINE);
    else p.line(x0, y + s.y, x0 + L, y + s.y, c, k * (1 - u));
  });
}

/** A soft ground fog patch at (x, y): width r — low flat puffs of different sizes. */
export function fog(p, x, y, r, c, c2, k, d = false) {
  if (k <= 0) return;
  if (d) { for (const [fx, fr] of [[-0.55, 0.09], [-0.2, 0.12], [0.2, 0.1], [0.55, 0.08]]) blob(p, x + fx * r, y - r * fr * 0.4, r * fr, c, c2); return; }
  const S = [[-0.8, 0.12, 0.5], [-0.45, 0.2, 0.9], [-0.1, 0.16, 0.7], [0.25, 0.22, 1], [0.6, 0.14, 0.6], [0.9, 0.1, 0.45]];
  for (const [fx, fr, a] of S) { const rr = r * fr; p.glow(x + fx * r * 0.6, y - rr * 0.3, rr * 1.4, c, 0.3 * k * a); p.ellipse(x + fx * r * 0.6, y - rr * 0.3, rr, rr * 0.45, c, 0.4 * k * a); p.ellipse(x + fx * r * 0.6 - rr * 0.2, y - rr * 0.45, rr * 0.5, rr * 0.22, c2, 0.3 * k * a); }
}
