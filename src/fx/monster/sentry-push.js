// 성문 밀어내기 (용사 학원 마물 '안개 창병' mon_sentry_1 — 전열 · 행동 게이지 밀기 · 둔화) — the sentry shoves the student back as if closing a
// gate: a wall of grey-teal fog rolls in from the left and hits at 0.2 s, the student's feet drag through a slow fog swirl, two rust chevrons point
// down over the head. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { chev, fog, ring, puff, blob } from "./_d12kit.js";
import { RUST, MIST } from "./_sentry.js";

export const meta = {
  name: "Gate shove",
  desc: "A wall of grey-teal fog rolls in and shoves the student back; a slow fog swirl drags at the feet, rust chevrons point down overhead.",
  tags: ["monster", "debuff", "slow", "push", "fog", "one-shot"],
  size: [150, 120], origin: [92, 100], duration: 1.0, loop: false, fps: 30, bg: "ground",
  options: { palette: MIST, seed: 1222, d: false },
};

export const HIT = 0.2;
export const SET = 0.2;

export function create(o) {
  const P = fit(o.palette, 8), Ru = fit(RUST, 8), R = new Rng(o.seed), d = !!o.d;
  const wall = Array.from({ length: d ? 3 : 7 }, (_, i) => ({ y: -6 - i * (d ? 14 : 7), r: R.range(5, 8) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const go = ease.outQuad(clamp(t / HIT)), v = t - HIT, k = 1 - smooth(0.75, 1.0, t);
      // the fog wall rolls in and breaks on the student
      if (v < 0.25) { const x = -70 + 66 * go + 10 * clamp(v / 0.25), kk = 1 - clamp(v / 0.25);
        wall.forEach((w, i) => { if (d) blob(p, x + (i % 2) * 4, w.y, w.r * 0.8, P[4], P[6]); else puff(p, x + (i % 2) * 4, w.y, w.r, P[4], P[6], kk); }); }
      if (v >= 0) {
        if (!d) { const u = clamp(v / 0.3); if (u < 1) p.ring(2, -24, 8 + 14 * u, 1.2, P[6], 1 - u); }
        const sw = k * smooth(0, 0.15, v);
        if (sw > 0) { fog(p, 0, 0, 34, P[3], P[5], sw * 0.8, d); ring(p, 0, -1, 22 + Math.sin(t * 8) * 1.5, P[5], P[6], sw * 0.7, null, d, 1); }
        for (let i = 0; i < 2; i++) { const u = clamp((v - i * 0.1) / 0.5); if (u > 0 && u < 1) chev(p, -6 + i * 12, -60 + 14 * u, 5, -1, Ru[5], (1 - u) * k, d); }
      }
    },
  };
}
