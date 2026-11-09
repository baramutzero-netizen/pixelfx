// 혼의 갈취 (용사 학원 원정 보스 성터의 안개 망령 mw_2 — 약해진 적 하나 · 흡수) — the wraith pulls a foe's warmth out: violet mist tendrils
// reach in from the left and hook the chest (HIT 0.12 s — a cold burst), a pale soul orb swells out of the chest and tears free at LEAVE (0.35 s)
// — the host then flies it back to the wraith (wraith-wisp). Frost flecks scatter. (0, 0) is the feet. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { MIST, SOUL, burst, puff, pop, shrink, star, blob, capsule, LINE } from "./_boss_a.js";

export const meta = {
  name: "Soul siphon",
  desc: "Violet mist tendrils hook the chest, a pale soul orb swells out and tears free, frost flecks scatter.",
  tags: ["monster", "boss", "drain", "ghost", "soul", "one-shot"],
  size: [114, 96], origin: [66, 80], duration: 0.9, loop: false, fps: 30, bg: "dark",
  options: { palette: SOUL, seed: 81, chibi: false },
};

export const HIT = 0.12, LEAVE = 0.35;

export function create(o) {
  const V = fit(o.palette, 8), C = fit(MIST, 8), R = new Rng(o.seed), D = !!o.chibi;
  const flecks = Array.from({ length: D ? 4 : 10 }, () => ({ a: R.range(0, TAU), v: R.range(20, 40) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // tendrils from the left to the chest
      const reach = ease.outCubic(clamp(t / HIT)), back = clamp((t - LEAVE) / 0.25);
      for (let j = 0; j < 3; j++) {
        const y0 = -50 + j * 14, L = reach * (1 - back);
        if (L <= 0.02) continue;
        let px = -60, py = y0;
        for (let u = 0; u <= L; u += 0.02) {
          const x = -60 + 60 * u, y = y0 + (-28 - y0) * ease.inOutCubic(u) + Math.sin(u * 9 + t * 14 + j) * 3 * (1 - u);
          if (D) { if (u > 0) { capsule(p, px, py, x, y, 1.4, j === 1 ? C[5] : V[5]); } }
          else { p.dot(x, y, j === 1 ? C[5] : V[5], 0.85); p.dot(x, y + 1, V[3], 0.5); }
          px = x; py = y;
        }
      }
      const k = 1 - clamp((t - HIT) / 0.22);
      if (t >= HIT && k > 0) { if (D) star(p, 0, -28, 10 * pop(t, HIT, 0.05) * shrink(t, HIT + 0.05, HIT + 0.24), C[6], 0.4); else burst(p, 0, -28, 10 * (0.5 + 0.5 * k), C[6], V[5], k, 0.4); }
      // the soul orb swelling out of the chest
      const sw = clamp((t - HIT) / (LEAVE - HIT));
      if (t >= HIT && t < LEAVE + 0.02) {
        const r = 2 + 4 * ease.outBack(sw), x = -6 * sw, y = -28 - 2 * sw;
        if (D) blob(p, x, y, r, C[6], WHITE);
        else { p.glow(x, y, r * 2.4, C[5], 0.5); p.disc(x, y, r, C[6], 1); p.disc(x - 0.6, y - 0.6, r * 0.45, WHITE, 1); }
      }
      // frost flecks
      flecks.forEach((f) => {
        const v = clamp((t - HIT) / 0.5); if (v <= 0 || v >= 1) return;
        const x = Math.cos(f.a) * f.v * v, y = -28 + Math.sin(f.a) * f.v * v * 0.7 + 20 * v * v;
        if (D) blob(p, x, y, 1.5 * (1 - v) + 0.5, C[6], 0); else p.dot(x, y, v < 0.5 ? WHITE : C[5], 1 - v);
      });
      if (!D && t > LEAVE) { const pv = clamp((t - LEAVE) / 0.4); if (pv < 1) puff(p, -4, -28, 4 + 8 * pv, V[3], V[5], 0.4 * (1 - pv), 3); }
    },
  };
}
