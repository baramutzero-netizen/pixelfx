// 분침 급강하 (용사 학원 원정 마물 '태엽 까마귀' mon_clockcrow_3 — 약해진 적 하나 · 필살기) — a ghostly clock face hangs over the target: its minute
// hand ticks down and slashes across the body twice (0.4 · 0.75 s), then the crow dives as a steel streak from the upper left and strikes at 1.15 s —
// a big steel star, a brass ring, gears and feathers bursting out. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease, smooth, TAU, WHITE } from "../../core/index.js";
import { spray, ringV, flash, star, gear, floorRing, band, fade, popIn, capsule, LINE } from "./_bellcrab.js";
import { BRASSC, STEEL, feather, hand } from "./_clockcrow.js";

export const meta = {
  name: "Minute-hand dive",
  desc: "A ghostly clock face over the target: its minute hand slashes twice, then the crow dives as a steel streak — a big star, a brass ring, gears and feathers.",
  tags: ["monster", "attack", "ultimate", "dive", "clockwork", "one-shot"],
  size: [176, 184], origin: [96, 154], duration: 1.8, loop: false, fps: 30, bg: "ground",
  options: { palette: STEEL, seed: 314, d: false },
};
export const HITS = [0.4, 0.75, 1.15];
export const FINAL = 1.15;
const CX = -30, CYc = -58, RC = 15, CHEST = -26;

export function create(o) {
  const S = fit(o.palette, 8), B = fit(BRASSC, 8), R = new Rng(o.seed), d = !!o.d;
  const bits = Array.from({ length: d ? 5 : 12 }, () => ({ a: R.range(0, TAU), v: R.range(40, 90), r: R.range(1.5, 2.6), s: R.range(-6, 6), f: R.chance ? R.chance(0.4) : R.range(0, 1) < 0.4 }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const face = smooth(0, 0.25, t) * fade(t, FINAL - 0.05, FINAL + 0.15);
      if (face > 0) { // the clock face
        if (d) { band(p, CX, CYc, RC, 1, 3, B[4], B[5]); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; capsule(p, CX + Math.cos(a) * RC * 0.8, CYc + Math.sin(a) * RC * 0.8, CX + Math.cos(a) * RC * 0.62, CYc + Math.sin(a) * RC * 0.62, 1, B[6], false, LINE); } }
        else { p.disc(CX, CYc, RC, S[1], 0.45 * face); p.ring(CX, CYc, RC, 2, B[4], face); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.dot(CX + Math.cos(a) * RC * 0.82, CYc + Math.sin(a) * RC * 0.82, i % 3 ? B[4] : WHITE, face); } }
        // minute hand: ticks then sweeps down at each hit
        let a = -Math.PI / 2; HITS.slice(0, 2).forEach((h, i) => { a += Math.PI * 0.75 * ease.inOutQuad(clamp((t - h + 0.1) / 0.12)); });
        hand(p, CX, CYc, a + Math.sin(t * 40) * 0.02, RC * 0.9, B, face, d, 2);
      }
      // the two slashes across the body
      HITS.slice(0, 2).forEach((h, i) => { const v = t - h; if (v < 0 || v > 0.3) return; const k = 1 - v / 0.3, a0 = i ? 2.5 : 0.7;
        const x0 = Math.cos(a0) * 26, y0 = CHEST - Math.sin(a0) * 26, x1 = -x0, y1 = CHEST + (CHEST - y0);
        if (d) capsule(p, x0, y0, x1, y1, 2 * k + 0.5, S[5], true, LINE); else { p.beam(x0, y0, x1, y1, 2.2 * k + 0.6, S[6], k); p.line(x0, y0 + 2, x1, y1 + 2, B[4], k * 0.6); }
        flash(p, 0, CHEST, 16, S[6], 0.5 * k, d); });
      // the dive
      const fu = clamp((t - (FINAL - 0.18)) / 0.18), v = t - FINAL;
      if (fu > 0 && v < 0) { const x = -90 + 90 * ease.inQuad(fu), y = -150 + (CHEST + 150) * ease.inQuad(fu);
        if (!d) for (let i = 1; i < 6; i++) p.line(x - i * 6, y - i * 8, x - i * 6 - 6, y - i * 8 - 8, S[5], (1 - i / 6) * 0.8);
        feather(p, x, y, Math.atan2(CHEST + 150, 90), 22, S, B, 1, d); }
      if (v < 0) return;
      flash(p, 0, CHEST, 40, S[6], 0.6 * fade(v, 0, 0.3), d);
      const s = popIn(v, 0.06) * fade(v, 0.08, 0.34); if (s > 0) star(p, 0, CHEST, 22 * s + 3, S[6], 0.6);
      for (const [dl, c] of [[0, B[5]], [0.07, S[5]]]) { const u = clamp((v - dl) / 0.4); if (u > 0 && u < 1) ringV(p, 2, CHEST, 6 + 14 * ease.outCubic(u), 10 + 28 * ease.outCubic(u), c, 1 - u, d, 2.6 * (1 - u) + 1); }
      { const u = clamp(v / 0.45); if (u < 1) { if (d) band(p, 0, 0, 16 + 36 * u, 0.3, 2.5 * (1 - u) + 0.6, B[5], B[6]); else floorRing(p, 0, 0, 16 + 36 * u, 0.3, B[5], 1 - u, null, 1.5); } }
      const gu = Math.min(v, 0.55); bits.forEach((q, i) => { const x = Math.cos(q.a) * q.v * gu, y = CHEST + Math.sin(q.a) * q.v * gu + 150 * gu * gu, kk = fade(v, 0.38, 0.55); if (kk <= 0) return;
        if (i % 3 === 0) feather(p, x, y, q.a + v * q.s, 9, S, B, kk, d); else gear(p, x, y, q.r, 6, q.s * v, i % 2 ? B[4] : S[4], B[2], kk, d); });
    },
  };
}
