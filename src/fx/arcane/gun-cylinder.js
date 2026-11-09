// 시전 총구 (용사 학원 마총사 고유 효과 — 기술마다) — at the pistol's muzzle a teal rune cylinder of six chambers clicks round one chamber,
// an orange powder star bursts forward, a spent brass casing flips back out of the gun and powder smoke curls up. (0, 0) is the muzzle, facing right.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { POWDER, ARC, BRASS, SMOKE, cylinder, muzzleStar, casing, puff } from "./_gunner.js";

export const meta = {
  name: "Gun cylinder",
  desc: "A teal rune cylinder clicks round at the muzzle, an orange powder star bursts forward, a brass casing flips out and smoke curls up.",
  tags: ["arcane", "cast", "gun", "gunner", "one-shot"],
  size: [84, 60], origin: [30, 32], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: ARC, seed: 41 },
};

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), B = fit(BRASS, 8), S = fit(SMOKE, 8), R = new Rng(o.seed);
  const sparks = Array.from({ length: 6 }, () => ({ a: R.range(-0.5, 0.5), v: R.range(50, 90), c: R.chance(0.5) }));
  const puffs = Array.from({ length: 3 }, (_, i) => ({ x: 4 + i * 6, d: i * 0.06, sw: R.range(0, 6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.55, 0.75, t);
      // the rune cylinder: pops up just past the muzzle and clicks round one chamber
      const up = ease.outBack(clamp(t / 0.12)), rot = -Math.PI / 2 + ease.outCubic(clamp((t - 0.04) / 0.12)) * (TAU / 6) + t * 1.2, ck = up * (1 - smooth(0.4, 0.62, t));
      if (ck > 0) {
        p.glow(10, 0, 14, A[4], 0.3 * ck);
        cylinder(p, 10, 0, 10 * up, 1, rot, A[5], A[1], (i) => (i === 0 && t < 0.1 ? WHITE : i < 5 ? F[5] : 0), ck);
      }
      // the powder star bursts forward
      const fl = 1 - clamp(t / 0.18);
      if (fl > 0) { muzzleStar(p, 6, 0, 12 * (0.6 + 0.4 * fl), F[5], F[4], fl, 8); p.glow(14, 0, 18, F[4], 0.5 * fl); }
      sparks.forEach((s) => { const u = clamp(t / 0.32); if (u >= 1) return; const d = s.v * 0.32 * ease.outCubic(u); p.dot(6 + Math.cos(s.a) * d, Math.sin(s.a) * d + 12 * u * u, s.c ? A[6] : F[6], 1 - u); });
      // the spent casing flips back out of the gun and falls
      const cu = clamp((t - 0.05) / 0.5);
      if (cu > 0 && cu < 1) { const tt = cu * 0.5; casing(p, -14 - 30 * tt, -4 - 46 * tt + 150 * tt * tt, tt * 22, B[4], B[6], 1 - smooth(0.75, 1, cu)); }
      // powder smoke curls up
      puffs.forEach((q) => { const u = clamp((t - 0.08 - q.d) / 0.6); if (u <= 0 || u >= 1) return; puff(p, q.x + Math.sin(u * 4 + q.sw) * 2, -4 - 18 * ease.outCubic(u), 2 + 3 * u, S[4], S[6], (1 - u) * 0.8 * end); });
    },
  };
}
