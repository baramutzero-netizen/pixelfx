// 무덤 인장 (용사 학원 원정 보스 '무덤의 수호 기사' mk_2 — 적 전체 · 맞는 적마다) — a grave seal is traced in gold on the floor under the
// target, charges with ghost light, and at 0.35 s judges: a column of pale gold light bursts up through the body, the seal flares and breaks
// into motes, a shock ring runs out over the floor. (0, 0) is the target's feet.
// part: back (the seal's far half, the column — under the body) | front (the near half, the ring's near half, motes) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { GOLD, GHOST, seal, floorRing } from "./_guardian.js";
import { band, blob, star, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Grave seal",
  desc: "A gold grave seal is traced under the target, charges with ghost light and bursts: a column of pale gold light, the seal breaking into motes, a shock ring.",
  tags: ["monster", "boss", "attack", "holy", "seal", "one-shot"],
  size: [96, 112], origin: [48, 96], duration: 1.0, loop: false, fps: 30, bg: "ground",
  options: { palette: GOLD, seed: 83, part: "all", d: false },
};

export const HIT = 0.35;
const R0 = 24, SY = 0.32;

export function create(o) {
  const G = fit(o.palette, 8), H = fit(GHOST, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const motes = Array.from({ length: d ? 3 : 10 }, () => ({ a: R.range(0, TAU), r: R.range(4, 22), v: R.range(30, 60), g: R.chance(0.6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const tr = ease.outCubic(clamp(t / 0.25)), v = t - HIT, end = 1 - smooth(0.7, 1.0, t), brk = v > 0 ? 1 - clamp(v / 0.3) : 1;
      // the seal: traced on, charging (ghost glow), then breaking away after the hit
      if (brk > 0) {
        seal(p, 0, 0, R0 * tr, SY, t * 1.5, G, brk, half, d, 6);
        if (!d && BACK && v < 0) p.glow(0, -2, R0, H[3], 0.4 * clamp(t / HIT));
      }
      if (v < 0) return;
      // the column of light up through the body
      const col = 1 - clamp(v / 0.4);
      if (BACK && col > 0) {
        const w = 9 * (0.4 + 0.6 * col) * (v < 0.05 ? v / 0.05 : 1), top = -86;
        if (d) { band(p, 0, 0, w + 2, SY, 2.5, G[5], WHITE, (a) => Math.sin(a) <= 0); for (let y = -4; y > top; y -= 9) blob(p, Math.sin(y * 0.3) * 1.5, y, w * 0.55, y % 18 ? G[5] : H[5], WHITE, LINE); }
        else {
          p.shade(-w - 1, top, w + 1, 0, (px, py) => { const u = Math.abs(px) / w; if (u > 1) return; return u < 0.35 ? WHITE : u < 0.7 ? G[6] : G[4]; });
          p.glow(0, -40, 40, G[4], 0.5 * col); p.glow(0, top + 4, 14, H[5], 0.6 * col);
        }
      }
      // the shock ring, motes rising
      const rv = clamp(v / 0.45);
      if (rv < 1) { if (d) band(p, 0, 0, R0 + 22 * ease.outCubic(rv), SY, 3 * (1 - rv) + 1, G[5], G[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
        else floorRing(p, 0, 0, R0 + 22 * ease.outCubic(rv), SY, G[5], 1 - rv, half, 1.6); }
      if (FRONT) motes.forEach((m, i) => { const u = clamp((v - i * 0.015) / 0.55); if (u <= 0 || u >= 1) return;
        const x = Math.cos(m.a) * m.r * (1 - u * 0.4), y = Math.sin(m.a) * m.r * SY - m.v * u;
        if (d) star(p, x, y, 3.5 * (1 - u) + 1.5, m.g ? G[5] : H[5], 0); else { p.dot(x, y, m.g ? G[6] : H[6], (1 - u) * end); p.dot(x, y + 1, m.g ? G[4] : H[4], (1 - u) * 0.6); } });
      if (FRONT && v < 0.1) { if (d) star(p, 0, -20, 10, G[6], 0); else { p.glow(0, -20, 18, WHITE, 0.6 * (1 - v / 0.1)); } }
    },
  };
}
