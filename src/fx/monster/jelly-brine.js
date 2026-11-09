// 끈적한 염수 (용사 학원 원정 마물 '심해 염수해파리' mon_jelly_2 — 적 하나 · 둔화) — a glob of sticky deep brine drops onto the target's head and splats
// at 0.3 s; strings of goo run down the body and a sticky puddle spreads at its feet (far half behind it, near half in front), two dull chevrons sink.
// (0, 0) is the target's feet. part: back | front | all. o.d chunky.
import { Rng, fit, clamp, ease, TAU } from "../../core/index.js";
import { spray, floorRing, band, chevs, blob, LINE, fade, popIn } from "./_bellcrab.js";
import { TOX, BIO } from "./_jelly.js";

export const meta = {
  name: "Sticky brine",
  desc: "A glob of sticky brine splats on the head, goo runs down the body, a sticky puddle spreads at the feet and dull chevrons sink.",
  tags: ["monster", "debuff", "slow", "water", "one-shot"],
  size: [116, 124], origin: [58, 106], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { palette: BIO, seed: 343, part: "all", d: false },
};
export const SET = 0.3;
const HY = -54, SY = 0.32;

export function create(o) {
  const B = fit(o.palette, 8), T = fit(TOX, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const sp = Array.from({ length: d ? 4 : 10 }, () => ({ a: -Math.PI / 2 + R.range(-1.5, 1.5), v: R.range(25, 50), r: R.range(1.3, 2.3) }));
  const runs = Array.from({ length: d ? 3 : 5 }, (_, i) => ({ x: -12 + i * (24 / ((d ? 3 : 5) - 1)) + R.range(-2, 2), sp: R.range(0.7, 1.2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - SET, k = fade(t, 0.85, 1.2); if (k <= 0) return;
      if (v < 0 && FRONT) { const u = ease.inQuad(clamp(t / SET)), y = -86 + (HY + 86) * u; if (d) blob(p, 0, y, 6, B[3], B[5], LINE); else { p.disc(0, y, 6, B[3], 1); p.disc(-2, y - 2, 3, B[4], 1); p.dot(-3, y - 3, B[6], 1); p.line(0, y - 6, 0, y - 14, B[3], 0.5); } }
      if (v < 0) return;
      if (FRONT) { const s = popIn(v, 0.08) * fade(v, 0.2, 0.4); if (s > 0) { if (d) blob(p, 0, HY, 9 * s, B[3], B[5], LINE); else { p.ellipse(0, HY, 11 * s, 5 * s, B[3], 1); p.ellipse(0, HY - 1, 8 * s, 3 * s, B[4], 1); } }
        spray(p, 0, HY, sp, Math.min(v, 0.4), B[4], B[3], fade(v, 0.28, 0.42), d, 140);
        runs.forEach((r) => { const w = clamp((v - 0.05) / (0.5 * r.sp)); if (w <= 0) return; const y = HY + 4 + 40 * w * r.sp, kk = k * fade(v, 0.6, 0.85); if (d) { if (kk > 0.3) blob(p, r.x, Math.min(y, -4), 1.8 * kk, B[3], 0, LINE); } else { p.line(r.x, HY + 3, r.x, Math.min(y, -4), B[3], 0.65 * kk); p.disc(r.x, Math.min(y, -4), 1.4, B[4], kk); } }); }
      // the puddle
      const pu = ease.outCubic(clamp((v - 0.15) / 0.35)) * k; if (pu > 0) { if (d) band(p, 0, 0, 22 * pu, SY, 5, B[2], B[3], keep); else { for (let r = 2; r < 22 * pu; r += 1.5) floorRing(p, 0, 0, r, SY, r > 22 * pu - 3 ? B[4] : B[2], 0.7 * k, half, 1.2); } }
      if (FRONT) { const cu = clamp((v - 0.1) / 0.55); if (cu > 0 && cu < 1) chevs(p, 20, HY + 10 + 18 * ease.outCubic(cu), 2, 1, 5, 7, B[3], T[3], 1 - cu, d); }
    },
  };
}
