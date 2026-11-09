// 끝나지 않은 경계 (용사 학원 마물 '안개 창병' mon_sentry_3 — 전열 한 명 필살기) — the last order still holds: a fog-grey gate arch rises behind
// the student, three rusted spears stab out of the fog (0.45 · 0.75 · 1.0 s — chest, low, high), then at 1.4 s one great spear drives straight
// through with the gate slamming shut behind: a rust star, a wide fog ring, rust flakes and fog blown out. (0, 0) is the target's feet; from the left.
// part: back (the gate, far halves) | front (spears, stars, flakes) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { burst, bits, ring, puff, fog, capsule, LINE } from "./_d12kit.js";
import { RUST, MIST, spear } from "./_sentry.js";

export const meta = {
  name: "Endless watch",
  desc: "A fog gate rises behind one student, three rusted spears stab out of the fog, then one great spear drives through as the gate slams shut.",
  tags: ["monster", "attack", "melee", "pierce", "ultimate", "fog", "one-shot"],
  size: [250, 190], origin: [150, 152], duration: 2.1, loop: false, fps: 30, bg: "ground",
  options: { palette: RUST, seed: 1224, part: "all", d: false },
};

export const HITS = [0.45, 0.75, 1.0, 1.4];
export const FINAL = 1.4;
const CY = -24, DY = [0, 10, -12];

export function create(o) {
  const P = fit(o.palette, 8), M = fit(MIST, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const fl = HITS.map((_, i) => Array.from({ length: d ? (i === 3 ? 6 : 3) : i === 3 ? 16 : 6 }, () => ({ a: R.range(-2.6, 0.5), v: R.range(40, i === 3 ? 110 : 70), r: R.range(1.1, 2) })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = 1 - smooth(1.75, 2.0, t), rise = ease.outCubic(clamp(t / 0.4));
      if (k > 0 && (BACK || !d)) fog(p, 0, 0, 60, M[3], M[5], k * 0.7 * rise, d);
      // the gate arch behind the student (back layer)
      if (BACK && k > 0) {
        const h = 60 * rise, w = 30, slam = clamp((t - FINAL) / 0.08), kk = k * (0.55 + 0.45 * slam);
        if (d) { capsule(p, -w, -2, -w, -2 - h, 3, M[3], false, LINE); capsule(p, w, -2, w, -2 - h, 3, M[3], false, LINE); capsule(p, -w, -2 - h, w, -2 - h, 3, M[4], false, LINE); }
        else { p.beam(-w, -2, -w, -2 - h, 5, M[3], kk); p.beam(w, -2, w, -2 - h, 5, M[3], kk); p.arc(0, -2 - h + 6, w, 3, Math.PI, Math.PI * 2, M[4], kk); for (let y = 0; y < h; y += 8) p.line(-w + 3, -4 - y, w - 3, -4 - y, M[2], 0.25 * kk * slam); }
      }
      HITS.slice(0, 3).forEach((H, i) => { const y = CY + DY[i], go = ease.outCubic(clamp((t - (H - 0.1)) / 0.1)), v = t - H, kk = 1 - smooth(H + 0.12, H + 0.22, t);
        if (FRONT && go > 0 && kk > 0) spear(p, -70 + 74 * go, y, Math.PI, 52, kk, d);
        if (FRONT && v >= 0) { burst(p, 6, y, 10, v, P, d, i); bits(p, 6, y, fl[i], v, P, d, 140); } });
      const v = t - FINAL, go = ease.inQuad(clamp((t - (FINAL - 0.12)) / 0.12));
      if (FRONT && go > 0 && v < 0.3) spear(p, -100 + 112 * go, CY, Math.PI, 90, 1 - clamp((v - 0.15) / 0.15), d);
      if (v >= 0) {
        if (FRONT) { burst(p, 8, CY, 18, v, P, d, 0.5); bits(p, 8, CY, fl[3], v, P, d, 160, 0.42); const pu = clamp(v / 0.5); if (!d && pu < 1) for (const s of [-1, 1]) puff(p, s * (10 + 40 * pu), -4, 5 + 6 * pu, M[4], M[6], 1 - pu); }
        const rv = clamp(v / 0.55); if (rv < 1) { ring(p, 0, -1, 26 + 64 * ease.outCubic(rv), M[6], WHITE, 1 - rv, half, d, 2); ring(p, 0, -1, 20 + 50 * ease.outCubic(rv), P[5], P[6], (1 - rv) * 0.8, half, d, 1.4); }
      }
    },
  };
}
