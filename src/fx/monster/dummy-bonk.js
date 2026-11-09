// 회전 타격이 닿는 자리 (용사 학원 원정 보스 훈련용 강철 인형 md_1 — 맞는 적마다) — a steel knock in the chest: an amber burst at 0.04 s,
// four short speed lines pointing back where the blow came from (the left), and a few loose bolts and nuts flung off. (0, 0) is the feet. chibi: 데포르메.
import { Rng, fit, clamp, TAU, WHITE } from "../../core/index.js";
import { STEEL, OIL, burst, fling, pop, shrink, star, capsule, LINE } from "./_boss_a.js";

export const meta = {
  name: "Steel knock",
  desc: "A steel knock in the chest: an amber burst, four speed lines pointing back at the blow, and loose bolts flung off.",
  tags: ["monster", "boss", "impact", "steel", "one-shot"],
  size: [80, 76], origin: [40, 64], duration: 0.45, loop: false, fps: 30, bg: "dark",
  options: { palette: OIL, seed: 31, chibi: false },
};

export const HIT = 0.04;

export function create(o) {
  const F = fit(o.palette, 8), S = fit(STEEL, 8), R = new Rng(o.seed), D = !!o.chibi;
  const bolts = Array.from({ length: D ? 3 : 7 }, () => ({ a: R.range(-2.4, -0.2), v: R.range(40, 80), c: R.chance(0.6) ? S[5] : S[4], r: R.range(1.1, 1.6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - clamp((t - HIT) / 0.22);
      if (t >= HIT && k > 0) {
        if (D) star(p, 2, -26, 11 * pop(t, HIT, 0.05) * shrink(t, HIT + 0.05, HIT + 0.24), F[5], 0.2);
        else { burst(p, 2, -26, 12 * (0.5 + 0.5 * k), F[5], F[4], k, 0.2); p.glow(2, -26, 12, F[4], 0.4 * k); }
        // speed lines toward the left (where the blow came from)
        for (let i = 0; i < 4; i++) {
          const y = -34 + i * 5.5, L = (D ? 8 : 10) * k, x0 = -10 - i % 2 * 3;
          if (D) capsule(p, x0 - L, y, x0, y, 1.1, S[6]);
          else p.line(x0 - L, y, x0, y, i % 2 ? S[6] : WHITE, k);
        }
      }
      fling(p, 2, -26, bolts, t - HIT, 0.38, 170, 1, D ? LINE : 0, 1);
    },
  };
}
