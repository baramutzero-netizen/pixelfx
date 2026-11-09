// spellblade-thousand 의 데포르메 판 (용사 학원 마법검사 ss_u · 1105 열넷째 다시 — 큰 유령검) — a chunky lilac ring round the enemy line; five
// chunky great swords (cobalt · violet · rose) pop up overhead one by one and slam point-first into the line at the original's times: a chunky
// floor ring bursts out, three thick cracks, a star and two chips — the sword stands a moment, then shrinks away. At 2.15 s a giant chunky
// sword slams into the middle: a big star, a great ring, a light column and two thick cuts crossing. (0, 0) is the middle of the line's feet.
// part: back (the ring's far half · swords · column · far cracks) | front (near halves · near cracks · stars · chips · the X) | all.
import { fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { pop, shrink, star, band, blob, capsule, swordC, slashC, halfOf, SPELL, STEEL, CUTS } from "./_chibi_spellsword.js";
import { HITS, FINAL, XS, LAND, SY, RS, DIVE, SHOW, SW, GIANT } from "./spellblade-thousand.js";

export const meta = {
  name: "Thousand blades (chibi)",
  desc: "Chunky: five great swords slam one by one into the enemy line with rings, cracks and stars, then a giant sword slams into the middle and two thick cuts cross.",
  tags: ["arcane", "attack", "area", "ultimate", "sword", "spellsword", "chibi", "one-shot"],
  size: [320, 236], origin: [160, 184], duration: 3.0, loop: false, fps: 30, bg: "ground",
  options: { palette: SPELL, part: "all" },
};

export function create(o) {
  const A = fit(o.palette, 8), S = fit(STEEL, 8), C = CUTS.map((c) => fit(c, 8)), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = pop(t, 0, 0.25) * shrink(t, 2.65, 2.98);
      if (k > 0) band(p, 0, 0, RS * k, SY, 3.5, A[4], A[6], keep);
      HITS.forEach((b, i) => {
        const giant = i === 5, P = giant ? A : C[i % 3], x = giant ? 0 : XS[i], Z = giant ? GIANT : SW;
        const y0 = giant ? -2 : -54, y1 = LAND + (giant ? 10 : 6);
        // the sword: pops up overhead, dives, stands, shrinks away (blade + guard + grip as one chunky sword)
        if (BACK) {
          const sp = pop(t, b - DIVE - SHOW, 0.14), u = clamp((t - (b - DIVE)) / DIVE), sk = t < b ? sp : shrink(t, b + (giant ? 0.3 : 0.18), b + (giant ? 0.65 : 0.45));
          if (sk > 0) {
            const y = t < b ? y0 + (y1 - y0) * ease.inQuad(u) : y1, L = Z.L * Math.min(1, sk), W = (Z.W / 2) * Math.min(1.1, sk);
            if (u > 0 && u < 1) for (const s of [-0.6, 0, 0.6]) capsule(p, x + s * Z.W, y - L - 8, x + s * Z.W * 0.8, y - L - 22, 1.1, P[5], false);
            swordC(p, x, y, Math.PI / 2, L, W, t >= b && t < b + 0.1 ? WHITE : P[5], S[5]);
          }
        }
        if (giant && BACK) { const ck = shrink(t, b + 0.12, b + 0.5) * pop(t, b - 0.02, 0.08); if (ck > 0) capsule(p, 0, -120, 0, -4, 10 * ck, A[5], true); }
        // the landing: a chunky ring bursting out · thick cracks · a star · chips
        const v = clamp((t - b) / (giant ? 0.55 : 0.4));
        if (v > 0 && v < 1) band(p, x, LAND, (giant ? 26 + (RS - 20) * ease.outCubic(v) : 6 + 26 * ease.outCubic(v)), SY * (giant ? 1 : 1.3), (giant ? 4 : 2.6) * (1 - v) + 0.8, P[5], WHITE, keep);
        const cv = shrink(t, b + 0.2, b + (giant ? 0.7 : 0.5)) * (t >= b ? 1 : 0);
        if (cv > 0) (giant ? [0.3, 1.2, 2.0, 2.9, 3.7, 4.6, 5.5] : [0.5, 2.6, 4.3]).forEach((a) => {
          const s = Math.sin(a); if ((s > 0 && !FRONT) || (s <= 0 && !BACK)) return;
          const L = (giant ? 60 : 22) * ease.outCubic(clamp((t - b) / 0.12)), mx = x + Math.cos(a) * L * 0.5 + Math.sin(a * 5) * 3, my = LAND + s * L * 0.5 * SY * 1.3;
          capsule(p, x, LAND, mx, my, 1.2 * cv, P[4], false); capsule(p, mx, my, x + Math.cos(a) * L, LAND + s * L * SY * 1.3, 0.9 * cv, P[4], false);
        });
        if (!FRONT) return;
        star(p, x, LAND - 6, (giant ? 26 : 12) * pop(t, b, 0.08) * shrink(t, b + 0.08, b + (giant ? 0.45 : 0.3)), P[5], 0.2);
        [[-1.0, 1], [-0.3, 0], [0.5, 1]].forEach(([a, c]) => { const w = clamp((t - b) / 0.45); if (w <= 0 || w >= 1) return; const tt = w * 0.45, sp = giant ? 110 : 70;
          blob(p, x + Math.sin(a) * sp * tt, LAND - 6 - Math.cos(a) * sp * 0.8 * tt + 130 * tt * tt, (giant ? 3 : 2.2) * shrink(w, 0.5, 1), c ? S[6] : P[5], c ? 0 : P[6]); });
      });
      if (FRONT) {
        const lt = t - FINAL - 0.02;
        if (lt > 0 && lt < 0.6) { const head = ease.outCubic(clamp(lt / 0.1)), tail = ease.inQuad(clamp((lt - 0.12) / 0.4)); slashC(p, -132, -88, 132, -8, 16, C[0][5], head, tail); slashC(p, 132, -88, -132, -8, 16, C[2][5], head, tail); }
      }
    },
  };
}
