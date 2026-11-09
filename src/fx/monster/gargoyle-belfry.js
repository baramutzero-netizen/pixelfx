// 붕괴의 타종 (용사 학원 원정 보스 종지기 석상 mg_u — 필살기 · 적 전체) — the bell tower falls once more: a huge cracked bronze bell sinks down
// over the foe line, tolling ever faster (HITS — each toll a bronze flash at its lip and a bronze shock ring rolling over the floor, stones dropping from above),
// then at FINAL it crashes to the ground behind them — cracks race out, a ring of dust bursts up and the broken masonry tumbles.
// 240 px is the line of five (the host sizes it). (0, 0) is the middle of the line at the feet.
// part: back (the bell · shock rings' far halves · cracks · dust — under the units) | front (near halves · falling stones · flashes) | all. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { BRONZE, STONE, VERD, bell, rock, puff, cracks, crackTo, floorRing, inHalf, halfOf, burst, pop, shrink, star, blob, band, LINE } from "./_boss_a.js";

export const meta = {
  name: "Toll of collapse",
  desc: "A huge cracked bronze bell sinks over the foe line tolling ever faster — bronze flashes, floor shock rings, falling stones — then crashes down: cracks race out, dust bursts up, masonry tumbles.",
  tags: ["monster", "boss", "ultimate", "area", "bell", "stone", "multi-hit", "one-shot"],
  size: [350, 244], origin: [175, 192], duration: 3.0, loop: false, fps: 30, bg: "ground",
  options: { palette: BRONZE, seed: 131, part: "all", chibi: false },
};

const acc = (n, from, to, r) => { const g = (to - from) * (1 - r) / (1 - Math.pow(r, n - 1)); return Array.from({ length: n }, (_, i) => from + g * (1 - Math.pow(r, i)) / (1 - r)); };
export const HITS = acc(5, 0.7, 1.9, 0.8).map((x) => Math.round(x * 1000) / 1000);
export const FINAL = 2.25;
const SY = 0.26, BS = 56;

