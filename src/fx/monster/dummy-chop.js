// 목검 휘두르기 (용사 학원 원정 보스 훈련용 강철 인형 md_b) — a training wooden sword chops down across one foe: a thick wood-grain crescent from high behind
// to low in front, an amber steel spark bursts in the chest at the hit (0.1 s), splinters and a puff of dust at the feet. (0, 0) is the feet; the blow comes from the left.
// chibi: the 데포르메 판 (chunky outlined shapes, fewer bits).
import { Rng, fit, clamp, ease, TAU } from "../../core/index.js";
import { WOOD, OIL, STEEL, burst, puff, fling, pop, shrink, star, blob, capsule, LINE } from "./_boss_a.js";

export const meta = {
  name: "Training-blade chop",
  desc: "A thick wooden-sword crescent chops down across the chest; an amber spark bursts at the hit, splinters fly and dust puffs at the feet.",
  tags: ["monster", "boss", "melee", "slash", "wood", "one-shot"],
  size: [100, 96], origin: [52, 84], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: WOOD, seed: 11, chibi: false },
};

export const HIT = 0.1;

export function create(o) {
  const C = fit(o.palette, 8), F = fit(OIL, 8), S = fit(STEEL, 8), R = new Rng(o.seed), D = !!o.chibi;
  const chips = Array.from({ length: D ? 4 : 9 }, () => ({ a: R.range(-2.6, -0.3), v: R.range(50, 95), c: R.chance(0.5) ? C[5] : C[3], r: R.range(1, 1.8) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // the crescent: an arc from upper-left (behind) to lower-right, swept over 0..HIT, fading after
      const sw = ease.outCubic(clamp(t / HIT)), fade = 1 - clamp((t - HIT - 0.05) / 0.25);
      if (fade > 0) {
        const cx = -6, cy = -34, R0 = 26, a0 = -2.5, a1 = a0 + 2.6 * sw;
        for (let a = a0; a <= a1; a += 0.03) {
          const u = (a - a0) / 2.6, lag = clamp((a1 - a) / 1.6), w = ((D ? 6.5 : 6) * Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.85) + 1) * (D ? fade * (1 - lag * 0.5) : 1);
          const k = fade * (1 - lag * 0.6);
          for (let d = -w / 2; d <= w / 2; d += 0.6) {
            const x = cx + Math.cos(a) * (R0 + d), y = cy + Math.sin(a) * (R0 + d);
            if (D) { if (w > 1.5) p.dot(x, y, Math.abs(d) > w / 2 - 1.1 ? LINE : d < -w * 0.15 ? C[6] : C[4], 1); }
            else p.dot(x, y, d < -w * 0.25 ? C[6] : Math.abs(Math.sin(a * 22)) < 0.2 ? C[2] : C[4], k);
          }
        }
        // the wooden blade itself at the leading edge
        if (t < HIT + 0.1) {
          const a = a1, bx = cx + Math.cos(a) * (R0 + 4), by = cy + Math.sin(a) * (R0 + 4), hx = cx + Math.cos(a) * 4, hy = cy + Math.sin(a) * 4;
          if (D) capsule(p, hx, hy, bx, by, 2.4, C[4]);
          else { p.beam(hx, hy, bx, by, 3, C[3], 1); p.line(hx, hy, bx, by, C[5], 1); }
        }
      }
      // spark in the chest
      const hk = 1 - clamp((t - HIT) / 0.2);
      if (t >= HIT && hk > 0) {
        if (D) star(p, 4, -26, 13 * pop(t, HIT, 0.06) * shrink(t, HIT + 0.06, HIT + 0.22), F[5], 0.3);
        else { burst(p, 4, -26, 14 * (0.6 + 0.4 * hk), F[5], F[4], hk, 0.3); p.glow(4, -26, 16, F[5], 0.5 * hk); }
      }
      // splinters and dust
      fling(p, 4, -26, chips, t - HIT, 0.45, 160, 1, D ? LINE : 0, 1);
      const dk = clamp((t - HIT) / 0.08) * (1 - clamp((t - 0.25) / 0.3));
      if (dk > 0) {
        if (D) { blob(p, -10, -3, 4 * dk, S[5], S[6]); blob(p, 12, -3, 3.2 * dk, S[5], S[6]); }
        else { puff(p, -10, -3, 7 * (0.6 + dk * 0.6), S[3], S[5], dk * 0.7, 1); puff(p, 12, -3, 6, S[3], S[5], dk * 0.6, 3); }
      }
    },
  };
}
