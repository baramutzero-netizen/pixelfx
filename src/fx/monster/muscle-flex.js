// 근육 자랑 (용사 학원 희귀 마물 '그뉵이용' mm_1 — 자신 공격력 강화) — the dragon slime flexes: a pink aura swells round it, and at 0.3 s
// the flex lands — three pink rings pop up its body one after another, yellow gleam stars wink at its shoulders, puffs of steam blow off
// its head and two chevrons climb at its sides. (0, 0) is the body's feet; the body is about 90 px wide.
// part: back (the aura, the rings' far halves — under the body) | front (near halves, gleams, steam, chevrons) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { PINK, YEL, floorRing, puff } from "./_muscle.js";
import { band, star, blob, chevron, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Muscle flex",
  desc: "A pink aura swells round the dragon slime and the flex lands: rings pop up its body, gleam stars wink at its shoulders, steam blows off, chevrons climb.",
  tags: ["monster", "buff", "aura", "comic", "one-shot"],
  size: [150, 124], origin: [75, 100], duration: 1.25, loop: false, fps: 30, bg: "ground",
  options: { palette: PINK, seed: 92, part: "all", d: false },
};

export const SET = 0.3;
const RX = 46, SY = 0.3;

export function create(o) {
  const P = fit(o.palette, 8), Y = fit(YEL, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const steam = Array.from({ length: d ? 2 : 4 }, (_, i) => ({ x: (i - 1.5) * 10 + R.range(-2, 2), d: SET + i * 0.06 }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.95, 1.25, t), sw = ease.outCubic(clamp(t / SET)), set = t >= SET ? 1 - clamp((t - SET) / 0.2) : 0;
      // the aura behind the body (a full oval — behind, so it never hides the body)
      if (BACK) {
        const rx = 44 + 4 * sw + 6 * set, ry = 34 + 3 * sw + 5 * set, cy = -30, k = sw * end;
        if (d) { if (k > 0.05) band(p, 0, cy, rx * (0.6 + 0.4 * k), ry / rx, 3 + 2 * set, P[4], P[5], null); }
        else { p.glow(0, cy, 50, P[3], 0.25 * k + 0.3 * set); for (let a = 0; a < TAU; a += 0.5 / ry) p.dot(Math.cos(a) * rx, cy + Math.sin(a) * ry + Math.sin(a * 6 + t * 18) * 1.2, (a * 4 + t * 10) % 3 < 1 ? P[6] : P[4], k * 0.8); }
      }
      // three rings popping up the body
      [0, 0.1, 0.2].forEach((dl, i) => { const u = clamp((t - SET - dl) / 0.4); if (u <= 0 || u >= 1) return; const y = -6 - 46 * ease.outCubic(u), r = RX * (0.9 - 0.25 * u);
        if (d) band(p, 0, y, r, SY, 3 * (1 - u) + 1, i % 2 ? P[5] : P[4], P[6], keep);
        else floorRing(p, 0, y, r, SY, i % 2 ? P[5] : P[6], 1 - u, half, 1.5); });
      if (FRONT) {
        for (const [x, y, dl] of [[-30, -46, 0], [32, -42, 0.07], [6, -58, 0.14]]) { const u = clamp((t - SET - dl) / 0.35); if (u <= 0 || u >= 1) continue; const s = 8 * Math.sin(Math.PI * u);
          if (d) star(p, x, y, s + 1, Y[5], 0); else { p.glow(x, y, 10, Y[4], 0.7 * Math.sin(Math.PI * u)); p.line(x - s, y, x + s, y, WHITE, 1); p.line(x, y - s, x, y + s, WHITE, 1); p.line(x - s * 0.4, y - s * 0.4, x + s * 0.4, y + s * 0.4, Y[6], 1); } }
        steam.forEach((s) => { const u = clamp((t - s.d) / 0.6); if (u <= 0 || u >= 1) return; const x = s.x * (1 + u), y = -60 - 30 * u;
          if (d) blob(p, x, y, 3.5 * (1 - u) + 1, P[6], 0, LINE); else puff(p, x, y, 2 + 4 * u, P[6], WHITE, (1 - u) * 0.8); });
        for (const [x, dl] of [[-52, 0.38], [52, 0.46]]) { const u = clamp((t - dl) / 0.5); if (u <= 0 || u >= 1) continue; const y = -14 - 34 * ease.outCubic(u), k = 1 - smooth(0.6, 1, u);
          if (d) chevron(p, x, y, 5, 3, P[5]); else for (let q = 0; q < 3; q++) { p.line(x - 5, y + 5 + q * 0.6, x, y + q * 0.6, P[5], k); p.line(x, y + q * 0.6, x + 5, y + 5 + q * 0.6, P[5], k); } }
      }
    },
  };
}
