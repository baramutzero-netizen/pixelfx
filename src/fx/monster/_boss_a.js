// Shared by the 용사 학원 원정 보스 셋 (목업 A — 1106): 훈련용 강철 인형(mon_dummy) · 성터의 안개 망령(mon_wraith) · 종지기 석상(mon_gargoyle).
// Palettes for each (steel + overheated oil amber + training wood · cold mist teal + soul violet · weathered stone + bell bronze + verdigris)
// and the pieces they need, each drawable two ways: detailed (shaded, dithered fades) or chunky (데포르메 — flat fill, 1 px dark outline, white highlight)
// when a line colour is passed. Files starting with _ are helpers, not effects.
import { TAU, WHITE, clamp, hex } from "../../core/index.js";
export { LINE, pop, shrink, blob, star, band, chevron } from "../holy/_chibi.js";
export { capsule, shape } from "../arcane/_chibi_timemage.js";

export const STEEL = ["#141820", "#262e3a", "#3e4a5a", "#5e6c7e", "#8896a8", "#b4c0ce", "#dce4ee", "#ffffff"];
export const OIL = ["#1e0a02", "#4a1c04", "#8a3a08", "#cc6a10", "#f0a028", "#ffd060", "#fff0b0", "#ffffff"];
export const WOOD = ["#1a0e06", "#3a220e", "#5e3a18", "#86562a", "#ae7a44", "#d4a46a", "#f0d0a0", "#ffffff"];
export const MIST = ["#06141a", "#0e2a34", "#1a4a56", "#2e707c", "#5aa0a8", "#94cccc", "#d0eeea", "#ffffff"];
export const SOUL = ["#0e0a1e", "#221a44", "#3a2e6e", "#5a4a9c", "#8478c8", "#b4aae6", "#e0daf8", "#ffffff"];
export const STONE = ["#16161a", "#2c2c32", "#46464e", "#64646c", "#8a8a90", "#b2b0b0", "#dad6d0", "#ffffff"];
export const BRONZE = ["#1a1004", "#3e2808", "#6a4612", "#9a6a1e", "#c8963a", "#e8c070", "#f8e6b0", "#ffffff"];
export const VERD = ["#061612", "#0e2e26", "#18503e", "#2a7a5e", "#4aa684", "#86cfae", "#c4ecd8", "#ffffff"];

const O = 1.15;   // chunky outline thickness

/** Does angle a (of a ring on the floor) belong to this half? back = far side (sin ≤ 0) · front = near side · null = all. */
export const inHalf = (half, a) => !half || (half === "back" ? Math.sin(a) <= 0 : Math.sin(a) > 0);
/** keep() for chunky band(): the far half, the near half or all (null). */
export const halfOf = (half) => (half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);

/** A ring lying on the floor (sy), w px thick, half as inHalf. */
export function floorRing(p, x, y, r, sy, c, k = 1, half = null, w = 1) {
  if (r < 1 || k <= 0) return;
  for (let g = 0; g < TAU; g += 0.5 / r) {
    if (!inHalf(half, g)) continue;
    const s = Math.sin(g);
    for (let q = 0; q < w; q += 0.7) p.dot(x + Math.cos(g) * (r + q), y + s * (r + q) * sy, c, k);
  }
}

/** A sharp four-point burst (detailed): tips at s, turned rot — c bright core to c2 edge, a glow. */
export function burst(p, x, y, s, c, c2, k = 1, rot = 0) {
  if (s < 1 || k <= 0) return;
  p.glow(x, y, s * 1.3, c2, 0.45 * k);
  const lim = (a) => s * (0.18 + 0.82 * Math.pow(Math.abs(Math.cos(2 * (a - rot))), 6));
  p.shade(x - s - 1, y - s - 1, x + s + 1, y + s + 1, (px, py, o) => {
    const dx = px - x, dy = py - y, d = Math.hypot(dx, dy), L = lim(Math.atan2(dy, dx));
    if (d > L) return;
    o.a = k; return d < L * 0.45 ? WHITE : d < L * 0.75 ? c : c2;
  });
}

/** A soft puff (dust · steam · fog): a round cloud of radius r, dithered by k; col from dark rim to light middle. */
export function puff(p, x, y, r, dark, light, k = 1, seed = 0) {
  if (r < 1 || k <= 0) return;
  p.shade(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py, o) => {
    const dx = px - x, dy = py - y, g = Math.atan2(dy, dx), wob = 1 + 0.07 * Math.sin(g * 3 + seed) + 0.05 * Math.sin(g * 5 - seed * 1.7), d = Math.hypot(dx, dy) / (r * wob);
    if (d > 1) return;
    o.a = k * Math.pow(1 - d, 0.8) * 0.85; return d < 0.5 ? light : dark;
  });
}

