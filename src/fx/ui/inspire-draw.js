// 용사 학원 — 영감 카드가 레버에서 튀어나오는 순간 (카드 자리 가운데 기준). 세로 빛 틈 → 카드 모양 흰 번쩍 → 고리 · 그 색 불티.
// foil 이 있으면 덧붙인다: glass 유리 조각이 반짝이며 떨어지고 · gold 금화 불티 · lucky 네잎 조각이 떠오르고 · poly 무지개 불티.
import { Lights, Rng, ease, TAU, WHITE, hex } from "../../core/index.js";
import { glint } from "../pickups/_lib.js";
import { GOLD, GLASS, CLOVER, RAINBOW, pal } from "./_inspire.js";

export const meta = {
  name: "Inspiration card draw",
  desc: "A card pops out: a slit of light opens into a card-shaped flash, a ring snaps out, sparks fly; foils add glass shards, gold coins, clovers or rainbow sparks.",
  tags: ["ui", "card", "draw", "burst", "one-shot"],
  size: [96, 104],
  origin: [48, 52],
  duration: 1.1,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { color: "green", foil: "none", seed: 4 },
};

export function create(o) {
  const C = pal(o.color), R = new Rng(o.seed), lights = new Lights(), foil = o.foil || "none";
  lights.add(0, 0, 40, C[4], 0.8, 0.35); lights.add(0, 0, 14, WHITE, 0.8, 0.1);
  const sc = foil === "gold" ? GOLD : foil === "poly" ? RAINBOW : foil === "lucky" ? CLOVER : foil === "glass" ? GLASS : [C[3], C[4], C[5]];
  const sparks = Array.from({ length: foil === "none" ? 14 : 22 }, (_, i) => {
    const a = R.range(0, TAU), sp = R.range(90, 190);
    return { x: R.range(-6, 6), y: R.range(-8, 8), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - 40, life: R.range(0.45, 0.9), age: 0,
      c: sc[(i * 3) % sc.length], s: R.range(1, 2.4), ph: R.range(0, TAU), kind: foil === "none" ? "spark" : foil, rot: R.range(0, TAU), vr: R.range(-12, 12) };
  });
  let t = 0;
  return {
    update(dt) {
      t += dt; lights.update(dt);
      for (const s of sparks) {
        if (s.age > s.life) continue;
        s.age += dt; s.vx -= s.vx * 3.6 * dt; s.vy -= s.vy * 3.6 * dt;
        if (s.kind === "glass" || s.kind === "gold") s.vy += 260 * dt;      // 조각 · 금화는 떨어진다
        if (s.kind === "lucky") s.vy -= 60 * dt;                              // 네잎은 떠오른다
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
      }
    },
    draw(p) {
      // 세로 빛 틈 → 카드 모양으로 벌어진다 (0 ~ 0.14) → 흰 판이 짧게 남았다 사라진다
      if (t < 0.3) {
        const u = Math.min(1, t / 0.14), w = 1 + 14 * ease.outExpo(u), hgt = 8 + 12 * ease.outCubic(u), k = t < 0.14 ? 1 : 1 - (t - 0.14) / 0.16;
        const kk = Math.max(0, k), ww = w * (0.35 + 0.65 * kk), hh = hgt * kk;
        if (hh > 0.5) p.rect(-ww, -hh, ww * 2, hh * 2, t < 0.18 ? WHITE : C[5]);
        p.glow(0, 0, 22, C[4], 0.7 * k);
        if (t < 0.12) p.line(0, -30, 0, 30, (u2) => (Math.abs(u2 - 0.5) < 0.2 ? WHITE : C[4]), (u2) => 1 - Math.abs(u2 - 0.5) * 2);
      }
      // 고리 두 개
      const u1 = (t - 0.08) / 0.36;
      if (u1 > 0 && u1 < 1) { const r = 10 + 30 * ease.outExpo(u1); p.ring(0, 0, r, 1, u1 < 0.25 ? WHITE : C[4], 1.2 - u1); p.glowRing(0, 0, r, 4, C[3], 0.35 * (1 - u1)); }
      const u2 = (t - 0.14) / 0.5;
      if (u2 > 0 && u2 < 1) p.ring(0, 0, 6 + 20 * ease.outCubic(u2), Math.max(1, 2.4 * (1 - u2)), C[3], 1 - u2);
      // 불티 · 조각
      for (const s of sparks) {
        if (s.age > s.life) continue;
        const k = 1 - s.age / s.life;
        if (s.kind === "glass") {                       // 반짝이는 유리 조각 (가는 세모)
          const a = s.rot, l = 2.5 * s.s;
          p.tri(s.x + Math.cos(a) * l, s.y + Math.sin(a) * l, s.x - Math.cos(a + 0.6) * l, s.y - Math.sin(a + 0.6) * l, s.x - Math.cos(a - 0.6) * l * 0.6, s.y - Math.sin(a - 0.6) * l * 0.6, Math.sin(s.age * 30 + s.ph) > 0 ? GLASS[4] : GLASS[2], Math.min(1, k * 2));
        } else if (s.kind === "gold") {                 // 돌며 떨어지는 금화
          const wd = Math.abs(Math.cos(s.rot)) * 1.8 + 0.4;
          p.ellipse(s.x, s.y, wd, 1.9, GOLD[3], Math.min(1, k * 2)); if (wd > 1.2) p.px(s.x, s.y, GOLD[5]);
        } else if (s.kind === "lucky") {                // 떠오르는 네잎
          [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => p.dot(s.x + dx, s.y + dy, CLOVER[3], Math.min(1, k * 2)));
          p.dot(s.x, s.y, CLOVER[4], k * 2);
        } else {
          if (k < 0.3 && Math.sin(s.age * 40 + s.ph) < 0) continue;
          glint(p, s.x, s.y, Math.max(1, Math.round(s.s * Math.min(1, k * 2.5))), s.c, 0.4 * k);
        }
      }
      lights.draw(p);
    },
  };
}
