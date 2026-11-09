// 무례한 노크 (용사 학원 마총사 gn_2 — 방어 관통) — the heavy round knocks the door in: an orange powder star at the chest and three quick knock rings
// standing up (knock · knock · knock), then the round punches clean through — a teal piercing streak runs on out of the back, shock rings
// open along it, armour shards and orange sparks burst out behind and a scorch skids along the floor. (0, 0) is the feet; the chest is 17 px up; shot from the left.
// part: back (the streak · shock rings · shards · scorch behind the body — under the unit) | front (the entry star · knock rings · sparks back toward the shooter) | all.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { POWDER, ARC, BRASS, SMOKE, muzzleStar, puff } from "./_gunner.js";

export const meta = {
  name: "Rude knock",
  desc: "A heavy round knocks in: an orange star and three knock rings at the chest, then it punches through — a teal streak, shock rings and shards burst out of the back.",
  tags: ["arcane", "impact", "gun", "gunner", "pierce", "one-shot"],
  size: [184, 112], origin: [62, 96], duration: 1.1, loop: false, fps: 30, bg: "ground",
  options: { palette: ARC, seed: 53, part: "all" },
};

const CY = -17;

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), B = fit(BRASS, 8), S = fit(SMOKE, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const shards = Array.from({ length: 9 }, () => ({ a: R.range(-0.7, 0.5), v: R.range(60, 120), sp: R.range(-12, 12), c: R.int(0, 2), d: R.range(0, 0.06) }));
  const back = Array.from({ length: 6 }, () => ({ a: Math.PI + R.range(-0.7, 0.7), v: R.range(30, 60), c: R.chance(0.5) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.8, 1.1, t);
      if (BACK) {
        // the piercing streak runs out of the back
        const run = ease.outCubic(clamp((t - 0.03) / 0.16)), sk = 1 - smooth(0.15, 0.6, t);
        if (sk > 0) {
          const x1 = 8 + 108 * run;
          p.glowLine(4, CY, x1, CY, 6, A[4], 0.5 * sk);
          p.beam(4, CY, x1, CY, 3.2 * sk + 0.6, A[5], sk);
          p.line(4, CY, x1, CY, WHITE, sk);
          if (run < 1) p.disc(x1, CY, 2.4, WHITE, 1);
        }
        // shock rings open along the streak
        [24, 46, 72].forEach((x, i) => { const v = clamp((t - 0.05 - i * 0.05) / 0.4); if (v <= 0 || v >= 1) return; const rx = 2 + 4 * v, ry = 6 + (14 - i * 2) * ease.outCubic(v);
          for (let g = 0; g < TAU; g += 0.5 / ry) p.dot(x + 8 * v + Math.cos(g) * rx, CY + Math.sin(g) * ry, i === 0 ? F[5] : A[5], (1 - v) * end); });
        // the exit burst behind the body
        const ex = 1 - clamp((t - 0.04) / 0.2);
        if (ex > 0 && t >= 0.04) { p.glow(16, CY, 20, F[4], 0.6 * ex); muzzleStar(p, 16, CY, 12 * (0.5 + 0.5 * ex), F[5], F[4], ex, 8, 0.4); }
        shards.forEach((s) => { const u = clamp((t - 0.05 - s.d) / 0.7); if (u <= 0 || u >= 1) return; const tt = u * 0.7, x = 14 + Math.cos(s.a) * s.v * tt, y = CY + Math.sin(s.a) * s.v * tt + 120 * tt * tt;
          if (y > 2) return; const c = s.c === 0 ? B[5] : s.c === 1 ? S[5] : F[6], k = (1 - smooth(0.6, 1, u)) * end, q = tt * s.sp;
          p.dot(x, y, c, k); p.dot(x + Math.cos(q), y + Math.sin(q), c, k); p.dot(x - Math.sin(q), y + Math.cos(q), s.c === 0 ? B[3] : S[3], k); });
        // a scorch skids along the floor behind
        const sc = clamp((t - 0.06) / 0.3), sk2 = (1 - smooth(0.5, 1.05, t));
        if (sc > 0) for (let x = 6; x < 6 + 70 * sc; x += 1) p.dot(x, 1 + Math.sin(x * 0.7) * 0.5, x % 3 ? S[2] : F[3], 0.7 * sk2 * (1 - (x - 6) / 80));
        const pu = clamp((t - 0.2) / 0.7); if (pu > 0 && pu < 1) for (let i = 0; i < 3; i++) puff(p, 30 + i * 18, CY - 4 - 14 * pu - i * 2, 2 + 4 * pu, S[4], S[6], (1 - pu) * 0.5);
      }
      if (FRONT) {
        // the entry star at the chest
        const st = 1 - clamp(t / 0.16);
        if (st > 0) { p.glow(-2, CY, 16, F[4], 0.6 * st); muzzleStar(p, -2, CY, 13 * (0.5 + 0.5 * st), F[5], A[5], st, 8); if (t < 0.05) p.disc(-2, CY, 4, WHITE, 1); }
        // knock · knock · knock — three rings standing up, quick
        [0, 0.07, 0.14].forEach((d, i) => { const v = clamp((t - d) / 0.3); if (v <= 0 || v >= 1) return; const rx = 2 + 3 * v, ry = 4 + (12 + i * 3) * ease.outCubic(v);
          for (let g = 0; g < TAU; g += 0.5 / ry) p.dot(-6 - 6 * v + Math.cos(g) * rx, CY + Math.sin(g) * ry, i === 2 ? WHITE : F[5], (1 - v) * 0.9); });
        back.forEach((c) => { const u = clamp(t / 0.3); if (u >= 1) return; const tt = u * 0.3; p.dot(-2 + Math.cos(c.a) * c.v * tt, CY + Math.sin(c.a) * c.v * tt + 70 * tt * tt, c.c ? F[6] : A[6], 1 - u); });
      }
    },
  };
}
