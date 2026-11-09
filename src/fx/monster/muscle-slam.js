// 드래곤 슬램 (용사 학원 희귀 마물 '그뉵이용' mm_u — 적 전체 필살기) — the dragon slime leaps and comes down on the line again and again:
// a pink jelly body (horns, little wings) drops out of the sky behind the line five times, ever faster (0.55 → 1.86 s), each landing a squash,
// a shock ring and a spray of jelly; at 2.15 s it comes down huge in the middle — a giant POW, the floor cracks, a great pink shock ring, rocks
// and jelly everywhere. A shadow grows on the floor before each landing. (0, 0) is the middle of the line's feet; the line is 240 px wide.
// part: back (shadows, the falling body, the giant POW, cracks, far halves — under the units) | front (near halves, dust, jelly, rocks) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { PINK, YEL, DUST, pow, jelly, floorRing, puff } from "./_muscle.js";
import { band, blob, LINE } from "../holy/_chibi.js";
import { shape, capsule } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Dragon slam",
  desc: "A pink dragon slime drops on the line five times ever faster, each with a squash, a shock ring and jelly, then comes down huge: a giant POW, cracks, a great shock ring.",
  tags: ["monster", "attack", "area", "ultimate", "slam", "comic", "one-shot"],
  size: [364, 256], origin: [182, 206], duration: 2.9, loop: false, fps: 30, bg: "ground",
  options: { palette: PINK, seed: 94, part: "all", d: false },
};

/** The six hits, sheet time: five bounces ever faster, then the big one. */
export const HITS = [0.55, 1.0, 1.36, 1.64, 1.86, 2.15];
export const FINAL = 2.15;
const XS = [-80, 74, -34, 44, -6], SY = 0.27, FALL = 0.18;

/** The jelly body: a squashable blob at (x, y) (y = its bottom), radius r, with two horns and two little wings. */
function body(p, x, y, r, sq, P, Y, k, d) {
  const rx = r * (2 - sq), ry = r * sq, cy = y - ry;
  if (d) {
    shape(p, [[x - rx * 0.7, cy - ry * 0.2], [x - rx * 1.35, cy - ry * 0.9], [x - rx * 0.9, cy + ry * 0.1]], P[3], LINE);
    shape(p, [[x + rx * 0.7, cy - ry * 0.2], [x + rx * 1.35, cy - ry * 0.9], [x + rx * 0.9, cy + ry * 0.1]], P[3], LINE);
    blob(p, x, cy, Math.max(rx, ry) * 0.95, P[4], P[6], LINE);
    capsule(p, x - rx * 0.35, cy - ry * 0.75, x - rx * 0.45, cy - ry * 1.15, Math.max(1, r * 0.1), Y[6], false, LINE);
    capsule(p, x + rx * 0.35, cy - ry * 0.75, x + rx * 0.45, cy - ry * 1.15, Math.max(1, r * 0.1), Y[6], false, LINE);
    return;
  }
  p.poly([[x - rx * 0.7, cy - ry * 0.2], [x - rx * 1.4, cy - ry * 0.95], [x - rx * 0.95, cy + ry * 0.1]], P[2], k);
  p.poly([[x + rx * 0.7, cy - ry * 0.2], [x + rx * 1.4, cy - ry * 0.95], [x + rx * 0.95, cy + ry * 0.1]], P[2], k);
  p.shade(x - rx - 1, cy - ry - 1, x + rx + 1, cy + ry + 1, (px, py) => { const dx = (px - x) / rx, dy = (py - cy) / ry, q = dx * dx + dy * dy; if (q > 1) return;
    return q > 0.8 ? P[2] : dx < -0.25 && dy < -0.25 && q < 0.4 ? P[6] : dy > 0.4 ? P[3] : P[4]; });
  for (const s of [-1, 1]) p.line(x + s * rx * 0.35, cy - ry * 0.8, x + s * rx * 0.48, cy - ry * 1.2, Y[6], k);
  p.dot(x - rx * 0.3, cy - ry * 0.1, Y[4], k); p.dot(x + rx * 0.3, cy - ry * 0.1, Y[4], k);
}

