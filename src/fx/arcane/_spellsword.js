// Shared by the 용사 학원 마법검사(spellsword) effects: the spellblade ramp (a periwinkle-indigo magic she runs along her sword), the silver of
// the steel, the three cut colours of her triple strike (cobalt · violet · rose, as the game's own slashes), and the pieces a magic swordswoman
// needs: a crescent slash, a spectral sword, a flame lick, a rune tick and a floor ring. Files starting with _ are helpers, not effects.
import { TAU, WHITE, clamp } from "../../core/index.js";

/** Spellblade magic, dark to bright: ink, indigo, royal indigo, periwinkle, lilac, pale lilac, white. */
export const SPELL = ["#0c0a24", "#221a52", "#3a2c8a", "#5a46c4", "#7e6cf0", "#aaa0ff", "#dcd8ff", "#ffffff"];
/** Sword steel, dark to bright. */
export const STEEL = ["#141820", "#2a3240", "#465264", "#6a7888", "#96a4b4", "#c4ced8", "#e8eef4", "#ffffff"];
/** The first cut of the triple strike: cobalt blue. */
export const COBALT = ["#06122c", "#0c2a62", "#14469c", "#1e66d0", "#3a8cf0", "#7ab8ff", "#c4e2ff", "#ffffff"];
/** The third cut: rose pink. */
export const ROSE = ["#24081c", "#521238", "#8a2260", "#c43a8a", "#ea62ae", "#ff98cc", "#ffd4ea", "#ffffff"];
/** The three cuts of 삼연격, in order. */
export const CUTS = [COBALT, SPELL, ROSE];

/** Shortest signed angle from a to b. */
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/**
 * A crescent slash round (x, y), radius r, squashed by sy, swept from angle a0 to a1 (either way round): thickest (w) in the middle,
 * pointed at both ends. Only the part between tail and head (0..1 along the sweep) shows, so it can draw on and wipe off.
 * R is a ramp: the outer edge is bright, the core white near the head, the inner side darker. k is the alpha.
 */
export function crescent(p, x, y, r, sy, a0, a1, w, R, k = 1, head = 1, tail = 0) {
  if (r < 2 || k <= 0 || head <= tail) return;
  const span = a1 - a0, pad = w + 2;
  p.shade(x - r - pad, y - (r + pad) * sy - pad, x + r + pad, y + (r + pad) * sy + pad, (px, py, out) => {
    const dx = px - x, dy = (py - y) / sy, d = Math.hypot(dx, dy);
    out.a = k;
    const g = Math.atan2(dy, dx), u = span > 0 ? (((g - a0) % TAU) + TAU) % TAU / span : -((((a0 - g) % TAU) + TAU) % TAU) / span;
    if (u < tail || u > head || u < 0 || u > 1) return;
    const th = w * Math.pow(Math.sin(Math.PI * u), 0.7), e = d - r; if (e > 0.6 || e < -th) return;
    const near = head - u < 0.12;
    if (e > -0.9) return near ? WHITE : R[6];
    return e > -th * 0.45 ? (near ? R[6] : R[5]) : R[4];
  });
}

/**
 * A spectral sword, tip at (x, y), pointing along angle a, blade length L, half width w: a pointed blade with a bright edge and a fuller,
 * a crossguard and a short grip. blade / edge / guard are colours, k the alpha.
 */
export function sword(p, x, y, a, L, w, blade, edge, guard, k = 1) {
  if (k <= 0 || L < 3) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c;
  for (let d = 0; d <= L; d += 0.5) {
    const hw = d < w * 2.2 ? (w * d) / (w * 2.2) : w;
    for (let o = -hw; o <= hw; o += 0.5) p.dot(x - c * d + nx * o, y - s * d + ny * o, Math.abs(o) > hw - 0.7 ? edge : Math.abs(o) < 0.4 && d > w * 2.4 ? edge : blade, k);
  }
  const gx = x - c * L, gy = y - s * L;
  for (let o = -w * 2.4; o <= w * 2.4; o += 0.5) { p.dot(gx + nx * o, gy + ny * o, guard, k); p.dot(gx + nx * o - c * 0.7, gy + ny * o - s * 0.7, guard, k); }
  for (let d = 1; d <= w * 3; d += 0.5) p.dot(gx - c * d, gy - s * d, guard, k);
  p.dot(x, y, WHITE, k);
}

