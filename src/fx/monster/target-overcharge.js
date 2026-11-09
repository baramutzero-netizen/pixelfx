// 과충전 조준 (용사 학원 마물 '마력 표적구' mon_target_3 — 적 하나 필살기) — the target locks on: a red reticle opens on the floor under the
// student and a red crosshair closes on the chest, three thin violet zaps check the aim (0.5 · 0.85 · 1.15 s), then at 1.5 s the overcharged bolt —
// a fat violet beam, a big target face, a wide ring, sparks. (0, 0) is the target's feet; the beams come from the left.
// part: back (far halves of the floor rings) | front | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE, TAU } from "../../core/index.js";
import { burst, bits, ring, capsule, LINE } from "./_d12kit.js";
import { MANA, RED, face } from "./_target.js";
import { reticle } from "../arcane/_gunner.js";

export const meta = {
  name: "Overcharged aim",
  desc: "A red reticle locks on one student, three thin violet zaps check the aim, then a fat overcharged beam lands with a big target face and a wide ring.",
  tags: ["monster", "attack", "beam", "ultimate", "arcane", "one-shot"],
  size: [250, 162], origin: [150, 130], duration: 2.2, loop: false, fps: 30, bg: "ground",
  options: { palette: MANA, seed: 1214, part: "all", d: false },
};

export const HITS = [0.5, 0.85, 1.15, 1.5];
export const FINAL = 1.5;
const CY = -24, X0 = -136, Y0 = -54;

export function create(o) {
  const P = fit(o.palette, 8), Rd = fit(RED, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const sp = Array.from({ length: d ? 6 : 16 }, () => ({ a: R.range(-3, 0.6), v: R.range(40, 100), r: R.range(1.2, 2) }));
  const beam = (x1, y1, w, c, k) => { if (d) capsule(p0, X0, Y0, x1, y1, w * 0.6 + 0.6, c, WHITE, LINE); else { p0.glowLine(X0, Y0, x1, y1, w + 3, c, 0.45 * k); p0.beam(X0, Y0, x1, y1, w, c, k); p0.beam(X0, Y0, x1, y1, Math.max(1, w * 0.4), WHITE, k); } };
  let t = 0, p0 = null;
  return {
    update(dt) { t += dt; },
    draw(p) {
      p0 = p;
      const k = 1 - smooth(1.85, 2.1, t), lock = ease.outCubic(clamp(t / 0.4));
      if (k > 0 && !d) reticle(p, 0, -1, 30 - 6 * lock, 0.3, t * 2, Rd[4], Rd[5], k, half);
      if (k > 0 && d) { ring(p, 0, -1, 28 - 6 * lock, Rd[4], WHITE, k, half, d, 1.4); ring(p, 0, -1, 14, Rd[5], WHITE, k, half, d, 1); }
      if (FRONT && k > 0 && t < FINAL + 0.1) {
        const r = 22 - 12 * lock, a = t * 1.5;
        for (let i = 0; i < 4; i++) { const ang = a + i * TAU / 4, cx = Math.cos(ang), sx = Math.sin(ang), x0 = 4 + cx * (r + 6), y0 = CY + sx * (r + 6), x1 = 4 + cx * r, y1 = CY + sx * r;
          if (d) capsule(p, x0, y0, x1, y1, 1.2, Rd[5], false, LINE); else p.line(x0, y0, x1, y1, Rd[5], k); }
        if (!d) p.ring(4, CY, r, 1, Rd[4], 0.8 * k);
      }
      HITS.slice(0, 3).forEach((H, i) => { const v = t - H;
        if (FRONT && v > -0.05 && v < 0.08) beam(4, CY, 1.4, P[5], 1 - clamp(v / 0.08));
        if (FRONT && v >= 0) burst(p, 4, CY, 8, v, P, d, i); });
      const v = t - FINAL;
      if (FRONT && v > -0.1 && v < 0.22) { const w = v < 0 ? 2 + 8 * (1 + v / 0.1) : 10 * (1 - v / 0.22); beam(4, CY, Math.max(1, w), P[5], 1); }
      if (v >= 0) {
        const fk = 1 - smooth(0.2, 0.5, v), fs = Math.min(1, v / 0.06);
        if (FRONT && fk > 0) face(p, 4, CY, 18 * fs, 1, fk, d);
        if (FRONT) { burst(p, 4, CY, 20, v, P, d, 0.4); bits(p, 4, CY, sp, v, P, d, 120, 0.42); }
        const rv = clamp(v / 0.55); if (rv < 1) { ring(p, 0, -1, 28 + 60 * ease.outCubic(rv), WHITE, P[6], 1 - rv, half, d, 2); ring(p, 0, -1, 22 + 48 * ease.outCubic(rv), P[5], P[6], (1 - rv) * 0.8, half, d, 1.4); }
      }
    },
  };
}