/** Rotated round-cornered box (a fist · a plate · a block) centred at (x, y), half sizes hw × hh, turned a.
 *  fill(u, v) → colour (u, v in -1..1 across / along) · line → chunky outline · k alpha. */
export function box(p, x, y, hw, hh, a, fill, line = 0, k = 1, round = 0.35) {
  const c = Math.cos(a), s = Math.sin(a), R = Math.max(hw, hh) + 2;
  const rr = Math.min(hw, hh) * round;
  p.shade(x - R - 2, y - R - 2, x + R + 2, y + R + 2, (px, py, o) => {
    const dx = px - x, dy = py - y, u = dx * c + dy * s, v = -dx * s + dy * c;
    const qx = Math.max(Math.abs(u) - (hw - rr), 0), qy = Math.max(Math.abs(v) - (hh - rr), 0), e = Math.hypot(qx, qy) - rr;
    if (e <= 0) { o.a = k; return fill(u / hw, v / hh); }
    if (line && e <= O) { o.a = k; return line; }
  });
}

/** A fist pointing along angle a, knuckles at (x, y), s = half height: a block with three knuckle grooves and a thumb. */
export function fist(p, x, y, a, s, C, line = 0, k = 1) {
  const c = Math.cos(a), sn = Math.sin(a), cx = x - c * s * 0.9, cy = y - sn * s * 0.9;
  box(p, cx, cy, s * 0.95, s, a, (u, v) => (line ? (v < -0.5 && u > -0.4 ? C[6] : Math.abs(v * 3 - Math.round(v * 3)) < 0.12 && u > 0.55 ? C[2] : C[4])
    : u > 0.7 ? (Math.abs(v * 3 - Math.round(v * 3)) < 0.14 ? C[2] : C[5]) : v < -0.45 ? C[5] : v > 0.5 ? C[2] : C[4]), line, k);
  // the thumb, tucked under
  box(p, cx - c * s * 0.1 + Math.cos(a + Math.PI / 2) * s * 0.95, cy - sn * s * 0.1 + Math.sin(a + Math.PI / 2) * s * 0.95, s * 0.5, s * 0.3, a, () => (line ? C[3] : C[3]), line, k);
}

/** A floor cog: a ring of teeth on the floor (sy), turned rot, half as inHalf. */
export function cog(p, x, y, r, sy, rot, n, c, c2, k = 1, half = null) {
  if (r < 2 || k <= 0) return;
  floorRing(p, x, y, r, sy, c, k, half, 1.6);
  floorRing(p, x, y, r * 0.72, sy, c2, k * 0.8, half, 1);
  for (let i = 0; i < n; i++) {
    const g = rot + (i / n) * TAU; if (!inHalf(half, g)) continue;
    const cs = Math.cos(g), s = Math.sin(g);
    for (let d = 0; d <= 3.4; d += 0.6) for (let w = -1.2; w <= 1.2; w += 0.6) p.dot(x + cs * (r + d) - s * w, y + (s * (r + d) + cs * w) * sy, c, k);
  }
}

/** A bronze bell hanging from (x, y) (its crown), s tall, swung by rot: a curved body flaring to a lip, a rim band, a clapper.
 *  C bronze ramp · line → chunky. */
export function bell(p, x, y, s, rot, C, line = 0, k = 1, clap = 0) {
  if (s < 3 || k <= 0) return;
  const c = Math.cos(rot), sn = Math.sin(rot), W = (u) => s * (0.2 + 0.32 * Math.pow(u, 1.5) + (u > 0.86 ? (u - 0.86) * 1.6 : 0));
  p.shade(x - s * 1.4, y - s * 0.3, x + s * 1.4, y + s * 1.4, (px, py, o) => {
    const dx = px - x, dy = py - y, u0 = (dx * sn + dy * c) / s, v0 = dx * c - dy * sn;
    const crown = u0 < 0 && u0 > -0.12 && Math.abs(v0) < s * 0.08;
    if (crown) { o.a = k; return C[3]; }
    if (u0 < 0 || u0 > 1) { if (line && u0 >= -O / s && u0 <= 1 + O / s && Math.abs(v0) <= W(clamp(u0)) + O) { o.a = k; return line; } return; }
    const w = W(u0), e = Math.abs(v0) - w;
    if (e <= 0) {
      o.a = k; const f = v0 / w;
      if (u0 > 0.82 && u0 < 0.9) return line ? C[6] : C[5];   // rim band
      if (line) return f < -0.35 && u0 > 0.15 ? C[6] : f > 0.45 ? C[3] : C[4];
      return f < -0.55 ? C[6] : f < -0.2 ? C[5] : f < 0.35 ? C[4] : f < 0.7 ? C[3] : C[2];
    }
    if (line && e <= O) { o.a = k; return line; }
  });
  // the mouth (dark inside) and clapper
  const mx = x + sn * s * 0.98, my = y + c * s * 0.98, cl = clap;
  p.shade(mx - s * 0.6, my - 3, mx + s * 0.6, my + 3, (px, py, o) => { const dx = (px - mx) / (s * 0.5), dy = (py - my) / Math.max(1.5, s * 0.07); if (dx * dx + dy * dy <= 1) { o.a = k; return C[1]; } });
  const kx = mx + Math.cos(rot) * cl * s * 0.3, ky = my + 1;
  if (line) { const r = Math.max(1.2, s * 0.09); p.shade(kx - r - 2, ky - r - 2, kx + r + 2, ky + r + 2, (px, py, o) => { const d = Math.hypot(px - kx, py - ky); if (d <= r) { o.a = k; return C[2]; } if (d <= r + O) { o.a = k; return line; } }); }
  else p.disc(kx, ky, Math.max(1, s * 0.08), C[2], k);
}

