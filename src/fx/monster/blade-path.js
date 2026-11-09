// 잊힌 검로 (용사 학원 원정 마물 '유검의 잔영' mon_blade_2 — 자신 · 공격력 강화) — the sword remembers its old duel: jade afterimage blades
// trace three cuts around it (whole ellipse paths — far halves behind, near halves in front), a ring of old footwork marks lights on the floor,
// at 0.3 s the traces snap into the sword with a flash and two rising chevrons. (0, 0) is the caster's feet.
// part: back (the far halves, the floor ring's far half) | front (the near halves, the flash, chevrons) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { JADE, STEEL, RUST, floorRing } from "./_blade.js";
import { band, blob, star, chevron, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Forgotten sword path",
  desc: "Jade afterimage cuts trace around the floating sword and its old footwork lights on the floor, then snap into it with a flash and rising chevrons.",
  tags: ["monster", "buff", "arcane", "sword", "self", "one-shot"],
  size: [104, 112], origin: [52, 92], duration: 1.0, loop: false, fps: 30, bg: "ground",
  options: { palette: JADE, seed: 113, part: "all", d: false },
};

export const SET = 0.3;
const SY = 0.32, RR = 24, LEV = [-14, -30, -46];

export function create(o) {
  const J = fit(o.palette, 8), S = fit(STEEL, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const marks = Array.from({ length: 8 }, (_, i) => ({ a: (i / 8) * TAU + 0.2 }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.65, 0.94, t), op = ease.outCubic(clamp(t / 0.2));
      floorRing(p, 0, 0, RR * op, SY, J[4], end * 0.9, half, 1.2);
      marks.forEach((m, i) => { const far = Math.sin(m.a) <= 0; if (far ? !BACK : !FRONT) return; const k = op * end * (0.5 + 0.5 * Math.sin(t * 12 + i));
        const x = Math.cos(m.a) * RR, y = Math.sin(m.a) * RR * SY; if (d) { if (k > 0.2) blob(p, x, y, 1.3, J[5], 0, LINE); } else { p.dot(x, y, J[6], k); p.dot(x + 1, y, J[4], k * 0.6); } });
      // three traced cuts: a head chasing around an ellipse at three heights, tightening into the sword at SET
      const snap = ease.inCubic(clamp((t - (SET - 0.12)) / 0.12));
      LEV.forEach((ly, i) => {
        const u = clamp((t - i * 0.03) / SET); if (u <= 0 || t > SET + 0.08) return;
        const r = RR * 0.9 * (1 - snap), head = i * 2.1 + u * TAU * 1.2;
        for (let q = 0; q < 1.6; q += 0.06) { const a = head - q; const far = Math.sin(a) <= 0; if (far ? !BACK : !FRONT) continue;
          const x = Math.cos(a) * r, y = ly + Math.sin(a) * r * SY, k = (1 - q / 1.6) * (1 - snap * 0.5);
          if (d) { if (q < 0.5) blob(p, x, y, 2 - q * 2, J[5], 0, LINE); } else { p.dot(x, y, q < 0.2 ? WHITE : J[5], k); p.dot(x, y + 1, J[3], k * 0.6); } }
      });
      const v = t - SET; if (v < 0) return;
      if (FRONT && v < 0.14) { if (d) star(p, 0, -30, 12 * (1 - v / 0.14) + 3, J[6], 0.785); else { p.glow(0, -30, 20, J[5], 0.6 * (1 - v / 0.14)); p.line(0, -50, 0, -10, WHITE, 1 - v / 0.14); } }
      if (FRONT && v < 0.5) { const u = v / 0.5; for (const sx of [-1, 1]) { const x = sx * 18, y = -26 - 16 * u;
        if (d) chevron(p, x, y, 4, 1.6, J[5]); else { p.line(x - 3, y + 3, x, y, J[6], 1 - u); p.line(x, y, x + 3, y + 3, J[6], 1 - u); } } }
    },
  };
}
