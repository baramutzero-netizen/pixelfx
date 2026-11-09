// 종울림 (용사 학원 원정 보스 종지기 석상 mg_1 — 시전 쪽) — a cracked bronze bell appears over the gargoyle's head and swings; its clapper strikes at
// STRIKE (0.3 s) — a bronze flash, verdigris dust shaken off — and rings of sound roll out of it toward the foes on the right (the host flips it).
// (0, 0) is the gargoyle's feet; the bell hangs above the head. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { BRONZE, VERD, STONE, bell, burst, puff, pop, shrink, star, blob, LINE } from "./_boss_a.js";

export const meta = {
  name: "Bell toll",
  desc: "A cracked bronze bell appears over the head and swings; the clapper strikes with a bronze flash, verdigris dust shakes off and sound rings roll out to the right.",
  tags: ["monster", "boss", "sound", "area", "bell", "bronze", "one-shot"],
  size: [170, 162], origin: [60, 144], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: BRONZE, seed: 111, chibi: false },
};

export const STRIKE = 0.3;
const BX = 0, BY = -118, BS = 26;

export function create(o) {
  const B = fit(o.palette, 8), G = fit(VERD, 8), S = fit(STONE, 8), R = new Rng(o.seed), D = !!o.chibi;
  const dust = Array.from({ length: D ? 4 : 12 }, () => ({ x: R.range(-14, 14), v: R.range(20, 50), d: R.range(0, 0.12) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = D ? pop(t, 0, 0.16) : ease.outBack(clamp(t / 0.18)), out = 1 - clamp((t - 0.72) / 0.25);
      const swing = t < STRIKE ? -0.45 * ease.outCubic(clamp(t / STRIKE)) : -0.45 * Math.cos((t - STRIKE) * 18) * Math.exp(-(t - STRIKE) * 5);
      const ring = t >= STRIKE ? 1 - clamp((t - STRIKE) / 0.25) : 0;
      if (out > (D ? 0.3 : 0)) {
        if (!D) p.glow(BX, BY + BS * 0.6, BS * 1.4, B[4], (0.15 + 0.4 * ring) * out);
        bell(p, BX, BY, BS * inn * (1 + 0.06 * ring) * (D ? 0.6 + 0.4 * out : 1), swing, ring > 0.5 ? [B[0], B[1], B[3], B[5], B[6], B[7], B[7], B[7]] : B, D ? LINE : 0, D ? 1 : out, t < STRIKE ? 1 : -1);
        if (!D) { p.line(BX - 4, BY + 6, BX - 1, BY + 14, B[1], out); p.line(BX - 1, BY + 14, BX - 3, BY + 20, B[1], out); }
      }
      if (ring > 0) { const fx = BX + Math.sin(swing) * BS, fy = BY + BS; if (D) star(p, fx, fy, 12 * pop(t, STRIKE, 0.05) * shrink(t, STRIKE + 0.05, STRIKE + 0.25), B[5], 0); else burst(p, fx, fy, 12 * ring, WHITE, B[5], ring, 0); }
      // sound rings rolling right
      for (let i = 0; i < 3; i++) {
        const v = clamp((t - STRIKE - i * 0.1) / 0.5); if (v <= 0 || v >= 1) continue;
        const r = 14 + 90 * ease.outCubic(v), cx = BX, cy = BY + BS * 0.8;
        for (let a = -0.9; a <= 0.9; a += (D ? 0.5 : 0.7) / r) {
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8 + v * 40 * Math.cos(a);
          if (D) { p.disc(x, y, 2.2 * (1 - v) + 1.2, LINE, 1); }
          else p.dot(x, y, i % 2 ? G[5] : B[6], 1 - v);
        }
        if (D) for (let a = -0.9; a <= 0.9; a += 0.5 / r) { const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8 + v * 40 * Math.cos(a); p.disc(x, y, 2.2 * (1 - v) + 0.2, i % 2 ? G[5] : B[5], 1); }
      }
      // verdigris dust shaken off the bell
      dust.forEach((q) => { const v = clamp((t - STRIKE - q.d) / 0.5); if (v <= 0 || v >= 1) return; const x = BX + q.x, y = BY + BS + q.v * v + 30 * v * v;
        if (D) blob(p, x, y, 1.6 * (1 - v) + 0.4, G[5], 0); else p.dot(x, y, v < 0.4 ? G[6] : G[4], 1 - v); });
    },
  };
}
