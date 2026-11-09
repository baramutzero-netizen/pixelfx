// 삼연격 (용사 학원 마법검사 ss_1 — 한 호흡에 세 번) — three spell-edged cuts in one breath, coloured like the game's own: a cobalt cut down from
// high behind, a violet cut rising from low behind, then a rose cut sweeping wide across the chest — each with its white leading edge, flash in
// the chest, chips, sparks and rune ticks. (0, 0) is the feet; the swordswoman stands to the left.
// cut: "all" (the three at 0 · 0.28 · 0.56 s — for a look) | 0 | 1 | 2 (one cut, starting at once — what the game lays on each shot's target).
import { Rng, fit, clamp } from "../../core/index.js";
import { CUTS, STEEL } from "./_spellsword.js";
import { cut, sparksOf, HIT } from "./spellblade-cut.js";

export const meta = {
  name: "Spellblade triple",
  desc: "Three spell-edged cuts in one breath — cobalt down, violet rising, rose sweeping wide — each flashing in the chest with chips, sparks and rune ticks.",
  tags: ["arcane", "impact", "slash", "sword", "spellsword", "multi-hit", "one-shot"],
  size: [104, 96], origin: [50, 82], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { seed: 71, cut: "all" },
};

export const STARTS = [0, 0.28, 0.56];
export { HIT };
const K = [
  { a0: -2.35, a1: 0.85, r: 22, sy: 0.78, cy: -18, w: 6 },
  { a0: 2.35, a1: -0.85, r: 22, sy: 0.78, cy: -18, w: 6 },
  { a0: 2.7, a1: 0.45, r: 25, sy: 0.62, cy: -33, w: 7.5, cx: 0 },
];

export function create(o) {
  const S = fit(STEEL, 8), R = new Rng(o.seed), one = o.cut !== "all" && o.cut != null, which = one ? [+o.cut] : [0, 1, 2];
  const P = CUTS.map((c) => fit(c, 8));
  const sparks = [sparksOf(R, 7, -0.1, 1.1), sparksOf(R, 7, -1.1, 0.2), sparksOf(R, 10, -0.6, 0.6)];
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) { which.forEach((i) => cut(p, t, one ? 0 : STARTS[i], P[i], S, R, { ...K[i], sparks: sparks[i], life: 0.5 })); },
  };
}
