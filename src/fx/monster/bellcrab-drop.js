// 낙종 충돌 (용사 학원 원정 마물 '금 간 종게' mon_bellcrab_3 — 전열 하나 · 필살기) — a cracked bell hangs over the target and tolls twice
// (0.45 · 0.8 s — it swings, a gold sound ring drops over the body), then falls and crashes down at 1.2 s: a gold flash, the floor cracks, a shock
// ring and bronze chips — the bell bounces once and fades. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease, smooth, TAU } from "../../core/index.js";
import { BRONZE, CRACKG, bell, spray, floorRing, band, cracks, flash, pow, ringV, fade } from "./_bellcrab.js";

export const meta = {
  name: "Falling bell",
  desc: "A cracked bell hangs over the target and tolls twice, dropping gold rings over it, then crashes down: a flash, floor cracks, a shock ring, bronze chips.",
  tags: ["monster", "attack", "ultimate", "bell", "impact", "one-shot"],
  size: [176, 184], origin: [88, 154], duration: 1.9, loop: false, fps: 30, bg: "ground",
  options: { palette: BRONZE, seed: 304, d: false },
};
export const HITS = [0.45, 0.8, 1.2];
export const FINAL = 1.2;
const SY = 0.3, HY = -38, FALL = 0.12;

export function create(o) {
  const B = fit(o.palette, 8), G = fit(CRACKG, 8), R = new Rng(o.seed), d = !!o.d;
  const chips = Array.from({ length: d ? 5 : 14 }, () => ({ a: -Math.PI / 2 + R.range(-1.4, 1.4), v: R.range(45, 95), r: R.range(1.4, 2.4) }));
  const cr = Array.from({ length: d ? 5 : 8 }, (_, i, a) => ({ a: (i / (d ? 5 : 8)) * TAU + R.range(-0.25, 0.25), L: R.range(34, 58), j: Array.from({ length: 5 }, () => R.range(-5, 5)) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const appear = smooth(0, 0.22, t), v = t - FINAL, fall = clamp((t - (FINAL - FALL)) / FALL);
      // swing for each toll
      let rot = 0; for (const h of HITS.slice(0, 2)) { const u = t - h + 0.08; if (u > 0 && u < 0.4) rot += Math.sin(u * 22) * 0.22 * (1 - u / 0.4); }
      let by = HY, bk = appear, sq = 1;
      if (fall > 0) by = HY + (0 - HY) * ease.inQuad(fall);
      if (v >= 0) { const b = clamp(v / 0.3); by = -14 * Math.sin(b * Math.PI); bk = fade(v, 0.2, 0.42); }
      // shadow
      const sh = (fall > 0 ? 0.6 + 0.4 * fall : 0.35) * bk; if (sh > 0) { if (d) band(p, 0, -1, 20 * sh, SY, 5 * sh, B[1], B[2]); else p.disc(0, -1, 18 * sh, B[0], 0.3 * sh); }
      // the toll rings dropping over the body
      HITS.slice(0, 2).forEach((h) => { const u = clamp((t - h) / 0.35); if (u <= 0 || u >= 1) return; const y = HY + 4 + (-14 - HY - 4) * ease.outQuad(u);
        flash(p, 0, HY - 12, 26, G[4], 0.5 * (1 - u), d); ringV(p, 0, y, 16 + 10 * u, 5 + 3 * u, G[5], 1 - u, d, 2.5 * (1 - u) + 0.8); if (!d) ringV(p, 0, y + 1, 15 + 10 * u, 4 + 3 * u, G[3], (1 - u) * 0.8); });
      if (bk > 0) bell(p, 0, by, 28, rot, B, G, bk, d);
      if (v < 0) return;
      flash(p, 0, -24, 50, G[4], 0.6 * fade(v, 0, 0.3), d);
      const ps = fade(v, 0.05, 0.32); if (ps > 0) pow(p, 0, -30, 26 * ps + 4, 8, v * 2, G[4], G[6], 1, d);
      cracks(p, 0, 0, cr, ease.outCubic(clamp(v / 0.2)), SY, d ? G[3] : B[1], G[3], fade(v, 0.35, 0.65), d);
      for (const [dl, c] of [[0, G[5]], [0.08, B[5]]]) { const u = clamp((v - dl) / 0.5); if (u > 0 && u < 1) { const r = 18 + 42 * ease.outCubic(u); if (d) band(p, 0, 0, r, SY, 3 * (1 - u) + 1, c, c); else floorRing(p, 0, 0, r, SY, c, 1 - u, null, 1.6); } }
      spray(p, 0, -6, chips, Math.min(v, 0.6), B[4], G[4], fade(v, 0.45, 0.62), d, 220);
    },
  };
}
