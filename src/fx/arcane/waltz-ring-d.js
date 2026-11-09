// waltz-ring 의 데포르메 판 (용사 학원 마총사 gn_1 — 네 발) — a chunky teal floor ring with four pips; on each shot (0.12 · 0.34 · 0.56 · 0.78 s)
// a pip turns orange, a thick ripple rolls out and a big orange star pops in the chest. part: back | front | all (see waltz-ring).
import { fit, clamp, ease, TAU } from "../../core/index.js";
import { pop, shrink, star, band, blob, halfOf, POWDER, ARC } from "./_chibi_gunner.js";

export const meta = {
  name: "Waltz ring (chibi)",
  desc: "Chunky: a teal floor ring with four pips; on each of four shots a pip turns orange, a thick ripple rolls out and a big star pops in the chest.",
  tags: ["arcane", "impact", "gun", "gunner", "multi-hit", "chibi", "one-shot"],
  size: [124, 104], origin: [58, 88], duration: 1.3, loop: false, fps: 30, bg: "ground",
  options: { palette: ARC, part: "all" },
};

export const SHOTS = [0.12, 0.34, 0.56, 0.78];
const SY = 0.3, CY = [-19, -14, -22, -16];

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const out = shrink(t, 1.05, 1.3), r = 22 * pop(t, 0, 0.16) * out, spin = t * 2.4;
      if (r > 1) band(p, 0, 0, r, SY, 3.2, A[5], A[6], keep);
      SHOTS.forEach((b, i) => {
        const v = clamp((t - b) / 0.35);
        if (v > 0 && v < 1) band(p, 0, 0, r + 16 * ease.outCubic(v), SY, 2.4 * (1 - v) + 0.6, i % 2 ? F[5] : A[5], i % 2 ? F[6] : A[6], keep);
      });
      SHOTS.forEach((b, i) => {
        const a = spin + (i / 4) * TAU, s = Math.sin(a); if (half === "back" && s > 0) return; if (half === "front" && s <= 0) return;
        blob(p, Math.cos(a) * r, s * r * SY, 2.2 * (r / 22), t >= b ? F[5] : A[3], t >= b ? F[6] : 0);
      });
      if (FRONT) SHOTS.forEach((b, i) => { if (t >= b) star(p, 1 + (i % 2) * 2, CY[i], 10 * pop(t, b, 0.06) * shrink(t, b + 0.06, b + 0.2), F[5], i * 0.4); });
    },
  };
}
