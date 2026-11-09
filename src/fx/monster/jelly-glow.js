// 심해 발광 (용사 학원 원정 마물 '심해 염수해파리' mon_jelly_3 — 적 전체 필살기) — three glowing jellyfish drift over the line trailing tentacles and
// pulse: three flashes of deep light rain down on the line (0.5 · 0.85 · 1.15 s — each a ring of glow on the floor, motes falling), then at 1.5 s they
// burst together — the whole line drowned in violet-cyan light, a great ring, sparkling motes and venom drops. (0, 0) is the middle of the line's feet;
// the line is 240 px wide. part: back (the jellyfish, far halves, the glow) | front (near halves, motes and drops) | all. o.d chunky.
import { Rng, fit, clamp, ease, smooth, TAU } from "../../core/index.js";
import { floorRing, band, flash, star, spray, fade, popIn } from "./_bellcrab.js";
import { TOX, BIO, dome, tentacle } from "./_jelly.js";

export const meta = {
  name: "Abyssal glow",
  desc: "Three glowing jellyfish drift over the line and pulse three flashes of deep light down on it, then burst together — the line drowned in light, a great ring.",
  tags: ["monster", "attack", "area", "ultimate", "poison", "light", "one-shot"],
  size: [364, 256], origin: [182, 206], duration: 2.2, loop: false, fps: 30, bg: "ground",
  options: { palette: BIO, seed: 344, part: "all", d: false },
};
export const HITS = [0.5, 0.85, 1.15, 1.5];
export const FINAL = 1.5;
const SY = 0.27, JX = [-72, 4, 76], JY = [-92, -104, -90];

export function create(o) {
  const B = fit(o.palette, 8), T = fit(TOX, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const motes = Array.from({ length: d ? 8 : 24 }, () => ({ x: R.range(-130, 130), t0: R.range(0.4, 1.3), v: R.range(60, 110), c: R.range(0, 1) }));
  const big = Array.from({ length: d ? 8 : 20 }, () => ({ a: -Math.PI / 2 + R.range(-1.4, 1.4), v: R.range(60, 130), r: R.range(1.4, 2.6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const v = t - FINAL, in_ = ease.outCubic(clamp(t / 0.4)), gone = fade(v, 0.05, 0.25);
      if (BACK) JX.forEach((x, i) => { let pulse = 0; HITS.forEach((h) => { const u = t - h + 0.05; if (u > 0 && u < 0.25) pulse = Math.max(pulse, Math.sin((u / 0.25) * Math.PI)); });
        const y = JY[i] - 30 * (1 - in_) + Math.sin(t * 3 + i * 2) * 3, sq = 1 - pulse * 0.25, k = in_ * gone;
        if (k <= 0) return;
        if (!d) p.glow(x, y - 6, 22 + 10 * pulse, B[5], (0.25 + 0.4 * pulse) * k);
        for (let j = -2; j <= 2; j++) tentacle(p, x + j * 4, y, x + j * 6, y + 26 + Math.abs(j) * 2, 3, t * 6 + j + i, j % 2 ? B[4] : B[5], 0.75 * k, d);
        dome(p, x, y, 13, sq, B, k, d); });
      // three flashes raining down
      HITS.slice(0, 3).forEach((h, i) => { const w = clamp((t - h) / 0.45); if (w <= 0 || w >= 1) return; const r = 30 + 100 * ease.outCubic(w);
        if (d) band(p, 0, 0, r, SY, 3 * (1 - w) + 0.8, B[5], B[6], keep); else { floorRing(p, 0, 0, r, SY, B[5], 1 - w, half, 2); floorRing(p, 0, 0, r * 0.92, SY, T[4], (1 - w) * 0.6, half, 1.2); }
        if (BACK) flash(p, 0, -40, 110, B[4], 0.3 * (1 - w), d); });
      if (FRONT) motes.forEach((m) => { const u = (t - m.t0) / 0.6; if (u <= 0 || u >= 1 || t > FINAL + 0.3) return; const y = -130 + m.v * u * 1.4; if (y > -2) return; if (d) star(p, m.x, y, 2.5, m.c > 0.5 ? B[5] : T[5], u * 3); else { p.dot(m.x, y, m.c > 0.5 ? B[6] : T[5], 1 - u); p.dot(m.x, y - 1, B[4], (1 - u) * 0.5); } });
      if (v < 0) return;
      if (BACK) flash(p, 0, -60, 170, B[5], 0.55 * fade(v, 0, 0.45), d);
      if (BACK) JX.forEach((x, i) => { const s = popIn(v, 0.06) * fade(v, 0.06, 0.3); if (s > 0) star(p, x, JY[i], 16 * s + 3, B[6], v * 2); });
      for (const [dl, c] of [[0, B[6]], [0.08, B[5]], [0.16, T[5]]]) { const u = clamp((v - dl) / 0.5); if (u > 0 && u < 1) { const r = 40 + 140 * ease.outCubic(u); if (d) band(p, 0, 0, r, SY, 4 * (1 - u) + 1, c, c, keep); else floorRing(p, 0, 0, r, SY, c, 1 - u, half, 2); } }
      if (FRONT) spray(p, 0, -20, big, Math.min(v, 0.6), B[5], T[4], fade(v, 0.42, 0.6), d, 200);
    },
  };
}
