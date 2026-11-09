// 검술 종합 시험 (용사 학원 마물 '목검 훈련병' mon_wood_3 — 전열 한 명 필살기) — the dummy runs its whole drill on one student: a chalk target
// ring opens under the target, three oak crescents land (0.45 · 0.75 · 1.0 s — each with a chalk star), then at 1.35 s a big two-handed overhead
// chop comes straight down: a tall chalk flash, a wide ring, a shower of oak chips. (0, 0) is the target's feet; from the left.
// part: back (far half of the rings, the tall flash) | front (near halves, the crescents, stars, chips) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { slash, burst, bits, ring, SY } from "./_d12kit.js";
import { OAK, CHALK, bokken } from "./_wood.js";
import { band } from "../holy/_chibi.js";

export const meta = {
  name: "Swordplay exam",
  desc: "A chalk target ring opens under one student, three oak crescents land, then a big overhead chop comes straight down with a tall chalk flash and chips.",
  tags: ["monster", "attack", "melee", "ultimate", "slash", "wood", "one-shot"],
  size: [204, 192], origin: [102, 154], duration: 2.0, loop: false, fps: 30, bg: "ground",
  options: { palette: OAK, seed: 1204, part: "all", d: false },
};

export const HITS = [0.45, 0.75, 1.0, 1.35];
export const FINAL = 1.35;
const CY = -24, CUT = [[-2.3, 0.4, -6], [2.2, -0.6, 4], [3.3, 6.0, 0]];

export function create(o) {
  const P = fit(o.palette, 8), C = fit(CHALK, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const chips = HITS.map((_, i) => Array.from({ length: d ? (i === 3 ? 6 : 3) : i === 3 ? 16 : 6 }, () => ({ a: R.range(-2.9, -0.2), v: R.range(40, i === 3 ? 110 : 65), r: R.range(1.2, 2.2) })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(1.75, 2.0, t), open = ease.outCubic(clamp(t / 0.3));
      if (k > 0) { ring(p, 0, -1, 26 * open, C[4], C[6], k, half, d, 1.4); ring(p, 0, -1, 14 * open, C[5], WHITE, k * 0.8, half, d, 1); }
      HITS.slice(0, 3).forEach((H, i) => {
        const [a0, a1, dy] = CUT[i], s0 = H - 0.1, sw = ease.outCubic(clamp((t - s0) / 0.1)), v = t - H, fade = 1 - smooth(H + 0.08, H + 0.22, t);
        if (FRONT && t >= s0 && fade > 0) slash(p, -8, CY + dy, 26, a0, a1, 9, sw, fade, P, d);
        if (FRONT && v >= 0) { burst(p, 4, CY + dy * 0.6, 11, v, C, d, i); bits(p, 4, CY + dy * 0.6, chips[i], v, P, d); }
      });
      // the final chop: the sword raised high behind, then straight down
      const F = FINAL, raise = clamp((t - (F - 0.3)) / 0.18), down = ease.inQuad(clamp((t - (F - 0.1)) / 0.1)), v = t - F;
      if (FRONT && raise > 0 && v < 0.2) { const a = -Math.PI / 2 - 0.5 + (Math.PI + 0.5) * down; bokken(p, -2, CY - 30 + 14 * down, a, 40, P, 1 - clamp(v / 0.2), d); }
      if (FRONT && down > 0 && v < 0.3) slash(p, -8, CY - 10, 36, -1.9, 0.75, 13, down, 1 - clamp(v / 0.3), P, d);
      if (v >= 0) {
        const fl = 1 - ease.inQuad(clamp(v / 0.4));
        if (BACK && fl > 0) { if (d) band(p, 0, CY - 30, 10 * fl + 2, 4, 6 * fl + 1, C[5], WHITE); else { p.glow(0, CY - 20, 46, C[5], 0.5 * fl); p.beam(0, CY - 62, 0, 0, 10 * fl, C[6], fl); p.beam(0, CY - 62, 0, 0, 4 * fl, WHITE, fl); } }
        const rv = clamp(v / 0.55); if (rv < 1) { ring(p, 0, -1, 26 + 70 * ease.outCubic(rv), WHITE, C[6], 1 - rv, half, d, 2); ring(p, 0, -1, 20 + 56 * ease.outCubic(rv), C[5], C[6], (1 - rv) * 0.8, half, d, 1.4); }
        if (FRONT) { burst(p, 2, CY, 18, v, C, d, 0.8); bits(p, 2, CY, chips[3], v, P, d, 200, 0.42); }
      }
    },
  };
}
