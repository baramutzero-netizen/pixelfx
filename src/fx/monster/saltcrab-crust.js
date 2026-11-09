// 소금 껍질 (용사 학원 원정 마물 '염정 소라게' mon_saltcrab_1 — 자신 보호막) — rock-salt crystals sprout in a ring round the crab (far half behind
// it, near half in front — never over the body), a teal brine ring spreads under them, and at 0.35 s they lock with a white glint running round.
// (0, 0) is the caster's feet. part: back | front | all. o.d chunky.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { floorRing, band, flash, star, fade, popIn } from "./_bellcrab.js";
import { SALT, SEA, crystal } from "./_saltcrab.js";

export const meta = {
  name: "Salt crust",
  desc: "Rock-salt crystals sprout in a ring round the body over a teal brine ring and lock with a white glint running round.",
  tags: ["monster", "buff", "shield", "self", "crystal", "one-shot"],
  size: [136, 112], origin: [68, 92], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { palette: SALT, seed: 332, part: "all", d: false },
};
export const SET = 0.35;
const SY = 0.32, RX = 34;

export function create(o) {
  const C = fit(o.palette, 8), W = fit(SEA, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const N = d ? 8 : 12;
  const cs = Array.from({ length: N }, (_, i) => ({ a: (i / N) * TAU + R.range(-0.15, 0.15), h: R.range(10, 18) * (d ? 1.1 : 1), lean: R.range(-0.35, 0.35), t0: (i % 4) * 0.05 }))
    .sort((a, b) => Math.sin(a.a) - Math.sin(b.a));   // far ones first
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = fade(t, 0.85, 1.2), v = t - SET; if (k <= 0) return; const s = popIn(t, 0.2) * (d ? k : 1);
      if (d) band(p, 0, 0, RX * s, SY, 4, W[3], W[4], keep); else { floorRing(p, 0, 0, RX * s, SY, W[4], k, half, 2.5); floorRing(p, 0, 0, RX * 0.8 * s, SY, W[3], k * 0.6, half, 1); }
      cs.forEach((c) => { if (keep && !keep(c.a)) return; const g = popIn(t - c.t0, 0.2); if (g <= 0) return; const x = Math.cos(c.a) * RX, y = Math.sin(c.a) * RX * SY;
        crystal(p, x * (d ? s : 1), y * (d ? s : 1), c.h * g * (d ? k : 1), 3.2, c.lean + Math.cos(c.a) * 0.3, C, k, d); });
      if (v < 0) return;
      flash(p, 0, -18, 30, C[6], 0.4 * fade(v, 0, 0.25), d);
      const gl = (v * 6) % TAU; if (v < 0.5 && (!keep || keep(gl))) { const gx = Math.cos(gl) * RX, gy = Math.sin(gl) * RX * SY - 10; star(p, gx, gy, 5 * fade(v, 0.3, 0.5) + 1, WHITE, v * 3); }
    },
  };
}
