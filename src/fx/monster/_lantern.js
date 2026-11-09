// Shared by the 용사 학원 마물 '길 잃은 등불'(mon_lantern — 원정지 d2 안개 성터) effects: the sickly green of the will-o'-wisp and the dusk purple
// it hides in, and a wisp flame drawing. Files starting with _ are helpers, not effects.
import { WHITE, hex } from "../../core/index.js";
import { blob, LINE, shape } from "./_d12kit.js";

/** Wisp green, dark to bright. */
export const WISP = ["#061408", "#0e2c12", "#1a5420", "#2e8a30", "#58c040", "#9ce860", "#d8ffa8", "#ffffff"];
/** Dusk purple, dark to bright. */
export const DUSK = ["#0e0818", "#1e1230", "#34204e", "#523672", "#765298", "#9c7cbc", "#c8b0e0", "#ffffff"];

/** A wisp flame at (x, y), size s, flickering with t: a teardrop leaning back from its travel direction (lean). */
const WISP_ = WISP.map(hex);
const DUSK_ = DUSK.map(hex);

export function wisp(p, x, y, s, t, k = 1, d = false, lean = -1) {
  if (s < 1 || k <= 0) return;
  const f = Math.sin(t * 31 + x) * 0.15;
  if (d) { shape(p, [[x - s * 0.8, y], [x + lean * s * (1.6 + f), y - s * 1.3], [x + s * 0.8, y], [x, y + s * 0.8]], WISP_[4], LINE); blob(p, x, y, s * 0.55, WISP_[6], WHITE, LINE); return; }
  p.glow(x, y, s * 2.4, WISP_[4], 0.5 * k);
  p.poly([[x - s * 0.8, y], [x + lean * s * (1.6 + f), y - s * 1.4], [x + s * 0.8, y], [x, y + s * 0.8]], WISP_[4], k);
  p.disc(x, y, s * 0.7, WISP_[5], k); p.disc(x - s * 0.1, y + s * 0.05, s * 0.35, WISP_[6], k); p.dot(x, y, WHITE, k);
}
