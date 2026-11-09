// 각인 사격 — 룬이 박힌다 · 데포르메 (용사 학원 룬술사 en_b) — where the rune strikes the chest: a big four-point star, a thick lapis band
// snaps out and the chunky rune breaks into three strokes that tumble away and shrink. (0, 0) is the target's feet.
import { fit, clamp, ease } from "../../core/index.js";
import { LAPIS, STAR, pop, shrink, star, band, capsule } from "./_chibi_enchanter.js";
import { runeSegs } from "./_enchanter.js";

export const meta = {
  name: "Glyph stamp (deform)",
  desc: "Chunky: a big star at the chest, a thick lapis band snaps out and the rune breaks into three strokes that tumble away.",
  tags: ["arcane", "impact", "rune", "enchanter", "deform", "one-shot"],
  size: [88, 88], origin: [44, 76], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: LAPIS },
};

const CY = -26;

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8);
  const parts = runeSegs(0, 0, CY, 8).slice(0, 3).map((q, i) => ({ q, vx: [-40, 36, 14][i], vy: [-40, -50, -20][i], spin: [-7, 8, 5][i] }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = clamp(t / 0.32), bk = pop(t, 0, 0.06) * shrink(t, 0.12, 0.34);
      if (bk > 0.05) band(p, 0, CY, 6 + 16 * ease.outCubic(v), 1, 3 * bk, L[5], L[6]);
      for (const b of parts) {
        const u = clamp((t - 0.06) / 0.55), k = shrink(t, 0.4, 0.62); if (k <= 0.05) continue;
        const tt = u * 0.55, [x0, y0, x1, y1] = b.q, mx = (x0 + x1) / 2 + b.vx * tt, my = (y0 + y1) / 2 + b.vy * tt + 120 * tt * tt;
        const hl = Math.hypot(x1 - x0, y1 - y0) * 0.45 * k, a = Math.atan2(y1 - y0, x1 - x0) + b.spin * tt;
        capsule(p, mx - Math.cos(a) * hl, my - Math.sin(a) * hl, mx + Math.cos(a) * hl, my + Math.sin(a) * hl, 1.4, L[5], false);
      }
      const st = pop(t, 0, 0.06) * shrink(t, 0.08, 0.26);
      if (st > 0.05) star(p, 0, CY, 13 * st, S[5], 0.4);
    },
  };
}
