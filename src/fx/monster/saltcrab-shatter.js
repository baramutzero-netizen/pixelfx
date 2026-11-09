// 결정 파쇄 (용사 학원 원정 마물 '염정 소라게' mon_saltcrab_2 — 전열 방어력 감소) — sharp salt crystals fly in from the left and burst on the chest at
// 0.2 s; over the head a little salt shield cracks in two and two pink-grey chevrons sink down. (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { shard, chevs, flash, star, shape, LINE, fade, popIn } from "./_bellcrab.js";
import { SALT, SEA } from "./_saltcrab.js";

export const meta = {
  name: "Crystal shatter",
  desc: "Sharp salt crystals fly in and burst on the chest; over the head a little salt shield cracks in two and chevrons sink down.",
  tags: ["monster", "debuff", "crystal", "one-shot"],
  size: [132, 120], origin: [80, 104], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: SALT, seed: 333, d: false },
};
export const HIT = 0.2;
const CY = -26, HY = -62;

export function create(o) {
  const C = fit(o.palette, 8), W = fit(SEA, 8), R = new Rng(o.seed), d = !!o.d;
  const fly = [[-4, -0.08], [4, 0.06], [0, 0]];
  const bits = Array.from({ length: d ? 4 : 10 }, () => ({ a: R.range(-3, 0.4), v: R.range(30, 65), L: R.range(2.5, 5) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      fly.forEach(([dy, a], i) => { const u = clamp((t - i * 0.025) / HIT); if (u <= 0 || u >= 1) return; shard(p, -60 + 58 * ease.inQuad(u), CY + dy, a, 10, 3, C[4], C[6], 1, d); });
      const v = t - HIT; if (v < 0) return;
      const s = popIn(v, 0.05) * fade(v, 0.06, 0.24); flash(p, 0, CY, 18, C[6], 0.45 * s, d); if (s > 0) star(p, 0, CY, 9 * s + 1.5, C[6], 0.3);
      const gu = Math.min(v, 0.42); bits.forEach((q) => { const x = Math.cos(q.a) * q.v * gu, y = CY + Math.sin(q.a) * q.v * gu + 160 * gu * gu, kk = fade(v, 0.28, 0.42); if (kk > 0) shard(p, x, y, q.a + v * 8, q.L, q.L * 0.4, C[4], C[6], kk, d); });
      // the cracking shield over the head
      const k = fade(v, 0.55, 0.78), sp = ease.outQuad(clamp((v - 0.1) / 0.25)) * 5, ss = popIn(v, 0.12);
      if (k > 0) for (const sg of [-1, 1]) { const ox = sg * sp, oy = sp * 0.6, w = 8 * ss, h = 10 * ss;
        const pts = sg < 0 ? [[ox, HY - h + oy], [ox - w, HY - h * 0.7 + oy], [ox - w * 0.8, HY + h * 0.2 + oy], [ox, HY + h + oy], [ox + 1.5, HY + oy], [ox - 1, HY - h * 0.3 + oy]] : [[ox, HY - h + oy], [ox + w, HY - h * 0.7 + oy], [ox + w * 0.8, HY + h * 0.2 + oy], [ox, HY + h + oy], [ox + 1.5, HY + oy], [ox - 1, HY - h * 0.3 + oy]];
        if (d) shape(p, pts, sg < 0 ? C[4] : C[3], LINE); else p.poly(pts, sg < 0 ? C[4] : C[3], k); }
      const cu = clamp((v - 0.12) / 0.5); if (cu > 0 && cu < 1) chevs(p, 0, HY + 10 + 18 * ease.outCubic(cu), 2, 1, 6, 7, C[3], W[4], 1 - cu, d);
    },
  };
}
