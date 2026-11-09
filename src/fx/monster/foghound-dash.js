// 안개 질주 (용사 학원 마물 '안개 사냥개' mon_foghound_2 — 자신 속도 강화) — the hound gathers itself: cold fog swirls up behind it, frost
// streaks race past, a frost ring flicks out under its paws at 0.3 s and two chevrons rise. (0, 0) is its feet.
// part: back (the fog trail, far half of the ring) | front (streaks, near half, chevrons) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { ring, chev, streaks, fog, motes } from "./_d12kit.js";
import { FROST, FOG } from "./_foghound.js";

export const meta = {
  name: "Fog dash",
  desc: "Cold fog swirls up behind the hound, frost streaks race past, a frost ring flicks out under its paws and chevrons rise.",
  tags: ["monster", "buff", "speed", "self", "frost", "one-shot"],
  size: [140, 120], origin: [70, 98], duration: 1.0, loop: false, fps: 30, bg: "ground",
  options: { palette: FROST, seed: 1233, part: "all", d: false },
};

export const SET = 0.3;

export function create(o) {
  const P = fit(o.palette, 8), F = fit(FOG, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const st = Array.from({ length: d ? 3 : 7 }, () => ({ x: R.range(-10, 30), y: R.range(-40, -6), l: R.range(10, 22), ph: R.next() }));
  const ms = Array.from({ length: d ? 3 : 6 }, () => ({ x: R.range(-24, 24), s: R.range(1, 1.8), ph: R.next() }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(0.75, 1.0, t);
      if (k <= 0) return;
      if (BACK) fog(p, -20, 0, 40, F[4], F[6], k * 0.8 * smooth(0, 0.2, t), d);
      ring(p, 0, -1, 24, P[4], P[6], k * smooth(0, 0.2, t), half, d, 1.2);
      if (t > SET) { const u = clamp((t - SET) / 0.3); if (u < 1) ring(p, 0, -1, 24 + 22 * ease.outCubic(u), WHITE, P[6], 1 - u, half, d, 1.2); }
      if (FRONT) { streaks(p, 10, 0, st, t, P[5], k * smooth(0.05, 0.2, t), d); motes(p, 0, -2, ms, t, 40, P, k * 0.8, d);
        for (const sx of [-1, 1]) { const u = clamp((t - SET) / 0.5); if (u > 0 && u < 1) chev(p, sx * 24, -28 - 22 * u, 5, 1, P[5], 1 - u, d); } }
    },
  };
}
