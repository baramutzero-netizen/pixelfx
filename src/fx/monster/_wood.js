// Shared by the 용사 학원 마물 '목검 훈련병'(mon_wood — 원정지 d1 연습장) effects: oak of the practice sword and the dummy's joints,
// the slate-blue chalk of the training marks, and a wooden blade shape. Files starting with _ are helpers, not effects.
import { WHITE } from "../../core/index.js";
import { LINE, capsule } from "./_d12kit.js";

/** Oak, dark to bright. */
export const OAK = ["#1e1208", "#3e2610", "#6a4420", "#9a6a34", "#c8945a", "#e8c08a", "#f8e4c4", "#ffffff"];
/** Training chalk, slate blue, dark to bright. */
export const CHALK = ["#0a1424", "#162a48", "#264a78", "#3a70a8", "#5c98d0", "#8cc0ec", "#c8e4fa", "#ffffff"];

/** A wooden practice sword from hilt (x, y) along angle a, L long. */
export function bokken(p, x, y, a, L, P, k = 1, d = false) {
  const cx = Math.cos(a), sx = Math.sin(a), ex = x + cx * L, ey = y + sx * L, gx = x + cx * L * 0.22, gy = y + sx * L * 0.22;
  if (d) { capsule(p, gx, gy, ex, ey, 2.2, P[4], false, LINE); capsule(p, x, y, gx, gy, 1.6, P[2], false, LINE); capsule(p, gx - sx * 4, gy + cx * 4, gx + sx * 4, gy - cx * 4, 1.3, P[3], false, LINE); return; }
  p.beam(gx, gy, ex, ey, 3, P[4], k); p.line(gx - sx, gy + cx, ex - sx, ey + cx, P[6], k * 0.8);
  p.beam(x, y, gx, gy, 2.4, P[2], k); p.line(gx - sx * 4, gy + cx * 4, gx + sx * 4, gy - cx * 4, P[3], k);
  p.dot(ex, ey, WHITE, k * 0.6);
}
