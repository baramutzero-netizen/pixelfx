// 몸통 박치기 (용사 학원 희귀 마물 '그뉵이용' mm_2 — 적 전체 · 맞는 적마다) — a wall of pink jelly bowls in from the attacker's side and
// slams the target at 0.15 s: the jelly splats flat with a wobble, a yellow POW, jelly drops and dust kick up, and little stars circle the
// dazed head. (0, 0) is the target's feet; the slam comes from the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { PINK, YEL, DUST, pow, jelly, puff } from "./_muscle.js";
import { blob, star, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Body slam",
  desc: "A wall of pink jelly bowls in and slams the target: it splats with a wobble, a yellow POW, jelly drops and dust, stars circling the dazed head.",
  tags: ["monster", "attack", "slam", "comic", "one-shot"],
  size: [136, 104], origin: [86, 88], duration: 0.9, loop: false, fps: 30, bg: "ground",
  options: { palette: PINK, seed: 93, d: false },
};

export const HIT = 0.15;
const CY = -18;

export function create(o) {
  const P = fit(o.palette, 8), Y = fit(YEL, 8), U = fit(DUST, 8), R = new Rng(o.seed), d = !!o.d;
  const drops = Array.from({ length: d ? 4 : 12 }, () => ({ a: R.range(-2.6, -0.2), v: R.range(40, 80), r: R.range(1.4, 2.6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const go = ease.inQuad(clamp(t / HIT)), v = t - HIT, gone = smooth(0.32, 0.5, t);
      // the jelly wall: a big bulging blob that slides in, splats flat, wobbles and slides back out
      if (gone < 1) {
        const sq = v < 0 ? 1 : 1 - 0.35 * Math.exp(-v * 9) * Math.cos(v * 40), x = -64 + 34 * go - 30 * ease.inQuad(clamp((v - 0.15) / 0.3));
        const rx = 20 * (2 - sq) * 0.6, ry = 26 * sq;
        if (d) blob(p, x, CY + 6 - ry * 0.2, Math.max(rx, ry) * 0.9, P[4], P[6], LINE);
        else {
          p.shade(x - rx - 2, CY + 6 - ry * 1.2, x + rx + 2, 4, (px, py) => { const dx = (px - x) / rx, dy = (py - (CY + 6)) / ry, q = dx * dx + dy * dy; if (q > 1 || py > 2) return;
            return q > 0.82 ? P[2] : dx < -0.2 && dy < -0.3 && q < 0.4 ? P[6] : dy > 0.3 ? P[3] : P[4]; });
          p.dot(x - rx * 0.3, CY + 6 - ry * 0.5, WHITE, 1 - gone);
        }
      }
      if (v >= 0) {
        const pw = clamp(v / 0.22), ps = (v < 0.04 ? v / 0.04 : 1) * (1 - ease.inQuad(pw));
        if (ps > 0) pow(p, 2, CY, 15 * (0.7 + 0.3 * ps), 7, 0.3, Y[4], Y[6], 1, d);
        jelly(p, 0, CY, drops, Math.min(v, 0.5), P, 1 - clamp((v - 0.32) / 0.15), d);
        const du = clamp(v / 0.5); if (du < 1) for (const sx of [-1, 1]) { const x = sx * (6 + 16 * ease.outCubic(du)); if (d) blob(p, x, -1, 3 * (1 - du) + 1, U[5], 0, LINE); else puff(p, x, -2, 2 + 4 * du, U[4], U[6], (1 - du) * 0.7); }
        // dazed stars round the head
        const dz = clamp((v - 0.1) / 0.55); if (dz > 0 && dz < 1) for (let i = 0; i < 3; i++) { const a = dz * 9 + (i / 3) * TAU, x = Math.cos(a) * 9, y = -46 + Math.sin(a) * 3, k = Math.sin(Math.PI * dz);
          if (d) star(p, x, y, 3.2 * k + 0.8, Y[5], a); else { p.dot(x, y, Y[6], k); p.dot(x - 1, y, Y[4], k); p.dot(x + 1, y, Y[4], k); p.dot(x, y - 1, Y[4], k); p.dot(x, y + 1, Y[4], k); } }
      }
    },
  };
}
