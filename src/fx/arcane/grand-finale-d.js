// grand-finale 의 데포르메 판 (용사 학원 마총사 gn_u) — a thick teal reticle ring round the enemy line, a big chunky rune cylinder in the sky that fires
// six chunky rounds ever faster (each pops a star where it lands), then fires itself: a thick white-teal column, a big star, a shock band and three firework stars.
// The hits are grand-finale's (SHOTS). part: back | front | all (see grand-finale).
import { fit, clamp, ease, TAU } from "../../core/index.js";
import { pop, shrink, star, band, blob, capsule, slugC, cylC, halfOf, POWDER, ARC, SMOKE } from "./_chibi_gunner.js";
import { SHOTS, FINAL } from "./grand-finale.js";

export const meta = {
  name: "Grand finale (chibi)",
  desc: "Chunky: a thick reticle ring round the enemy line, a big cylinder in the sky fires six rounds ever faster, then fires itself — a column, a big star, a shock band and fireworks.",
  tags: ["arcane", "attack", "area", "ultimate", "gun", "gunner", "chibi", "one-shot"],
  size: [320, 236], origin: [160, 184], duration: 2.9, loop: false, fps: 30, bg: "ground",
  options: { palette: ARC, part: "all" },
};

export { SHOTS, FINAL };
const SY = 0.26, RS = 124, CYL = -124, CR = 26, FALL = 0.07;
const XS = [-84, 62, -26, 96, 24, -58], WORKS = [[-80, -124, 0.04, 1], [70, -136, 0.12, 0], [-10, -150, 0.2, 1]];

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), S = fit(SMOKE, 8), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const out = shrink(t, 2.5, 2.9), r = RS * pop(t, 0, 0.3) * out, fin = t >= FINAL ? 1 - clamp((t - FINAL) / 0.3) : 0;
      if (r > 2) {
        band(p, 0, 0, r, SY, 3.4, A[5], A[6], keep);
        for (let i = 0; i < 4; i++) { const a = t * 0.5 + (i / 4) * TAU, s = Math.sin(a); if (half === "back" && s > 0) continue; if (half === "front" && s <= 0) continue;
          capsule(p, Math.cos(a) * r * 1.12, s * r * 1.12 * SY, Math.cos(a) * r * 0.86, s * r * 0.86 * SY, 1.4, F[5]); }
      }
      // shock band of the finale
      const sv = clamp((t - FINAL) / 0.5);
      if (sv > 0 && sv < 1) band(p, 0, 0, 24 + (RS - 14) * ease.outCubic(sv), SY, 4 * (1 - sv) + 0.8, F[5], F[6], keep);
      SHOTS.slice(0, 6).forEach((b, i) => {
        const x = XS[i], v = clamp((t - b) / 0.35);
        if (v > 0 && v < 1) band(p, x, 0, 6 + 14 * ease.outCubic(v), SY * 1.4, 2.4 * (1 - v) + 0.6, A[5], A[6], keep);
        if (BACK) { const u = clamp((t - b + FALL) / FALL); if (u > 0 && u < 1) { const sy = CYL + CR, a = Math.atan2(-6 - sy, x); slugC(p, x * u, sy + (-6 - sy) * u, a, 10, 2.4, A[5]); }
          const sm = clamp((t - b - 0.05) / 0.5); if (sm > 0 && sm < 1) blob(p, x + 4, -10 - 14 * sm, 3.4 * shrink(t, b + 0.3, b + 0.55), S[5], S[6]); }
        if (FRONT && t >= b) star(p, x, -8, 10 * pop(t, b, 0.06) * shrink(t, b + 0.06, b + 0.2), F[5], i * 0.5);
      });
      if (BACK) {
        const ck = pop(t, 0.05, 0.25) * shrink(t, 2.3, 2.6);
        if (ck > 0) {
          const step = SHOTS.slice(0, 6).reduce((a, b) => a + (t >= b - FALL ? ease.outCubic(clamp((t - b + FALL) / 0.08)) : 0), 0);
          cylC(p, 0, CYL, CR * ck, Math.PI / 2 + step * (TAU / 6) + (t >= FINAL ? (t - FINAL) * 14 : 0), fin > 0.2 ? F[6] : A[5], A[6], A[2], (i) => (t > 0.12 + i * 0.05 && i >= Math.round(step) ? F[5] : 0));
        }
        const cu = clamp((t - FINAL + 0.05) / 0.08), cw = 9 * shrink(t, FINAL + 0.12, FINAL + 0.45);
        if (cu > 0 && cw > 0.5) capsule(p, 0, CYL + CR, 0, CYL + CR + (0 - CYL - CR) * ease.outCubic(cu), cw, A[5], true);
        WORKS.forEach(([x, y, d, c]) => { if (t >= FINAL + d) star(p, x, y, 13 * pop(t, FINAL + d, 0.1) * shrink(t, FINAL + d + 0.15, FINAL + d + 0.5), c ? A[5] : F[5], d * 3); });
      }
      if (FRONT && t >= FINAL) star(p, 0, -8, 20 * pop(t, FINAL, 0.08) * shrink(t, FINAL + 0.1, FINAL + 0.4), F[5], 0);
    },
  };
}
