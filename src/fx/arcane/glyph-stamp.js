// 각인 사격 — 룬이 박힌다 (용사 학원 룬술사 en_b) — where the flicked rune strikes the chest: it stamps in white-hot, a lapis ring and a
// second thin ring snap out, the letter breaks into its strokes that spin away, star-gold chips fall and a ghost of the rune lingers fading. (0, 0) is the target's feet.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { LAPIS, STAR, rune, runeSegs } from "./_enchanter.js";

export const meta = {
  name: "Glyph stamp",
  desc: "A rune stamps into the chest white-hot: lapis rings snap out, the letter breaks into spinning strokes, gold chips fall and a ghost of the rune lingers.",
  tags: ["arcane", "impact", "rune", "enchanter", "one-shot"],
  size: [88, 88], origin: [44, 76], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: LAPIS, seed: 13 },
};

const CY = -26;

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8), R = new Rng(o.seed);
  const strokes = runeSegs(0, 0, CY, 8).map((s, i) => ({ s, vx: R.range(-50, 50), vy: R.range(-60, -20), spin: R.range(-9, 9) }));
  const chips = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i - 2.5) * 0.55; return { vx: Math.cos(a) * R.range(30, 55), vy: Math.sin(a) * R.range(40, 70) }; });
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const fl = 1 - smooth(0, 0.16, t);
      if (fl > 0) { p.glow(0, CY, 22, L[5], 0.65 * fl); p.disc(0, CY, 5 * fl + 1, WHITE, fl); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; p.line(0, CY, Math.cos(a) * 13 * fl, CY + Math.sin(a) * 13 * fl, WHITE, fl); } }
      const gk = (1 - smooth(0.2, 0.7, t)) * smooth(0, 0.05, t);              // the stamped rune lingers
      rune(p, 0, 0, CY, 8 * (1 + 0.3 * fl), t < 0.1 ? WHITE : L[5], gk, 1, 1.4, L[4]);
      for (let i = 0; i < 2; i++) { const v = clamp((t - i * 0.06) / 0.4); if (v > 0 && v < 1) p.ring(0, CY, 5 + (i ? 16 : 24) * ease.outCubic(v), i ? 1 : 1.4, i ? S[5] : L[5], 1 - v); }
      for (const b of strokes) {                                             // the letter breaks into strokes
        const u = clamp((t - 0.08) / 0.5); if (u <= 0 || u >= 1) continue;
        const tt = u * 0.5, [x0, y0, x1, y1] = b.s, mx = (x0 + x1) / 2 + b.vx * tt, my = (y0 + y1) / 2 + b.vy * tt + 140 * tt * tt;
        const hl = Math.hypot(x1 - x0, y1 - y0) * 0.45 * (1 - u * 0.4), a = Math.atan2(y1 - y0, x1 - x0) + b.spin * tt;
        p.line(mx - Math.cos(a) * hl, my - Math.sin(a) * hl, mx + Math.cos(a) * hl, my + Math.sin(a) * hl, u < 0.4 ? L[6] : L[5], 1 - smooth(0.6, 1, u));
      }
      for (const c of chips) {
        const u = clamp((t - 0.03) / 0.55); if (u <= 0 || u >= 1) continue;
        const tt = u * 0.55, y = CY + c.vy * tt + 150 * tt * tt; if (y > -2) continue;
        p.dot(c.vx * tt, y, u < 0.5 ? S[6] : S[4], 1 - u);
      }
    },
  };
}
