// 근육 펀치 (용사 학원 희귀 마물 '그뉵이용' mm_b — 적 전열) — a pink jelly fist rockets in from the attacker's side with speed lines and lands
// at 0.12 s: it squashes flat, a yellow POW star bursts, pink shock rings stand up and open, jelly drops fly off. (0, 0) is the target's feet;
// the punch comes from the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { PINK, YEL, fist, pow, jelly } from "./_muscle.js";
import { blob, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Muscle punch",
  desc: "A pink jelly fist rockets in with speed lines and squashes on the target: a yellow POW star, pink shock rings, jelly drops flying.",
  tags: ["monster", "attack", "melee", "punch", "comic", "one-shot"],
  size: [128, 88], origin: [76, 74], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: PINK, seed: 91, d: false },
};

export const HIT = 0.12;
const CY = -20;

export function create(o) {
  const P = fit(o.palette, 8), Y = fit(YEL, 8), R = new Rng(o.seed), d = !!o.d;
  const drops = Array.from({ length: d ? 4 : 10 }, () => ({ a: R.range(-2.4, 0.6), v: R.range(40, 80), r: R.range(1.4, 2.4) }));
  const lines = Array.from({ length: d ? 3 : 6 }, (_, i) => ({ y: CY - 12 + i * (d ? 12 : 5) + R.range(-1, 1), l: R.range(14, 26) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const go = ease.inQuad(clamp(t / HIT)), v = t - HIT, back = ease.inOutQuad(clamp((v - 0.12) / 0.2)), k = 1 - smooth(0.36, 0.48, t);
      const fx = -60 + 38 * go - 14 * back, sq = v >= 0 && v < 0.12 ? 0.7 + 0.3 * (v / 0.12) : 1;
      // speed lines behind the fist while it flies
      if (go > 0 && v < 0.08) lines.forEach((l) => { const x0 = fx - 10 - l.l, x1 = fx - 10; if (d) { if (x1 - x0 > 6) blob(p, x1 - 3, l.y, 1.2, WHITE, 0, LINE); } else p.line(x0, l.y, x1, l.y, WHITE, 0.7 * go); });
      if (k > 0) fist(p, fx, CY, 12, P, k, d, sq);
      if (v >= 0) {
        const pw = clamp(v / 0.22), ps = (v < 0.05 ? v / 0.05 : 1) * (1 - ease.inQuad(pw));
        if (ps > 0) { if (!d) p.glow(4, CY, 26, Y[4], 0.55 * ps); pow(p, 6, CY, 17 * (0.7 + 0.3 * ps), 8, v * 2, Y[4], Y[6], 1, d); }
        for (const [dl, c] of [[0, P[5]], [0.06, P[4]]]) { const u = clamp((v - dl) / 0.3); if (u <= 0 || u >= 1) continue; const rx = 3 + 5 * ease.outCubic(u), ry = 6 + 16 * ease.outCubic(u);
          if (d) { for (let a = 0; a < 6.28; a += 0.9) blob(p, 10 + 8 * u + Math.cos(a) * rx, CY + Math.sin(a) * ry, 1.5 * (1 - u) + 0.4, c, 0, LINE); }
          else for (let a = 0; a < 6.283; a += 0.5 / ry) p.dot(10 + 8 * u + Math.cos(a) * rx, CY + Math.sin(a) * ry, c, 1 - u); }
        jelly(p, 6, CY, drops, Math.min(v, 0.45), P, 1 - clamp((v - 0.3) / 0.15), d);
      }
    },
  };
}
