// spellblade-tri 의 데포르메 판 (용사 학원 마법검사 ss_1) — three chunky crescents in one breath: cobalt down, violet rising, rose sweeping wide,
// each with a big star in the chest. cut: "all" | 0 | 1 | 2 as spellblade-tri.
import { fit } from "../../core/index.js";
import { CUTS, STEEL } from "./_chibi_spellsword.js";
import { cutD } from "./spellblade-cut-d.js";
import { STARTS } from "./spellblade-tri.js";

export const meta = {
  name: "Spellblade triple (chibi)",
  desc: "Chunky: three crescents in one breath — cobalt down, violet rising, rose sweeping wide — each with a big star in the chest.",
  tags: ["arcane", "impact", "slash", "sword", "spellsword", "multi-hit", "chibi", "one-shot"],
  size: [104, 96], origin: [50, 82], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { cut: "all" },
};

const K = [
  { a0: -2.35, a1: 0.85, r: 22, sy: 0.78, cy: -18, w: 6.5 },
  { a0: 2.35, a1: -0.85, r: 22, sy: 0.78, cy: -18, w: 6.5, chips: [[-0.9, 1], [-0.3, 0], [0.2, 1]] },
  { a0: 2.7, a1: 0.45, r: 25, sy: 0.62, cy: -33, w: 8, cx: 0, chips: [[-0.5, 1], [0, 0], [0.5, 1], [0.9, 0]], big: 1.25 },
];

export function create(o) {
  const S = fit(STEEL, 8), P = CUTS.map((c) => fit(c, 8)), one = o.cut !== "all" && o.cut != null, which = one ? [+o.cut] : [0, 1, 2];
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) { which.forEach((i) => cutD(p, t, one ? 0 : STARTS[i], P[i], S, K[i])); } };
}
