// 백무의 사냥 (용사 학원 마물 '안개 사냥개' mon_foghound_3 — 약한 적 한 명 필살기) — the white fog hunt: fog rolls in round the weakest student,
// frost jaws strike out of it three times from different sides (0.5 · 0.8 · 1.05 s), then at 1.4 s a great pair of jaws closes on them while ice
// spikes jump up from the floor behind: a frost burst, a wide frost ring, shards. (0, 0) is the target's feet.
// part: back (fog behind, the ice spikes, far halves) | front (jaws, bursts, shards, near halves) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { burst, bits, ring, fog, shape, LINE } from "./_d12kit.js";
import { FROST, FOG, jaws } from "./_foghound.js";

export const meta = {
  name: "White fog hunt",
  desc: "Fog rolls round the weakest student, frost jaws strike from it three times, then great jaws close as ice spikes jump up behind.",
  tags: ["monster", "attack", "bite", "ultimate", "frost", "one-shot"],
  size: [200, 172], origin: [100, 138], duration: 2.1, loop: false, fps: 30, bg: "ground",
  options: { palette: FROST, seed: 1234, part: "all", d: false },
};

export const HITS = [0.5, 0.8, 1.05, 1.4];
export const FINAL = 1.4;
const CY = -24, SIDE = [[-1, 0], [1, -8], [-1, 8]];

export function create(o) {
  const P = fit(o.palette, 8), F = fit(FOG, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const sh = HITS.map((_, i) => Array.from({ length: d ? (i === 3 ? 6 : 3) : i === 3 ? 16 : 6 }, () => ({ a: R.range(-2.9, -0.2), v: R.range(40, i === 3 ? 110 : 70), r: R.range(1.1, 2) })));
  const spikes = Array.from({ length: d ? 5 : 7 }, (_, i) => ({ x: -42 + i * (84 / ((d ? 5 : 7) - 1)), h: R.range(18, 36), w: R.range(4, 7) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(1.75, 2.0, t), roll = ease.outCubic(clamp(t / 0.4));
      if (k > 0) { if (BACK) fog(p, 0, -6, 70 * roll, F[4], F[6], k * 0.7, d); if (FRONT && !d) fog(p, 0, 2, 56 * roll, F[5], F[6], k * 0.5, d); }
      HITS.slice(0, 3).forEach((H, i) => { const [s, dy] = SIDE[i], go = ease.outCubic(clamp((t - (H - 0.1)) / 0.1)), v = t - H, kk = 1 - smooth(H + 0.1, H + 0.2, t);
        if (FRONT && go > 0 && kk > 0) jaws(p, s * (34 - 32 * go), CY + dy, 26, v < 0 ? 1 : 0.1, kk, d);
        if (FRONT && v >= 0) { burst(p, 2, CY + dy, 10, v, P, d, i); bits(p, 2, CY + dy, sh[i], v, P, d, 120); } });
      const v = t - FINAL, close = ease.inQuad(clamp((t - (FINAL - 0.18)) / 0.18));
      if (FRONT && close > 0 && v < 0.2) jaws(p, 2, CY, 40, 1.6 * (1 - close) + 0.05, 1 - clamp(v / 0.2), d);
      if (v >= 0) {
        if (BACK) spikes.forEach((s, i) => { const up = ease.outBack(clamp((v - Math.abs(s.x) / 400) / 0.12)), kk = 1 - smooth(0.35, 0.55, v); if (up <= 0 || kk <= 0) return; const h = s.h * up, y = -10 - Math.abs(s.x) * 0.1;
          if (d) shape(p, [[s.x - s.w, y], [s.x, y - h], [s.x + s.w, y]], i % 2 ? P[5] : P[6], LINE);
          else { p.tri(s.x - s.w, y, s.x, y - h, s.x + s.w, y, P[4], kk); p.tri(s.x - s.w * 0.3, y, s.x, y - h, s.x + s.w * 0.4, y, P[6], kk); } });
        if (FRONT) { burst(p, 2, CY, 18, v, P, d, 0.4); bits(p, 2, CY, sh[3], v, P, d, 150, 0.42); }
        const rv = clamp(v / 0.55); if (rv < 1) { ring(p, 0, -1, 26 + 64 * ease.outCubic(rv), WHITE, P[6], 1 - rv, half, d, 2); ring(p, 0, -1, 20 + 50 * ease.outCubic(rv), P[5], P[6], (1 - rv) * 0.8, half, d, 1.4); }
      }
    },
  };
}
