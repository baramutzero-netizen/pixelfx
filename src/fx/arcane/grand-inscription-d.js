// 총원 각인 — 데포르메 (용사 학원 룬술사 en_u) — a thick lapis band pops round the ally line and a chunky rune stone bobs up behind it;
// on four pulses the stone's rune flashes, a band ripples out and one chunky rune pops up over the line; at 2.05 s a big star bursts on the
// stone, a white band rolls out and five chunky gold runes pop up along the line. (0, 0) is the middle of the line's feet; the line is 240 px wide.
// part: back (bands' far halves · stone · star — under the units) | front (near halves · runes popping over the line) | all.
import { fit, clamp, ease } from "../../core/index.js";
import { LAPIS, STAR, pop, shrink, star, band, runeC, stoneC } from "./_chibi_enchanter.js";

export const meta = {
  name: "Grand inscription (deform)",
  desc: "Chunky: a lapis band round the ally line and a rune stone behind; four pulses pop runes over the line, then a big star, a white band and five gold runes.",
  tags: ["arcane", "buff", "area", "ultimate", "rune", "enchanter", "deform", "one-shot"],
  size: [304, 180], origin: [152, 130], duration: 2.8, loop: false, fps: 30, bg: "ground",
  options: { palette: LAPIS, part: "all" },
};

export const PULSES = [0.45, 0.85, 1.25, 1.65];
export const FINAL = 2.05;
const SY = 0.26, RS = 126, SYK = -58, SR = 18;
const LINE = [-96, -48, 0, 48, 96];

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8), BACK = o.part !== "front", FRONT = o.part !== "back";
  const keep = BACK && FRONT ? null : BACK ? (a) => Math.sin(a) <= 0 : (a) => Math.sin(a) > 0;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const s = pop(t, 0, 0.22) * shrink(t, 2.5, 2.78);
      const pulse = PULSES.reduce((a, b) => Math.max(a, t >= b ? 1 - clamp((t - b) / 0.15) : 0), 0), fin = t >= FINAL ? 1 - clamp((t - FINAL) / 0.25) : 0;
      if (s > 0.03) band(p, 0, 0, (RS + 4 * pulse) * s, SY, 4.4, pulse > 0.4 || fin > 0.3 ? L[6] : L[5], L[3], keep);
      [...PULSES, FINAL].forEach((b, i) => {
        const v = clamp((t - b) / 0.4), k = pop(t, b, 0.08) * shrink(t, b + 0.12, b + 0.4);
        if (k > 0.03) band(p, 0, 0, RS + 6 + 16 * ease.outCubic(v), SY, (i === 4 ? 3.4 : 2.4) * k, i === 4 ? L[7] : L[5], L[6], keep);
      });
      if (BACK) {
        const h = pop(t, 0.1, 0.25) * shrink(t, 2.5, 2.78), y = SYK + Math.sin(t * 2.4) * 2;
        if (h > 0.05) stoneC(p, 0, y, SR * h, Math.sin(t * 1.4) * 0.08, L[3], L[5], L[6], 11, Math.max(pulse, fin));
        const st = pop(t, FINAL, 0.1) * shrink(t, FINAL + 0.12, FINAL + 0.45);
        if (st > 0.05) star(p, 0, SYK, 30 * st, S[5], 0.4);
      }
      if (FRONT) {
        PULSES.forEach((b, i) => {                                           // one chunky rune pops over the line on each pulse
          const u = clamp((t - b) / 0.5), k = pop(t, b, 0.1) * shrink(t, b + 0.32, b + 0.5);
          if (k > 0.05) runeC(p, [0, 8, 9, 7][i], LINE[[1, 3, 0, 4][i]], -58 - 12 * ease.outCubic(u), 6 * k, 2.6, L[6], true);
        });
        LINE.forEach((x, i) => {
          const d = FINAL + 0.05 + Math.abs(i - 2) * 0.05, u = clamp((t - d) / 0.6), k = pop(t, d, 0.1) * shrink(t, d + 0.4, d + 0.6);
          if (k > 0.05) runeC(p, [8, 0, 11, 9, 7][i], x, -60 - 14 * ease.outCubic(u), 6.5 * k, 2.8, S[5], true);
        });
      }
    },
  };
}
