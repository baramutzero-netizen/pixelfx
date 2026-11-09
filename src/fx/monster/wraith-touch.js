// 서린 손길 (용사 학원 원정 보스 성터의 안개 망령 mw_b — 닿는 자리) — a ghost's cold hand rakes across the chest: four pale claw strokes sweep
// from up-left down to the right (HIT 0.04 s), frost streaks stay on the air, a ring of cold breath puffs out and ice motes drift down.
// (0, 0) is the feet. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { MIST, SOUL, claw, puff, burst, pop, shrink, star, blob, LINE } from "./_boss_a.js";

export const meta = {
  name: "Chill touch",
  desc: "A ghost's cold hand rakes across the chest: four pale claw strokes, frost streaks left on the air, a puff of cold breath, ice motes drifting down.",
  tags: ["monster", "boss", "ghost", "frost", "claw", "one-shot"],
  size: [96, 96], origin: [48, 80], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: MIST, seed: 61, chibi: false },
};

export const HIT = 0.04;

export function create(o) {
  const C = fit(o.palette, 8), V = fit(SOUL, 8), R = new Rng(o.seed), D = !!o.chibi;
  const motes = Array.from({ length: D ? 4 : 12 }, () => ({ x: R.range(-18, 18), y: R.range(-44, -16), v: R.range(10, 24), d: R.range(0.05, 0.25) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // the rake: claw tips travel along a diagonal over 0..0.16
      const u = ease.outCubic(clamp((t + 0.04) / 0.2)), fade = 1 - clamp((t - 0.18) / 0.3);
      if (fade > 0) {
        const x = -16 + 34 * u, y = -46 + 30 * u, a = Math.atan2(30, 34);
        claw(p, x, y, a, 20 + 10 * u, D ? C : C, D ? 1 : fade, D ? LINE : 0, 0.2);
        if (!D) claw(p, x - 3, y - 2, a, 14, V, 0.45 * fade, 0, 0.2);
      }
      const k = 1 - clamp((t - HIT) / 0.25);
      if (t >= HIT && k > 0) {
        if (D) star(p, 2, -28, 11 * pop(t, HIT, 0.06) * shrink(t, HIT + 0.06, HIT + 0.26), C[6], 0.6);
        else { burst(p, 2, -28, 11 * (0.5 + 0.5 * k), C[6], C[5], k, 0.6); p.glow(2, -28, 16, C[5], 0.45 * k); }
      }
      // cold breath ring
      const bv = clamp((t - HIT) / 0.5);
      if (bv > 0 && bv < 1) {
        if (D) { for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; blob(p, 2 + Math.cos(a) * 14 * ease.outCubic(bv), -28 + Math.sin(a) * 9 * ease.outCubic(bv), 3.4 * (1 - bv), C[5], WHITE); } }
        else for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; puff(p, 2 + Math.cos(a) * 16 * bv, -28 + Math.sin(a) * 10 * bv, 3 + 4 * bv, C[3], C[5], 0.5 * (1 - bv), i); }
      }
      // ice motes drifting down
      motes.forEach((m) => {
        const v = clamp((t - HIT - m.d) / 0.45); if (v <= 0 || v >= 1) return;
        const x = m.x + Math.sin(v * 6 + m.x) * 2, y = m.y + m.v * v;
        if (D) blob(p, x, y, 1.6 * (1 - v) + 0.5, C[6], 0); else { p.dot(x, y, WHITE, 1 - v); p.dot(x + 1, y, C[5], 0.6 * (1 - v)); }
      });
    },
  };
}
