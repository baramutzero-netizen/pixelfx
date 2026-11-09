// 추도 문장 (용사 학원 원정 마물 '묘실 기록관' mon_scribe_0 — 무작위 적 · 기본 공격) — a line of grave-ink rune letters streams in from the
// attacker's side, one after another, and stamps into the target's chest at 0.22 s: a violet ink splash, blots, the letters scattering.
// (0, 0) is the target's feet; the letters come from the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { INK, PARCH, glyph, blot } from "./_scribe.js";
import { star, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Elegy line",
  desc: "A line of grave-ink rune letters streams in and stamps into the target's chest: a violet ink splash, blots, scattering letters.",
  tags: ["monster", "attack", "dark", "ranged", "one-shot"],
  size: [120, 80], origin: [84, 66], duration: 0.65, loop: false, fps: 30, bg: "dark",
  options: { palette: INK, seed: 101, d: false },
};

export const HIT = 0.22;
const CY = -24, N = 5;

export function create(o) {
  const I = fit(o.palette, 8), Pa = fit(PARCH, 8), R = new Rng(o.seed), d = !!o.d;
  const flying = Array.from({ length: d ? 3 : N }, (_, i) => ({ n: i, dl: i * 0.03, wob: R.range(0, TAU) }));
  const scatter = Array.from({ length: d ? 3 : 6 }, (_, i) => ({ n: i + 1, a: R.range(-2.6, 2.6), v: R.range(30, 60), r: R.range(0, TAU) }));
  const blots = Array.from({ length: d ? 2 : 5 }, () => ({ x: R.range(-10, 10), y: R.range(-10, 8), r: R.range(1.4, 3) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      flying.forEach((f) => { const u = ease.inQuad(clamp((t - f.dl) / (HIT - f.dl + 0.001))); if (u <= 0 || u >= 1) return;
        const x = -76 + 76 * u, y = CY + Math.sin(f.wob + u * 6) * 3 * (1 - u);
        if (!d) for (let q = 1; q <= 3; q++) p.dot(x - q * 2.5, y, I[3], 0.5 / q);
        glyph(p, x, y, 7, u * 0.8, f.n, I[5], I[3], 1, d); });
      const v = t - HIT; if (v < 0) return;
      const fl = 1 - clamp(v / 0.12);
      if (fl > 0) { if (d) star(p, 0, CY, 10 * fl + 4, I[5], 0.3); else { p.glow(0, CY, 18, I[4], 0.65 * fl); p.disc(0, CY, 2 + 3 * fl, I[6], fl); } }
      blots.forEach((b, i) => { const u = clamp(v / 0.1), k = 1 - smooth(0.25, 0.42, v); blot(p, b.x * u, CY + b.y * u, b.r * u, I, k, d, i); });
      scatter.forEach((s) => { const u = Math.min(v, 0.4), x = Math.cos(s.a) * s.v * u, y = CY + Math.sin(s.a) * s.v * u * 0.7, k = 1 - clamp((v - 0.15) / 0.25);
        if (k > 0) glyph(p, x, y, 5 * (1 - u), s.r + v * 6, s.n, k > 0.5 ? I[6] : I[4], I[2], k, d); });
    },
  };
}
