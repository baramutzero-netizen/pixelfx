// 그랜드 피날레 (용사 학원 마총사 gn_u — 적 모두 · 방어 관통) — the curtain call: a great reticle locks round the enemy line on the floor and a huge
// teal rune cylinder loads its six chambers in the sky above it. It fires them one by one, faster and faster (0.5 → 2.0 s): each round streaks
// down, a small reticle flashes where it lands and an orange star bursts with sparks. At 2.15 s the empty cylinder itself fires: it flares white,
// a teal-white column slams down on the middle of the line, a shock ring sweeps the floor and powder fireworks burst overhead.
// (0, 0) is the middle of the line's feet; the line is 240 px wide.
// part: back (the floor reticle's far half · the cylinder · falling rounds · the column · fireworks — under the units) | front (near halves · landing stars · sparks · embers) | all.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { POWDER, ARC, SMOKE, cylinder, floorRing, reticle, muzzleStar, tracer, slug, puff } from "./_gunner.js";

export const meta = {
  name: "Grand finale",
  desc: "A reticle locks round the enemy line and a huge rune cylinder in the sky fires six rounds ever faster, then fires itself: a column slams down, a shock ring and powder fireworks.",
  tags: ["arcane", "attack", "area", "ultimate", "gun", "gunner", "one-shot"],
  size: [320, 236], origin: [160, 184], duration: 2.9, loop: false, fps: 30, bg: "ground",
  options: { palette: ARC, seed: 59, part: "all" },
};

