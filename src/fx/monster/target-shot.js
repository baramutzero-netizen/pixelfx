// 마력 산탄 (용사 학원 마물 '마력 표적구' mon_target_1 — 적 전체 · 맞는 적마다) — stray practice mana scatters: four violet pellets streak
// in from up-left and pop round the chest at 0.2 s, little stars and a ring. (0, 0) is the target's feet; from the left. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { burst, bits, blob } from "./_d12kit.js";
import { MANA } from "./_target.js";

export const meta = {
  name: "Mana scattershot",
  desc: "Four violet pellets of stray practice mana streak in and pop round the chest: small stars, a ring, sparks.",
  tags: ["monster", "attack", "area", "arcane", "one-shot"],
  size: [150, 104], origin: [102, 84], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: MANA, seed: 1212, d: false },
};

export const HIT = 0.2;
const CY = -24;

export function create(o) {
  const P = fit(o.palette, 8), R = new Rng(o.seed), d = !!o.d;
  const pel = Array.from({ length: 4 }, (_, i) => ({ x: R.range(-6, 10), y: CY + R.range(-12, 10), dt: i * 0.025 }));
  const sp = Array.from({ length: d ? 3 : 8 }, () => ({ a: R.range(-3, 0.5), v: R.range(30, 60), r: 1.2 }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      pel.forEach((q, i) => {
        const H = HIT - 0.04 + q.dt, u = ease.inQuad(clamp((t - (H - 0.14)) / 0.14)), v = t - H;
        if (u > 0 && v < 0) { const x = q.x - 80 * (1 - u), y = q.y - 40 * (1 - u);
          if (d) blob(p, x, y, 2.6, P[5], WHITE); else { p.line(x - 16, y - 8, x, y, P[4], 0.6); p.glow(x, y, 6, P[4], 0.5); p.disc(x, y, 1.8, P[6]); } }
        if (v >= 0) burst(p, q.x, q.y, 6, v, P, d, i);
      });
      bits(p, 4, CY, sp, t - HIT, P, d, 80);
    },
  };
}
