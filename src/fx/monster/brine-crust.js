// 소금 결정 (용사 학원 원정 보스 '소금 심연의 촉수' mb_2 — 자신(아군 전체)에게 보호막) — salt crystallises round the body: a pale salt ring
// spreads over the floor, pink-white shards pop up all round it one after another, and at 0.35 s the whole crust sets with a glint —
// a glassy salt shell shimmers round the body (behind it) and grains drift up. (0, 0) is the body's feet; the body is about 90 px wide.
// part: back (the ring's far half, the shards behind, the shell — under the body) | front (the near half and the shards in front) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { DEEP, AQUA, SALT, crystal, floorRing, inHalf } from "./_brine.js";
import { band, star, blob, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Salt crust",
  desc: "Salt crystallises round the body: a salt ring spreads on the floor, shards pop up all round, and the crust sets with a glint behind a glassy salt shell.",
  tags: ["monster", "boss", "buff", "shield", "salt", "crystal", "one-shot"],
  size: [150, 104], origin: [75, 84], duration: 1.3, loop: false, fps: 30, bg: "ground",
  options: { palette: SALT, seed: 73, part: "all", d: false },
};

export const SET = 0.35;
const RX = 52, SY = 0.3;

export function create(o) {
  const S = fit(o.palette, 8), A = fit(AQUA, 8), D = fit(DEEP, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const N = d ? 8 : 14;
  const shards = Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU + R.range(-0.15, 0.15); return { a, at: 0.06 + (i % 7) * 0.035, h: R.range(9, 16), w: R.range(2.5, 4), lean: R.range(-3, 3) }; });
  const grains = Array.from({ length: d ? 3 : 8 }, () => ({ x: R.range(-44, 44), d: R.range(0.3, 0.6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(1.0, 1.3, t), sp = ease.outCubic(clamp(t / 0.3)), set = t >= SET ? 1 - clamp((t - SET) / 0.25) : 0;
      // the salt ring on the floor
      if (d) { if (end > 0.05) band(p, 0, 0, RX * sp * end, SY, 3, set > 0.3 ? S[6] : S[4], S[5], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null); }
      else { floorRing(p, 0, 0, RX * sp + 1.5, SY, S[1], end, half, 1); floorRing(p, 0, 0, RX * sp, SY, A[4], end, half, 1.6); floorRing(p, 0, 0, RX * sp * 0.82, SY, S[4], end * 0.8, half, 1.2); if (set > 0) floorRing(p, 0, 0, RX * sp + 2, SY, WHITE, set * end, half); }
      // the salt shell behind the body
      if (BACK && t > 0.2) {
        const k = clamp((t - 0.2) / 0.15) * end, rx = 50, ry = 36, cy = -24;
        if (d) { if (k > 0.05) band(p, 0, cy, rx * (0.5 + 0.5 * end), ry / rx, 2.5, S[5], S[6], null); }
        else { for (let a = 0; a < TAU; a += 0.6 / ry) { p.dot(Math.cos(a) * rx, cy + Math.sin(a) * ry, (a * 5 + t * 8) % 3 < 1 ? WHITE : A[4], k * 0.9); p.dot(Math.cos(a) * (rx + 1), cy + Math.sin(a) * (ry + 1), A[2], k * 0.7); } p.glow(0, cy, 46, A[3], 0.15 * k + 0.3 * set); }
      }
      // shards popping round the ring, back ones behind and front ones in front (sorted far to near)
      shards.filter((s) => inHalf(s.a, half)).sort((a, b) => Math.sin(a.a) - Math.sin(b.a)).forEach((s) => {
        const u = clamp((t - s.at) / 0.12); if (u <= 0) return;
        const pop = u < 1 ? ease.outBack(u) : 1, x = Math.cos(s.a) * RX * sp, y = Math.sin(s.a) * RX * sp * SY;
        crystal(p, x, y, s.h * pop * end, s.w * Math.max(0.5, end), s.lean, S, 1, d);
      });
      // the glint as it sets
      if (FRONT && set > 0) {
        if (d) { star(p, -26, -36, 7 * set, S[6], 0); star(p, 30, -28, 5 * set, A[5], 0.4); }
        else { for (const [x, y] of [[-26, -36], [30, -28], [6, -44]]) { p.glow(x, y, 9, S[5], 0.6 * set); p.line(x - 5 * set, y, x + 5 * set, y, WHITE, set); p.line(x, y - 5 * set, x, y + 5 * set, WHITE, set); } }
      }
      if (FRONT) grains.forEach((g, i) => { const u = clamp((t - g.d) / 0.6); if (u <= 0 || u >= 1) return; const x = g.x + Math.sin(u * 6 + i) * 2, y = -6 - 46 * u;
        if (d) blob(p, x, y, 1.4, i % 2 ? S[6] : A[5], 0, LINE); else p.dot(x, y, i % 2 ? S[6] : WHITE, 1 - u); });
    },
  };
}
