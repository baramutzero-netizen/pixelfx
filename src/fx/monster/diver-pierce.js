// 균열 관통 (용사 학원 원정 마물 '침몰한 잠수병' mon_diver_3 — 전열 하나 · 필살기) — the trident jabs twice (0.4 · 0.7 s — sparks, water) while rift
// water gathers round its tines, then thrusts at 1.1 s charged with the rift: a spear of dark water bursts out through the target's back, a white-blue flash,
// a water ring, rust flakes. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease, smooth, TAU } from "../../core/index.js";
import { spray, ringV, flash, star, floorRing, band, capsule, LINE, fade, popIn } from "./_bellcrab.js";
import { RUSTB, DEEPW, trident } from "./_diver.js";

export const meta = {
  name: "Rift pierce",
  desc: "The trident jabs twice while rift water gathers on its tines, then thrusts through: a spear of dark water bursts out of the target's back, a flash, a water ring.",
  tags: ["monster", "attack", "ultimate", "pierce", "water", "one-shot"],
  size: [236, 150], origin: [120, 124], duration: 1.8, loop: false, fps: 30, bg: "ground",
  options: { palette: DEEPW, seed: 354, d: false },
};
export const HITS = [0.4, 0.7, 1.1];
export const FINAL = 1.1;
const CY = -28, SY = 0.3;

export function create(o) {
  const W = fit(o.palette, 8), R0 = fit(RUSTB, 8), R = new Rng(o.seed), d = !!o.d;
  const out = Array.from({ length: d ? 6 : 16 }, () => ({ a: R.range(-0.9, 0.7), v: R.range(60, 130), r: R.range(1.3, 2.4) }));
  const fl = Array.from({ length: d ? 3 : 8 }, () => ({ a: R.range(-2.8, 0.3), v: R.range(30, 60), r: R.range(1.1, 1.8) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // trident position: pull back and jab at each hit
      let jab = 0; HITS.forEach((h, i) => { const u = t - h; if (u > -0.1 && u <= 0) jab = Math.max(jab, ease.inQuad((u + 0.1) / 0.1)); else if (u > 0) jab = Math.max(jab, i === 2 ? 1 : 1 - ease.outQuad(clamp(u / 0.18))); });
      const x = -46 + 44 * jab - 8 * (1 - smooth(0, 0.25, t));
      const v = t - FINAL, k = smooth(0, 0.2, t) * fade(v, 0.12, 0.3);
      // rift water gathering on the tines
      const ch = smooth(0.3, FINAL, t) * fade(v, 0, 0.1); if (ch > 0) { if (d) for (let i = 0; i < 3; i++) { const a = t * 8 + (i / 3) * TAU; capsule(p, x + 2 + Math.cos(a) * 7, CY + Math.sin(a) * 5, x + 2 + Math.cos(a + 0.6) * 7, CY + Math.sin(a + 0.6) * 5, 1, W[5], false, LINE); }
        else { p.glow(x + 2, CY, 10 + 6 * ch, W[4], 0.5 * ch); for (let i = 0; i < 8; i++) { const a = t * 6 + (i / 8) * TAU; p.dot(x + 2 + Math.cos(a) * 8 * (1.2 - ch * 0.4), CY + Math.sin(a) * 6 * (1.2 - ch * 0.4), W[6], ch); } } }
      if (k > 0) trident(p, x, CY, 0, 66, R0, k, d);
      HITS.slice(0, 2).forEach((h) => { const u = t - h; if (u < 0 || u > 0.28) return; const q = 1 - u / 0.28; flash(p, 2, CY, 16, R0[5], 0.5 * q, d); star(p, 3, CY, 7 * q + 1.5, R0[6], 0.4); ringV(p, 6, CY, 3 + 5 * (1 - q), 6 + 12 * (1 - q), W[5], q, d, 1.5); spray(p, 3, CY, fl, Math.min(u, 0.25), R0[3], W[4], q, d); });
      if (v < 0) return;
      flash(p, 10, CY, 46, W[6], 0.65 * fade(v, 0, 0.3), d);
      // the water spear through the back
      const su = ease.outCubic(clamp(v / 0.16)), sk = fade(v, 0.2, 0.42); if (sk > 0) { const L = 90 * su;
        if (d) { capsule(p, 0, CY, L, CY, 4 * sk + 1, W[4], true, LINE); } else { p.beam(0, CY, L, CY, 6 * sk + 1, W[3], sk); p.beam(0, CY, L * 0.95, CY, 3 * sk + 0.6, W[6], sk); p.glowLine(0, CY, L, CY, 8, W[5], 0.4 * sk); } }
      const s = popIn(v, 0.06) * fade(v, 0.08, 0.32); if (s > 0) star(p, 4, CY, 18 * s + 3, W[6], 0.4);
      for (const [dl, c] of [[0, W[6]], [0.07, W[4]]]) { const u = clamp((v - dl) / 0.4); if (u > 0 && u < 1) ringV(p, 30 + 30 * u, CY, 4 + 6 * ease.outCubic(u), 10 + 24 * ease.outCubic(u), c, 1 - u, d, 2.6 * (1 - u) + 1); }
      { const u = clamp(v / 0.45); if (u < 1) { if (d) band(p, 0, 0, 14 + 34 * u, SY, 2.5 * (1 - u) + 0.6, W[5], W[6]); else floorRing(p, 0, 0, 14 + 34 * u, SY, W[5], 1 - u, null, 1.5); } }
      spray(p, 20, CY, out, Math.min(v, 0.55), W[4], W[5], fade(v, 0.38, 0.55), d, 180);
    },
  };
}