/** A wailing ghost face at (x, y), s = half height: a pale oval, two slanted dark eye holes and an open O mouth; tail streams below. */
export function ghostFace(p, x, y, s, C, k = 1, line = 0, tilt = 0) {
  if (s < 2 || k <= 0) return;
  p.shade(x - s - 2, y - s - 2, x + s + 2, y + s * 2.2, (px, py, o) => {
    const dx = (px - x) / (s * 0.78), dy = (py - y) / s, d = dx * dx + dy * dy;
    const tail = dy > 0.2 && dy < 2.1 && Math.abs(dx + Math.sin(dy * 3 + tilt) * 0.25) < 0.9 * (1 - (dy - 0.2) / 1.9);
    const eyeL = Math.hypot((dx + 0.38) * 1.1, (dy + 0.18) * 2.2 + (dx + 0.38) * 0.9) < 0.26, eyeR = Math.hypot((dx - 0.38) * 1.1, (dy + 0.18) * 2.2 - (dx - 0.38) * 0.9) < 0.26;
    const mouth = Math.hypot(dx * 1.6, (dy - 0.38) * 1.1) < 0.3;
    if (d <= 1 || tail) {
      if (eyeL || eyeR || mouth) { o.a = k; return C[1]; }
      o.a = k * (line ? 1 : tail ? 0.55 * (1 - (dy - 0.2) / 1.9) : 0.85);
      return line ? (dx < -0.3 && dy < -0.3 ? WHITE : C[6]) : d < 0.4 ? C[7] : C[6];
    }
    if (line && (d <= Math.pow(1 + O / s, 2))) { o.a = k; return line; }
  });
}

/** A ghostly claw sweeping across: four curved finger strokes ending at (x, y) on angle a, s long — pale core, coloured edge. */
export function claw(p, x, y, a, s, C, k = 1, line = 0, spread = 0.18) {
  for (let i = 0; i < 4; i++) {
    const o2 = (i - 1.5) * spread, ax = a + o2 * 0.4, ox = -Math.sin(a) * (i - 1.5) * s * spread * 0.9, oy = Math.cos(a) * (i - 1.5) * s * spread * 0.9;
    for (let u = 0; u <= 1; u += 0.02) {
      const bend = Math.sin(u * Math.PI) * s * 0.12, px = x + ox - Math.cos(ax) * s * (1 - u) - Math.sin(ax) * bend, py = y + oy - Math.sin(ax) * s * (1 - u) + Math.cos(ax) * bend;
      const w = (line ? 1.6 : 1.1) * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u > 0.9 ? (1 - u) * 10 : 1);
      if (line) { p.disc(px, py, w + O, line, k); }
      else p.disc(px, py, w, C[5], k * (0.4 + 0.6 * u));
    }
  }
  if (line) for (let i = 0; i < 4; i++) {
    const o2 = (i - 1.5) * spread, ax = a + o2 * 0.4, ox = -Math.sin(a) * (i - 1.5) * s * spread * 0.9, oy = Math.cos(a) * (i - 1.5) * s * spread * 0.9;
    for (let u = 0; u <= 1; u += 0.02) {
      const bend = Math.sin(u * Math.PI) * s * 0.12, px = x + ox - Math.cos(ax) * s * (1 - u) - Math.sin(ax) * bend, py = y + oy - Math.sin(ax) * s * (1 - u) + Math.cos(ax) * bend;
      const w = 1.6 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u > 0.9 ? (1 - u) * 10 : 1);
      p.disc(px, py, w, u > 0.6 ? WHITE : C[6], k);
    }
  }
  else for (let i = 0; i < 4; i++) {
    const ox = -Math.sin(a) * (i - 1.5) * s * spread * 0.9, oy = Math.cos(a) * (i - 1.5) * s * spread * 0.9;
    p.dot(x + ox, y + oy, WHITE, k);
  }
}

