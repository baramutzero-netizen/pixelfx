// 종추 박치기 (용사 학원 원정 마물 '금 간 종게' mon_bellcrab_0 — 전열 하나) — the crab rams with its bell: a bronze clapper swings in from the left
// and strikes the chest at 0.12 s — a gold toll star, two upright "dong" rings opening, bronze chips flying. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { BRONZE, CRACKG, spray, ringV, flash, pow, blob, LINE, popIn, fade } from "./_bellcrab.js";

export const meta = {
  name: "Bell butt",
  desc: "A bronze clapper swings in and strikes the chest: a gold toll star, two upright rings opening, bronze chips flying.",
  tags: ["monster", "attack", "melee", "bell", "one-shot"],
  size: [124, 96], origin: [74, 84], duration: 0.65, loop: false, fps: 30, bg: "dark",
  options: { palette: BRONZE, seed: 301, d: false },
};
export const HIT = 0.12;
const CY = -26;

export function create(o) {
  const B = fit(o.palette, 8), G = fit(CRACKG, 8), R = new Rng(o.seed), d = !!o.d;
  const chips = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.6, 0.4), v: R.range(40, 75), r: R.range(1.3, 2.2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - HIT, sw = ease.inQuad(clamp(t / HIT)), back = ease.outQuad(clamp((v - 0.04) / 0.2));
      const cx = -46 + 40 * sw - 16 * back, ck = fade(v, 0.12, 0.26);
      if (ck > 0) { // the clapper on its rope
        if (!d) p.line(cx - 24, CY - 22, cx - 3, CY - 3, B[5], ck * 0.7);
        if (d) blob(p, cx, CY, 7, B[4], B[6], LINE); else { p.disc(cx, CY, 7, B[3], ck); p.disc(cx - 2, CY - 2, 4, B[4], ck); p.dot(cx - 3, CY - 3, B[6], ck); }
      }
      if (v < 0) return;
      const s = popIn(v, 0.06) * fade(v, 0.08, 0.3);
      flash(p, 2, CY, 24, G[4], 0.5 * s, d);
      if (s > 0) pow(p, 3, CY, 13 * s + 2, 6, v * 3, G[4], G[6], 1, d);
      for (const [dl, c] of [[0, G[5]], [0.07, B[5]]]) { const u = clamp((v - dl) / 0.32); if (u > 0 && u < 1) ringV(p, 6 + 6 * u, CY, 3 + 6 * ease.outCubic(u), 6 + 15 * ease.outCubic(u), c, 1 - u, d, 2.2 * (1 - u) + 1); }
      spray(p, 4, CY, chips, Math.min(v, 0.42), B[4], B[2], fade(v, 0.3, 0.45), d);
    },
  };
}
