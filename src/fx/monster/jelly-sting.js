// 촉수 쏘기 (용사 학원 원정 마물 '심해 염수해파리' mon_jelly_0 — 적 하나) — a glowing translucent tentacle whips in from the left and stings the chest
// at 0.16 s: a violet-cyan sting star, a ring of deep glow, green venom drops. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { spray, ringV, flash, star, fade, popIn } from "./_bellcrab.js";
import { TOX, BIO, tentacle } from "./_jelly.js";

export const meta = {
  name: "Tentacle sting",
  desc: "A glowing translucent tentacle whips in and stings the chest: a violet-cyan star, a ring of deep glow, green venom drops.",
  tags: ["monster", "attack", "poison", "sting", "one-shot"],
  size: [128, 100], origin: [78, 86], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: BIO, seed: 341, d: false },
};
export const HIT = 0.16;
const CY = -26;

export function create(o) {
  const B = fit(o.palette, 8), T = fit(TOX, 8), R = new Rng(o.seed), d = !!o.d;
  const dr = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.6, 0.4), v: R.range(30, 65), r: R.range(1.2, 2.1) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - HIT, go = ease.inOutQuad(clamp(t / HIT)), k = fade(v, 0.1, 0.26), back = ease.outQuad(clamp((v - 0.05) / 0.2));
      const tx = -56 + 56 * go - 18 * back, ty = CY - 30 * (1 - go);
      if (k > 0) { tentacle(p, -64, CY - 30, tx, ty, 6 * (1 - go) + 2, t * 20, B[4], k, d); if (!d) tentacle(p, -64, CY - 29, tx, ty + 1, 6 * (1 - go) + 2, t * 20, B[6], k * 0.5, false); }
      if (v < 0) return;
      const s = popIn(v, 0.05) * fade(v, 0.06, 0.24); flash(p, 2, CY, 20, B[5], 0.55 * s, d); if (s > 0) star(p, 2, CY, 10 * s + 2, B[5], 0.2);
      for (const [dl, c] of [[0, B[5]], [0.07, T[5]]]) { const u = clamp((v - dl) / 0.32); if (u > 0 && u < 1) ringV(p, 4 + 4 * u, CY, 3 + 5 * ease.outCubic(u), 6 + 14 * ease.outCubic(u), c, 1 - u, d, 2 * (1 - u) + 0.7); }
      spray(p, 2, CY, dr, Math.min(v, 0.42), T[4], T[5], fade(v, 0.28, 0.42), d);
    },
  };
}
