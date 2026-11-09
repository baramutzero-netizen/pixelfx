// Shared by the 용사 학원 마물 '마력 표적구'(mon_target — 원정지 d1 연습장) effects: the violet of stray practice mana and the red / white of the
// target's rings, plus a target-face drawing. Files starting with _ are helpers, not effects.
import { WHITE, hex } from "../../core/index.js";
import { blob, LINE } from "./_d12kit.js";

/** Practice mana, violet, dark to bright. */
export const MANA = ["#140620", "#2e0c4a", "#541a7e", "#7e30b0", "#a858dc", "#cc8cf4", "#ecc8ff", "#ffffff"];
/** Target red, dark to bright. */
export const RED = ["#200606", "#4a0c0c", "#841818", "#c02828", "#e84a3a", "#ff8a70", "#ffd0c4", "#ffffff"];

/** A target face at (x, y) (rings red / white, a bull's-eye), radius r, squashed sy. */
const RED_ = RED.map(hex);

export function face(p, x, y, r, sy, k = 1, d = false) {
  if (r < 2 || k <= 0) return;
  const R = [RED_[4], WHITE, RED_[4], WHITE, RED_[3]];
  if (d) { for (let i = 0; i < 3; i++) blob(p, x, y, r * (1 - i * 0.3), i % 2 ? WHITE : RED_[4], 0, LINE); return; }
  for (let i = 0; i < 5; i++) p.ellipse(x, y, r * (1 - i * 0.18), r * sy * (1 - i * 0.18), R[i], k);
  p.disc(x, y, Math.max(1, r * 0.12), RED_[2], k);
}
