// 망자의 맹세 (용사 학원 원정 보스 '무덤의 수호 기사' mk_1 — 자신 공격력 강화) — the dead knight renews its oath: a gold grave seal turns
// open on the floor round it, ghost-blue spirit flames kindle along the seal, a great spectral sword rises behind it and at 0.35 s the oath
// takes — a gold flash down the ghost blade, the flames leap and two chevrons climb at its sides. (0, 0) is the body's feet; the body is about 90 px wide.
// part: back (the seal's far half, the flames behind, the ghost sword — under the body) | front (the near half, flames in front, chevrons) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { GOLD, GHOST, IRON, greatsword, seal, wisp } from "./_guardian.js";
import { chevron, star, blob, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Oath of the dead",
  desc: "A gold grave seal turns open round the knight, spirit flames kindle along it, a spectral sword rises behind, and the oath takes with a gold flash and climbing chevrons.",
  tags: ["monster", "boss", "buff", "holy", "spirit", "one-shot"],
  size: [150, 128], origin: [75, 108], duration: 1.35, loop: false, fps: 30, bg: "ground",
  options: { palette: GHOST, seed: 82, part: "all", d: false },
};

export const SET = 0.35;
const RX = 50, SY = 0.3;

export function create(o) {
  const H = fit(o.palette, 8), G = fit(GOLD, 8), I = fit(IRON, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const N = d ? 6 : 10;
  const flames = Array.from({ length: N }, (_, i) => ({ a: (i / N) * TAU + 0.3, d: 0.08 + (i % 5) * 0.04, h: R.range(10, 16), f: R.range(0, TAU) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(1.0, 1.35, t), op = ease.outCubic(clamp(t / 0.28)), set = t >= SET ? 1 - clamp((t - SET) / 0.25) : 0;
      seal(p, 0, 0, RX * op, SY, t * 0.8, G, end, half, d, 10);
      if (set > 0 && !d) seal(p, 0, 0, RX * op + 3, SY, t * 0.8, [G[0], G[1], G[2], WHITE, WHITE, WHITE, WHITE, WHITE], set * end, half, false, 0);
      // the ghost sword rising behind the body, point down
      if (BACK) {
        const rs = ease.outBack(clamp((t - 0.06) / 0.3)), k = clamp((t - 0.06) / 0.12) * end;
        if (k > 0) {
          const y = -80 + 26 * (1 - rs);
          if (!d) p.glow(0, y + 36, 30, H[3], (0.25 + 0.5 * set) * k);
          greatsword(p, 0, y, Math.PI / 2, 66, 5, I, G, k * 0.85, d, set > 0.2 && !d ? [H[0], H[1], H[2], H[3], H[6], H[6], WHITE, WHITE] : H);
        }
      }
      // spirit flames along the seal — far ones behind, near ones in front
      flames.filter((f) => !half || (half === "back" ? Math.sin(f.a) <= 0 : Math.sin(f.a) > 0)).sort((a, b) => Math.sin(a.a) - Math.sin(b.a)).forEach((f) => {
        const u = clamp((t - f.d) / 0.15); if (u <= 0) return;
        wisp(p, Math.cos(f.a) * RX * op, Math.sin(f.a) * RX * op * SY, f.h * ease.outBack(u) * (1 + 0.5 * set) * end, f.f + t * 14, H, end, d);
      });
      if (FRONT) {
        if (set > 0) { if (d) star(p, 0, -44, 9 * set + 3, G[5], 0); else { p.glow(0, -44, 18, G[4], 0.7 * set); p.line(-7 * set, -44, 7 * set, -44, WHITE, set); p.line(0, -51 * 1, 0, -37, WHITE, set); } }
        for (const [x, dl] of [[-54, 0.4], [54, 0.48]]) { const u = clamp((t - dl) / 0.5); if (u <= 0 || u >= 1) continue; const y = -14 - 34 * ease.outCubic(u), k = 1 - smooth(0.6, 1, u);
          if (d) chevron(p, x, y, 5, 3, G[5]); else for (let q = 0; q < 3; q++) { p.line(x - 5, y + 5 + q * 0.6, x, y + q * 0.6, G[5], k); p.line(x, y + q * 0.6, x + 5, y + 5 + q * 0.6, G[5], k); } }
      }
    },
  };
}
