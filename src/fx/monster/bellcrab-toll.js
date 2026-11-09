// 깨진 울림 (용사 학원 원정 마물 '금 간 종게' mon_bellcrab_1 — 적 전체 · 맞는 적마다) — the cracked bell's toll reaches each target: three broken
// sound arcs roll in from the left and break on the chest at 0.22 s into a jagged gold ring with gaps, a shiver of gold flecks. (0, 0) is the feet. o.d chunky.
import { Rng, fit, clamp, ease, TAU } from "../../core/index.js";
import { BRONZE, CRACKG, ringV, spray, flash, star } from "./_bellcrab.js";

export const meta = {
  name: "Cracked toll",
  desc: "Three broken sound arcs roll in and break on the chest into a jagged gold ring with gaps and a shiver of gold flecks.",
  tags: ["monster", "attack", "area", "sound", "bell", "one-shot"],
  size: [132, 100], origin: [80, 86], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: BRONZE, seed: 302, d: false },
};
export const HIT = 0.22;
const CY = -26;

export function create(o) {
  const B = fit(o.palette, 8), G = fit(CRACKG, 8), R = new Rng(o.seed), d = !!o.d;
  const fl = Array.from({ length: d ? 4 : 10 }, () => ({ a: R.range(0, TAU), v: R.range(25, 55), r: R.range(1.2, 2) }));
  const gap = (a) => Math.abs(Math.sin(a * 3 + 0.7)) > 0.28;   // broken — the crack in the bell
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      for (let i = 0; i < 3; i++) { // arcs rolling in from the left
        const u = clamp((t - i * 0.05) / HIT); if (u <= 0 || u >= 1) continue;
        const x = -60 + 58 * ease.inQuad(u), r = 10 + i * 3;
        ringV(p, x, CY, r * 0.45, r, i % 2 ? B[5] : G[4], 0.8, d, 1.6, null, (a) => Math.cos(a) > 0.2 && gap(a));
      }
      const v = t - HIT; if (v < 0) return;
      flash(p, 0, CY, 22, G[4], 0.45 * (1 - clamp(v / 0.2)), d);
      if (v < 0.2) star(p, 2, CY, 9 * (1 - v / 0.2) + 2, G[5], v * 4);
      for (const [dl, c] of [[0, G[5]], [0.08, B[5]]]) { const u = clamp((v - dl) / 0.38); if (u > 0 && u < 1) ringV(p, 3, CY, 6 + 12 * ease.outCubic(u), 7 + 17 * ease.outCubic(u), c, 1 - u, d, 2.4 * (1 - u) + 0.8, null, gap); }
      spray(p, 2, CY, fl, Math.min(v, 0.45), G[5], G[4], 1 - clamp((v - 0.3) / 0.15), d, 60);
    },
  };
}
