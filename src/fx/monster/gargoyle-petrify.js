// 석화 피부 (용사 학원 원정 보스 종지기 석상 mg_2 — 아군 마물 전체 보호막) — stone creeps over a monster's skin: a ring of granite slabs grows up
// round its feet (the far ones behind it, the near ones low in front), a thin stone shell outline closes over the body as a whole ellipse,
// and at SET (0.35 s) the shell sets with a grey-bronze glint and fine cracks; dust trickles. The shell is only an outline — the body stays in view.
// (0, 0) is the feet. part: back (far slabs · shell far side · glow — under the unit) | front (near slabs · shell outline · glints) | all. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { STONE, BRONZE, rock, floorRing, inHalf, halfOf, puff, pop, shrink, star, blob, band, LINE } from "./_boss_a.js";

export const meta = {
  name: "Petrified skin",
  desc: "Granite slabs grow up round the feet, a thin stone shell outline closes over the body and sets with a glint and fine cracks.",
  tags: ["monster", "boss", "shield", "buff", "stone", "one-shot"],
  size: [130, 140], origin: [65, 120], duration: 1.2, loop: false, fps: 30, bg: "ground",
  options: { palette: STONE, seed: 121, part: "all", chibi: false },
};

export const SET = 0.35;

export function create(o) {
  const C = fit(o.palette, 8), B = fit(BRONZE, 8), R = new Rng(o.seed), D = !!o.chibi;
  const BACK = o.part !== "front", FRONT = o.part !== "back", half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  const slabs = Array.from({ length: D ? 8 : 14 }, (_, i) => ({ a: (i / (D ? 8 : 14)) * TAU + R.range(-0.15, 0.15), h: R.range(7, 13), w: R.range(3, 5), d: R.range(0, 0.15) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const out = 1 - clamp((t - 0.9) / 0.3), set = t >= SET ? 1 - clamp((t - SET) / 0.3) : 0, rr = 30;
      // granite slabs round the feet
      slabs.forEach((s, i) => {
        if (!inHalf(half, s.a)) return;
        const g = ease.outBack(clamp((t - s.d) / 0.22)) * out; if (g <= 0 || (D && g < 0.25)) return;
        const x = Math.cos(s.a) * rr, y = Math.sin(s.a) * rr * 0.3, h = s.h * g * (Math.sin(s.a) > 0 ? 0.6 : 1);
        if (D) p.shade(x - s.w - 2, y - h - 2, x + s.w + 2, y + 2, (px, py) => { const u = (px - x) / s.w, top = y - h + Math.abs(u) * 2; if (Math.abs(u) <= 1 && py >= top && py <= y) return u < -0.3 ? C[6] : C[4]; if (Math.abs(u) <= 1 + 1.2 / s.w && py >= top - 1.2 && py <= y + 1.2) return LINE; });
        else p.shade(x - s.w, y - h, x + s.w, y, (px, py, o) => { const u = (px - x) / s.w, top = y - h + Math.abs(u) * 2; if (Math.abs(u) > 1 || py < top) return; o.a = 1; return py - top < 1 ? C[6] : u < -0.4 ? C[5] : u > 0.5 ? C[2] : C[4]; });
      });
      // shell: a whole upright ellipse round the body (outline), far side behind, near side in front
      const sk = clamp((t - 0.1) / 0.25) * out, ry = 54 * ease.outCubic(clamp((t - 0.1) / 0.3)), rx = 30;
      if (sk > (D ? 0.3 : 0) && ry > 3) {
        if (BACK && !D) p.glow(0, -ry * 0.8, rx * 1.1, C[4], 0.12 * sk + 0.25 * set);
        for (let g = 0; g < TAU; g += 0.6 / ry) {
          const x = Math.cos(g) * rx, y = -ry + Math.sin(g) * ry;
          // the shell's side nearest us is its lower half on screen when seen from slightly above → keep the outline in front only (thin), soft fill behind
          if (FRONT) { if (D) { p.disc(x, y, 1.6, LINE, 1); } else p.dot(x, y, set > 0.3 ? WHITE : C[5], sk * 0.85); }
        }
        if (FRONT && D) for (let g = 0; g < TAU; g += 0.6 / ry) p.dot(Math.cos(g) * rx, -ry + Math.sin(g) * ry, set > 0.3 ? WHITE : C[5], 1);
        if (BACK && !D) p.shade(-rx, -2 * ry, rx, 0, (px, py, o) => { const dx = px / rx, dy = (py + ry) / ry; if (dx * dx + dy * dy > 1) return; o.a = 0.18 * sk; return C[4]; });
        // fine cracks at set
        if (FRONT && t >= SET) { const cu = clamp((t - SET) / 0.15); for (const [x0, y0, x1, y1] of [[-rx, -ry, -rx * 0.6, -ry * 1.3], [rx, -ry * 0.7, rx * 0.7, -ry * 0.4], [-rx * 0.5, -ry * 1.85, -rx * 0.2, -ry * 1.6]]) { if (D) continue; p.line(x0, y0, x0 + (x1 - x0) * cu, y0 + (y1 - y0) * cu, C[1], sk); } }
      }
      if (FRONT && set > 0) { for (const [x, y] of [[-24, -70], [22, -40], [-18, -24]]) { if (D) star(p, x, y, 7 * pop(t, SET, 0.05) * shrink(t, SET + 0.05, SET + 0.28), B[5], 0.4); else { p.glow(x, y, 6, B[5], 0.6 * set); p.line(x - 4, y, x + 4, y, WHITE, set); p.line(x, y - 4, x, y + 4, WHITE, set); } } }
      if (!D && BACK) { const dv = clamp((t - SET) / 0.6); if (dv > 0 && dv < 1) for (let i = 0; i < 3; i++) puff(p, -20 + i * 20, -2, 4 + 4 * dv, C[3], C[5], 0.4 * (1 - dv), i); }
    },
  };
}
