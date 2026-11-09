// Shared by the 용사 학원 마총사(gunner) effects: gunpowder orange and arcane teal ramps (the magic powder of her pistol), the brass of its trim,
// powder smoke, and the pieces a gunslinger needs: a slug, a revolver cylinder, a ground reticle, a spent casing, a muzzle star and a floor ring.
// Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";

/** Gunpowder flash, dark to bright: soot, ember, rust, orange, amber, pale gold, white. */
export const POWDER = ["#1e0c04", "#4a1a06", "#8a340a", "#cc5a10", "#f08a1e", "#ffbc48", "#ffe8a0", "#ffffff"];
/** Arcane teal (the magic in the rounds), dark to bright: abyss, pine, jade, teal, aqua mint, pale mint, white. */
export const ARC = ["#04181a", "#0a3434", "#0e5a56", "#13867a", "#22b6a0", "#5ce0c4", "#b4f6e6", "#ffffff"];
/** Gun brass (the trim of her pistol and dress), dark to bright. */
export const BRASS = ["#1e1206", "#4a2e0a", "#86561a", "#c08a2c", "#e8b84a", "#fade88", "#fff4c8", "#ffffff"];
/** Powder smoke, a navy grey like her dress. */
export const SMOKE = ["#14141e", "#262838", "#3e4254", "#5c6274", "#868c9c", "#b4b8c4", "#dcdee6", "#ffffff"];

/** A slug pointing along angle a, tip at (x, y), length L, half width w: rim round a core, a white hot tip. */
export function slug(p, x, y, a, L, w, core, rim, k = 1) {
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c;
  for (let d = 0; d <= L; d += 0.5) {
    const u = d / L, hw = w * (u < 0.35 ? Math.sqrt(u / 0.35) : 1);
    for (let o = -hw; o <= hw; o += 0.5) p.dot(x - c * d + nx * o, y - s * d + ny * o, Math.abs(o) > hw - 0.8 ? rim : core, k);
  }
  p.dot(x, y, WHITE, k); p.dot(x - c, y - s, WHITE, k);
}

/** A tracer streak behind a point (x, y) along angle a, length L: fades from c to nothing. */
export function tracer(p, x, y, a, L, c, k = 1, w = 0) {
  const cx = Math.cos(a), sx = Math.sin(a), nx = -sx, ny = cx;
  for (let d = 0; d <= L; d += 0.5) { const f = 1 - d / L; for (let o = -w; o <= w; o += 0.6) p.dot(x - cx * d + nx * o, y - sx * d + ny * o, c, k * f * (o ? 0.6 : 1)); }
}

/**
 * A revolver cylinder face at (x, y), radius r, squashed by sy (1 = facing us), turned rot: an outer rim, six chambers round a pin.
 * lit(i) returns a colour for chamber i (or 0 for an empty dark one).
 */
export function cylinder(p, x, y, r, sy, rot, rim, dark, lit, k = 1) {
  if (r < 2 || k <= 0) return;
  for (let g = 0; g < TAU; g += 0.5 / r) { p.dot(x + Math.cos(g) * r, y + Math.sin(g) * r * sy, rim, k); p.dot(x + Math.cos(g) * (r - 0.8), y + Math.sin(g) * (r - 0.8) * sy, rim, k * 0.8); }
  const cr = Math.max(1, r * 0.22);
  for (let i = 0; i < 6; i++) {
    const a = rot + (i / 6) * TAU, cx = x + Math.cos(a) * r * 0.58, cy = y + Math.sin(a) * r * 0.58 * sy, c = lit ? lit(i) : 0;
    for (let g = 0; g < TAU; g += 0.6 / cr) p.dot(cx + Math.cos(g) * cr, cy + Math.sin(g) * cr * sy, rim, k);
    if (c) { p.disc(cx, cy, cr * 0.75, c, k); p.dot(cx, cy, WHITE, k); } else p.disc(cx, cy, cr * 0.6, dark, k * 0.8);
  }
  p.disc(x, y, Math.max(0.8, r * 0.12), rim, k);
}

/** A ring lying on the floor (sy), w px thick: the far half only (half "back"), the near half only ("front") or all. */
export function floorRing(p, x, y, r, sy, c, k = 1, half = null, w = 1) {
  if (r < 1 || k <= 0) return;
  for (let g = 0; g < TAU; g += 0.5 / r) {
    const s = Math.sin(g); if (half === "back" && s > 0) continue; if (half === "front" && s <= 0) continue;
    for (let q = 0; q < w; q += 0.7) p.dot(x + Math.cos(g) * (r + q), y + s * (r + q) * sy, c, k);
  }
}

/** A gun-sight reticle on the floor: a ring, an inner ring and four ticks pointing in, turned rot. half as floorRing. */
export function reticle(p, x, y, r, sy, rot, c, c2, k = 1, half = null) {
  if (r < 2 || k <= 0) return;
  floorRing(p, x, y, r, sy, c, k, half, 1.2);
  floorRing(p, x, y, r * 0.55, sy, c2, k * 0.8, half);
  for (let i = 0; i < 4; i++) {
    const a = rot + (i / 4) * TAU, s = Math.sin(a); if (half === "back" && s > 0) continue; if (half === "front" && s <= 0) continue;
    p.line(x + Math.cos(a) * r * 1.18, y + s * r * 1.18 * sy, x + Math.cos(a) * r * 0.72, y + s * r * 0.72 * sy, c, k);
  }
}

/** A muzzle star: n spikes of length s from (x, y), the right one (forward) longest; c the spikes, white the middle. */
export function muzzleStar(p, x, y, s, c, c2, k = 1, n = 6, rot = 0) {
  if (s < 1 || k <= 0) return;
  p.glow(x, y, s * 1.2, c2, 0.5 * k);
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU, L = s * (Math.abs(Math.cos(a)) > 0.95 && Math.cos(a) > 0 ? 1.6 : i % 2 ? 0.6 : 0.95);
    p.line(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, i % 2 ? c2 : c, k);
  }
  p.disc(x, y, Math.max(1, s * 0.3), WHITE, k);
}

/** A spent brass casing at (x, y), turned a: 3 px long. */
export function casing(p, x, y, a, c, hi, k = 1) {
  const cx = Math.cos(a), sx = Math.sin(a);
  for (let d = -1.5; d <= 1.5; d += 0.5) { p.dot(x + cx * d, y + sx * d, d > 0.8 ? hi : c, k); p.dot(x + cx * d - sx * 0.8, y + sx * d + cx * 0.8, c, k * 0.8); }
}

/** A soft smoke puff at (x, y), radius r. */
export function puff(p, x, y, r, c, c2, k = 1) {
  if (r < 0.8 || k <= 0) return;
  p.glow(x, y, r * 1.3, c, 0.35 * k);
  p.disc(x, y, r, c, 0.55 * k);
  p.disc(x - r * 0.3, y - r * 0.3, r * 0.5, c2, 0.5 * k);
}
