// Shared by the 용사 학원 원정 보스 '무덤의 수호 기사'(mon_guardian) effects: the tomb gold of its trim and shield cross, the ghost blue of the
// spirit that still keeps its oath, the old iron of its chipped greatsword, and the pieces it needs: a greatsword, a grave seal on the floor,
// a spirit flame. d draws them chunky (데포르메 — ../holy/_chibi.js). Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";
import { LINE, blob, band } from "../holy/_chibi.js";
import { shape, capsule } from "../arcane/_chibi_timemage.js";
export { floorRing } from "../arcane/_gunner.js";

/** Tomb gold, dark to bright. */
export const GOLD = ["#1a1004", "#3e2a0a", "#7a5418", "#b8862a", "#e2b84a", "#f6dc86", "#fff4cc", "#ffffff"];
/** The oath's ghost light, dark to bright. */
export const GHOST = ["#080c22", "#141e48", "#26387a", "#3e5cb0", "#6488dc", "#a2bcf2", "#dce8ff", "#ffffff"];
/** Old iron, dark to bright. */
export const IRON = ["#0e0e14", "#24242e", "#3c3e4a", "#5c606e", "#868a98", "#b4b8c4", "#e2e4ea", "#ffffff"];

/**
 * A greatsword: hilt at (x, y), blade along angle a for L px, w px wide (half), a crossguard and a short grip behind the hilt.
 * Old iron with a gold guard, a lit edge and a few chips out of the edge. k fades it; ghost tints it to the spirit's blue.
 */
export function greatsword(p, x, y, a, L, w, I, G, k = 1, d = false, ghost = null) {
  if (k <= 0) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, body = ghost ? ghost[4] : I[4], edge = ghost ? ghost[6] : I[6], dark = ghost ? ghost[2] : I[2];
  if (d) {
    shape(p, [[x + nx * w, y + ny * w], [x + c * L * 0.86 + nx * w, y + s * L * 0.86 + ny * w], [x + c * L, y + s * L], [x + c * L * 0.86 - nx * w, y + s * L * 0.86 - ny * w], [x - nx * w, y - ny * w]], body, LINE);
    p.line(x + c * 3, y + s * 3, x + c * L * 0.85, y + s * L * 0.85, edge, 1);
    capsule(p, x + nx * w * 2.3, y + ny * w * 2.3, x - nx * w * 2.3, y - ny * w * 2.3, Math.max(1.2, w * 0.45), G[4], false, LINE);
    capsule(p, x, y, x - c * w * 2.2, y - s * w * 2.2, Math.max(1, w * 0.35), G[2], false, LINE);
    blob(p, x - c * w * 2.6, y - s * w * 2.6, Math.max(1.2, w * 0.45), G[5], 0, LINE);
    return;
  }
  for (let q = 0; q <= L; q += 0.5) {
    const tip = q > L * 0.86 ? (L - q) / (L * 0.14) : 1, hw = w * tip, chip = (Math.floor(q / 7) * 37) % 5 === 0 && q > 6 && q < L * 0.8;
    for (let o = -hw; o <= hw; o += 0.5) {
      if (chip && o > hw - 1.4) continue;
      p.dot(x + c * q + nx * o, y + s * q + ny * o, o > hw - 0.9 ? edge : o < -hw + 0.9 ? dark : Math.abs(o) < 0.6 ? edge : body, k);
    }
  }
  for (let o = -w * 2.4; o <= w * 2.4; o += 0.5) for (let e = -1; e <= 1; e += 0.5) p.dot(x + nx * o + c * e, y + ny * o + s * e, Math.abs(o) > w * 2 ? G[5] : G[3], k);
  for (let q = 1; q <= w * 2.4; q += 0.5) for (let o = -0.8; o <= 0.8; o += 0.5) p.dot(x - c * q + nx * o, y - s * q + ny * o, G[1], k);
  p.disc(x - c * w * 2.8, y - s * w * 2.8, Math.max(1, w * 0.5), G[4], k);
}

/** A grave seal on the floor at (x, y), radius r squashed by sy, turned rot: two gold rings and n little crosses between them. half: "back" | "front" | null. */
export function seal(p, x, y, r, sy, rot, G, k = 1, half = null, d = false, n = 8) {
  if (r < 2 || k <= 0) return;
  const keep = (a) => !half || (half === "back" ? Math.sin(a) <= 0 : Math.sin(a) > 0);
  if (d) {
    band(p, x, y, r, sy, 2.5, G[4], G[5], half ? keep : null);
    for (let i = 0; i < n; i++) { const a = rot + (i / n) * TAU; if (!keep(a)) continue; blob(p, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78 * sy, Math.max(1, r * 0.06), G[5], 0, LINE); }
    return;
  }
  for (let a = 0; a < TAU; a += 0.5 / r) { if (!keep(a)) continue; p.dot(x + Math.cos(a) * r, y + Math.sin(a) * r * sy, G[4], k); p.dot(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66 * sy, G[3], k * 0.8); }
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU; if (!keep(a)) continue;
    const cx = x + Math.cos(a) * r * 0.83, cy = y + Math.sin(a) * r * 0.83 * sy, s = Math.max(1.2, r * 0.07);
    p.line(cx - s, cy, cx + s, cy, G[5], k); p.line(cx, cy - s * sy * 2.2, cx, cy + s * sy * 1.4, G[5], k);
  }
}

/** A spirit flame standing at (x, y), height h, flickering with phase f: ghost blue with a pale core. */
export function wisp(p, x, y, h, f, H, k = 1, d = false) {
  if (h < 2 || k <= 0) return;
  if (d) { blob(p, x, y - h * 0.3, h * 0.3, H[4], H[6], LINE); blob(p, x + Math.sin(f) * 1.5, y - h * 0.7, h * 0.18, H[5], 0, LINE); return; }
  for (let q = 0; q <= h; q += 0.5) {
    const u = q / h, hw = (h * 0.28) * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.1)) * (1 - u * 0.6), sx = Math.sin(f + u * 5) * 1.6 * u;
    for (let o = -hw; o <= hw; o += 0.5) p.dot(x + sx + o, y - q, Math.abs(o) < hw * 0.4 ? H[6] : Math.abs(o) < hw * 0.75 ? H[4] : H[3], k * (1 - u * 0.5));
  }
}
export { TAU, WHITE };
