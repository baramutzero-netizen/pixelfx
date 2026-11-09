// 백염 압착 (용사 학원 원정 마물 '염정 소라게' mon_saltcrab_3 — 전열 하나 · 필살기) — a huge rock-salt claw grows round the target from the left: it
// squeezes twice (0.45 · 0.8 s — jaws clamp, salt bursts) and crushes at 1.2 s — a white flash, salt crystals burst up from the floor round the target,
// shards everywhere, a teal ring. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease, smooth, TAU } from "../../core/index.js";
import { spray, flash, star, shard, floorRing, band, ringV, fade, popIn } from "./_bellcrab.js";
import { SALT, SEA, jaw, crystal } from "./_saltcrab.js";

export const meta = {
  name: "White salt press",
  desc: "A huge rock-salt claw closes round the target, squeezes twice, then crushes: a white flash, crystals bursting from the floor, shards, a teal ring.",
  tags: ["monster", "attack", "ultimate", "crystal", "crush", "one-shot"],
  size: [196, 184], origin: [104, 150], duration: 1.9, loop: false, fps: 30, bg: "ground",
  options: { palette: SALT, seed: 334, d: false },
};
export const HITS = [0.45, 0.8, 1.2];
export const FINAL = 1.2;
const CY = -28, SY = 0.3;

export function create(o) {
  const C = fit(o.palette, 8), W = fit(SEA, 8), R = new Rng(o.seed), d = !!o.d;
  const sh = Array.from({ length: d ? 6 : 16 }, () => ({ a: R.range(0, TAU), v: R.range(40, 95), L: R.range(3, 7) }));
  const ring = Array.from({ length: d ? 7 : 11 }, (_, i, A) => ({ a: (i / (d ? 7 : 11)) * TAU + R.range(-0.2, 0.2), h: R.range(12, 22), lean: R.range(-0.3, 0.3) })).sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const grow = ease.outCubic(clamp(t / 0.3)), v = t - FINAL, k = fade(v, 0.08, 0.25);
      // jaw opening: wide, clamps at each hit, springs a little open, final full clamp
      let open = 0.7; HITS.forEach((h, i) => { const u = t - h; if (u > -0.1) open = i < 2 ? 0.7 - 0.5 * (u < 0 ? (u + 0.1) / 0.1 : Math.max(0, 1 - u / 0.2)) : Math.max(0.05, 0.7 - 0.65 * clamp((u + 0.1) / 0.1)); });
      if (k > 0) { const hx = -66 - 10 * (1 - grow), L = 50 * grow; jaw(p, hx, CY - 4, -open, L, -1, C, k, d); jaw(p, hx, CY + 4, open, L, 1, C, k, d); }
      HITS.slice(0, 2).forEach((h) => { const u = t - h; if (u < 0 || u > 0.3) return; const q = 1 - u / 0.3; flash(p, 0, CY, 22, C[6], 0.5 * q, d); star(p, 2, CY, 9 * q + 2, C[6], u * 4); ringV(p, 2, CY, 4 + 8 * (1 - q), 8 + 14 * (1 - q), W[5], q, d, 1.6); });
      if (v < 0) return;
      flash(p, 0, CY, 46, C[6], 0.65 * fade(v, 0, 0.3), d);
      const s = popIn(v, 0.06) * fade(v, 0.08, 0.34); if (s > 0) star(p, 0, CY, 22 * s + 3, C[6], 0.8);
      ring.forEach((c) => { const g = popIn(v - 0.02, 0.14) * fade(v, 0.45, 0.65); if (g <= 0) return; crystal(p, Math.cos(c.a) * 36, Math.sin(c.a) * 36 * SY, c.h * g, 4, c.lean + Math.cos(c.a) * 0.4, C, 1, d); });
      for (const [dl, c] of [[0, W[5]], [0.08, C[5]]]) { const u = clamp((v - dl) / 0.45); if (u > 0 && u < 1) { const r = 20 + 44 * ease.outCubic(u); if (d) band(p, 0, 0, r, SY, 3 * (1 - u) + 1, c, c); else floorRing(p, 0, 0, r, SY, c, 1 - u, null, 1.6); } }
      const gu = Math.min(v, 0.55); sh.forEach((q) => { const x = Math.cos(q.a) * q.v * gu, y = CY + Math.sin(q.a) * q.v * gu + 170 * gu * gu, kk = fade(v, 0.4, 0.58); if (kk > 0) shard(p, x, y, q.a + v * 6, q.L, q.L * 0.38, C[4], C[6], kk, d); });
    },
  };
}
