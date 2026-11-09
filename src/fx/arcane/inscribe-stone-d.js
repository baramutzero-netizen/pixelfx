// 시전 각인 — 데포르메 (용사 학원 룬술사 · 기술마다) — a chunky lapis rune stone pops in at the orb, its tiwaz traced in; at 0.22 s the rune
// goes white with a big four-point star, and two chunky runes pop up and shrink away. (0, 0) is the orb.
import { fit, clamp, ease } from "../../core/index.js";
import { LAPIS, STAR, pop, shrink, star, stoneC, runeC, band } from "./_chibi_enchanter.js";

export const meta = {
  name: "Inscribe stone (deform)",
  desc: "Chunky: a lapis rune stone pops in at the hand, its rune traced; at the flash it whitens under a big star and two chunky runes pop up.",
  tags: ["arcane", "cast", "rune", "enchanter", "deform", "one-shot"],
  size: [72, 72], origin: [36, 44], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: LAPIS },
};

export const FLASH = 0.22;

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const s = pop(t, 0, 0.14) * shrink(t, 0.5, 0.72), lit = t >= FLASH && t < 0.45 ? 1 : 0;
      if (s > 0.05) { stoneC(p, 0, 0, 8 * s, t * 1.6, L[3], L[5], L[2], 8, 0); if (t < FLASH) runeC(p, 8, 0, 0, 4 * s, 1.6, L[7], false, clamp(t / FLASH)); else runeC(p, 8, 0, 0, 4 * s, 1.8, lit ? L[7] : L[6]); }
      const v = clamp((t - FLASH) / 0.3), bk = pop(t, FLASH, 0.06) * shrink(t, FLASH + 0.1, FLASH + 0.3);
      if (bk > 0.05) band(p, 0, 0, 8 + 12 * ease.outCubic(v), 1, 2.4 * bk, L[5], L[6]);
      const st = pop(t, FLASH, 0.08) * shrink(t, FLASH + 0.08, FLASH + 0.26);
      if (st > 0.05) star(p, 0, 0, 12 * st, S[5], 0.4);
      [[-7, 0, 0], [7, 7, 0.07]].forEach(([dx, g, d]) => {
        const u = clamp((t - FLASH - d) / 0.45), k = pop(t, FLASH + d, 0.1) * shrink(t, FLASH + d + 0.3, FLASH + d + 0.45);
        if (k > 0.05) runeC(p, g, dx, -10 - 16 * ease.outCubic(u), 3.6 * k, 1.8, g === 7 ? S[5] : L[6]);
      });
    },
  };
}
