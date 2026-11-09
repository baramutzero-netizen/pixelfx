// 돌주먹 (용사 학원 원정 보스 종지기 석상 mg_b — 전열 하나) — a stone fist comes down from up-left onto one foe (HIT 0.12 s): a granite fist,
// a cracked burst in the chest, stone chips flung, a ring of dust on the floor and short cracks in it. (0, 0) is the feet. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { STONE, BRONZE, fist, burst, puff, rock, cracks, crackTo, fling, floorRing, pop, shrink, star, blob, band, LINE } from "./_boss_a.js";

export const meta = {
  name: "Stone fist",
  desc: "A granite fist comes down from up-left: a cracked burst in the chest, stone chips flung, a ring of dust and short cracks in the floor.",
  tags: ["monster", "boss", "melee", "impact", "stone", "one-shot"],
  size: [118, 118], origin: [62, 100], duration: 0.7, loop: false, fps: 30, bg: "ground",
  options: { palette: STONE, seed: 101, chibi: false },
};

export const HIT = 0.12;

export function create(o) {
  const C = fit(o.palette, 8), B = fit(BRONZE, 8), R = new Rng(o.seed), D = !!o.chibi;
  const chips = Array.from({ length: D ? 4 : 10 }, () => ({ a: R.range(-2.9, -0.2), v: R.range(50, 100), c: R.chance(0.5) ? C[5] : C[3], r: R.range(1.3, 2.2) }));
  const cr = cracks(R, 0, 0, D ? 3 : 5, 22);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // the fist comes down along a diagonal and lifts away
      const a = Math.atan2(1, 0.7), tin = clamp((t + 0.02) / (HIT + 0.02)), tout = clamp((t - HIT - 0.06) / 0.16);
      if (tout < 1) {
        const reach = tin < 1 ? ease.inCubic(tin) : 1 - ease.inCubic(tout) * 0.6, x = -40 + 40 * reach, y = -72 + 44 * reach, k = 1 - tout;
        fist(p, x, y, a, D ? 11 : 10, C, D ? LINE : 0, D ? 1 : k);
        if (!D && tin < 1) for (let d = 4; d < 22; d += 3) p.dot(x - Math.cos(a) * (18 + d), y - Math.sin(a) * (18 + d), C[5], 0.6 * (1 - d / 22));
      }
      const k = 1 - clamp((t - HIT) / 0.24);
      if (t >= HIT && k > 0) {
        if (D) star(p, 2, -28, 13 * pop(t, HIT, 0.05) * shrink(t, HIT + 0.05, HIT + 0.24), B[5], 0.2);
        else { burst(p, 2, -28, 14 * (0.5 + 0.5 * k), C[6], C[5], k, 0.2); p.glow(2, -28, 14, B[4], 0.35 * k); }
      }
      fling(p, 2, -28, chips, t - HIT, 0.5, 200, 1, D ? LINE : 0, 1.1);
      if (!D) chips.slice(0, 3).forEach((q, i) => { const u = clamp((t - HIT) / 0.5); if (u > 0 && u < 1) rock(p, 2 + Math.cos(q.a) * q.v * u * 0.5, -28 + Math.sin(q.a) * q.v * u * 0.5 + 100 * u * u * 0.25, 2.2, i, C, 1 - u); });
      // dust ring and cracks on the floor
      const dv = clamp((t - HIT) / 0.45);
      if (dv > 0 && dv < 1) {
        if (D) band(p, 0, 0, 10 + 18 * ease.outCubic(dv), 0.3, 3 * (1 - dv) + 0.6, C[5], C[6], null);
        else { floorRing(p, 0, 0, 10 + 22 * ease.outCubic(dv), 0.3, C[5], 1 - dv, null, 1.4); for (let i = 0; i < 4; i++) puff(p, -16 + i * 11, -2, 5 + 5 * dv, C[3], C[5], 0.45 * (1 - dv), i); }
      }
      const ck = 1 - clamp((t - 0.45) / 0.25);
      if (t >= HIT && ck > 0) cr.forEach((c) => { if (!D || ck > 0.4) crackTo(p, c, clamp((t - HIT) / 0.12), D ? LINE : C[1], D ? 1 : ck, D ? 2 : 1); });
    },
  };
}
