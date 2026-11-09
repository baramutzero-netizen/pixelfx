// 해저 압력 (용사 학원 원정 마물 '침몰한 잠수병' mon_diver_2 — 전열 둔화) — the weight of the deep closes on the target: three dark-blue water rings
// sink round the body from above and squeeze in (a full ring each — far half behind, near half in front) and lock at 0.3 s; bubbles squeeze out,
// two down arrows press. (0, 0) is the target's feet. part: back | front | all. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { floorRing, band, bubbles, chevs, flash, fade, popIn } from "./_bellcrab.js";
import { RUSTB, DEEPW } from "./_diver.js";

export const meta = {
  name: "Abyssal pressure",
  desc: "Three dark-blue water rings sink round the body and squeeze in, bubbles squeeze out and two down arrows press.",
  tags: ["monster", "debuff", "slow", "water", "one-shot"],
  size: [116, 124], origin: [58, 106], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: DEEPW, seed: 353, part: "all", d: false },
};
export const SET = 0.3;
const RX = 26;

export function create(o) {
  const W = fit(o.palette, 8), R0 = fit(RUSTB, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const bb = Array.from({ length: d ? 4 : 10 }, () => ({ x: R.range(-14, 14), t0: SET + R.range(0, 0.4), v: R.range(60, 100), r: R.range(1.3, 2.4), w: R.range(0, 6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = fade(t, 0.75, 1.1), v = t - SET; if (k <= 0) return; const z = d ? k : 1;
      [[-12, 0], [-30, 0.05], [-48, 0.1]].forEach(([hy, dl], i) => {
        const u = ease.inOutQuad(clamp((t - dl) / SET)), y = hy - 30 * (1 - u), r = RX * (1.5 - 0.5 * u) * (v > 0 ? 1 - 0.06 * Math.sin(v * 18) * fade(v, 0, 0.3) : 1), kk = u * k;
        if (kk <= 0) return;
        if (d) band(p, 0, y, r * z, 0.3, 3, W[3], W[5], keep); else { floorRing(p, 0, y, r, 0.3, W[5], kk, half, 2); floorRing(p, 0, y + 1, r, 0.3, W[2], kk * 0.7, half, 1.2); }
      });
      if (v < 0) return;
      flash(p, 0, -28, 22, W[5], 0.4 * fade(v, 0, 0.2), d);
      if (FRONT) { if (!d || k > 0.3) bubbles(p, 0, -20, bb, t, W[4], W[6], k, d, 0.45); const cu = clamp((v - 0.04) / 0.5); if (cu > 0 && cu < 1) chevs(p, 22, -62 + 18 * ease.outCubic(cu), 2, 1, 5, 7, W[4], R0[4], 1 - cu, d); }
    },
  };
}
