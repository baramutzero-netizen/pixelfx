// 용사 학원 — 영감 카드를 쓰는 순간 (카드 자리 가운데 기준). 카드가 빛으로 타오르며 그 색 빛 알갱이가 위로 솟고 ·
// 발밑에 문장 고리(눈금 달린 원)가 펼쳐졌다 접히고 · 위로 빛기둥이 한 번 치솟는다. stars 가 높을수록 크고 오래.
import { Lights, Rng, ease, TAU, WHITE } from "../../core/index.js";
import { GOLD, pal } from "./_inspire.js";

export const meta = {
  name: "Inspiration card use",
  desc: "A card is spent: it flares into light, motes stream up, a ticked glyph ring unfolds and folds, a pillar of light shoots up; bigger with more stars.",
  tags: ["ui", "card", "use", "activate", "one-shot"],
  size: [112, 160],
  origin: [56, 104],
  duration: 1.4,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { color: "green", stars: 1, seed: 8 },
};

export function create(o) {
  const C = pal(o.color), R = new Rng(o.seed), lights = new Lights(), S = Math.max(1, Math.min(3, o.stars | 0 || 1)), big = 0.8 + 0.2 * S;
  lights.add(0, 0, 36 * big, C[4], 0.85, 0.45); lights.add(0, 0, 12, WHITE, 0.8, 0.1);
  const motes = Array.from({ length: 14 + S * 8 }, () => ({ x: R.range(-14, 14), y: R.range(-18, 18), vy: -R.range(50, 130) * big, d: R.range(0, 0.35), life: R.range(0.5, 0.9), w: R.range(0, TAU), c: R.next() < 0.3 ? WHITE : R.next() < 0.5 ? C[5] : C[4] }));
  let t = 0;
  return {
    update(dt) { t += dt; lights.update(dt); },
    draw(p) {
      // 카드가 빛으로 — 흰 카드 판이 위로 늘며 옅어진다
      if (t < 0.35) { const k = 1 - t / 0.35, w = 15 * k, top = -20 - 14 * (1 - k); if (w > 0.6) p.rect(-w, top, w * 2, 20 - top, t < 0.08 ? WHITE : C[5]); p.glow(0, 0, 24, C[4], 0.6 * k); }
      // 문장 고리 — 눈금이 돌며 펼쳐졌다 접힌다
      const g = t / (0.9 + 0.15 * S);
      if (g < 1) {
        const r = (18 + 6 * S) * (g < 0.35 ? ease.outBack(g / 0.35) : 1) * (g > 0.75 ? 1 - (g - 0.75) / 0.25 : 1), rot = t * 3;
        p.ring(0, 22, r, 1, C[4]); p.ring(0, 22, r * 0.72, 1, C[3]); p.glowRing(0, 22, r, 3, C[3], 0.3);
        for (let i = 0; i < 12; i++) { const a = rot + i * TAU / 12; p.line(Math.cos(a) * r * 0.78, 22 + Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.95, 22 + Math.sin(a) * r * 0.95, i % 3 === 0 ? WHITE : C[5]); }
      }
      // 빛기둥 — 한 번 치솟는다
      const v = (t - 0.05) / 0.5;
      if (v > 0 && v < 1) { const top = -20 - 80 * ease.outExpo(Math.min(1, v * 1.6)), w = (3 + S) * (1 - v); if (w > 0.5) p.beam(0, 20, 0, top, w, C[5]); if (w > 1.2) p.beam(0, 20, 0, top, Math.max(1, w * 0.4), WHITE); p.glowLine(0, 20, 0, top, 6, C[4], 0.5 * (1 - v)); }
      // 위로 솟는 빛 알갱이
      for (const m of motes) {
        const a = t - m.d; if (a < 0 || a > m.life) continue;
        const k = 1 - a / m.life, x = m.x + Math.sin(a * 8 + m.w) * 2, y = m.y + m.vy * a;
        p.line(x, y, x, y + 3, m.c, k); p.glow(x, y, 3, C[4], 0.3 * k);
      }
      if (S === 3 && t > 0.1 && t < 0.6) p.glow(0, -10, 40, GOLD[3], 0.25 * (1 - (t - 0.1) / 0.5));
      lights.draw(p);
    },
  };
}
