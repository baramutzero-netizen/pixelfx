// 염독 주입 (용사 학원 원정 마물 '심해 염수해파리' mon_jelly_1 — 적 하나 · 지속 피해) — a thin glowing stinger lashes in and pricks the chest at 0.2 s,
// then brine venom wells up in the body: green bubbles rise and pop round it, drips run down, a sick green ring. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { bubbles, ringV, flash, star, spray, fade, popIn } from "./_bellcrab.js";
import { TOX, BIO, tentacle } from "./_jelly.js";

export const meta = {
  name: "Brine venom",
  desc: "A thin stinger pricks the chest, then venom wells up: green bubbles rise and pop round the body, drips run down, a sick green ring.",
  tags: ["monster", "attack", "poison", "dot", "one-shot"],
  size: [124, 116], origin: [74, 100], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: TOX, seed: 342, d: false },
};
export const HIT = 0.2;
const CY = -26;

export function create(o) {
  const T = fit(o.palette, 8), B = fit(BIO, 8), R = new Rng(o.seed), d = !!o.d;
  const bb = Array.from({ length: d ? 5 : 12 }, () => ({ x: R.range(-14, 14), t0: HIT + 0.05 + R.range(0, 0.5), v: R.range(50, 90), r: R.range(1.5, 3), w: R.range(0, 6) }));
  const drips = Array.from({ length: d ? 2 : 5 }, () => ({ x: R.range(-10, 10), t0: HIT + 0.1 + R.range(0, 0.3) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - HIT, go = ease.inQuad(clamp(t / HIT)), k = fade(v, 0.08, 0.22);
      if (k > 0) tentacle(p, -62, CY - 24, -62 + 62 * go, CY - 24 + 24 * go, 3 * (1 - go) + 1, t * 25, B[5], k, d);
      if (v < 0) return;
      const s = popIn(v, 0.05) * fade(v, 0.05, 0.2); flash(p, 0, CY, 16, T[5], 0.45 * s, d); if (s > 0) star(p, 0, CY, 7 * s + 1.5, T[6], 0.4);
      const u = clamp(v / 0.5); if (u < 1) ringV(p, 0, CY, 8 + 10 * ease.outCubic(u), 14 + 12 * ease.outCubic(u), T[4], (1 - u) * 0.8, d, 2 * (1 - u) + 0.7);
      if (t < 0.98) bubbles(p, 0, CY + 14, bb, t, T[4], T[6], fade(t, 0.8, 1), d, 0.45);
      drips.forEach((q) => { const w = (t - q.t0) / 0.4; if (w <= 0 || w >= 1) return; const y = CY + 4 + 26 * w * w; if (d) spray(p, q.x, y, [{ a: 0, v: 0, r: 1.6 }], 0.01, T[4], T[4], 1, true); else { p.line(q.x, CY, q.x, y, T[3], 0.6 * (1 - w)); p.disc(q.x, y, 1.3, T[4], 1 - w); } });
    },
  };
}