/** A flame lick rising from (x, y): height h, swaying by phase ph, from a bright tip c2 at its root to c1 at its top. */
export function flame(p, x, y, h, ph, c1, c2, k = 1) {
  if (h < 1 || k <= 0) return;
  for (let i = 0; i <= h; i += 0.5) {
    const u = i / h, hw = 1.6 * (1 - u) + 0.3, sx = Math.sin(ph + u * 3.2) * u * 2.2;
    for (let o = -hw; o <= hw; o += 0.5) p.dot(x + sx + o, y - i, u < 0.35 ? c2 : c1, k * (1 - u * 0.6));
  }
}

/** A small rune tick at (x, y), kind i (0..3), size s: lines in c. */
export function rune(p, x, y, i, s, c, k = 1) {
  if (k <= 0) return;
  const L = (x0, y0, x1, y1) => p.line(x + x0 * s, y + y0 * s, x + x1 * s, y + y1 * s, c, k);
  switch (i & 3) {
    case 0: L(0, -1, 0, 1); L(-0.7, -0.3, 0.7, 0.3); break;
    case 1: L(-0.7, -1, 0.7, 1); L(0.7, -1, -0.7, 1); break;
    case 2: L(-0.7, 1, 0, -1); L(0, -1, 0.7, 1); L(-0.4, 0.2, 0.4, 0.2); break;
    default: L(0, -1, 0, 1); L(0, -1, 0.7, -0.4); L(0, 0, 0.7, 0.6); break;
  }
}

/** A ring lying on the floor (sy), w px thick: the far half only (half "back"), the near half only ("front") or all. */
export function floorRing(p, x, y, r, sy, c, k = 1, half = null, w = 1) {
  if (r < 1 || k <= 0) return;
  for (let g = 0; g < TAU; g += 0.5 / r) {
    const s = Math.sin(g); if (half === "back" && s > 0) continue; if (half === "front" && s <= 0) continue;
    for (let q = 0; q < w; q += 0.7) p.dot(x + Math.cos(g) * (r + q), y + s * (r + q) * sy, c, k);
  }
}

/** A rune circle on the floor: two rings and n rune ticks between them turned rot (half as floorRing). */
export function runeFloor(p, x, y, r, sy, rot, c, c2, k = 1, half = null, n = 8) {
  if (r < 3 || k <= 0) return;
  floorRing(p, x, y, r, sy, c, k, half, 1.3);
  floorRing(p, x, y, r * 0.78, sy, c2, k * 0.8, half);
  for (let i = 0; i < n; i++) {
    const g = rot + (i / n) * TAU, s = Math.sin(g); if (half === "back" && s > 0) continue; if (half === "front" && s <= 0) continue;
    rune(p, x + Math.cos(g) * r * 0.89, y + s * r * 0.89 * sy, i, 1.3, c, k * 0.9);
  }
}

/** A four-point glint at (x, y), size s, c the arms. */
export function glint(p, x, y, s, c, k = 1) {
  if (s < 0.5 || k <= 0) return;
  for (let d = -s; d <= s; d += 0.5) { const f = 1 - Math.abs(d) / (s + 0.5); p.dot(x + d, y, c, k * f); p.dot(x, y + d * 1.2, c, k * f); }
  p.dot(x, y, WHITE, k);
}

/** A straight tapered cut from (x0, y0) to (x1, y1), w thick in the middle; head / tail (0..1) as crescent. R a ramp, k the alpha. */
export function slashLine(p, x0, y0, x1, y1, w, R, k = 1, head = 1, tail = 0) {
  if (k <= 0 || head <= tail) return;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pad = w + 2;
  p.shade(Math.min(x0, x1) - pad, Math.min(y0, y1) - pad, Math.max(x0, x1) + pad, Math.max(y0, y1) + pad, (px, py, out) => {
    const u = ((px - x0) * dx + (py - y0) * dy) / (L * L); if (u < tail || u > head || u < 0 || u > 1) return;
    const e = (px - x0) * nx + (py - y0) * ny, th = w * Math.pow(Math.sin(Math.PI * u), 0.6) / 2; if (Math.abs(e) > th + 0.5) return;
    out.a = k;
    const near = head - u < 0.1;
    if (Math.abs(e) < th * 0.35) return WHITE;
    return e < 0 ? (near ? R[6] : R[5]) : R[4];
  });
}

export { WHITE, clamp };
