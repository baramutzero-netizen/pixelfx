// 마력 봉인 — 데포르메 (용사 학원 룬술사 en_2) — a thick lapis band with three chunky runes swings in round a foe's waist and snaps shut
// wax-crimson at 0.4 s; a chunky crimson wax seal pops onto the chest under a star, a crimson band pops on the floor and two down chevrons sink.
// part: back (bands' far halves · far runes — under the unit) | front (near halves · near runes · seal · star · chevrons) | all. (0, 0) is the foe's feet.
import { fit, clamp, ease, TAU } from "../../core/index.js";
import { LAPIS, WAX, pop, shrink, star, band, runeC, sealC, chevD } from "./_chibi_enchanter.js";

export const meta = {
  name: "Binding seal (deform)",
  desc: "Chunky: a lapis rune band coils round the waist and snaps shut crimson, a chunky wax seal pops onto the chest under a star and down chevrons sink.",
  tags: ["arcane", "debuff", "rune", "enchanter", "deform", "one-shot"],
  size: [112, 112], origin: [56, 92], duration: 1.4, loop: false, fps: 30, bg: "ground",
  options: { palette: WAX, part: "all" },
};

export const SEAL = 0.4;
const CY = -15, WY = -20;

export function create(o) {
  const C = fit(o.palette, 8), L = fit(LAPIS, 8), BACK = o.part !== "front", FRONT = o.part !== "back";
  const keep = BACK && FRONT ? null : BACK ? (a) => Math.sin(a) <= 0 : (a) => Math.sin(a) > 0;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outCubic(clamp(t / SEAL)), red = t >= SEAL, s = pop(t, 0, 0.16) * shrink(t, 1.1, 1.38), snap = t >= SEAL ? 1 - clamp((t - SEAL) / 0.15) : 0;
      const r = 28 - 13 * inn - 2 * snap, y = WY - 10 * (1 - inn), sy = 0.36;
      if (s > 0.05) band(p, 0, y, r * s, sy, 3, red ? C[4] : L[5], red ? C[5] : L[6], keep);
      if (s > 0.05) for (let i = 0; i < 3; i++) {                            // three chunky runes riding the band
        const a = t * (red ? 1.5 : 5) + (i / 3) * TAU, sn = Math.sin(a); if (!BACK && sn <= 0) continue; if (!FRONT && sn > 0) continue;
        runeC(p, 12, Math.cos(a) * r * s, y + sn * r * sy * s, 3.6 * s, 2, red ? C[5] : L[6]);
      }
      const fk = pop(t, SEAL, 0.1) * shrink(t, 1.1, 1.38);
      if (fk > 0.05) band(p, 0, 0, 17 * fk, 0.32, 2.6, C[4], C[3], keep);
      if (!FRONT) return;
      const sk = pop(t, SEAL - 0.02, 0.1) * shrink(t, 1.15, 1.38);
      if (sk > 0.05) sealC(p, 0, CY, 4.8 * sk, C[4], C[3], C[6], C[1], 12, clamp((t - SEAL) / 0.4));
      const st = pop(t, SEAL, 0.07) * shrink(t, SEAL + 0.08, SEAL + 0.26);
      if (st > 0.05) star(p, 0, CY, 10 * st, C[6], 0.4);
      [-1, 1].forEach((sd, i) => {
        const d = SEAL + 0.12 + i * 0.08, u = clamp((t - d) / 0.55), k = pop(t, d, 0.1) * shrink(t, d + 0.38, d + 0.55);
        if (k > 0.05) chevD(p, sd * 20, -44 + 22 * ease.outCubic(u), 5 * k, 2.2, C[5]);
      });
    },
  };
}
