// 마검 베기 (용사 학원 마법검사 ss_b — 앞의 적 하나) — one spell-edged cut: a periwinkle crescent sweeps down through the chest from high behind
// to low in front (0.08 s — the hit), its white leading edge leaving a lilac trail that wipes away; silver chips and lilac sparks fly on along
// the cut, two rune ticks flicker where it bit, and a thin afterimage of the arc lingers. (0, 0) is the feet; the chest is 18 px up.
// The swordswoman stands to the left.
// cut (0..2) and palette re-colour it for the three cuts of 삼연격 (see spellblade-tri); cut -1 is this basic cut.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { SPELL, STEEL, crescent, rune, glint } from "./_spellsword.js";

export const meta = {
  name: "Spellblade cut",
  desc: "A spell-edged crescent cut sweeps down through the chest: a white leading edge, a lilac trail, chips, sparks, rune ticks and a fading afterimage.",
  tags: ["arcane", "impact", "slash", "sword", "spellsword", "one-shot"],
  size: [100, 92], origin: [48, 80], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: SPELL, seed: 67 },
};

export const HIT = 0.08;
const CY = -18;

/** One cut: arc centre (cx, cy) radius r squash sy, from a0 to a1, w thick, starting at t0 in sheet time. Used by spellblade-tri too. */
export function cut(p, t, t0, A, S, R, k = {}) {
  const { cx = 2, cy = CY, r = 22, sy = 0.78, a0 = -2.3, a1 = 0.9, w = 6.5, draw = HIT, life = 0.5, sparks, ticks = [0.35, 0.6], end = 1 } = k;
  const lt = t - t0; if (lt < 0 || lt > life + 0.1) return;
  const head = ease.outCubic(clamp(lt / draw)), tail = ease.inQuad(clamp((lt - draw * 0.6) / (life * 0.55)));
  const fade = (1 - smooth(life * 0.7, life, lt)) * end;
  // the afterimage of the whole arc, thin
  const ai = clamp((lt - draw) / 0.05) * (1 - clamp((lt - draw) / (life * 0.6)));
  if (ai > 0) crescent(p, cx, cy, r + 2, sy, a0, a1, 1.6, A, 0.45 * ai * end);
  if (head > tail) { p.glow(cx + Math.cos((a0 + a1) / 2) * r, cy + Math.sin((a0 + a1) / 2) * r * sy, r * 0.9, A[4], 0.35 * fade); crescent(p, cx, cy, r, sy, a0, a1, w, A, fade, head, tail); }
  // the white edge's spark at the head while drawing
  if (lt < draw + 0.02) { const a = a0 + (a1 - a0) * head; glint(p, cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy, 4, WHITE, 1); }
  // the bite: flash in the chest
  const bite = lt >= draw ? 1 - clamp((lt - draw) / 0.16) : 0;
  if (bite > 0) { p.glow(4, CY, 16, A[5], 0.6 * bite); glint(p, 4, CY, 10 * (0.4 + 0.6 * bite), A[6], bite); }
  if (lt >= draw && lt < draw + 0.035) p.disc(4, CY, 3, WHITE, 1);
  // chips and sparks fly on along the end of the cut
  (sparks || []).forEach((q) => {
    const u = clamp((lt - draw) / 0.38); if (u <= 0 || u >= 1) return;
    const tt = u * 0.38, x = 4 + Math.cos(q.a) * q.v * tt, y = CY + Math.sin(q.a) * q.v * tt + 70 * tt * tt;
    p.dot(x, y, q.c ? S[6] : A[6], (1 - u) * end); p.dot(x - Math.cos(q.a) * 1.5, y - Math.sin(q.a) * 1.5, q.c ? S[4] : A[4], (1 - u) * 0.6 * end);
  });
  // rune ticks flicker where it bit
  ticks.forEach((d, i) => { const u = clamp((lt - draw - 0.04 * i) / 0.3); if (u <= 0 || u >= 1) return;
    rune(p, 4 + (i ? 8 : -6), CY - 6 - 10 * u + i * 8, i + 1, 1.6, i ? A[6] : A[5], (1 - u) * (u < 0.15 ? u / 0.15 : 1) * end); });
}

export const sparksOf = (R, n = 8, a0 = 0.2, a1 = 1.0) => Array.from({ length: n }, () => ({ a: R.range(a0, a1), v: R.range(40, 80), c: R.chance(0.45) }));

export function create(o) {
  const A = fit(o.palette, 8), S = fit(STEEL, 8), R = new Rng(o.seed), sparks = sparksOf(R, 9, -0.2, 1.1);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) { cut(p, t, 0, A, S, R, { sparks }); },
  };
}
