// 부식된 삼지창 (용사 학원 원정 마물 '침몰한 잠수병' mon_diver_0 — 전열 하나) — a corroded trident thrusts in from the left and its three tines strike
// the chest at 0.12 s: three rust-gold spark points, a ring of rift water, rust flakes and a splash. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { spray, ringV, flash, star, fade, popIn } from "./_bellcrab.js";
import { RUSTB, DEEPW, trident } from "./_diver.js";

export const meta = {
  name: "Corroded trident",
  desc: "A corroded trident thrusts in and its three tines strike the chest: rust-gold sparks, a ring of rift water, rust flakes and a splash.",
  tags: ["monster", "attack", "melee", "pierce", "water", "one-shot"],
  size: [136, 100], origin: [86, 86], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: RUSTB, seed: 351, d: false },
};
export const HIT = 0.12;
const CY = -26;

export function create(o) {
  const R0 = fit(o.palette, 8), W = fit(DEEPW, 8), R = new Rng(o.seed), d = !!o.d;
  const fl = Array.from({ length: d ? 3 : 7 }, () => ({ a: R.range(-2.8, 0.3), v: R.range(30, 60), r: R.range(1.1, 1.8) }));
  const wt = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.6, 0.5), v: R.range(35, 70), r: R.range(1.2, 2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - HIT, go = ease.inQuad(clamp(t / HIT)), back = ease.outQuad(clamp((v - 0.06) / 0.22)), k = fade(v, 0.12, 0.28);
      if (k > 0) trident(p, -36 + 38 * go - 14 * back, CY, 0, 48, R0, k, d);
      if (v < 0) return;
      const s = popIn(v, 0.05) * fade(v, 0.06, 0.22);
      flash(p, 2, CY, 18, R0[5], 0.5 * s, d);
      if (s > 0) for (const o2 of [-5, 0, 5]) star(p, 3, CY + o2, (o2 ? 5 : 8) * s + 1.2, R0[6], 0.4);
      const u = clamp(v / 0.32); if (u < 1) ringV(p, 6 + 4 * u, CY, 3 + 5 * ease.outCubic(u), 7 + 14 * ease.outCubic(u), W[5], 1 - u, d, 2 * (1 - u) + 0.8);
      spray(p, 3, CY, fl, Math.min(v, 0.4), R0[3], R0[4], fade(v, 0.25, 0.4), d);
      spray(p, 3, CY, wt, Math.min(v, 0.42), W[4], W[5], fade(v, 0.28, 0.42), d);
    },
  };
}