export function create(o) {
  const B = fit(o.palette, 8), C = fit(STONE, 8), G = fit(VERD, 8), R = new Rng(o.seed), D = !!o.chibi;
  const BACK = o.part !== "front", FRONT = o.part !== "back", half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  const stones = Array.from({ length: D ? 8 : 18 }, () => ({ x: R.range(-130, 130), d: R.range(0.6, 2.1), r: R.range(2, 4.2), a: R.range(0, TAU), z: R.chance(0.5) }));
  const cr = cracks(R, 0, 0, D ? 5 : 9, 120, SY);
  const debris = Array.from({ length: D ? 6 : 14 }, () => ({ x: R.range(-60, 60), a: R.range(-2.8, -0.3), v: R.range(60, 140), r: R.range(2.4, 5) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const out = 1 - clamp((t - 2.6) / 0.4);
      const toll = HITS.reduce((a, b) => Math.max(a, t >= b ? 1 - clamp((t - b) / 0.18) : 0), 0);
      // the bell: sinks from high over 0..1.9, then falls at FINAL
      const sink = ease.outCubic(clamp(t / 0.6)), fall = ease.inCubic(clamp((t - FINAL + 0.14) / 0.14));
      const crown = -136 + 14 * sink + 10 * clamp(t / 1.9) + fall * 56;
      const swing = t < FINAL - 0.14 ? 0.1 * Math.sin(t * 5) * (0.4 + toll) : 0;
      if (BACK && out > 0) {
        const k = clamp(t / 0.3) * (t > FINAL + 0.3 ? 1 - clamp((t - FINAL - 0.3) / 0.35) : 1);
        if (k > 0) {
          if (!D) p.glow(0, crown + BS * 0.7, BS * 1.2, B[4], (0.12 + 0.35 * toll) * k);
          bell(p, 0, crown, BS * (1 + 0.04 * toll), swing, toll > 0.5 ? [B[0], B[1], B[3], B[5], B[6], B[7], B[7], B[7]] : B, D ? LINE : 0, D ? 1 : k);
          if (!D) [[-10, 16, -14, 30], [-14, 30, -8, 42], [12, 22, 18, 36]].forEach(([a, b2, c2, d2]) => p.line(a, crown + b2, c2, crown + d2, B[1], k));
          if (D) [[-10, 16, -14, 30], [12, 22, 18, 36]].forEach(([a, b2, c2, d2]) => p.line(a, crown + b2, c2, crown + d2, LINE, 1));
        }
      }
      // each toll: a flash at the lip and a bronze shock ring over the floor
      HITS.forEach((b, i) => {
        const lip = crown + BS;
        if (FRONT && t >= b && t < b + 0.18) { if (D) star(p, 0, Math.min(lip, -20), 14 * pop(t, b, 0.05) * shrink(t, b + 0.05, b + 0.18), B[5], i * 0.5); else burst(p, 0, Math.min(lip, -20), 14 * toll, WHITE, B[5], toll, i * 0.5); }
        const v = clamp((t - b) / 0.6); if (v <= 0 || v >= 1) return;
        const r = 18 + 120 * ease.outCubic(v);
        if (D) band(p, 0, 0, r, SY, 3.4 * (1 - v) + 0.8, i % 2 ? G[5] : B[5], B[6], keep);
        else { floorRing(p, 0, 0, r, SY, i % 2 ? G[6] : B[6], 1 - v, half, 1.8); floorRing(p, 0, 0, r - 5, SY, B[4], 0.6 * (1 - v), half); }
      });
      // stones dropping from above through the tolls (front or back by z)
      stones.forEach((s, i) => {
        if (s.z ? !FRONT : !BACK) return;
        const u = clamp((t - s.d) / 0.5); if (u <= 0 || u >= 1) return;
        const y = -136 + 132 * u * u, x = s.x;
        if (y > -2) return;
        rock(p, x, y, s.r, s.a + t * 4, C, D ? 1 : 1, D ? LINE : 0);
      });
      // the crash
      const fv = clamp((t - FINAL) / 0.7);
      if (fv > 0) {
        if (BACK && out > 0.3) cr.forEach((c) => crackTo(p, c, clamp((t - FINAL) / 0.18), D ? LINE : C[1], D ? 1 : out, 2));
        if (fv < 1) {
          const r = 30 + 140 * ease.outCubic(fv);
          if (D) band(p, 0, 0, r, SY, 5 * (1 - fv) + 0.8, C[5], C[6], keep);
          else floorRing(p, 0, 0, r, SY, C[6], 1 - fv, half, 2.4);
          if (BACK && !D) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI + Math.PI; puff(p, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8 * SY - 6, 10 + 10 * fv, C[3], C[5], 0.5 * (1 - fv), i); }
          if (FRONT && !D) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI; puff(p, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8 * SY - 4, 7 + 6 * fv, C[3], C[5], 0.35 * (1 - fv), i + 3); }
          if (D && BACK) for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI + Math.PI; blob(p, Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7 * SY - 6, 8 * (1 - fv), C[5], C[6]); }
        }
        if (FRONT) debris.forEach((q, i) => { const u = clamp((t - FINAL) / 0.7); if (u <= 0 || u >= 1) return; const tt = u * 0.7, x = q.x + Math.cos(q.a) * q.v * tt, y = -30 + Math.sin(q.a) * q.v * tt + 260 * tt * tt;
          if (y > 4) return; rock(p, x, y, q.r * (1 - u * 0.4), i + t * 6, C, 1, D ? LINE : 0); });
        if (FRONT && t < FINAL + 0.25) { if (D) star(p, 0, -40, 26 * pop(t, FINAL, 0.08) * shrink(t, FINAL + 0.08, FINAL + 0.25), B[5], 0.3); else { burst(p, 0, -40, 30 * (1 - (t - FINAL) / 0.25), WHITE, B[5], 1 - (t - FINAL) / 0.25, 0.3); } }
      }
    },
  };
}
