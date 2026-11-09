// 안개 장막 (용사 학원 원정 보스 성터의 안개 망령 mw_1 — 적 전체 명중 저하) — a bank of mist rolls in from the left across the whole foe line:
// a tall pale fog wall drifts up behind the line (back), low thin wisps creep over the floor at the feet (front, below the knees),
// and at SET (0.35 s) a cold shimmer runs through it. 240 px is the line of five (the host sizes it).
// (0, 0) is the middle of the line at the feet. part: back (fog wall — under the units) | front (floor wisps) | all. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { MIST, SOUL, puff, floorRing, halfOf, pop, shrink, blob, band, LINE } from "./_boss_a.js";

export const meta = {
  name: "Mist veil",
  desc: "A bank of mist rolls in from the left across the foe line: a pale fog wall drifts up behind them, low wisps creep over the floor, a cold shimmer runs through.",
  tags: ["monster", "boss", "debuff", "area", "ghost", "mist", "one-shot"],
  size: [364, 180], origin: [182, 150], duration: 1.6, loop: false, fps: 30, bg: "ground",
  options: { palette: MIST, seed: 71, part: "all", chibi: false },
};

export const SET = 0.35;

export function create(o) {
  const C = fit(o.palette, 8), V = fit(SOUL, 8), R = new Rng(o.seed), D = !!o.chibi;
  const BACK = o.part !== "front", FRONT = o.part !== "back";
  const wall = Array.from({ length: D ? 9 : 22 }, (_, i) => ({ x: -150 + i * (300 / (D ? 8 : 21)) + R.range(-6, 6), y: R.range(-96, -30), r: D ? R.range(12, 18) : R.range(14, 26), s: R.range(0, 10) }));
  const low = Array.from({ length: D ? 6 : 16 }, (_, i) => ({ x: -140 + i * (280 / (D ? 5 : 15)) + R.range(-5, 5), y: R.range(-4, 6), r: D ? R.range(6, 9) : R.range(7, 12), s: R.range(0, 10) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const roll = (x) => clamp((t * 520 - (x + 160)) / 90 + 0.2), out = 1 - clamp((t - 1.15) / 0.45), sh = t >= SET ? 1 - clamp((t - SET) / 0.4) : 0;
      if (BACK) wall.forEach((m, i) => {
        const k = roll(m.x) * out; if (k <= 0) return;
        const x = m.x + Math.sin(t * 2 + m.s) * 4, y = m.y - t * 6;
        if (D) { if (k > 0.12) blob(p, x, y, m.r * k, i % 3 ? C[5] : V[5], 0); }
        else puff(p, x, y, m.r, C[3], i % 3 ? C[5] : V[5], 0.55 * k, m.s);
      });
      if (BACK && !D && sh > 0) for (let x = -150; x <= 150; x += 2) p.dot(x, -60 + Math.sin(x * 0.08 + t * 20) * 6, C[6], 0.6 * sh);
      if (BACK && D && sh > 0) band(p, 0, -60, 150 * pop(t, SET, 0.12), 0.18, 2.2 * sh + 0.6, C[6], WHITE, null);
      if (FRONT) low.forEach((m, i) => {
        const k = roll(m.x) * out; if (k <= 0) return;
        const x = m.x + Math.sin(t * 3 + m.s) * 5, y = m.y;
        if (D) { if (k > 0.12) blob(p, x, y, m.r * k * 0.7, C[5], 0); }
        else puff(p, x, y, m.r, C[3], C[5], 0.4 * k, m.s);
      });
    },
  };
}
