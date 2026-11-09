// 종울림이 닿는 자리 (용사 학원 원정 보스 종지기 석상 mg_1 — 맞는 적마다) — the bell's sound hits a foe: bronze sound arcs close in on the chest
// from the left and burst (HIT 0.06 s), the body shudders in short tremor lines either side, a puff of dust at the feet. (0, 0) is the feet. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { BRONZE, VERD, STONE, burst, puff, pop, shrink, star, blob, LINE } from "./_boss_a.js";

export const meta = {
  name: "Bell quake",
  desc: "Bronze sound arcs close in on the chest and burst, tremor lines shiver either side of the body, dust puffs at the feet.",
  tags: ["monster", "boss", "impact", "sound", "bronze", "one-shot"],
  size: [84, 84], origin: [42, 72], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: BRONZE, chibi: false },
};

export const HIT = 0.06;

export function create(o) {
  const B = fit(o.palette, 8), G = fit(VERD, 8), S = fit(STONE, 8), D = !!o.chibi;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // arcs closing in from the left
      for (let i = 0; i < 2; i++) {
        const u = clamp((t + 0.08 - i * 0.03) / 0.14); if (u <= 0 || u >= 1) continue;
        const r = 26 * (1 - u) + 4, cx = 2, cy = -28;
        for (let a = Math.PI - 0.8; a <= Math.PI + 0.8; a += 0.5 / r) { const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (D) { p.disc(x, y, 2.2, LINE, 1); } else p.dot(x, y, i ? G[5] : B[6], 1); }
        if (D) for (let a = Math.PI - 0.8; a <= Math.PI + 0.8; a += 0.5 / r) p.disc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.1, i ? G[5] : B[5], 1);
      }
      const k = 1 - clamp((t - HIT) / 0.22);
      if (t >= HIT && k > 0) { if (D) star(p, 2, -28, 11 * pop(t, HIT, 0.05) * shrink(t, HIT + 0.05, HIT + 0.24), B[5], 0.5); else { burst(p, 2, -28, 11 * (0.5 + 0.5 * k), WHITE, B[5], k, 0.5); p.glow(2, -28, 14, B[4], 0.4 * k); } }
      // tremor lines either side
      const tk = t >= HIT ? 1 - clamp((t - HIT) / 0.4) : 0;
      if (tk > 0) for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
        const x0 = sx * (14 + i * 3), y0 = -40 + i * 9;
        for (let d = 0; d < 6; d++) { const x = x0 + sx * (d % 2), y = y0 + d * 1.6;
          if (D) { if (d % 2 === 0 && tk > 0.3) blob(p, x, y, 1.2, B[5], 0); } else p.dot(x, y, d % 2 ? B[5] : S[6], tk); }
      }
      const dv = clamp((t - HIT) / 0.45);
      if (dv > 0 && dv < 1) { if (D) { blob(p, -9, -2, 3.4 * (1 - dv), S[5], S[6]); blob(p, 10, -2, 2.8 * (1 - dv), S[5], S[6]); } else { puff(p, -9, -2, 5 + 4 * dv, S[3], S[5], 0.45 * (1 - dv), 1); puff(p, 10, -2, 4 + 4 * dv, S[3], S[5], 0.4 * (1 - dv), 4); } }
    },
  };
}
