// 안개 방패 (용사 학원 마물 '안개 창병' mon_sentry_2 — 자신 보호막) — fog gathers round the old armour: grey-teal wisps rise from a floor ring
// and close into a pale dome (a full oval round the body — far half behind, near half in front), at 0.35 s it sets with a cold flash and a few
// hex glints; frost motes drift. (0, 0) is its feet. part: back | front | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE, TAU } from "../../core/index.js";
import { ring, motes, fog, blob, band } from "./_d12kit.js";
import { MIST, RUST } from "./_sentry.js";

export const meta = {
  name: "Fog shield",
  desc: "Fog rises from a floor ring and closes into a pale dome round the old armour, setting with a cold flash and hex glints.",
  tags: ["monster", "buff", "shield", "self", "fog", "frost", "one-shot"],
  size: [136, 140], origin: [68, 116], duration: 1.1, loop: false, fps: 30, bg: "ground",
  options: { palette: MIST, seed: 1223, part: "all", d: false },
};

export const SET = 0.35;
const CY = -32;

export function create(o) {
  const P = fit(o.palette, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const ms = Array.from({ length: d ? 3 : 8 }, () => ({ x: R.range(-26, 26), s: R.range(1.2, 2.2), ph: R.next() }));
  const gl = Array.from({ length: d ? 3 : 5 }, () => ({ a: R.range(0, TAU), h: R.range(-0.8, 0.6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(0.85, 1.1, t), up = ease.outCubic(clamp(t / SET)), v = t - SET;
      if (k <= 0) return;
      ring(p, 0, -1, 30, P[4], P[6], k, half, d, 1.4);
      if (BACK && t < SET + 0.2) fog(p, 0, 0, 40, P[3], P[5], (1 - clamp(v / 0.2)) * 0.8, d);
      // the dome: an upright oval (rx 28, ry 40) round the body — far half (behind the body) on the back layer, near half in front
      const rx = 28, ry = 40 * up, oy = CY + 8;
      if (ry > 2) {
        if (d) { band(p, 0, oy, rx, ry / rx, 2.2, P[5], P[6], half === "back" ? (a) => Math.cos(a) < 0 : half === "front" ? (a) => Math.cos(a) >= 0 : null); }
        else for (let g = 0; g < TAU; g += 0.02) {
          const x = Math.cos(g) * rx, y = oy + Math.sin(g) * ry, near = Math.cos(g) >= 0;   // the right half reads as the front edge
          if ((near && !FRONT) || (!near && !BACK)) continue;
          p.dot(x, y, P[5], k * 0.9); if (Math.sin(g) < -0.2) p.dot(x * 0.96, y + 1, P[6], k * 0.5);
        }
        if (BACK && !d) p.ellipse(0, oy, rx - 1, ry - 1, P[4], 0.12 * k);
      }
      if (v >= 0 && v < 0.2) { const u = v / 0.2; if (!d) p.ellipse(0, oy, rx + 4 * u, ry + 4 * u, WHITE, (1 - u) * 0.35); }
      if (FRONT && v >= 0) gl.forEach((g, i) => { const s = clamp((v - i * 0.05) / 0.12) * (1 - smooth(0.4, 0.6, v)); if (s <= 0) return;
        const x = Math.cos(g.a) * rx * 0.8, y = oy + g.h * ry; if (d) blob(p, x, y, 2.4 * s, P[6], WHITE); else { p.glow(x, y, 4, P[6], 0.5 * s); p.dot(x, y, WHITE, s); } });
      if (FRONT) motes(p, 0, -4, ms, t, 50, P, k * smooth(0.1, 0.3, t), d);
    },
  };
}