export function create(o) {
  const P = fit(o.palette, 8), Y = fit(YEL, 8), U = fit(DUST, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const spr = XS.map(() => Array.from({ length: d ? 3 : 8 }, () => ({ a: -Math.PI / 2 + R.range(-1.3, 1.3), v: R.range(40, 75), r: R.range(1.4, 2.4) })));
  const big = Array.from({ length: d ? 7 : 20 }, () => ({ a: -Math.PI / 2 + R.range(-1.4, 1.4), v: R.range(70, 140), r: R.range(1.6, 2.8) }));
  const rocks = Array.from({ length: d ? 4 : 9 }, () => ({ a: -Math.PI / 2 + R.range(-1.2, 1.2), v: R.range(60, 110), s: R.range(1.4, 2.6), x: R.range(-60, 60) }));
  const cracks = Array.from({ length: d ? 6 : 10 }, (_, i, a) => ({ a: (i / (d ? 6 : 10)) * TAU + R.range(-0.2, 0.2), L: R.range(70, 130), j: Array.from({ length: 5 }, () => R.range(-5, 5)) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const land = (H, x, r, i) => {
        const fall = clamp((t - (H - FALL)) / FALL), v = t - H;
        // shadow on the floor growing as it falls
        if (BACK && v < 0.25 && fall > 0) { const s = (v < 0 ? fall : 1 - v / 0.25) * r; if (d) band(p, x, -2, s * 0.9, SY, s * 0.6, U[1], U[2], null); else p.disc(x, -2, s, U[0], 0.35); }
        // the body: drops in, squashes, springs back up and fades
        if (BACK && fall > 0 && v < 0.3) {
          const y = v < 0 ? -120 * (1 - ease.inQuad(fall)) : -40 * ease.outQuad(clamp((v - 0.08) / 0.22)), sq = v < 0 ? 1.15 : v < 0.08 ? 0.6 + 0.4 * (v / 0.08) : 1.1;
          body(p, x, y, r, sq, P, Y, 1 - clamp((v - 0.15) / 0.15), d);
        }
        if (v >= 0) {
          const rv = clamp(v / 0.4), rr = r * 1.2 + r * 1.8 * ease.outCubic(rv);
          if (rv < 1) { if (d) band(p, x, 0, rr, SY, 3 * (1 - rv) + 1, P[5], P[6], keep); else floorRing(p, x, 0, rr, SY, P[5], 1 - rv, half, 1.6); }
          if (FRONT) { jelly(p, x, -2, spr[i] || big, Math.min(v, 0.4), P, 1 - clamp((v - 0.28) / 0.12), d, 200); const du = clamp(v / 0.45); if (du < 1 && !d) puff(p, x, -2, 3 + 6 * du, U[4], U[6], (1 - du) * 0.6); }
        }
      };
      XS.forEach((x, i) => land(HITS[i], x, 15, i));
      // the big one
      const v = t - FINAL, fall = clamp((t - (FINAL - 0.24)) / 0.24);
      if (BACK && fall > 0 && v < 0.25) { const s = (v < 0 ? fall : 1 - v / 0.25) * 60; if (d) band(p, 0, -2, s * 0.9, SY, s * 0.6, U[1], U[2], null); else p.disc(0, -2, s, U[0], 0.4); }
      if (BACK && fall > 0 && v < 0.35) {
        const y = v < 0 ? -110 * (1 - ease.inQuad(fall)) : 0, sq = v < 0 ? 1.1 : 0.55 + 0.45 * clamp(v / 0.12);
        body(p, 0, y, 38, sq, P, Y, 1 - clamp((v - 0.15) / 0.2), d);
      }
      if (v >= 0) {
        const ps = (v < 0.05 ? v / 0.05 : 1) * (1 - ease.inQuad(clamp(v / 0.35)));
        if (BACK && ps > 0) { if (!d) p.glow(0, -60, 70, Y[4], 0.5 * ps); pow(p, 0, -72, 40 * (0.7 + 0.3 * ps), 10, v, Y[4], Y[6], 1, d); }
        if (BACK) cracks.forEach((c) => { const u = ease.outCubic(clamp(v / 0.22)), k = 1 - smooth(0.35, 0.7, v); if (k <= 0) return;
          let x = 0, y = 0; for (let s = 0; s < 5; s++) { const L = (c.L * u) / 5, nx = x + Math.cos(c.a) * L, ny = y + Math.sin(c.a) * L * SY + c.j[s] * 0.3 * u;
            if (d) capsule(p, x, y, nx, ny, 1.2, U[1], false, LINE); else { p.line(x, y, nx, ny, U[0], k); p.line(x, y + 1, nx, ny + 1, P[3], k * 0.5); } x = nx; y = ny; } });
        const rv = clamp(v / 0.55);
        if (rv < 1) { const rr = 40 + 140 * ease.outCubic(rv); if (d) band(p, 0, 0, rr, SY, 5 * (1 - rv) + 1, P[5], WHITE, keep); else { floorRing(p, 0, 0, rr, SY, WHITE, 1 - rv, half, 2); floorRing(p, 0, 0, rr * 0.9, SY, P[5], (1 - rv) * 0.8, half, 2); } }
        if (FRONT) {
          jelly(p, 0, -6, big, Math.min(v, 0.6), P, 1 - clamp((v - 0.45) / 0.15), d, 230);
          rocks.forEach((r) => { const u = Math.min(v, 0.6), x = r.x + Math.cos(r.a) * r.v * u, y = Math.sin(r.a) * r.v * u + 240 * u * u, k = 1 - clamp((v - 0.4) / 0.2);
            if (k <= 0 || y > 4) return; if (d) blob(p, x, y, r.s, U[4], 0, LINE); else { p.disc(x, y, r.s * 0.7, U[3], k); p.dot(x - 0.5, y - 0.5, U[5], k); } });
          const du = clamp(v / 0.6); if (du < 1 && !d) for (const sx of [-1, 1]) for (const q of [0.3, 0.7]) puff(p, sx * (30 + 90 * q * ease.outCubic(du)), -3, 4 + 8 * du, U[4], U[6], (1 - du) * 0.6);
        }
      }
    },
  };
}
