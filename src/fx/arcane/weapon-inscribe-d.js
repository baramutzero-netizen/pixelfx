// 무기 각인 — 데포르메 (용사 학원 룬술사 en_1) — a thick lapis band pops round an ally's feet; in front at weapon height a chunky tiwaz (↑)
// is traced in; at 0.35 s it whitens under a big star and drops into the weapon hand, a band climbs the body and two gold chevrons pop up.
// part: back (bands' far halves — under the unit) | front (near halves · rune · star · chevrons) | all. (0, 0) is her feet, facing right.
import { fit, clamp, ease } from "../../core/index.js";
import { LAPIS, STAR, pop, shrink, star, band, chevron, runeC } from "./_chibi_enchanter.js";

export const meta = {
  name: "Weapon inscribe (deform)",
  desc: "Chunky: a lapis band at the feet, a chunky up-rune traced at weapon height whitens under a star and drops into the hand; a band climbs the body, gold chevrons pop.",
  tags: ["arcane", "buff", "rune", "enchanter", "deform", "one-shot"],
  size: [132, 112], origin: [62, 92], duration: 1.2, loop: false, fps: 30, bg: "ground",
  options: { palette: LAPIS, part: "all" },
};

export const PRESS = 0.35;
const SY = 0.32, HX = 14, HY = -30;

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8), BACK = o.part !== "front", FRONT = o.part !== "back";
  const keep = BACK && FRONT ? null : BACK ? (a) => Math.sin(a) <= 0 : (a) => Math.sin(a) > 0;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const s = pop(t, 0, 0.18) * shrink(t, 0.95, 1.18), hit = t >= PRESS ? 1 - clamp((t - PRESS) / 0.15) : 0;
      if (s > 0.05) band(p, 0, 0, (21 + 3 * hit) * s, SY, 3.2, hit > 0.3 ? L[6] : L[5], L[3], keep);
      const c = clamp((t - PRESS) / 0.45), ck = pop(t, PRESS, 0.08) * shrink(t, PRESS + 0.25, PRESS + 0.45);   // a band climbs the body
      if (ck > 0.05) band(p, 0, -6 - 44 * ease.outCubic(c), 13 - 3 * c, 0.35, 2.6 * ck, L[6], L[7], keep);
      if (!FRONT) return;
      const mv = clamp((t - PRESS) / 0.16), rk = pop(t, 0.02, 0.12) * (1 - ease.inCubic(mv));
      if (rk > 0.05 && t < PRESS + 0.16) runeC(p, 8, HX - 8 * ease.inCubic(mv), HY, 8 * rk, 2.8, t >= PRESS ? L[7] : L[5], true, clamp(t / (PRESS - 0.05)));
      const st = pop(t, PRESS, 0.07) * shrink(t, PRESS + 0.08, PRESS + 0.26);
      if (st > 0.05) star(p, HX - 8, HY + 4, 12 * st, S[5], 0.4);
      [-1, 1].forEach((sd, i) => {
        const d = PRESS + 0.12 + i * 0.08, u = clamp((t - d) / 0.55), k = pop(t, d, 0.1) * shrink(t, d + 0.38, d + 0.55);
        if (k > 0.05) chevron(p, sd * 18, -22 - 28 * ease.outCubic(u), 5 * k, 2.2, S[5]);
      });
    },
  };
}
