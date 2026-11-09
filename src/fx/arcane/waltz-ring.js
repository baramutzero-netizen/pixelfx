// 속사 왈츠 (용사 학원 마총사 gn_1 — 네 발) — a waltz of four shots round one foe: a teal floor ring with four beat pips turns at her feet,
// and on each shot (0.12 · 0.34 · 0.56 · 0.78 s) a pip lights, a ripple rolls out over the floor and an orange powder star bursts in the chest,
// a little higher or lower each time, with sparks spraying on through. (0, 0) is the feet; the shots come from the left.
// part: back (the floor ring's far half · ripples' far half — under the unit) | front (near halves · chest stars · sparks) | all.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { POWDER, ARC, floorRing, muzzleStar } from "./_gunner.js";

export const meta = {
  name: "Waltz ring",
  desc: "A teal floor ring with four beat pips turns at the feet; on each of four shots a pip lights, a ripple rolls out and an orange star bursts in the chest.",
  tags: ["arcane", "impact", "gun", "gunner", "multi-hit", "one-shot"],
  size: [124, 104], origin: [58, 88], duration: 1.3, loop: false, fps: 30, bg: "ground",
  options: { palette: ARC, seed: 47, part: "all" },
};

export const SHOTS = [0.12, 0.34, 0.56, 0.78];
const SY = 0.3, CY = [-19, -14, -22, -16];

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const sprays = SHOTS.map(() => Array.from({ length: 5 }, () => ({ a: R.range(-0.8, 0.8), v: R.range(40, 70), c: R.chance(0.5) })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outCubic(clamp(t / 0.15)), out = 1 - smooth(1.05, 1.3, t), r = 22 * inn, spin = t * 2.4;
      const beat = SHOTS.reduce((a, b) => Math.max(a, t >= b ? 1 - clamp((t - b) / 0.12) : 0), 0);
      floorRing(p, 0, 0, r, SY, beat > 0.4 ? A[6] : A[5], out, half, 1.4);
      floorRing(p, 0, 0, r - 4, SY, A[3], 0.7 * out, half);
      if (BACK) p.glow(0, 0, 18, A[4], (0.12 + 0.3 * beat) * out);
      // four beat pips round the ring, turning — each lights on its shot
      SHOTS.forEach((b, i) => {
        const a = spin + (i / 4) * TAU, s = Math.sin(a); if (half === "back" && s > 0) return; if (half === "front" && s <= 0) return;
        const lit = t >= b, x = Math.cos(a) * r, y = s * r * SY;
        p.disc(x, y, 1.6 * inn, lit ? F[5] : A[2], out); if (lit) { p.dot(x, y, WHITE, out); p.glow(x, y, 4, F[4], 0.5 * out * (t - b < 0.2 ? 1 : 0.4)); }
      });
      SHOTS.forEach((b, i) => {
        const v = clamp((t - b) / 0.4);
        if (v > 0 && v < 1) floorRing(p, 0, 0, r + 18 * ease.outCubic(v), SY, i % 2 ? F[5] : A[5], (1 - v) * out, half);
        if (!FRONT) return;
        const st = 1 - clamp((t - b) / 0.14), x = 1 + (i % 2) * 2;
        if (t >= b && st > 0) { p.glow(x, CY[i], 12, F[4], 0.5 * st); muzzleStar(p, x, CY[i], 8 * (0.5 + 0.5 * st), F[5], A[5], st, 6, i); }
        sprays[i].forEach((c) => { const u = clamp((t - b) / 0.32); if (u <= 0 || u >= 1) return; const tt = u * 0.32;
          p.dot(x + Math.cos(c.a) * c.v * tt, CY[i] + Math.sin(c.a) * c.v * tt + 80 * tt * tt, c.c ? A[6] : F[6], (1 - u) * out); });
      });
    },
  };
}
