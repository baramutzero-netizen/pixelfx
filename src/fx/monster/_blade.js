// Shared by the 용사 학원 원정 마물 '유검의 잔영'(mon_blade — 용사의 무덤 d5) effects: the pale jade of a sword's afterimage (a ghost of the
// steel, between the 수호 기사's ghost blue and the 맹세 방패병's silver-teal), the old steel of the blade itself, and a little rust.
// Pieces: a spectral sword and an afterimage arc. d draws them chunky (데포르메). Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";
import { LINE, blob } from "../holy/_chibi.js";
import { shape, capsule } from "../arcane/_chibi_timemage.js";
export { floorRing } from "../arcane/_gunner.js";

/** The afterimage: pale jade, dark to bright. */
export const JADE = ["#04140c", "#0a2c1c", "#125032", "#1e7c4e", "#38ac72", "#78d8a2", "#c8f6dc", "#ffffff"];
/** Old steel, dark to bright. */
export const STEEL = ["#0c0e12", "#20242c", "#383e4a", "#56606e", "#7e8896", "#aab2be", "#dce2ea", "#ffffff"];
/** Rust on the guard. */
export const RUST = ["#140804", "#34140a", "#5a2410", "#86381a", "#ac5426", "#cc7c44", "#eab27a", "#ffffff"];

/** A sword: hilt at (x, y), blade along angle a for L px, half-width w. ghost: draw it as a jade afterimage (see-through stripes). k fades it. */
export function sword(p, x, y, a, L, w, S, J, Ru, k = 1, d = false, ghost = false) {
  if (k <= 0) return;
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, body = ghost ? J[4] : S[4], edge = ghost ? J[6] : S[6], dark = ghost ? J[2] : S[2];
  if (d) {
    shape(p, [[x + nx * w, y + ny * w], [x + c * L * 0.84 + nx * w, y + s * L * 0.84 + ny * w], [x + c * L, y + s * L], [x + c * L * 0.84 - nx * w, y + s * L * 0.84 - ny * w], [x - nx * w, y - ny * w]], body, LINE);
    capsule(p, x + nx * w * 2.4, y + ny * w * 2.4, x - nx * w * 2.4, y - ny * w * 2.4, Math.max(1, w * 0.45), ghost ? J[3] : Ru[4], false, LINE);
    capsule(p, x, y, x - c * w * 2.4, y - s * w * 2.4, Math.max(0.9, w * 0.35), ghost ? J[2] : S[2], false, LINE);
    return;
  }
  for (let q = 0; q <= L; q += 0.5) {
    const tip = q > L * 0.84 ? (L - q) / (L * 0.16) : 1, hw = w * tip;
    if (ghost && Math.floor(q) % 3 === 2) continue;
    for (let o = -hw; o <= hw; o += 0.5) p.dot(x + c * q + nx * o, y + s * q + ny * o, o > hw - 0.8 ? edge : o < -hw + 0.8 ? dark : Math.abs(o) < 0.5 ? edge : body, k * (ghost ? 0.85 : 1));
  }
  for (let o = -w * 2.4; o <= w * 2.4; o += 0.5) p.dot(x + nx * o, y + ny * o, ghost ? J[3] : Math.abs(o) > w * 1.9 ? Ru[5] : Ru[3], k);
  for (let q = 1; q <= w * 2.4; q += 0.5) p.dot(x - c * q, y - s * q, ghost ? J[2] : S[2], k);
}

/** An afterimage arc: centre (x, y), radius r, from angle a0 to a1, thickness w, fading toward a0 (the trailing end). */
export function arc(p, x, y, r, a0, a1, w, J, k = 1, d = false) {
  if (k <= 0 || r < 2) return;
  const lo = Math.min(a0, a1), hi = Math.max(a0, a1), lead = a1;
  if (d) {
    const pts = []; for (let a = lo; a <= hi; a += 0.12) pts.push([x + Math.cos(a) * (r + w * 0.5), y + Math.sin(a) * (r + w * 0.5)]);
    for (let a = hi; a >= lo; a -= 0.12) { const e = 1 - Math.abs(a - lead) / (hi - lo + 1e-6); pts.push([x + Math.cos(a) * (r - w * 0.5 * e), y + Math.sin(a) * (r - w * 0.5 * e)]); }
    if (pts.length > 4) shape(p, pts, J[5], LINE);
    return;
  }
  for (let a = lo; a <= hi; a += 0.4 / r) {
    const e = 1 - Math.abs(a - lead) / (hi - lo + 1e-6), ww = w * (0.25 + 0.75 * e);
    for (let q = -ww / 2; q <= ww / 2; q += 0.5) p.dot(x + Math.cos(a) * (r + q), y + Math.sin(a) * (r + q), q > ww / 2 - 0.8 ? WHITE : e > 0.6 ? J[6] : J[5], k * (0.35 + 0.65 * e));
  }
}
export { TAU, WHITE, blob };
