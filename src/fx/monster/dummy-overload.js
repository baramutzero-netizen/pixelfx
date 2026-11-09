// 과부하 연타 (용사 학원 원정 보스 훈련용 강철 인형 md_u — 필살기 · 한 명) — the doll's drive overruns: steel piston fists hammer one foe from the left,
// eight jabs ever faster (HITS — an amber burst and a steam puff each, the fists glowing hotter), then the overloaded last blow (FINAL): a huge red-hot fist,
// a big burst, a shock ring, bolts and gears flying. A floor scorch ring smoulders under the foe the whole time.
// (0, 0) is the foe's feet. part: back (floor scorch far half — under the unit) | front (fists · bursts · steam · near half) | all. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE, mix } from "../../core/index.js";
import { STEEL, OIL, fist, burst, puff, fling, floorRing, halfOf, pop, shrink, star, band, blob, LINE } from "./_boss_a.js";

export const meta = {
  name: "Overload barrage",
  desc: "Steel piston fists hammer one foe ever faster, glowing hotter, each jab an amber burst and a steam puff — then a huge red-hot fist, a big burst, a shock ring and bolts flying.",
  tags: ["monster", "boss", "ultimate", "melee", "multi-hit", "steel", "one-shot"],
  size: [212, 156], origin: [116, 128], duration: 2.6, loop: false, fps: 30, bg: "ground",
  options: { palette: STEEL, seed: 51, part: "all", chibi: false },
};

const acc = (n, from, to, r) => { const g = (to - from) * (1 - r) / (1 - Math.pow(r, n - 1)); return Array.from({ length: n }, (_, i) => from + g * (1 - Math.pow(r, i)) / (1 - r)); };
export const HITS = acc(8, 0.35, 1.7, 0.8).map((x) => Math.round(x * 1000) / 1000);
export const FINAL = 2.0;
const CY = [-30, -22, -36, -26, -32, -20, -34, -28];

export function create(o) {
  const C = fit(o.palette, 8), F = fit(OIL, 8), R = new Rng(o.seed), D = !!o.chibi;
  const BACK = o.part !== "front", FRONT = o.part !== "back", half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  const debris = Array.from({ length: D ? 6 : 16 }, () => ({ a: R.range(-2.9, -0.2), v: R.range(60, 130), c: R.pick([C[5], C[4], F[5], F[4]]), r: R.range(1.2, 2.2) }));
  const heatAt = (t) => clamp(t / FINAL);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const heat = heatAt(t), out = 1 - clamp((t - 2.25) / 0.35);
      // scorch ring under the foe
      const sr = 26 * ease.outCubic(clamp(t / 0.3)) + 6 * heat;
      if (sr > 2 && out > 0) {
        if (D) { if (out > 0.25) band(p, 0, 0, sr, 0.3, 2.4 * out, heat > 0.6 ? F[4] : C[4], F[5], keep); }
        else { floorRing(p, 0, 0, sr, 0.3, mix(C[4], F[4], heat), out, half, 1.4); if (BACK) p.glow(0, 0, sr, F[3], 0.25 * heat * out); }
      }
      const fv = clamp((t - FINAL) / 0.48);
      if (fv > 0 && fv < 1) { const r = 18 + 62 * ease.outCubic(fv); if (D) band(p, 0, 0, r, 0.3, 4 * (1 - fv) + 0.8, F[5], F[6], keep); else floorRing(p, 0, 0, r, 0.3, F[6], 1 - fv, half, 2); }
      if (!FRONT) return;
      const hotC = (h) => [C[0], C[1], C[2], mix(C[3], F[3], h), mix(C[4], F[4], h), mix(C[5], F[5], h), mix(C[6], F[6], h), C[7]];
      // jabs: the fist that hits at b travels in over 0.07 s from the left and snaps back over 0.1 s
      HITS.forEach((b, i) => {
        const y = CY[i], tin = clamp((t - b + 0.07) / 0.07), tout = clamp((t - b) / 0.12);
        if (tin > 0 && tout < 1) {
          const reach = tin < 1 ? ease.outCubic(tin) : 1 - ease.inCubic(tout), x = -70 + 58 * reach;
          fist(p, x, y, 0, D ? 9 : 8.5, hotC(heatAt(b)), D ? LINE : 0, 1);
          if (!D) for (let d = 6; d < 30; d += 3) p.dot(x - 12 - d, y + ((d / 3) % 2 ? -2 : 2), C[5], (1 - d / 30) * reach);
          if (!D) { p.beam(x - 16, y, -110, y, 4, C[3], 0.8 * reach); }
          else p.rect(-110, y - 2.5, x - 22 + 110, 5, C[3], 1);
        }
        const k = 1 - clamp((t - b) / 0.16);
        if (t >= b && k > 0) {
          if (D) star(p, -2, y, 10 * pop(t, b, 0.04) * shrink(t, b + 0.04, b + 0.16), F[5], i * 0.4);
          else burst(p, -2, y, 10 * (0.5 + 0.5 * k), F[5], F[4], k, i * 0.4);
        }
        const sk = clamp((t - b) / 0.5);
        if (sk > 0 && sk < 1) { if (D) { if (sk < 0.6 && i % 2 === 0) blob(p, -14, y - 10 - 18 * sk, 3.2 * (1 - sk), C[6], WHITE); } else puff(p, -14 - 4 * sk, y - 8 - 20 * sk, 4 + 6 * sk, C[4], C[6], 0.55 * (1 - sk), i); }
      });
      // the overloaded last blow
      const tin = clamp((t - FINAL + 0.12) / 0.12), tout = clamp((t - FINAL - 0.18) / 0.2);
      if (tin > 0 && tout < 1) {
        const reach = tin < 1 ? ease.outCubic(tin) : 1 - ease.inCubic(tout), x = -96 + 82 * reach;
        if (!D) p.glow(x - 8, -30, 30, F[4], 0.4 * reach);
        fist(p, x, -30, 0, D ? 14 : 13, hotC(1), D ? LINE : 0, 1);
      }
      const fk = 1 - clamp((t - FINAL) / 0.35);
      if (t >= FINAL && fk > 0) {
        if (D) star(p, 0, -30, 24 * pop(t, FINAL, 0.07) * shrink(t, FINAL + 0.08, FINAL + 0.35), F[5], 0.3);
        else { burst(p, 0, -30, 24 * (0.6 + 0.4 * fk), F[6], F[5], fk, 0.3); burst(p, 0, -30, 16 * fk, F[5], F[4], fk, 1.1); p.glow(0, -30, 34, F[5], 0.6 * fk); }
      }
      fling(p, 0, -30, debris, t - FINAL, 0.5, 180, 1, D ? LINE : 0, 1.2);
      if (!D && t > FINAL) for (let i = 0; i < 3; i++) { const sk = clamp((t - FINAL - i * 0.06) / 0.45); if (sk > 0 && sk < 1) puff(p, -8 + i * 10, -36 - 26 * sk, 6 + 8 * sk, C[4], C[6], 0.5 * (1 - sk), i * 2); }
    },
  };
}
