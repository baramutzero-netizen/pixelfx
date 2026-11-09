// 혼불 흡수 (용사 학원 마물 '길 잃은 등불' mon_lantern_2 — 약한 적 흡수) — a wisp latches onto the weakest at 0.2 s (a green flare) and pulls
// out little purple soul-lights that wander back to the left (to the lantern) on wavy paths. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { burst, blob } from "./_d12kit.js";
import { WISP, DUSK, wisp } from "./_lantern.js";

export const meta = {
  name: "Soul-light drain",
  desc: "A wisp latches onto the weakest student with a green flare and pulls out purple soul-lights that wander back to the lantern.",
  tags: ["monster", "attack", "drain", "dark", "one-shot"],
  size: [180, 110], origin: [140, 90], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: WISP, seed: 1243, d: false },
};

export const HIT = 0.2;
const CY = -24;

export function create(o) {
  const P = fit(o.palette, 8), D = fit(DUSK, 8), R = new Rng(o.seed), d = !!o.d;
  const sl = Array.from({ length: d ? 3 : 7 }, (_, i) => ({ x: R.range(-6, 6), y: CY + R.range(-12, 12), dt: i * 0.05, w: R.range(4, 10), f: R.range(8, 14) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const u = ease.inOutQuad(clamp(t / HIT)), v = t - HIT;
      if (v < 0.1) wisp(p, -70 + 72 * u, CY - 18 * Math.sin(Math.PI * u), 5, t, 1 - clamp(v / 0.1), d);
      if (v >= 0) burst(p, 4, CY, 10, v, P, d, 0.6);
      sl.forEach((s, i) => {
        const q = clamp((t - 0.3 - s.dt) / 0.55); if (q <= 0 || q >= 1) return;
        const x = s.x + (-124 - s.x) * ease.inQuad(q), y = s.y + (CY - 10 - s.y) * q + Math.sin(q * s.f) * s.w, kk = Math.sin(Math.PI * Math.min(1, q * 1.3));
        if (d) blob(p, x, y, 2.4, D[5], WHITE);
        else { p.glow(x, y, 6, D[4], 0.45 * kk); p.disc(x, y, 1.6, D[5], kk); p.dot(x, y, D[6], kk); }
      });
    },
  };
}
