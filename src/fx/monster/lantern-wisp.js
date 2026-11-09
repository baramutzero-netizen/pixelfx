// 도깨비불 (용사 학원 마물 '길 잃은 등불' mon_lantern_0 — 적 하나) — a green will-o'-wisp drifts in on a wavering arc and bursts on the chest at
// 0.2 s: green flame licks, a dusk-purple smoke ring, embers. (0, 0) is the target's feet; from the left. o.d chunky.
import { Rng, fit, clamp, smooth, ease } from "../../core/index.js";
import { burst, bits, puff } from "./_d12kit.js";
import { WISP, DUSK, wisp } from "./_lantern.js";

export const meta = {
  name: "Will-o'-wisp",
  desc: "A green will-o'-wisp drifts in on a wavering arc and bursts on the chest: green flame, a dusk-purple smoke ring, embers.",
  tags: ["monster", "attack", "projectile", "dark", "fire", "one-shot"],
  size: [150, 100], origin: [104, 82], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: WISP, seed: 1241, d: false },
};

export const HIT = 0.2;
const CY = -24;

export function create(o) {
  const P = fit(o.palette, 8), D = fit(DUSK, 8), R = new Rng(o.seed), d = !!o.d;
  const em = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.8, 0.2), v: R.range(30, 60), r: R.range(1, 1.8) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const u = ease.inOutQuad(clamp(t / HIT)), v = t - HIT;
      if (v < 0) { const x = -90 + 92 * u, y = CY - 26 * Math.sin(Math.PI * u) + Math.sin(t * 40) * 2; wisp(p, x, y, 5, t, 1, d);
        if (!d) for (let i = 1; i < 5; i++) { const uu = Math.max(0, u - i * 0.06); p.dot(-90 + 92 * uu, CY - 26 * Math.sin(Math.PI * uu), P[4], 0.6 - i * 0.12); } }
      if (v >= 0) {
        const pu = clamp(v / 0.4); if (!d && pu < 1) { p.ring(4, CY, 6 + 14 * pu, 1.2, D[5], 1 - pu); puff(p, 4, CY - 6 * pu, 4 + 5 * pu, D[3], D[5], (1 - pu) * 0.7); }
        burst(p, 4, CY, 11, v, P, d, 0.2); bits(p, 4, CY, em, v, P, d, -40);
      }
    },
  };
}
