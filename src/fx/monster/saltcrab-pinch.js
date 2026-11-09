// 염석 집게 (용사 학원 원정 마물 '염정 소라게' mon_saltcrab_0 — 전열 하나) — two rock-salt crystal jaws reach in from the left and snap shut on the
// chest at 0.14 s: a white-pink salt flash, salt shards scattering, a teal brine splash. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { spray, ringV, flash, star, shard, fade, popIn } from "./_bellcrab.js";
import { SALT, SEA, jaw } from "./_saltcrab.js";

export const meta = {
  name: "Salt pincer",
  desc: "Two rock-salt crystal jaws snap shut on the chest: a salt flash, shards scattering, a teal brine splash.",
  tags: ["monster", "attack", "melee", "crystal", "one-shot"],
  size: [128, 100], origin: [76, 86], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: SALT, seed: 331, d: false },
};
export const HIT = 0.14;
const CY = -26;

export function create(o) {
  const C = fit(o.palette, 8), W = fit(SEA, 8), R = new Rng(o.seed), d = !!o.d;
  const sh = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.8, 0.5), v: R.range(35, 70), L: R.range(3, 6) }));
  const dr = Array.from({ length: d ? 3 : 8 }, () => ({ a: R.range(-2.4, 0.3), v: R.range(30, 60), r: R.range(1.2, 2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - HIT, reach = ease.outQuad(clamp(t / (HIT * 0.7))), shut = ease.inQuad(clamp((t - HIT * 0.5) / (HIT * 0.5))), k = fade(v, 0.1, 0.26);
      const hx = -40 + 14 * reach, open = 0.75 * (1 - shut);
      if (k > 0) { jaw(p, hx, CY - 2, -open, 36, -1, C, k, d); jaw(p, hx, CY + 2, open, 36, 1, C, k, d); }
      if (v < 0) return;
      const s = popIn(v, 0.05) * fade(v, 0.06, 0.24); flash(p, -2, CY, 20, C[6], 0.55 * s, d); if (s > 0) star(p, -2, CY, 10 * s + 2, C[6], 0.7);
      const u = clamp(v / 0.3); if (u < 1) ringV(p, 2, CY, 3 + 5 * ease.outCubic(u), 6 + 13 * ease.outCubic(u), W[5], 1 - u, d, 2 * (1 - u) + 0.7);
      const gu = Math.min(v, 0.42); sh.forEach((q) => { const x = Math.cos(q.a) * q.v * gu, y = CY + Math.sin(q.a) * q.v * gu + 170 * gu * gu, kk = fade(v, 0.28, 0.42); if (kk > 0) shard(p, x, y, q.a + v * 6, q.L, q.L * 0.35, C[4], C[6], kk, d); });
      spray(p, 0, CY + 2, dr, Math.min(v, 0.4), W[4], W[5], fade(v, 0.25, 0.4), d);
    },
  };
}
