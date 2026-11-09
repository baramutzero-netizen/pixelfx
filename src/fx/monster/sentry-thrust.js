// 녹슨 창끝 (용사 학원 마물 '안개 창병' mon_sentry_0 — 적 전열) — a rusted spear point drives out of the fog and stabs the chest at 0.12 s:
// a rust-orange star, a grey-teal fog puff blown back, flakes of rust. (0, 0) is the target's feet; the spear comes from the left. o.d chunky.
import { Rng, fit, clamp, smooth, ease } from "../../core/index.js";
import { burst, bits, puff, streaks } from "./_d12kit.js";
import { RUST, MIST, spear } from "./_sentry.js";

export const meta = {
  name: "Rusted spearpoint",
  desc: "A rusted spear point drives out of the fog and stabs the chest: a rust-orange star, a fog puff blown back, rust flakes.",
  tags: ["monster", "attack", "melee", "pierce", "fog", "one-shot"],
  size: [180, 90], origin: [136, 76], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: RUST, seed: 1221, d: false },
};

export const HIT = 0.12;
const CY = -24;

export function create(o) {
  const P = fit(o.palette, 8), M = fit(MIST, 8), R = new Rng(o.seed), d = !!o.d;
  const fl = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.4, 0.6), v: R.range(35, 70), r: R.range(1, 1.8) }));
  const st = Array.from({ length: d ? 2 : 4 }, () => ({ x: R.range(-60, -30), y: CY + R.range(-6, 6), l: R.range(10, 20), ph: R.next() }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const go = ease.outCubic(clamp(t / HIT)), v = t - HIT, back = ease.inOutQuad(clamp((v - 0.06) / 0.18)), k = 1 - smooth(0.26, 0.36, t);
      if (k > 0) spear(p, -70 + 74 * go - 22 * back, CY, Math.PI, 56, k, d);
      if (go > 0 && v < 0.06) streaks(p, -30, 0, st, t, M[5], 0.7, d);
      if (v >= 0) { const pu = clamp(v / 0.4); if (!d && pu < 1) puff(p, 12 + 14 * pu, CY - 2, 4 + 6 * pu, M[4], M[6], 1 - pu); burst(p, 6, CY, 11, v, P, d, 0); bits(p, 6, CY, fl, v, P, d, 140); }
    },
  };
}
