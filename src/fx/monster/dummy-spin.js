// 회전 타격 (용사 학원 원정 보스 훈련용 강철 인형 md_1) — the iron doll spreads its arms and spins on the spot: three tilted steel whirl rings
// wind round its body at waist and chest height (whole ellipses — the far halves behind it, the near halves in front), two wooden blade tips
// orbit on them trailing motion streaks, oil sparks spray off and at the turn's peak (0.32 s) a floor shock ring rolls out toward the foes.
// (0, 0) is the doll's feet. part: back (far halves · floor shock far half — under the unit) | front (near halves · sparks) | all. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { STEEL, OIL, WOOD, floorRing, inHalf, halfOf, pop, shrink, band, blob, capsule, LINE } from "./_boss_a.js";

export const meta = {
  name: "Spinning strike",
  desc: "Three tilted steel whirl rings wind round the doll's body as it spins, two wooden blade tips orbit them trailing streaks, oil sparks spray, and a floor shock ring rolls out at the peak.",
  tags: ["monster", "boss", "melee", "spin", "area", "steel", "one-shot"],
  size: [190, 164], origin: [95, 132], duration: 0.95, loop: false, fps: 30, bg: "ground",
  options: { palette: STEEL, seed: 21, part: "all", chibi: false },
};

export const PEAK = 0.32;
const RINGS = [[-30, 34, 0.3], [-46, 30, 0.34], [-60, 22, 0.38]];   // [height, radius, squash]

export function create(o) {
  const C = fit(o.palette, 8), F = fit(OIL, 8), Wd = fit(WOOD, 8), R = new Rng(o.seed), D = !!o.chibi;
  const BACK = o.part !== "front", FRONT = o.part !== "back", half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  const sparks = Array.from({ length: D ? 5 : 14 }, () => ({ a0: R.range(0, TAU), h: R.pick([-30, -46]), v: R.range(60, 110), t0: R.range(0.1, 0.5), c: R.chance(0.5) ? F[5] : F[4] }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outBack(clamp(t / 0.16)), out = 1 - clamp((t - 0.62) / 0.3), spin = t * 22 * (1 - clamp((t - 0.6) / 0.4) * 0.6);
      RINGS.forEach(([h, r0, sy], i) => {
        const r = r0 * inn * (0.9 + 0.1 * Math.sin(t * 9 + i)), k = out;
        if (r < 2 || k <= 0) return;
        if (D) { if (k > 0.05) band(p, 0, h, r * (0.6 + 0.4 * k), sy, 2.6 * k + 0.8, C[5], C[6], keep); }
        else {
          floorRing(p, 0, h, r, sy, C[4], 0.7 * k, half, 1.2);
          // motion streaks — bright arcs chasing round
          for (let j = 0; j < 3; j++) {
            const a0 = spin + (j / 3) * TAU + i;
            for (let a = a0 - 1.1; a <= a0; a += 0.04) { if (!inHalf(half, a)) continue; const u = (a - a0 + 1.1) / 1.1; p.dot(Math.cos(a) * r, h + Math.sin(a) * r * sy, u > 0.85 ? WHITE : u > 0.5 ? C[6] : C[5], k * u); }
          }
        }
      });
      // two wooden blade tips orbiting on the middle ring
      for (let j = 0; j < 2; j++) {
        const a = spin + j * Math.PI, s = Math.sin(a); if (!inHalf(half, a)) continue;
        const r = 30 * inn, x = Math.cos(a) * r, y = -46 + s * r * 0.34, x2 = Math.cos(a) * (r + 12), y2 = -46 + s * (r + 12) * 0.34;
        if (out <= 0) continue;
        if (D) capsule(p, x, y, x2, y2, 2.2 * out, Wd[4]);
        else { p.beam(x, y, x2, y2, 2.4, Wd[3], out); p.line(x, y, x2, y2, Wd[5], out); }
      }
      // floor shock ring at the peak
      const sv = clamp((t - PEAK) / 0.5);
      if (sv > 0 && sv < 1) {
        const r = 20 + 66 * ease.outCubic(sv);
        if (D) band(p, 0, 0, r, 0.3, 3 * (1 - sv) + 0.8, C[5], C[6], keep);
        else { floorRing(p, 0, 0, r, 0.3, C[6], 1 - sv, half, 1.6); floorRing(p, 0, 0, r - 4, 0.3, F[4], 0.6 * (1 - sv), half); }
      }
      if (BACK && !D) p.glow(0, -40, 34, C[4], 0.12 * out);
      // oil sparks thrown off the rings (front)
      if (FRONT) sparks.forEach((q) => {
        const u = (t - q.t0) / 0.35; if (u <= 0 || u >= 1) return;
        const a = q.a0 + spin * 0.2, x = Math.cos(a) * (30 + q.v * u * 0.35), y = q.h + Math.sin(a) * 10 + 60 * u * u;
        if (D) { if (u < 0.7) blob(p, x, y, 1.6 * (1 - u) + 0.6, q.c, WHITE); }
        else { p.dot(x, y, q.c, 1 - u); p.dot(x - Math.cos(a) * 2, y, q.c, 0.5 * (1 - u)); }
      });
    },
  };
}
