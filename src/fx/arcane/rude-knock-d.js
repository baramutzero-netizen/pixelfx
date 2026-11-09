// rude-knock 의 데포르메 판 (용사 학원 마총사 gn_2) — a big orange star and three thick knock rings at the chest, then a thick teal streak runs out of the back,
// a star bursts behind, three chunky shards fly and one smoke blob rises. part: back | front | all (see rude-knock).
import { fit, clamp, ease } from "../../core/index.js";
import { pop, shrink, star, band, blob, capsule, POWDER, ARC, BRASS, SMOKE } from "./_chibi_gunner.js";

export const meta = {
  name: "Rude knock (chibi)",
  desc: "Chunky: a big star and three knock rings at the chest, then a thick teal streak runs out of the back, a star bursts behind and three shards fly.",
  tags: ["arcane", "impact", "gun", "gunner", "pierce", "chibi", "one-shot"],
  size: [184, 112], origin: [62, 96], duration: 1.1, loop: false, fps: 30, bg: "ground",
  options: { palette: ARC, part: "all" },
};

const CY = -17, SHARDS = [[-0.6, 90, 0], [-0.1, 110, 1], [0.35, 80, 0]];

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), B = fit(BRASS, 8), S = fit(SMOKE, 8), BACK = o.part !== "front", FRONT = o.part !== "back";
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      if (BACK) {
        const sm = clamp((t - 0.2) / 0.7);
        if (sm > 0 && sm < 1) blob(p, 40, CY - 4 - 16 * sm, 3 + 3 * sm * shrink(t, 0.7, 0.9), S[5], S[6]);
        const run = ease.outCubic(clamp((t - 0.03) / 0.16)), w = 2.6 * shrink(t, 0.2, 0.55);
        if (w > 0.4) capsule(p, 6, CY, 8 + 100 * run, CY, w, A[5], true);
        [26, 52].forEach((x, i) => { const v = clamp((t - 0.06 - i * 0.06) / 0.35); if (v > 0 && v < 1) band(p, x + 8 * v, CY, 2 + 2 * v, 3 + 1.5 * ease.outCubic(v), 2 * (1 - v) + 0.6, i ? A[5] : F[5], i ? A[6] : F[6]); });
        if (t >= 0.04) star(p, 16, CY, 11 * pop(t, 0.04, 0.06) * shrink(t, 0.1, 0.26), F[5], 0.4);
        SHARDS.forEach(([a, s, c]) => { const u = clamp((t - 0.06) / 0.6); if (u <= 0 || u >= 1) return; const tt = u * 0.6, y = CY + Math.sin(a) * s * tt + 120 * tt * tt; if (y > 0) return;
          blob(p, 14 + Math.cos(a) * s * tt, y, 2.2 * shrink(t, 0.45, 0.66), c ? B[5] : S[5], c ? B[6] : S[6]); });
      }
      if (FRONT) {
        [0, 0.07, 0.14].forEach((d, i) => { const v = clamp((t - d) / 0.28); if (v > 0 && v < 1) band(p, -6 - 6 * v, CY, 2 + 2 * v, 2.2 + (1.6 + i * 0.3) * ease.outCubic(v), 2.4 * (1 - v) + 0.6, i === 2 ? F[6] : F[5], F[6]); });
        star(p, -2, CY, 14 * pop(t, 0, 0.06) * shrink(t, 0.06, 0.24), F[5], 0);
      }
    },
  };
}
