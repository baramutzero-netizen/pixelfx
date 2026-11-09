// 안개 장막이 시야를 가린 자리 (용사 학원 원정 보스 성터의 안개 망령 mw_1 — 맞는 적마다 · 머리 위) — over each foe's head a pale eye opens,
// a curl of mist winds round it and the eye drifts shut; two down chevrons sink (accuracy down). (0, 0) is the feet. chibi: 데포르메.
import { fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { MIST, SOUL, eye, puff, pop, shrink, blob, chevron, LINE } from "./_boss_a.js";

export const meta = {
  name: "Clouded eye",
  desc: "Over a foe's head a pale eye opens, mist winds round it and it drifts shut; two down chevrons sink.",
  tags: ["monster", "boss", "debuff", "status", "ghost", "mist", "one-shot"],
  size: [64, 100], origin: [32, 88], duration: 1.4, loop: false, fps: 30, bg: "dark",
  options: { palette: MIST, chibi: false },
};

const EY = -66;

export function create(o) {
  const C = fit(o.palette, 8), V = fit(SOUL, 8), D = !!o.chibi;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = D ? pop(t, 0, 0.16) : ease.outBack(clamp(t / 0.2)), out = 1 - clamp((t - 1.05) / 0.3), open = clamp(t / 0.2) * (1 - 0.92 * ease.inOutCubic(clamp((t - 0.55) / 0.4)));
      if (out > 0) eye(p, 0, EY, 9 * inn, open, C, D ? 1 : out, D ? LINE : 0);
      // mist curl round the eye
      for (let i = 0; i < (D ? 3 : 8); i++) {
        const a = t * 5 + (i / (D ? 3 : 8)) * TAU, r = 13 - 4 * clamp((t - 0.4) / 0.6), x = Math.cos(a) * r, y = EY + Math.sin(a) * r * 0.45;
        const k = clamp((t - 0.15) / 0.2) * out;
        if (k <= 0) continue;
        if (D) blob(p, x, y, 2.6 * k, i % 2 ? C[5] : V[5], 0); else puff(p, x, y, 3.2, C[3], i % 2 ? C[5] : V[5], 0.6 * k, i);
      }
      for (let i = 0; i < 2; i++) {
        const d = 0.45 + i * 0.15, u = clamp((t - d) / 0.5); if (u <= 0 || u >= 1) continue;
        const x = i ? 14 : -14, y = EY + 8 + 22 * ease.outCubic(u);
        if (D) { const s = 5 * shrink(t, d + 0.32, d + 0.5); if (s > 1) p.shade(x - s - 2, y - 2, x + s + 2, y + s + 4, (px, py) => { const dx = Math.abs(px - x), b = y + s - dx, v = b - py; if (dx <= s && v >= 0 && v <= 2.6) return V[5]; if (dx <= s + 1.2 && v >= -1.2 && v <= 3.8) return LINE; }); }
        else for (let w = 0; w < 2; w++) for (let dx = -5; dx <= 5; dx += 0.5) p.dot(x + dx, y + 5 - Math.abs(dx) - w, w ? V[4] : V[6], 1 - u);
      }
    },
  };
}
