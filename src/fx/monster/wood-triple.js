// 연습 삼연격 (용사 학원 마물 '목검 훈련병' mon_wood_1 — 전열 한 명 세 번) — the drill: three oak crescents, down, up, across, at
// 0.1 · 0.28 · 0.46 s, each with a small chalk star and chips; the last one a little bigger. (0, 0) is the target's feet; from the left. o.d chunky.
import { Rng, fit, clamp, smooth, ease } from "../../core/index.js";
import { slash, burst, bits } from "./_d12kit.js";
import { OAK, CHALK } from "./_wood.js";

export const meta = {
  name: "Drill triple strike",
  desc: "Three oak crescents in a practice rhythm — down, up, across — each landing with a small chalk-blue star and oak chips.",
  tags: ["monster", "attack", "melee", "slash", "multi", "wood", "one-shot"],
  size: [112, 110], origin: [60, 90], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: OAK, seed: 1202, d: false },
};

export const HITS = [0.1, 0.28, 0.46];
export const HIT = 0.1;
const CY = -24, CUT = [[-2.3, 0.4, -6], [2.2, -0.6, 4], [3.3, 6.0, 0]];

export function create(o) {
  const P = fit(o.palette, 8), C = fit(CHALK, 8), R = new Rng(o.seed), d = !!o.d;
  const chips = HITS.map(() => Array.from({ length: d ? 3 : 6 }, () => ({ a: R.range(-2.8, 0.4), v: R.range(35, 65), r: R.range(1.1, 1.8) })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      HITS.forEach((H, i) => {
        const [a0, a1, dy] = CUT[i], s0 = H - 0.09, sw = ease.outCubic(clamp((t - s0) / 0.09)), v = t - H, fade = 1 - smooth(H + 0.08, H + 0.2, t);
        if (t >= s0 && fade > 0) slash(p, -8, CY + dy, 24 + i * 2, a0, a1, 8 + i, sw, fade, P, d);
        if (v >= 0) { burst(p, 4, CY + dy * 0.6, 9 + i * 2, v, C, d, i); bits(p, 4, CY + dy * 0.6, chips[i], v, P, d); }
      });
    },
  };
}
