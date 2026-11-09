// Shared by the 용사 학원 마물 '안개 창병'(mon_sentry — 원정지 d2 안개 성터) effects: rust of the old armour and spear, the grey-teal of the
// fog that holds it, and a spear drawing. Files starting with _ are helpers, not effects.
import { WHITE, hex } from "../../core/index.js";
import { LINE, capsule, shape } from "./_d12kit.js";

/** Rust, dark to bright. */
export const RUST = ["#1a0c06", "#3e1c0c", "#6e3214", "#a04c1e", "#c8722e", "#e8a058", "#f8d4a4", "#ffffff"];
/** Fog, grey-teal, dark to bright. */
export const MIST = ["#0c1418", "#1a2a30", "#2e464e", "#4a6a72", "#6e9098", "#9ab8be", "#cce0e2", "#ffffff"];

/** A spear with its point at (x, y), shaft running back along angle a (the point faces a + π), L long. */
const RUST_ = RUST.map(hex);
const MIST_ = MIST.map(hex);

export function spear(p, x, y, a, L, k = 1, d = false) {
  const cx = Math.cos(a), sx = Math.sin(a), bx = x + cx * L, by = y + sx * L, hx = x + cx * 9, hy = y + sx * 9;
  if (d) { capsule(p, hx, hy, bx, by, 1.5, RUST_[2], false, LINE); shape(p, [[x, y], [hx - sx * 4, hy + cx * 4], [x + cx * 12, y + sx * 12], [hx + sx * 4, hy - cx * 4]], MIST_[5], LINE); return; }
  p.beam(hx, hy, bx, by, 2, RUST_[2], k); p.line(hx, hy - 1, bx, by - 1, RUST_[4], k * 0.6);
  p.poly([[x, y], [hx - sx * 3.5, hy + cx * 3.5], [x + cx * 12, y + sx * 12], [hx + sx * 3.5, hy - cx * 3.5]], MIST_[4], k);
  p.line(x, y, x + cx * 10, y + sx * 10, MIST_[6], k); p.dot(x, y, WHITE, k);
}