/** An eye glyph at (x, y), s wide, open 0..1 (lids close to a line). */
export function eye(p, x, y, s, open, C, k = 1, line = 0) {
  if (s < 2 || k <= 0) return;
  const h = s * 0.5 * open;
  p.shade(x - s - 2, y - s * 0.6 - 2, x + s + 2, y + s * 0.6 + 2, (px, py, o) => {
    const u = (px - x) / s, lim = h * (1 - u * u), v = py - y;
    if (Math.abs(u) > 1) return;
    if (Math.abs(v) <= Math.max(0.6, lim)) { o.a = k; const pr = Math.hypot(px - x, v) < s * 0.32 * Math.max(0.3, open); return pr ? (Math.hypot(px - x + s * 0.1, v + s * 0.1) < s * 0.1 ? WHITE : C[1]) : C[6]; }
    if (Math.abs(v) <= Math.max(0.6, lim) + (line ? O : 0.8)) { o.a = k; return line || C[4]; }
  });
}

/** Jagged floor crack lines from (x, y): n rays of len, seeded — returned as point lists (draw with p.polyline). */
export function cracks(R, x, y, n, len, sy = 0.32) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R.range(-0.3, 0.3), L = len * R.range(0.6, 1), pts = [[x, y]];
    let cx = x, cy = y;
    for (let d = 0; d < L; d += R.range(3, 6)) { const g = a + R.range(-0.5, 0.5); cx += Math.cos(g) * 4; cy += Math.sin(g) * 4 * sy; pts.push([cx, cy]); }
    out.push(pts);
  }
  return out;
}
/** Draw the first share u (0..1) of a crack path. */
export function crackTo(p, pts, u, c, k = 1, w = 1) {
  const n = Math.floor((pts.length - 1) * clamp(u));
  for (let i = 0; i < n; i++) { p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, k); if (w > 1) p.line(pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, c, k * 0.6); }
}

/** A ruined castle wall silhouette across x0..x1 standing on y, h tall: crenellated wall with gaps and one broken tower — translucent mist fill. */
export function ruins(p, x0, x1, y, h, c, c2, k = 1, seed = 0) {
  if (h < 2 || k <= 0) return;
  const top = (x) => {
    const u = (x - x0) / (x1 - x0), tower = Math.abs(u - 0.62) < 0.07 ? h * 0.75 * (u > 0.66 ? 0.8 : 1) : 0;
    const gap = Math.abs(u - 0.3) < 0.06 ? h * 0.55 : 0, cren = Math.floor((x - x0) / 5) % 2 ? 2.5 : 0;
    return y - (h * (0.55 + 0.15 * Math.sin(u * 7 + seed)) + tower - gap + cren);
  };
  p.shade(x0, y - h * 1.5, x1, y, (px, py, o) => {
    const tp = top(px); if (py < tp) return;
    const win = Math.abs(((px - x0) % 28) - 14) < 2.2 && py > tp + 6 && py < tp + 12;
    o.a = k * (0.35 + 0.65 * clamp((py - tp) / (h * 0.8))) * (win ? 0.3 : 1);
    return py - tp < 1.5 ? c2 : c;
  });
}

/** Stone chunk at (x, y), r, turned a: a lumpy polygon — light top face, dark under. line → chunky. */
export function rock(p, x, y, r, a, C, k = 1, line = 0) {
  if (r < 0.8 || k <= 0) return;
  p.shade(x - r - 2, y - r - 2, x + r + 2, y + r + 2, (px, py, o) => {
    const dx = px - x, dy = py - y, g = Math.atan2(dy, dx), R = r * (0.78 + 0.22 * Math.cos(g * 3 + a * 2) * Math.cos(g * 2 - a));
    const d = Math.hypot(dx, dy);
    if (d <= R) { o.a = k; const lit = Math.sin(g - a) ; return lit < -0.3 ? C[line ? 6 : 5] : lit < 0.4 ? C[4] : C[line ? 3 : 2]; }
    if (line && d <= R + O) { o.a = k; return line; }
  });
}

/** Little spark/bolt particles flung from (x, y): list [{a, v, c}] — draw at time u (0..1 over span sec), with gravity g. */
export function fling(p, x, y, list, tt, span, g, k = 1, line = 0, big = 1) {
  const u = clamp(tt / span); if (u <= 0 || u >= 1) return;
  list.forEach((q) => {
    const px = x + Math.cos(q.a) * q.v * tt, py = y + Math.sin(q.a) * q.v * tt + g * tt * tt;
    if (line) { const r = (q.r || 1.4) * big * (1 - u * 0.6); p.disc(px, py, r + O, line, k); p.disc(px, py, r, q.c, k); }
    else { p.dot(px, py, q.c, k * (1 - u)); if (q.r && q.r > 1.2) p.dot(px + 1, py, q.c, k * (1 - u)); }
  });
}

export const W = WHITE;
export const H = hex;