/** The seven hits, sheet time: six rounds ever faster, then the cylinder itself. */
export const SHOTS = [0.5, 0.969, 1.334, 1.619, 1.841, 2.015, 2.15];
export const FINAL = 2.15;
const SY = 0.26, RS = 128, CX = 0, CYL = -124, CR = 28, FALL = 0.07;
const XS = [-84, 62, -26, 96, 24, -58];

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), S = fit(SMOKE, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const sprays = XS.map(() => Array.from({ length: 6 }, () => ({ a: -Math.PI / 2 + R.range(-1.1, 1.1), v: R.range(40, 80), c: R.chance(0.5) })));
  const works = [[-86, -118, 0.04], [74, -132, 0.1], [-30, -146, 0.17], [40, -104, 0.24]].map(([x, y, d], i) => ({ x, y, d, c: i % 2, n: Array.from({ length: 12 }, (_, j) => ({ a: (j / 12) * TAU + R.range(-0.15, 0.15), v: R.range(34, 48) })) }));
  const embers = Array.from({ length: 6 }, (_, i) => ({ x: (i - 2.5) * 40 + R.range(-10, 10), d: R.range(0, 0.2), c: i % 2 }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(2.5, 2.9, t), draw = clamp(t / 0.35);
      const shot = SHOTS.reduce((a, b) => Math.max(a, t >= b ? 1 - clamp((t - b) / 0.14) : 0), 0), fin = t >= FINAL ? 1 - clamp((t - FINAL) / 0.3) : 0;
      const fired = SHOTS.filter((b) => t >= b - FALL).length;
      // the great reticle round the line, drawing on and turning slowly
      const rk = end * (0.8 + 0.2 * shot) * draw;
      reticle(p, 0, 0, RS * (0.9 + 0.1 * ease.outCubic(draw)), SY, t * 0.5, shot > 0.4 || fin > 0.3 ? A[6] : A[5], F[4], rk, half);
      if (BACK) p.glow(0, -4, 120, A[3], (0.1 + 0.1 * shot + 0.3 * fin) * end * draw);
      // the rune cylinder in the sky: loads, then turns one chamber a shot
      if (BACK) {
        const up = ease.outBack(clamp((t - 0.05) / 0.3)), ck = clamp((t - 0.05) / 0.1) * (1 - smooth(2.3, 2.6, t));
        if (ck > 0) {
          const step = SHOTS.slice(0, 6).reduce((a, b) => a + (t >= b - FALL ? ease.outCubic(clamp((t - b + FALL) / 0.08)) : 0), 0), rot = Math.PI / 2 + step * (TAU / 6) + (t >= FINAL ? (t - FINAL) * 14 : 0);
          p.glow(CX, CYL, 34, A[4], (0.3 + 0.3 * shot + 0.6 * fin) * ck);
          cylinder(p, CX, CYL, CR * up, 1, rot, fin > 0.2 ? WHITE : A[5], A[1], (i) => (fin > 0 ? WHITE : t > 0.12 + i * 0.05 && i >= Math.round(step) ? F[5] : 0), ck);
          if (fin > 0) p.disc(CX, CYL, CR * 1.1 * fin, WHITE, fin * 0.8);
        }
      }
      // six rounds streak down, one by one
      SHOTS.slice(0, 6).forEach((b, i) => {
        const x = XS[i], u = clamp((t - b + FALL) / FALL);
        if (BACK && u > 0 && u < 1) {
          const sx = CX, sy = CYL + CR, y = sy + (-6 - sy) * u, xx = sx + (x - sx) * u, a = Math.atan2(-6 - sy, x - sx);
          tracer(p, xx, y, a, 40, F[5], 0.9, 0.8); slug(p, xx, y, a, 8, 1.6, A[6], A[4]);
        }
        const v = clamp((t - b) / 0.4);
        if (v > 0 && v < 1) { reticle(p, x, 0, 8 + 10 * ease.outCubic(v), SY * 1.4, v * 2, F[5], A[5], (1 - v) * end, half); floorRing(p, x, 0, 6 + 22 * ease.outCubic(v), SY * 1.4, A[5], (1 - v) * 0.7 * end, half); }
        if (BACK) { const pu = clamp((t - b - 0.05) / 0.6); if (pu > 0 && pu < 1) puff(p, x + 4, -8 - 16 * pu, 3 + 4 * pu, S[3], S[5], (1 - pu) * 0.6 * end); }
        if (!FRONT) return;
        const st = 1 - clamp((t - b) / 0.15);
        if (t >= b && st > 0) { p.glow(x, -8, 14, F[4], 0.55 * st); muzzleStar(p, x, -8, 10 * (0.5 + 0.5 * st), F[5], A[5], st, 8, i); }
        sprays[i].forEach((c) => { const w = clamp((t - b) / 0.45); if (w <= 0 || w >= 1) return; const tt = w * 0.45, y = -8 + Math.sin(c.a) * c.v * tt + 120 * tt * tt; if (y > 2) return;
          p.dot(x + Math.cos(c.a) * c.v * tt, y, c.c ? A[6] : F[6], (1 - w) * end); });
      });
      // the finale: the cylinder fires itself
      if (BACK) {
        const cu = clamp((t - FINAL + 0.05) / 0.08), ck = 1 - smooth(FINAL + 0.12, FINAL + 0.5, t);
        if (cu > 0 && ck > 0) {
          const y1 = CYL + CR + (0 - CYL - CR) * ease.outCubic(cu), w = 22 * ck + 4;
          p.glowLine(0, CYL + CR, 0, y1, w, A[4], 0.6 * ck);
          for (let x = -w * 0.6; x <= w * 0.6; x += 1) p.line(x, CYL + CR, x * 1.3, y1, Math.abs(x) < w * 0.2 ? WHITE : A[6], ck * (1 - Math.abs(x) / (w * 0.7)));
        }
        works.forEach((w) => {
          const u = clamp((t - FINAL - w.d) / 0.6); if (u <= 0 || u >= 1) return;
          if (u < 0.12) p.disc(w.x, w.y, 4 * (1 - u / 0.12) + 1, WHITE, 1);
          w.n.forEach((s) => { const tt = u * 0.6, d = s.v * ease.outCubic(u), x = w.x + Math.cos(s.a) * d, y = w.y + Math.sin(s.a) * d + 40 * tt * tt;
            p.dot(x, y, w.c ? A[6] : F[6], (1 - u) * end); p.dot(x - Math.cos(s.a) * 2, y - Math.sin(s.a) * 2, w.c ? A[4] : F[4], (1 - u) * 0.6 * end); });
        });
      }
      const sv = clamp((t - FINAL) / 0.55);
      if (sv > 0 && sv < 1) { floorRing(p, 0, 0, 30 + (RS - 14) * ease.outCubic(sv), SY, WHITE, (1 - sv) * end, half, 1.6); floorRing(p, 0, 0, 20 + (RS - 4) * ease.outCubic(sv), SY, F[5], (1 - sv) * 0.8 * end, half, 1.2); }
      if (FRONT) {
        if (fin > 0) { p.glow(0, -10, 30, F[4], 0.5 * fin); muzzleStar(p, 0, -6, 18 * (0.5 + 0.5 * fin), F[5], A[5], fin, 10); }
        embers.forEach((e) => { const u = clamp((t - FINAL - 0.15 - e.d) / 0.6); if (u <= 0 || u >= 1) return; p.dot(e.x + Math.sin(u * 7) * 3, -40 + 30 * u, e.c ? F[6] : A[6], (1 - u) * end); p.dot(e.x + Math.sin(u * 7) * 3, -41 + 30 * u, e.c ? F[4] : A[4], (1 - u) * 0.5 * end); });
      }
    },
  };
}
