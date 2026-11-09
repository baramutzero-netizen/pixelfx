// 맹세의 심판 (용사 학원 원정 마물 '맹세의 방패병' mon_oath_3 — 적 전열 · 필살기) — judgement by the oath: a vow ring marks the target, a tall
// tombstone rises behind it glowing, three silver-teal shafts strike down through the target ever faster (0.45 · 0.8 · 1.08 s), then the
// tombstone topples onto it with a slam at 1.4 s — a flash, a dust ring, stone chips. Smaller and shorter than the boss's ultimate.
// (0, 0) is the target's feet. part: back (the tombstone, the ring's far half, the shafts' glow) | front (shafts, flash, chips, near halves) | all.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { STONE, VOW, MOSS, tombShield, vowRing, floorRing } from "./_oath.js";
import { band, blob, star, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Judgement of the oath",
  desc: "A tall tombstone rises behind the target, three silver-teal shafts strike through it ever faster, then the stone topples onto it with a slam.",
  tags: ["monster", "attack", "ultimate", "holy", "one-shot"],
  size: [160, 150], origin: [72, 124], duration: 2.0, loop: false, fps: 30, bg: "ground",
  options: { palette: VOW, seed: 94, part: "all", d: false },
};

/** The four hits, sheet time: three shafts, then the toppling stone. */
export const HITS = [0.45, 0.8, 1.08, 1.4];
export const FINAL = 1.4;
const SY = 0.3, CY = -22;

export function create(o) {
  const V = fit(o.palette, 8), S = fit(STONE, 8), M = fit(MOSS, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const chips = Array.from({ length: d ? 4 : 10 }, () => ({ a: -Math.PI / 2 + R.range(-1.4, 1.4), v: R.range(40, 80), s: R.range(1, 2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(1.7, 2.0, t), mk = ease.outCubic(clamp(t / 0.3));
      vowRing(p, 0, 0, 24 * mk, SY, t, V, end, half, d, 6);
      // the tombstone behind the target: rises, glows with each shaft, topples at FINAL
      const rise = ease.outCubic(clamp((t - 0.05) / 0.35)), fall = ease.inQuad(clamp((t - (FINAL - 0.16)) / 0.16)), gone = smooth(FINAL + 0.05, FINAL + 0.3, t);
      if (BACK && rise > 0 && gone < 1) {
        const lit = HITS.slice(0, 3).reduce((a, h) => a + Math.max(0, 1 - Math.abs(t - h) / 0.15), 0.25);
        tombShield(p, 14, -2, 26, 58 * rise, -1.35 * fall, S, V, M, Math.min(1, lit), 1 - gone, d);
      }
      // three shafts from above
      HITS.slice(0, 3).forEach((h, i) => {
        const v = t - h; if (v < -0.06 || v > 0.3) return;
        const k = v < 0 ? 1 - (-v / 0.06) : 1 - clamp(v / 0.3), w = 4 + 2 * (v < 0 ? 0 : 1 - v / 0.3), x = (i - 1) * 3;
        if (BACK) {   // the shaft runs down behind the body (bottom layer) so the target stays visible
          if (d) { if (k > 0.4) p.beam(x, -110, x, 0, w * 0.8, V[5]); }
          else p.shade(x - w, -110, x + w, 0, (px, py) => { const u = Math.abs(px - x) / w; if (u > 1) return; if ((Math.floor(py) + Math.floor(px)) % 3 > 2 * k + 0.4) return; return u < 0.35 ? WHITE : u < 0.7 ? V[6] : V[5]; });
        }
        if (FRONT && v >= 0 && v < 0.1) { if (d) star(p, x, CY, 9, WHITE, 0.4 * i); else p.glow(x, CY, 16, V[5], 0.7 * (1 - v / 0.1)); }
        if (BACK && !d && v >= 0) floorRing(p, 0, 0, 10 + 30 * clamp(v / 0.3), SY, V[5], 1 - clamp(v / 0.3), "back", 1.2);
      });
      // the slam
      const v = t - FINAL; if (v < 0) return;
      const fl = 1 - clamp(v / 0.16), rv = clamp(v / 0.45);
      if (FRONT && fl > 0) { if (d) star(p, 0, CY, 18 * fl + 6, WHITE, 0.785); else { p.glow(0, CY, 34, WHITE, 0.7 * fl); p.disc(0, CY, 5 * fl + 1, WHITE, fl); } }
      if (rv < 1) { if (d) band(p, 0, 0, 16 + 50 * ease.outCubic(rv), SY, 3 * (1 - rv) + 1, S[5], S[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
        else floorRing(p, 0, 0, 16 + 50 * ease.outCubic(rv), SY, S[6], 1 - rv, half, 2); }
      if (FRONT) chips.forEach((c) => { const u = Math.min(v, 0.5), x = Math.cos(c.a) * c.v * u, y = CY * 0.3 + Math.sin(c.a) * c.v * u + 190 * u * u, k = 1 - clamp((v - 0.35) / 0.2);
        if (k <= 0 || y > 3) return; if (d) blob(p, x, y, c.s, S[4], 0, LINE); else { p.disc(x, y, c.s * 0.7, S[3], k); p.dot(x - 0.5, y - 0.5, S[6], k); } });
    },
  };
}
