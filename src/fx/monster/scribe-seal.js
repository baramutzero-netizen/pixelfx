// 이름의 봉인 (용사 학원 원정 마물 '묘실 기록관' mon_scribe_1 — 적 전체 · 공격력 약화 · 맞는 적마다) — the target's name is written down:
// a parchment strip unrolls above its head and ink letters write across it, then at 0.35 s a ring of ink letters wraps tight around the body
// (whole ellipse — far half behind, near half in front) and sinks to the feet, dripping. (0, 0) is the target's feet.
// part: back (the ring's far half, the floor stain) | front (the strip, the ring's near half, drips) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { INK, PARCH, glyph, blot, floorRing } from "./_scribe.js";
import { band, blob, star, chevron, LINE } from "../holy/_chibi.js";
import { shape } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Name seal",
  desc: "A parchment strip unrolls over the target and ink writes its name, then a ring of ink letters wraps around the body and sinks to its feet.",
  tags: ["monster", "debuff", "dark", "one-shot"],
  size: [96, 116], origin: [48, 92], duration: 1.2, loop: false, fps: 30, bg: "ground",
  options: { palette: INK, seed: 102, part: "all", d: false },
};

export const SET = 0.35;
const SY = 0.3, RR = 17;

export function create(o) {
  const I = fit(o.palette, 8), Pa = fit(PARCH, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const drips = Array.from({ length: d ? 2 : 5 }, () => ({ x: R.range(-14, 14), dl: R.range(0, 0.3), v: R.range(20, 40) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.9, 1.2, t);
      // the strip above the head, unrolling, letters written along it, burning away after SET
      if (FRONT) {
        const un = ease.outCubic(clamp(t / 0.18)), burn = smooth(SET + 0.05, SET + 0.4, t), y = -66, w = 26 * un;
        if (w > 2 && burn < 1) {
          const k = 1 - burn;
          if (d) { shape(p, [[-w, y - 4], [w, y - 4], [w, y + 4], [-w, y + 4]], Pa[5], LINE); }
          else for (let x = -w; x <= w; x += 0.5) for (let yy = -4; yy <= 4; yy += 0.5) { if ((x + 26) / 52 < burn * 1.1 && ((x * 7 + yy * 3) % 5) > 2) continue; p.dot(x, y + yy, Math.abs(yy) > 3.4 ? Pa[3] : Pa[5], k); }
          const nW = clamp((t - 0.08) / 0.24) * 5;
          for (let i = 0; i < Math.floor(nW); i++) glyph(p, -20 + i * 10, y, 5.5, 0, i, I[2], I[1], k, d);
        }
      }
      // the ring of letters: wraps at chest height, then sinks
      const v = t - SET;
      if (v >= -0.12) {
        const tighten = ease.outCubic(clamp((v + 0.12) / 0.14)), sink = ease.inQuad(clamp((v - 0.1) / 0.45)), r = RR + 14 * (1 - tighten), y = -26 + 24 * sink, k = end * (1 - smooth(0.55, 0.85, v));
        if (k > 0) {
          if (d) band(p, 0, y, r, SY, 2, I[3], I[5], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
          else floorRing(p, 0, y, r, SY, I[4], k, half, 1.4);
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 3, far = Math.sin(a) <= 0; if (far ? !BACK : !FRONT) continue;
            glyph(p, Math.cos(a) * r, y + Math.sin(a) * r * SY, 5, 0, i, far ? I[3] : I[6], I[2], k, d); }
        }
      }
      if (v >= 0) {
        if (FRONT && v < 0.1) { if (d) star(p, 0, -26, 9, I[5], 0); else p.glow(0, -26, 18, I[4], 0.6 * (1 - v / 0.1)); }
        if (BACK) { const u = clamp(v / 0.5); if (!d) floorRing(p, 0, 0, 6 + 16 * u, SY, I[2], 0.7 * (1 - smooth(0.5, 0.85, v)), "back", 3); }
        if (FRONT) drips.forEach((dr, i) => { const u = clamp((v - dr.dl) / 0.4); if (u <= 0 || u >= 1) return; blot(p, dr.x, -20 + dr.v * u, 1.4 * (1 - u * 0.5), I, 1 - u, d, i); });
        if (FRONT && v > 0.1 && v < 0.6) { const u = (v - 0.1) / 0.5; for (const sx of [-1, 1]) { const x = sx * 18, y = -40 + 14 * u;
          if (d) chevron(p, x, y, -4, 1.6, I[5]); else { p.line(x - 3, y - 3, x, y, I[5], 1 - u); p.line(x, y, x + 3, y - 3, I[5], 1 - u); } } }
      }
    },
  };
}
