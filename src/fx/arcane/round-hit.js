// 가벼운 인사 — 맞는 곳 (용사 학원 마총사 gn_b) — the round lands in the chest: an orange powder star, a teal ring standing up and opening,
// mint chips and orange sparks spraying on through, a small puff of smoke. (0, 0) is the feet; the chest is 17 px up. The shot comes from the left.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { POWDER, ARC, SMOKE, muzzleStar, puff } from "./_gunner.js";

export const meta = {
  name: "Round hit",
  desc: "A round lands in the chest: an orange powder star, a teal ring standing up and opening, chips and sparks spraying on through, a puff of smoke.",
  tags: ["arcane", "impact", "gun", "gunner", "one-shot"],
  size: [84, 80], origin: [36, 70], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: ARC, seed: 43 },
};

const CY = -17;

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), S = fit(SMOKE, 8), R = new Rng(o.seed);
  const chips = Array.from({ length: 9 }, () => ({ a: R.range(-0.9, 0.9), v: R.range(40, 80), c: R.int(0, 2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const st = 1 - clamp(t / 0.16);
      if (st > 0) { p.glow(0, CY, 18, F[4], 0.6 * st); muzzleStar(p, 0, CY, 11 * (0.5 + 0.5 * st), F[5], A[5], st, 8, t * 3); }
      for (const [d, c] of [[0, A[5]], [0.08, A[4]]]) {
        const v = clamp((t - d) / 0.35); if (v <= 0 || v >= 1) continue;
        const rx = 3 + 4 * ease.outCubic(v), ry = 6 + 14 * ease.outCubic(v);
        for (let g = 0; g < TAU; g += 0.5 / ry) p.dot(4 + 10 * v + Math.cos(g) * rx, CY + Math.sin(g) * ry, c, 1 - v);
      }
      chips.forEach((c) => { const u = clamp((t - 0.02) / 0.4); if (u <= 0 || u >= 1) return; const tt = u * 0.4, x = Math.cos(c.a) * c.v * tt, y = CY + Math.sin(c.a) * c.v * tt + 90 * tt * tt;
        p.dot(x, y, c.c === 0 ? A[6] : c.c === 1 ? F[6] : F[5], 1 - u); if (c.c === 1) p.dot(x - 1, y, F[4], (1 - u) * 0.6); });
      const pu = clamp((t - 0.1) / 0.5); if (pu > 0 && pu < 1) puff(p, 3, CY - 2 - 8 * pu, 2 + 4 * pu, S[4], S[6], (1 - pu) * 0.7);
      if (t < 0.05) p.disc(0, CY, 3, WHITE, 1);
    },
  };
}
