// 방패 자세 (용사 학원 마물 '목검 훈련병' mon_wood_2 — 자신 방어 강화) — the dummy takes its guard: a slate-blue chalk training circle draws
// itself on the floor round its feet, three oak boards stand up behind it and lock at 0.3 s with a chalk flash, a small wooden shield with a
// plus pops above its head, two chevrons rise at its sides. (0, 0) is its feet. part: back (far half of the circle, the boards) | front | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { ring, chev, blob, capsule, LINE, motes } from "./_d12kit.js";
import { OAK, CHALK } from "./_wood.js";
import { pop } from "../holy/_chibi.js";

export const meta = {
  name: "Guard stance",
  desc: "A chalk training circle draws itself round the dummy, three oak boards stand up behind it and lock with a flash, a small shield pops overhead.",
  tags: ["monster", "buff", "defense", "self", "wood", "one-shot"],
  size: [128, 128], origin: [64, 106], duration: 1.0, loop: false, fps: 30, bg: "ground",
  options: { palette: OAK, seed: 1203, part: "all", d: false },
};

export const SET = 0.3;

export function create(o) {
  const P = fit(o.palette, 8), C = fit(CHALK, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const ms = Array.from({ length: d ? 3 : 7 }, () => ({ x: R.range(-26, 26), s: R.range(1.2, 2), ph: R.next() }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(0.75, 1.0, t), draw = ease.outCubic(clamp(t / 0.25));
      if (k <= 0) return;
      ring(p, 0, -1, 30 * (0.4 + 0.6 * draw), C[4], C[6], k, half, d, 1.4);
      if (t > SET) { const v = clamp((t - SET) / 0.35); if (v < 1) ring(p, 0, -1, 30 + 16 * ease.outCubic(v), WHITE, C[6], 1 - v, half, d, 1); }
      if (BACK) for (let i = 0; i < 3; i++) {
        const x = -16 + i * 16, up = ease.outBack(clamp((t - 0.05 - i * 0.05) / 0.2)), h = 30 * up;
        if (h < 1) continue;
        if (d) capsule(p, x, -4, x, -4 - h, 4, P[4], false, LINE);
        else { p.rect(x - 4, -4 - h, 8, h, P[3], k); p.line(x - 3, -4 - h, x - 3, -4, P[5], k); p.line(x - 4, -4 - h, x + 3, -4 - h, P[6], k); if (t > SET && t < SET + 0.12) p.rect(x - 4, -4 - h, 8, h, WHITE, 0.5); }
      }
      if (FRONT) {
        const s = pop(t, SET, 0.16) * (1 - smooth(0.7, 0.95, t)), y = -62 - 4 * smooth(SET, 0.8, t);
        if (s > 0) { if (d) { blob(p, 0, y, 7 * s, P[4], P[6]); capsule(p, -3 * s, y, 3 * s, y, 1.2, C[5], false, LINE); capsule(p, 0, y - 3 * s, 0, y + 3 * s, 1.2, C[5], false, LINE); }
          else { p.disc(0, y, 7 * s, P[3]); p.ring(0, y, 7 * s, 1, P[5]); p.line(-3 * s, y, 3 * s, y, C[6]); p.line(0, y - 3 * s, 0, y + 3 * s, C[6]); } }
        for (const sx of [-1, 1]) { const u = clamp((t - SET) / 0.5); if (u > 0 && u < 1) chev(p, sx * 24, -30 - 22 * u, 5, 1, C[5], 1 - u, d); }
        motes(p, 0, -4, ms, t, 40, C, k * smooth(0.1, 0.3, t), d);
      }
    },
  };
}
