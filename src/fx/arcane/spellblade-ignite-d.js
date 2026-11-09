// spellblade-ignite 의 데포르메 판 (용사 학원 마법검사 — 기술마다 시전) — a chunky lilac band lights along the blade, three chunky flame petals
// pop up from it, and at 0.2 s a big star pops at the tip. (0, 0) is the middle of the blade (see spellblade-ignite for its angle).
import { fit, clamp } from "../../core/index.js";
import { pop, shrink, star, petal, capsule, blob, SPELL } from "./_chibi_spellsword.js";
import { ANGLE, HALF, FLARE } from "./spellblade-ignite.js";

export const meta = {
  name: "Spellblade ignite (chibi)",
  desc: "Chunky: a lilac band lights along the blade, three flame petals pop up from it and a big star pops at the tip.",
  tags: ["arcane", "cast", "sword", "spellsword", "buff", "chibi", "one-shot"],
  size: [68, 68], origin: [34, 36], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: SPELL },
};

export function create(o) {
  const A = fit(o.palette, 8), c = Math.cos(ANGLE), s = Math.sin(ANGLE);
  const at = (u) => [c * HALF * (2 * u - 1), s * HALF * (2 * u - 1)];
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const lit = pop(t, 0.04, 0.12) * shrink(t, 0.55, 0.75);
      if (lit > 0) { const [x0, y0] = at(0), [x1, y1] = at(1); capsule(p, x0, y0 - 1, x1, y1 - 1, 1.6 * lit, A[5], true); }
      [[0.2, 0], [0.5, 0.05], [0.8, 0.1]].forEach(([u, d]) => {
        const k = pop(t, FLARE + d, 0.14) * shrink(t, 0.45 + d, 0.7 + d * 0.5); if (k <= 0) return;
        const [x, y] = at(u); petal(p, x - s, y - 1, 9 * k, 2.6, 2 * Math.sin(t * 9 + u * 6), A[4], A[6]);
      });
      const [tx, ty] = at(1);
      [[-0.5, 1], [0.6, 0], [2.2, 1]].forEach(([a, i]) => { const u = clamp((t - FLARE) / 0.3); if (u <= 0 || u >= 1) return; blob(p, tx + Math.cos(a) * 16 * u, ty + Math.sin(a) * 16 * u, 1.8 * shrink(t, FLARE + 0.12, FLARE + 0.3), i ? A[6] : A[5]); });
      star(p, tx, ty, 9 * pop(t, FLARE, 0.08) * shrink(t, FLARE + 0.08, FLARE + 0.3), A[5], 0.2);
    },
  };
}
