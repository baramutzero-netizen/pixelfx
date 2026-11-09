// 귀로 없는 밤 (용사 학원 마물 '길 잃은 등불' mon_lantern_3 — 적 전체 필살기) — a night with no way home: dusk-purple dark pools on the floor
// under the line, a ring of green wisps circles above it, four dive one after another (0.5 · 0.85 · 1.15 · 1.4 s — each a green flare on the
// floor), then at 1.75 s the rest fall at once and a wave of green ghost-fire sweeps the whole line. (0, 0) is the middle of the line's feet; the
// line is 240 px wide. part: back (the dark pool, wisps behind, far halves, the fire wall's back) | front | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE, TAU } from "../../core/index.js";
import { burst, ring, blob, puff } from "./_d12kit.js";
import { WISP, DUSK, wisp } from "./_lantern.js";
import { band } from "../holy/_chibi.js";

export const meta = {
  name: "Night with no way home",
  desc: "Dusk pools under the line, green wisps circle overhead and dive one by one, then all fall at once in a sweeping wave of green ghost-fire.",
  tags: ["monster", "attack", "area", "ultimate", "dark", "fire", "one-shot"],
  size: [352, 226], origin: [176, 178], duration: 2.4, loop: false, fps: 30, bg: "ground",
  options: { palette: WISP, seed: 1244, part: "all", d: false },
};

export const HITS = [0.5, 0.85, 1.15, 1.4, 1.75];
export const FINAL = 1.75;
const SY = 0.3, XS = [-80, 60, -24, 96, 0], N = 9;

export function create(o) {
  const P = fit(o.palette, 8), D = fit(DUSK, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const NF = d ? 9 : 22, flames = Array.from({ length: NF }, (_, i) => ({ x: -130 + (260 * i) / (NF - 1) + R.range(-4, 4), h: R.range(20, 42), ph: R.next() }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(2.15, 2.4, t), pool = ease.outCubic(clamp(t / 0.4));
      if (k <= 0) return;
      if (BACK) { if (d) band(p, 0, -1, 120 * pool, SY, 10, D[2], D[3], null); else { p.ellipse(0, -1, 130 * pool, 130 * SY * pool, D[1], 0.45 * k); p.ellipse(0, -1, 100 * pool, 100 * SY * pool, D[2], 0.35 * k); } }
      ring(p, 0, -1, 128 * pool, D[5], D[6], k * 0.8, half, d, 1.4);
      // the circling wisps (overhead — the far ones on the back layer, the near ones in front)
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU + t * 1.6, x = Math.cos(a) * 110, y = -72 + Math.sin(a) * 12, near = Math.sin(a) > 0;
        const dive = i < 4 ? HITS[i] : FINAL, fall = clamp((t - (dive - 0.16)) / 0.16), tx = i < 4 ? XS[i] : XS[4] + (i - 6) * 30;
        if (t > dive) continue;
        const wx = x + (tx - x) * ease.inQuad(fall), wy = y + (-4 - y) * ease.inQuad(fall), show = smooth(0.05 + i * 0.03, 0.25 + i * 0.03, t);
        if (show <= 0 || (near && !FRONT) || (!near && !BACK && fall === 0) || (fall > 0 && !FRONT)) continue;
        wisp(p, wx, wy, 4.5, t + i, show * k, d, fall > 0 ? 0 : -1);
      }
      HITS.slice(0, 4).forEach((H, i) => { const v = t - H, x = XS[i]; if (v < 0) return;
        const rv = clamp(v / 0.35); if (rv < 1) ring(p, x, -1, 8 + 22 * ease.outCubic(rv), P[5], WHITE, 1 - rv, half, d, 1.2);
        if (FRONT) burst(p, x, -10, 10, v, P, d, i); });
      const v = t - FINAL;
      if (v >= 0) {
        const sweep = ease.outCubic(clamp(v / 0.3)), fk = 1 - smooth(0.25, 0.6, v);
        flames.forEach((f, i) => { const front = i % 2 === 0; if ((front && !FRONT) || (!front && !BACK)) return; if (Math.abs(f.x) > 140 * sweep) return;
          const h = f.h * fk * (0.8 + 0.2 * Math.sin(t * 30 + f.ph * 9)), y = front ? 2 : -6; if (h < 2) return;
          if (d) { blob(p, f.x, y - h * 0.35, h * 0.28, P[4], P[6]); blob(p, f.x, y - h * 0.75, h * 0.16, P[5], WHITE); }
          else { p.glow(f.x, y - h * 0.4, h * 0.6, P[4], 0.35 * fk); p.tri(f.x - 5, y, f.x + Math.sin(t * 20 + i) * 3, y - h, f.x + 5, y, P[4], fk); p.tri(f.x - 2.5, y, f.x, y - h * 0.6, f.x + 2.5, y, P[6], fk); } });
        const rv = clamp(v / 0.6); if (rv < 1) { ring(p, 0, -1, 40 + 110 * ease.outCubic(rv), WHITE, P[6], 1 - rv, half, d, 2); ring(p, 0, -1, 30 + 96 * ease.outCubic(rv), P[5], P[6], (1 - rv) * 0.8, half, d, 1.4); }
        if (FRONT && !d) { const pu = clamp(v / 0.6); if (pu < 1) for (const s of [-1, 1]) puff(p, s * (30 + 90 * pu), -6, 6 + 8 * pu, D[4], D[6], (1 - pu) * 0.6); }
      }
    },
  };
}
