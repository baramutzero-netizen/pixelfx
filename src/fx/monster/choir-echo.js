// 돌의 메아리 (용사 학원 원정 마물 '종탑 성가석' mon_choir_0 — 적 하나) — a stone echo: three violet sound arcs and a grey one roll in from the left
// and break on the chest at 0.18 s — a violet ring opens, a small note pops, stone grit flies. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { ringV, flash, star, note, fade, popIn } from "./_bellcrab.js";
import { STONE, HYMN, chip } from "./_choir.js";

export const meta = {
  name: "Stone echo",
  desc: "Violet sound arcs roll in and break on the chest: a violet ring opens, a small note pops, stone grit flies.",
  tags: ["monster", "attack", "sound", "arcane", "stone", "one-shot"],
  size: [132, 100], origin: [82, 86], duration: 0.65, loop: false, fps: 30, bg: "dark",
  options: { palette: HYMN, seed: 321, d: false },
};
export const HIT = 0.18;
const CY = -26;

export function create(o) {
  const H = fit(o.palette, 8), S = fit(STONE, 8), R = new Rng(o.seed), d = !!o.d;
  const grit = Array.from({ length: d ? 3 : 8 }, () => ({ a: R.range(-2.8, 0.4), v: R.range(30, 60), s: R.range(1, 2), r: R.range(0, 6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      for (let i = 0; i < 4; i++) { const u = clamp((t - i * 0.035) / HIT); if (u <= 0 || u >= 1) continue; const x = -62 + 60 * ease.inQuad(u), r = 7 + i * 3;
        ringV(p, x, CY, r * 0.4, r, i === 3 ? S[5] : H[4 + (i % 2)], 0.85, d, 1.6, null, (a) => Math.cos(a) > 0.25); }
      const v = t - HIT; if (v < 0) return;
      const s = popIn(v, 0.05) * fade(v, 0.06, 0.24); flash(p, 2, CY, 18, H[5], 0.5 * s, d); if (s > 0) star(p, 2, CY, 9 * s + 1.5, H[5], 0.2);
      for (const [dl, c] of [[0, H[5]], [0.07, S[5]]]) { const u = clamp((v - dl) / 0.34); if (u > 0 && u < 1) ringV(p, 4 + 4 * u, CY, 3 + 6 * ease.outCubic(u), 6 + 14 * ease.outCubic(u), c, 1 - u, d, 2 * (1 - u) + 0.7); }
      const nu = clamp(v / 0.4); if (nu < 1) note(p, 10 + 4 * nu, CY - 12 - 14 * ease.outCubic(nu), 4.5, H[5], 1 - nu, d);
      const gu = Math.min(v, 0.4); grit.forEach((q) => { const x = 3 + Math.cos(q.a) * q.v * gu, y = CY + Math.sin(q.a) * q.v * gu + 160 * gu * gu, kk = fade(v, 0.28, 0.42); if (kk > 0) chip(p, x, y, q.s, q.r + v * 5, S[4], S[6], kk, d); });
    },
  };
}
