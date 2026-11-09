// round-hit 의 데포르메 판 (용사 학원 마총사 gn_b) — a big orange star pops in the chest, a teal ring stands up and opens, three chunky chips fly on. Shot from the left.
import { fit, clamp, ease } from "../../core/index.js";
import { pop, shrink, star, band, blob, POWDER, ARC } from "./_chibi_gunner.js";

export const meta = {
  name: "Round hit (chibi)",
  desc: "Chunky: a big orange star pops in the chest, a teal ring stands up and opens, three chips fly on through.",
  tags: ["arcane", "impact", "gun", "gunner", "chibi", "one-shot"],
  size: [84, 80], origin: [36, 70], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: ARC },
};

const CY = -17, CHIPS = [[-0.5, 60, 0], [0.1, 70, 1], [0.6, 55, 0]];

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = clamp(t / 0.4);
      if (v < 1) band(p, 4 + 10 * v, CY, 2 + 2 * v, 2.6 + 1.4 * ease.outCubic(v), 2.2 * (1 - v) + 0.8, A[5], A[6]);
      CHIPS.forEach(([a, s, c]) => { const u = clamp((t - 0.03) / 0.4); if (u <= 0 || u >= 1) return; const tt = u * 0.4;
        blob(p, Math.cos(a) * s * tt, CY + Math.sin(a) * s * tt + 90 * tt * tt, 2 * shrink(t, 0.25, 0.43), c ? F[5] : A[5], c ? F[6] : A[6]); });
      star(p, 0, CY, 12 * pop(t, 0, 0.08) * shrink(t, 0.08, 0.3), F[5], 0.2);
    },
  };
}
