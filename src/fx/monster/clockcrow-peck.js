// 강철 부리 (용사 학원 원정 마물 '태엽 까마귀' mon_clockcrow_0 — 적 하나) — a blued steel beak jabs in from the left like a spike and strikes the chest
// at 0.1 s: a steel spark star, a brass ring, little gear teeth spinning off. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { spray, ringV, flash, star, shape, LINE, gear, fade, popIn } from "./_bellcrab.js";
import { BRASSC, STEEL } from "./_clockcrow.js";

export const meta = {
  name: "Steel beak",
  desc: "A blued steel beak jabs in like a spike: a steel spark star, a brass ring, little gear teeth spinning off.",
  tags: ["monster", "attack", "melee", "pierce", "clockwork", "one-shot"],
  size: [124, 96], origin: [74, 84], duration: 0.55, loop: false, fps: 30, bg: "dark",
  options: { palette: STEEL, seed: 311, d: false },
};
export const HIT = 0.1;
const CY = -28;

export function create(o) {
  const S = fit(o.palette, 8), B = fit(BRASSC, 8), R = new Rng(o.seed), d = !!o.d;
  const bits = Array.from({ length: d ? 3 : 8 }, () => ({ a: R.range(-2.8, 0.3), v: R.range(35, 70), r: R.range(1.2, 2), s: R.range(-8, 8) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - HIT, go = ease.inQuad(clamp(t / HIT)), back = ease.outQuad(clamp((v - 0.05) / 0.2)), k = fade(v, 0.1, 0.24);
      const tx = -40 + 40 * go - 12 * back;
      if (k > 0) { const beak = [[tx + 2, CY], [tx - 22, CY - 6], [tx - 18, CY], [tx - 22, CY + 5]];
        if (d) shape(p, beak, S[4], LINE); else { p.poly(beak, S[4], k); p.line(tx + 1, CY, tx - 18, CY - 3, S[6], k); for (let i = 1; i < 4; i++) p.line(tx - 22 - i * 6, CY - 2 + i, tx - 30 - i * 6, CY - 2 + i, S[5], k * go * (1 - i / 4)); } }
      if (v < 0) return;
      const s = popIn(v, 0.05) * fade(v, 0.06, 0.24);
      flash(p, 2, CY, 18, S[6], 0.5 * s, d);
      if (s > 0) star(p, 3, CY, 10 * s + 2, S[6], 0.4);
      const u = clamp(v / 0.3); if (u < 1) ringV(p, 6 + 4 * u, CY, 3 + 4 * ease.outCubic(u), 5 + 12 * ease.outCubic(u), B[5], 1 - u, d, 2 * (1 - u) + 0.8);
      const gu = Math.min(v, 0.4); bits.forEach((q) => { const x = 3 + Math.cos(q.a) * q.v * gu, y = CY + Math.sin(q.a) * q.v * gu + 160 * gu * gu, kk = fade(v, 0.28, 0.42); if (kk > 0) gear(p, x, y, q.r + 0.6, 5, q.s * v, B[4], B[2], kk, d); });
    },
  };
}
