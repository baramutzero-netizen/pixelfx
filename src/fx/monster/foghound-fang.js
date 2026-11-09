// 서리 송곳니 (용사 학원 마물 '안개 사냥개' mon_foghound_0 — 적 하나) — frost jaws lunge out of the fog and snap shut on the chest at 0.12 s:
// a pale blue star, frost shards, a breath of white fog. (0, 0) is the target's feet; from the left. o.d chunky.
import { Rng, fit, clamp, smooth, ease } from "../../core/index.js";
import { burst, bits, puff } from "./_d12kit.js";
import { FROST, FOG, jaws } from "./_foghound.js";

export const meta = {
  name: "Frost fang",
  desc: "Frost jaws lunge out of the fog and snap shut on the chest: a pale blue star, frost shards, a breath of fog.",
  tags: ["monster", "attack", "melee", "bite", "frost", "one-shot"],
  size: [120, 96], origin: [70, 80], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: FROST, seed: 1231, d: false },
};

export const HIT = 0.12;
const CY = -24;

export function create(o) {
  const P = fit(o.palette, 8), F = fit(FOG, 8), R = new Rng(o.seed), d = !!o.d;
  const sh = Array.from({ length: d ? 4 : 10 }, () => ({ a: R.range(-2.8, 0.4), v: R.range(35, 75), r: R.range(1, 1.8) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const go = ease.outCubic(clamp(t / HIT)), v = t - HIT, open = v < 0 ? 1 - 0.2 * go : Math.max(0, 1 - v / 0.05) * 0.2, k = 1 - smooth(0.22, 0.34, t);
      if (k > 0) jaws(p, -30 + 32 * go, CY, 28, open, k, d);
      if (!d && t < 0.3) puff(p, -36 + 30 * go, CY + 2, 5, F[4], F[6], 0.5 * (1 - t / 0.3));
      if (v >= 0) { burst(p, 4, CY, 11, v, P, d, 0.8); bits(p, 4, CY, sh, v, P, d, 120); }
    },
  };
}
