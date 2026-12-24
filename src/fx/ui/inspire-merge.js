// 용사 학원 — 영감 카드 두 장이 합쳐져 성급이 오르는 순간 (남는 카드 자리 가운데 기준).
// 빛줄기가 안으로 모여든다 → 흰 번쩍 + 십자 빛 → 큰 별이 튀어 올랐다 가라앉고 · 고리 · 별 불티가 둥글게 퍼져 반짝이며 사라진다.
import { Lights, Rng, ease, TAU, WHITE } from "../../core/index.js";
import { glint } from "../pickups/_lib.js";
import { GOLD, RAINBOW, pal } from "./_inspire.js";

export const meta = {
  name: "Inspiration card merge",
  desc: "Two cards fuse: streaks of light gather inward, a white flash with a cross of light, a big star leaps up and settles, a ring snaps out and star sparks fan round and twinkle out.",
  tags: ["ui", "card", "merge", "upgrade", "star", "one-shot"],
  size: [116, 124],
  origin: [58, 62],
  duration: 1.4,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { color: "green", poly: false, seed: 6 },
};

const HIT = 0.32;

function star5(p, x, y, r, c, a = 1) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr]); }
  p.poly(pts, c, a);
}

export function create(o) {
  const C = pal(o.color), R = new Rng(o.seed), lights = new Lights(), sc = o.poly ? RAINBOW : [C[4], C[5], GOLD[3], GOLD[4]];
  const streaks = Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * TAU + R.range(-0.2, 0.2), r0: R.range(34, 50), d: R.range(0, 0.12), c: sc[i % sc.length] }));
  const stars = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU + R.range(-0.15, 0.15), sp = R.range(120, 200);
    return { x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.85, life: R.range(0.6, 1), age: 0, c: i % 3 === 0 ? WHITE : sc[i % sc.length], s: R.range(1.2, 2.6), ph: R.range(0, TAU) };
  });
  let t = 0, lit = false;
  return {
    update(dt) {
      t += dt;
      if (!lit && t >= HIT) { lit = true; lights.add(0, 0, 44, GOLD[3], 0.9, 0.4); lights.add(0, 0, 16, WHITE, 0.9, 0.12); }
      lights.update(dt);
      if (t < HIT) return;
      for (const s of stars) { if (s.age > s.life) continue; s.age += dt; s.vx -= s.vx * 4 * dt; s.vy -= s.vy * 4 * dt; s.vy += 20 * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
    },
    draw(p) {
      // 모여드는 빛줄기 (0 ~ HIT)
      for (const s of streaks) {
        const u = (t - s.d) / (HIT - s.d); if (u < 0 || u > 1) continue;
        const r = s.r0 * (1 - ease.inCubic(u)), r2 = r + 6 + 10 * (1 - u);
        p.line(Math.cos(s.a) * r, Math.sin(s.a) * r, Math.cos(s.a) * r2, Math.sin(s.a) * r2, (q) => (q < 0.3 ? WHITE : s.c), (q) => 1 - q);
      }
      if (t < HIT) { p.glow(0, 0, 6 + 14 * (t / HIT), C[4], 0.5 * (t / HIT)); return; }
      const a = t - HIT;
      // 흰 번쩍 + 십자 빛
      if (a < 0.08) p.circle(0, 0, 9 * (1 - a / 0.08) + 2, WHITE);
      if (a < 0.2) {
        const k = 1 - a / 0.2, L = 40 * k;
        for (const [dx, dy, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 0.7], [0, -1, 0.7]]) p.line(0, 0, dx * L * l, dy * L * l, (u) => (u < 0.3 ? WHITE : GOLD[4]), (u) => (1 - u) * (0.6 + k));
      }
      // 고리
      const u1 = a / 0.4; if (u1 < 1) { const r = 6 + 34 * ease.outExpo(u1); p.ring(0, 0, r, 1, u1 < 0.3 ? WHITE : GOLD[4], 1.2 - u1); p.glowRing(0, 0, r, 4, GOLD[3], 0.4 * (1 - u1)); }
      // 큰 별 — 튀어 올랐다 가라앉는다
      const v = a / 0.9;
      if (v < 1) {
        const k = v > 0.7 ? (1 - v) / 0.3 : 1, pop = (v < 0.25 ? ease.outBack(v / 0.25) : 1) * k, y = -14 * Math.sin(Math.min(1, v / 0.6) * Math.PI) * 0.8 - 6 * pop, r = 9 * pop;
        if (r > 1) { star5(p, 0, y, r + 1.5, GOLD[1]); star5(p, 0, y, r, GOLD[3]); star5(p, 0, y - 1, r * 0.55, GOLD[5]); }
        p.glow(0, y, 16, GOLD[3], 0.5 * k);
      }
      for (const s of stars) {
        if (s.age > s.life) continue;
        const k = 1 - s.age / s.life; if (k < 0.3 && Math.sin(s.age * 40 + s.ph) < 0) continue;
        glint(p, s.x, s.y, Math.max(1, Math.round(s.s * Math.min(1, k * 2.5))), s.c, 0.45 * k);
      }
      lights.draw(p);
    },
  };
}
