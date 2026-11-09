// 자세 교정 (용사 학원 원정 보스 훈련용 강철 인형 md_2 — 자신의 방어력) — the doll resets its joints: a steel cog turns on the floor round its feet,
// joint bolts click tight with steel glints at shoulders, hips and knees, three bracket plates rise up beside it and lock with a clank at 0.3 s
// (an oil-amber flash), and two up chevrons climb. Nothing sits over the body: plates stand at its sides.
// (0, 0) is the feet. part: back (cog far half · plates — under the unit) | front (cog near half · glints · chevrons) | all. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { STEEL, OIL, cog, floorRing, halfOf, inHalf, box, pop, shrink, band, blob, star, chevron, LINE } from "./_boss_a.js";

export const meta = {
  name: "Joint reset",
  desc: "A steel cog turns at the feet, joint bolts click tight with glints, three bracket plates rise beside the body and lock with an amber flash, two up chevrons climb.",
  tags: ["monster", "boss", "buff", "defense", "steel", "one-shot"],
  size: [150, 150], origin: [75, 128], duration: 1.15, loop: false, fps: 30, bg: "ground",
  options: { palette: STEEL, seed: 41, part: "all", chibi: false },
};

export const SET = 0.3;
const PLATES = [[-34, 0.0], [34, 0.06], [0, 0.12]];   // [x, delay] — the middle one stands behind
const JOINTS = [[-14, -66, 0.08], [14, -66, 0.12], [-9, -40, 0.16], [9, -40, 0.2], [-8, -18, 0.22], [8, -18, 0.26]];

export function create(o) {
  const C = fit(o.palette, 8), F = fit(OIL, 8), R = new Rng(o.seed), D = !!o.chibi;
  const BACK = o.part !== "front", FRONT = o.part !== "back", half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outBack(clamp(t / 0.2)), out = 1 - clamp((t - 0.85) / 0.3), lock = t >= SET ? 1 - clamp((t - SET) / 0.25) : 0;
      // the floor cog
      const r = 40 * inn;
      if (out > 0 && r > 2) {
        if (D) { band(p, 0, 0, r * (0.7 + 0.3 * out), 0.3, 3, C[4], C[5], keep); for (let i = 0; i < 10; i++) { const a = t * 2 + (i / 10) * TAU; if (!inHalf(half, a)) continue; blob(p, Math.cos(a) * (r + 3), Math.sin(a) * (r + 3) * 0.3, 1.8 * out, C[5], 0); } }
        else { cog(p, 0, 0, r, 0.3, t * 2.2, 14, C[5], C[3], out, half); if (lock > 0) floorRing(p, 0, 0, r + 6 * (1 - lock), 0.3, F[5], lock, half, 1.4); }
      }
      // bracket plates at the sides (behind the body)
      if (BACK) PLATES.forEach(([x, d], i) => {
        const u = ease.outBack(clamp((t - d) / 0.24)), y = -4 - 36 * u, k = out;
        if (u <= 0 || k <= 0) return;
        const hw = i === 2 ? 22 : 7, hh = i === 2 ? 30 : 20, yy = i === 2 ? -50 * u : y - 6;
        const hot = t >= SET && t < SET + 0.12;
        box(p, x, yy, hw * (D ? 1 : 0.95), hh, 0, (uu, vv) => (hot ? F[5] : D ? (uu < -0.4 ? C[6] : C[4]) : uu < -0.6 ? C[6] : vv < -0.7 ? C[5] : Math.abs(vv) < 0.08 ? C[2] : C[4]), D ? LINE : 0, D ? 1 : (i === 2 ? 0.45 : 0.85) * k, 0.3);
        if (!D) for (const vy of [-0.7, 0.7]) p.dot(x, yy + vy * hh, WHITE, k);
      });
      if (BACK && !D && lock > 0) p.glow(0, -40, 40, F[4], 0.25 * lock);
      if (!FRONT) return;
      // joint glints (click tight)
      JOINTS.forEach(([x, y, d], i) => {
        const g = 1 - clamp((t - d) / 0.16); if (t < d || g <= 0) return;
        if (D) star(p, x, y, 6 * pop(t, d, 0.05) * shrink(t, d + 0.05, d + 0.16), C[6], i);
        else { p.glow(x, y, 6, C[6], 0.5 * g); p.line(x - 4 * g, y, x + 4 * g, y, WHITE, g); p.line(x, y - 4 * g, x, y + 4 * g, WHITE, g); }
      });
      // lock flash and chevrons
      if (lock > 0) { if (D) star(p, 0, -48, 14 * pop(t, SET, 0.06) * shrink(t, SET + 0.06, SET + 0.24), F[5], 0); else { p.glow(0, -48, 18, F[5], 0.6 * lock); } }
      for (let i = 0; i < 2; i++) {
        const d = SET + 0.08 + i * 0.12, u = clamp((t - d) / 0.45); if (u <= 0 || u >= 1) continue;
        const x = i ? 26 : -26, y = -20 - 40 * ease.outCubic(u);
        if (D) chevron(p, x, y, 6 * shrink(t, d + 0.3, d + 0.45), 3, F[5]);
        else for (let w = 0; w < 2; w++) for (let dx = -6; dx <= 6; dx += 0.5) p.dot(x + dx, y - 6 + Math.abs(dx) + w, w ? F[4] : F[6], 1 - u);
      }
    },
  };
}
