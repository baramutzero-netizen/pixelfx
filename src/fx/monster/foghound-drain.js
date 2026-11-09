// 온기 추적 (용사 학원 마물 '안개 사냥개' mon_foghound_1 — 약한 적 물어 흡수) — the hound bites the weakest at 0.15 s (frost jaws, a pale star)
// and draws the warmth out of them: orange embers lift off the body and stream back to the left (to the hound) through cold fog. (0, 0) is the
// target's feet. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { burst, blob } from "./_d12kit.js";
import { FROST, EMBER, jaws } from "./_foghound.js";

export const meta = {
  name: "Warmth hunt",
  desc: "Frost jaws bite the weakest student, then orange embers of warmth lift off the body and stream back to the hound.",
  tags: ["monster", "attack", "drain", "bite", "frost", "one-shot"],
  size: [180, 100], origin: [140, 84], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: FROST, seed: 1232, d: false },
};

export const HIT = 0.15;
const CY = -24;

export function create(o) {
  const P = fit(o.palette, 8), E = fit(EMBER, 8), R = new Rng(o.seed), d = !!o.d;
  const em = Array.from({ length: d ? 4 : 10 }, (_, i) => ({ x: R.range(-8, 8), y: CY + R.range(-14, 14), dt: i * 0.03, c: R.range(-20, 20) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const go = ease.outCubic(clamp(t / HIT)), v = t - HIT, open = v < 0 ? 1 : Math.max(0, 1 - v / 0.05) * 0.2, k = 1 - smooth(0.26, 0.38, t);
      if (k > 0) jaws(p, -26 + 28 * go, CY, 20, open, k, d);
      if (v >= 0) burst(p, 4, CY, 10, v, P, d, 0.5);
      em.forEach((e, i) => {
        const u = clamp((t - 0.25 - e.dt) / 0.5); if (u <= 0 || u >= 1) return;
        const ux = ease.inQuad(u), x = e.x + (-120 - e.x) * ux, y = e.y + (CY - 6 - e.y) * ux - Math.sin(Math.PI * u) * (12 + e.c * 0.3), kk = Math.sin(Math.PI * Math.min(1, u * 1.4));
        if (d) blob(p, x, y, 2.2, E[5], WHITE);
        else { p.glow(x, y, 5, E[4], 0.45 * kk); p.disc(x, y, 1.4, E[5], kk); p.dot(x, y, E[6], kk); p.line(x, y, x + 6, y + 1, E[4], 0.4 * kk); }
      });
    },
  };
}
