// Shared by the 용사 학원 원정 마물 '맹세의 방패병'(mon_oath — 용사의 무덤 d5) effects: weathered tomb stone with moss in its cracks, and the
// pale silver-teal light of an oath kept past death (cooler and greener than the 수호 기사's tomb gold, so the two read apart), plus the pieces:
// a tombstone shield and a vow sigil. d draws them chunky (데포르메 — ../holy/_chibi.js). Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";
import { LINE, blob, band } from "../holy/_chibi.js";
import { shape } from "../arcane/_chibi_timemage.js";
export { floorRing } from "../arcane/_gunner.js";

/** Tomb stone, dark to bright (a cool grey-green). */
export const STONE = ["#0c0e0e", "#1e2422", "#343c38", "#4e5852", "#6e7a72", "#96a298", "#c6cec6", "#ffffff"];
/** The oath light: silver with a teal edge, dark to bright. */
export const VOW = ["#041414", "#0a2a2c", "#145052", "#24807c", "#46b0a6", "#86dccc", "#d0f6ee", "#ffffff"];
/** Moss in the stone's cracks. */
export const MOSS = ["#0a1206", "#18280c", "#2c4414", "#44641e", "#62862c", "#8aae46", "#c0d880", "#ffffff"];

/**
 * A tombstone shield standing at (x, y) (bottom middle), w wide, h tall, a rounded top, an engraved cross that glows with the vow (lit 0..1),
 * a few moss specks. lean tilts it (radians). k fades it.
 */
export function tombShield(p, x, y, w, h, lean, S, V, M, lit = 0, k = 1, d = false) {
  if (k <= 0 || h < 3) return;
  const c = Math.cos(lean), s = Math.sin(lean), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];   // u across, v down (v<0 is up)
  const hw = w / 2, top = -h, arc = hw;
  if (d) {
    const pts = [at(-hw, 0)]; for (let a = Math.PI; a <= TAU + 0.01; a += 0.3) pts.push(at(Math.cos(a) * hw, top + arc + Math.sin(a) * arc)); pts.push(at(hw, 0));
    shape(p, pts, S[4], LINE);
    const [cx, cy] = at(0, top + h * 0.42), [ax, ay] = at(0, top + h * 0.2), [bx, by] = at(0, top + h * 0.7), [lx, ly] = at(-hw * 0.45, top + h * 0.38), [rx, ry] = at(hw * 0.45, top + h * 0.38);
    p.beam(ax, ay, bx, by, 2, lit > 0.3 ? V[6] : S[2]); p.beam(lx, ly, rx, ry, 2, lit > 0.3 ? V[6] : S[2]);
    if (lit > 0.3) blob(p, cx, cy, 2, V[5], WHITE, LINE);
    return;
  }
  for (let v = top; v <= 0; v += 0.5) {
    const yy = v - (top + arc), half = v < top + arc ? Math.sqrt(Math.max(0, arc * arc - yy * yy)) : hw;
    for (let u = -half; u <= half; u += 0.5) {
      const edge = half - Math.abs(u) < 1 || v > -1, shade = u > half * 0.45 ? S[3] : u < -half * 0.5 ? S[5] : S[4];
      const crack = ((Math.floor(u * 3) * 17 + Math.floor(v * 2) * 29) % 23) === 0;
      const [px, py] = at(u, v);
      p.dot(px, py, edge ? S[1] : crack ? M[4] : shade, k);
    }
  }
  const cross = lit > 0 ? (lit > 0.6 ? V[6] : V[5]) : S[2];
  for (let v = top + h * 0.18; v <= top + h * 0.72; v += 0.5) { const [px, py] = at(0, v); p.dot(px, py, cross, k); const [qx, qy] = at(1, v); p.dot(qx, qy, S[2], k * 0.6); }
  for (let u = -hw * 0.42; u <= hw * 0.42; u += 0.5) { const [px, py] = at(u, top + h * 0.38); p.dot(px, py, cross, k); }
  if (lit > 0) { const [gx, gy] = at(0, top + h * 0.42); p.glow(gx, gy, h * 0.5, V[4], 0.5 * lit * k); }
}

/** A vow sigil ring on the floor at (x, y): two silver rings and n small shield marks, turned rot, squashed by sy. half: "back" | "front" | null. */
export function vowRing(p, x, y, r, sy, rot, V, k = 1, half = null, d = false, n = 6) {
  if (r < 2 || k <= 0) return;
  const keep = (a) => !half || (half === "back" ? Math.sin(a) <= 0 : Math.sin(a) > 0);
  if (d) { band(p, x, y, r, sy, 2.5, V[4], V[6], half ? keep : null); return; }
  for (let a = 0; a < TAU; a += 0.5 / r) { if (!keep(a)) continue; p.dot(x + Math.cos(a) * r, y + Math.sin(a) * r * sy, V[5], k); p.dot(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72 * sy, V[3], k * 0.8); }
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU; if (!keep(a)) continue;
    const cx = x + Math.cos(a) * r * 0.86, cy = y + Math.sin(a) * r * 0.86 * sy;
    p.dot(cx, cy - 1, V[6], k); p.dot(cx - 1, cy, V[5], k); p.dot(cx + 1, cy, V[5], k); p.dot(cx, cy + 0.6, V[4], k);
  }
}
export { TAU, WHITE };
