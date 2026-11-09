// spellblade-awaken 의 데포르메 판 (용사 학원 마법검사 ss_2) — a chunky lilac floor ring pops open round her feet, a chunky ghost sword rises
// behind her, point up, and at 0.35 s it wakes: a big star, the sword turns white, four flame petals spring up round the ring and two
// chevrons climb. (0, 0) is the feet. part: back (the ring's far half · the ghost sword · far petals) | front (near half · near petals · star · chevrons) | all.
import { fit, clamp, ease, TAU } from "../../core/index.js";
import { pop, shrink, star, band, petal, chevron, swordC, halfOf, SPELL, STEEL } from "./_chibi_spellsword.js";
import { WAKE } from "./spellblade-awaken.js";

export const meta = {
  name: "Spellblade awaken (chibi)",
  desc: "Chunky: a lilac ring pops open at her feet, a ghost sword rises behind her and wakes with a big star, flame petals and two climbing chevrons.",
  tags: ["arcane", "buff", "aura", "sword", "spellsword", "chibi", "one-shot"],
  size: [120, 128], origin: [60, 98], duration: 1.4, loop: false, fps: 30, bg: "ground",
  options: { palette: SPELL, part: "all" },
};

const SY = 0.3, RR = 22;

export function create(o) {
  const A = fit(o.palette, 8), S = fit(STEEL, 8), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const petals = [0.4, 1.9, 3.3, 4.8].map((g, i) => ({ g, d: i * 0.04 }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = pop(t, 0, 0.18) * shrink(t, 1.1, 1.38), r = RR * k;
      if (r > 1) band(p, 0, 0, r, SY, 3, t >= WAKE && t < WAKE + 0.2 ? A[6] : A[4], A[6], halfOf(half));
      if (BACK) {
        const up = ease.outBack(clamp((t - 0.06) / 0.3)), gk = shrink(t, 0.9, 1.25); if (up > 0 && gk > 0) swordC(p, -7, -14 - 46 * up, -Math.PI / 2, 34 * Math.min(1, up + 0.1) * gk, 3, t >= WAKE ? A[6] : A[4], S[5]);
      }
      petals.forEach((q) => {
        const s = Math.sin(q.g); if ((s > 0 && !FRONT) || (s <= 0 && !BACK)) return;
        const h = 11 * pop(t, WAKE + q.d, 0.14) * shrink(t, 0.8 + q.d, 1.1 + q.d); if (h <= 1) return;
        petal(p, Math.cos(q.g) * r, s * r * SY, h, 3, 2 * Math.sin(t * 10 + q.g), A[4], A[6]);
      });
      if (FRONT) {
        star(p, 0, -22, 14 * pop(t, WAKE, 0.08) * shrink(t, WAKE + 0.08, WAKE + 0.32), A[5], 0.2);
        [[-18, 0], [18, 0.1]].forEach(([x, d]) => { const u = clamp((t - WAKE - 0.1 - d) / 0.55); if (u <= 0 || u >= 1) return; chevron(p, x, -14 - 34 * ease.outCubic(u), 5 * shrink(u, 0.6, 1), 2.4, A[5]); });
      }
    },
  };
}
