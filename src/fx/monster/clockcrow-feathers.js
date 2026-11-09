// 톱니 깃털 (용사 학원 원정 마물 '태엽 까마귀' mon_clockcrow_1 — 적 하나 · 세 번) — three gear-notched steel feathers fly in from the left one after
// another and strike the chest at 0.2 · 0.34 · 0.48 s: each a steel spark and a small brass ring; the feathers stick for a blink and fall.
// (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { ringV, flash, star, fade, popIn } from "./_bellcrab.js";
import { BRASSC, STEEL, feather } from "./_clockcrow.js";

export const meta = {
  name: "Gear feathers",
  desc: "Three gear-notched steel feathers fly in one after another and strike the chest, each with a steel spark and a brass ring.",
  tags: ["monster", "attack", "projectile", "multi-hit", "clockwork", "one-shot"],
  size: [136, 100], origin: [84, 86], duration: 0.95, loop: false, fps: 30, bg: "dark",
  options: { palette: STEEL, seed: 312, d: false },
};
export const HITS = [0.2, 0.34, 0.48];
const FLY = 0.16, CY = -28, YS = [-6, 3, -1];

export function create(o) {
  const S = fit(o.palette, 8), B = fit(BRASSC, 8), d = !!o.d;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      HITS.forEach((h, i) => {
        const u = clamp((t - (h - FLY)) / FLY), v = t - h, y = CY + YS[i];
        if (u > 0 && v < 0) { const x = -70 + 66 * ease.inQuad(u); feather(p, x, y, -0.05 + i * 0.05, 16, S, B, 1, d); if (!d) p.line(x - 22, y + 1, x - 34, y + 1, S[5], 0.6); }
        if (v < 0) return;
        const st = fade(v, 0.12, 0.32); if (st > 0) feather(p, 2 + v * 4, y + v * v * 120, -0.05 + i * 0.05 + v * 2, 16, S, B, st, d);
        const s = popIn(v, 0.05) * fade(v, 0.05, 0.2); if (s > 0) { flash(p, 3, y, 14, S[6], 0.5 * s, d); star(p, 3, y, 8 * s + 1.5, S[6], 0.3 + i); }
        const r = clamp(v / 0.26); if (r < 1) ringV(p, 5, y, 2 + 4 * r, 4 + 9 * ease.outCubic(r), B[5], 1 - r, d, 1.8 * (1 - r) + 0.7);
      });
    },
  };
}
