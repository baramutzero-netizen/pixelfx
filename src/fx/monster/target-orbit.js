// 궤도 변경 (용사 학원 마물 '마력 표적구' mon_target_2 — 자신 속도 강화) — the target changes orbit: two tilted violet orbit rings spin up round
// its body ever faster, a red / white blip races along each, at 0.3 s they flash and widen; speed streaks, two chevrons rise. (0, 0) is its feet.
// part: back (far halves of the orbits) | front (near halves, blips, chevrons) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE, TAU } from "../../core/index.js";
import { chev, streaks, blob, ring } from "./_d12kit.js";
import { MANA, RED } from "./_target.js";

export const meta = {
  name: "Orbit shift",
  desc: "Two tilted violet orbit rings spin up round the target ever faster with red blips racing round them, flash and widen; speed streaks, chevrons.",
  tags: ["monster", "buff", "speed", "self", "arcane", "one-shot"],
  size: [136, 128], origin: [68, 104], duration: 1.0, loop: false, fps: 30, bg: "ground",
  options: { palette: MANA, seed: 1213, part: "all", d: false },
};

export const SET = 0.3;
const CY = -30;

export function create(o) {
  const P = fit(o.palette, 8), Rd = fit(RED, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const st = Array.from({ length: d ? 3 : 6 }, () => ({ x: R.range(0, 30), y: R.range(-48, -8), l: R.range(10, 18), ph: R.next() }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(0.75, 1.0, t), grow = ease.outBack(clamp(t / 0.22)), wid = 1 + 0.25 * ease.outCubic(clamp((t - SET) / 0.3)), sp = 6 + 16 * clamp(t / SET);
      if (k <= 0) return;
      [[0.6, 0], [-0.6, 1.4]].forEach(([tilt, ph], j) => {
        const rx = 26 * grow * wid, ry = 9 * grow * wid, c = Math.cos(tilt), s = Math.sin(tilt), ang = t * sp + ph;
        for (let g = 0; g < TAU; g += d ? 0.32 : 0.06) {
          const near = Math.sin(g) > 0; if ((near && !FRONT) || (!near && !BACK)) continue;
          const ex = Math.cos(g) * rx, ey = Math.sin(g) * ry, x = ex * c - ey * s, y = CY + ex * s + ey * c;
          if (d) blob(p, x, y, 1.6, j ? P[4] : P[5], 0); else p.dot(x, y, j ? P[4] : P[5], k * (near ? 1 : 0.6));
        }
        const bx = Math.cos(ang) * rx, by = Math.sin(ang) * ry, near = Math.sin(ang) > 0;
        if ((near && FRONT) || (!near && BACK)) { const x = bx * c - by * s, y = CY + bx * s + by * c; if (d) blob(p, x, y, 3, Rd[4], WHITE); else { p.glow(x, y, 5, Rd[4], 0.5 * k); p.disc(x, y, 2, Rd[5], k); p.dot(x, y, WHITE, k); } }
      });
      if (t > SET && t < SET + 0.2) { const u = (t - SET) / 0.2; ring(p, 0, -1, 24 + 14 * u, P[5], WHITE, 1 - u, half, d, 1.2); }
      if (FRONT) { streaks(p, 22, 0, st, t, P[5], k * 0.8 * smooth(0.1, 0.3, t), d); for (const sx of [-1, 1]) { const u = clamp((t - SET) / 0.5); if (u > 0 && u < 1) chev(p, sx * 26, -30 - 22 * u, 5, 1, Rd[5], 1 - u, d); } }
    },
  };
}
