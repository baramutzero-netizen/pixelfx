// A kicked-up dust puff for something heavy running along the floor (heroschool 1126 — pink dragon charging into the hunting ground).
// Spawn one at each footfall behind the runner; it faces right, so the dust is thrown back to the left.
import { Particles, P, Rng, fit, mix, WHITE } from "../../core/index.js";

export const meta = {
  name: "Run dust",
  desc: "A heavy footfall on dry ground: a clump of dust is kicked back and up behind the runner, billows into soft puffs lit on top, grains skip away, and it thins out.",
  tags: ["dust", "run", "dash", "footstep", "ground", "kick", "one-shot"],
  size: [80, 48],
  origin: [58, 42],
  duration: 0.75,
  loop: false,
  fps: 24,
  bg: "ground",
  options: { palette: ["#3b2f2a", "#5e4a3c", "#86705a", "#b39d80", "#dccbb0"], seed: 3, size: 1 },
};

export function create(o) {
  const C = fit(o.palette, 5), R = new Rng(o.seed), floor = () => 0, k = o.size || 1;
  const back = new Particles({ rng: R, ground: floor }), front = new Particles({ rng: R, ground: floor });
  const DUST = C[2], LIT = mix(C[3], C[4], 0.35), SHADE = C[1];
  // the clump: thrown back (left) and a little up, the biggest puffs slowest
  for (let i = 0; i < 12; i++) {
    const big = i < 4, v = big ? R.range(45, 75) : R.range(80, 140);
    (i % 3 === 0 ? back : front).spawn(P.DUST, R.range(-3, 2), -R.range(1, 3), -v * k, -(big ? R.range(30, 55) : R.range(45, 90)) * k,
      big ? R.range(0.5, 0.65) : R.range(0.3, 0.45), i % 2 ? LIT : DUST, (big ? R.range(5, 7) : R.range(3, 4.4)) * k, R.range(0, 0.05));
  }
  // a darker skirt that hugs the floor
  for (let i = 0; i < 4; i++) back.spawn(P.DUST, R.range(-4, 3), -1, -R.range(50, 95) * k, -R.range(4, 12), R.range(0.4, 0.55), SHADE, R.range(3.4, 4.6) * k, R.range(0.02, 0.06));
  // grains that skip back along the floor
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + R.range(0.2, 0.9), v = R.range(70, 130) * k;
    front.spawn(P.GRIT, R.range(-2, 2), -1, Math.cos(a) * v, Math.sin(a) * v * 0.9, R.range(0.35, 0.6), R.pick([C[1], C[2], C[3]]), 1);
  }
  let t = 0;
  return {
    update(dt) { t += dt; back.update(dt); front.update(dt); },
    draw(p) { back.draw(p); front.draw(p); },
    done() { return t >= meta.duration && back.count === 0 && front.count === 0; },
  };
}
