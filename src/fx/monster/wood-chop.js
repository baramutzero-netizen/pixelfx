// 목검 내려치기 (용사 학원 마물 '목검 훈련병' mon_wood_0 — 적 전열) — a wooden practice sword comes down from up-back in an oak crescent and
// lands on the chest at 0.1 s: a slate-blue chalk star, a ring, oak chips flying. (0, 0) is the target's feet; the blow comes from the left. o.d chunky.
import { Rng, fit, clamp, smooth, ease } from "../../core/index.js";
import { slash, burst, bits } from "./_d12kit.js";
import { OAK, CHALK, bokken } from "./_wood.js";

export const meta = {
  name: "Bokken chop",
  desc: "A wooden practice sword comes down in an oak crescent and lands on the chest: a chalk-blue star, a ring, oak chips.",
  tags: ["monster", "attack", "melee", "slash", "wood", "one-shot"],
  size: [112, 96], origin: [62, 82], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: OAK, seed: 1201, d: false },
};

export const HIT = 0.1;
const CY = -24;

export function create(o) {
  const P = fit(o.palette, 8), C = fit(CHALK, 8), R = new Rng(o.seed), d = !!o.d;
  const chips = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.6, 0.2), v: R.range(40, 75), r: R.range(1.2, 2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const sw = ease.outCubic(clamp(t / HIT)), v = t - HIT, fade = 1 - smooth(0.2, 0.36, t);
      if (fade > 0) slash(p, -10, CY - 4, 26, -2.3, 0.5, 9, sw, fade, P, d);
      if (t < 0.26) { const a = -2.3 + 2.8 * sw; bokken(p, -10 + Math.cos(a) * 6, CY - 4 + Math.sin(a) * 6, a, 30, P, 1 - smooth(0.16, 0.26, t), d); }
      if (v >= 0) { burst(p, 4, CY, 13, v, C, d, 0.4); bits(p, 4, CY, chips, v, P, d); }
    },
  };
}
