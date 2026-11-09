// gun-cylinder 의 데포르메 판 (용사 학원 마총사 고유 효과) — a chunky teal cylinder pops up at the muzzle and clicks round, a big orange star,
// a chunky brass casing flips out and one smoke blob rises. (0, 0) is the muzzle, facing right.
import { fit, clamp, ease, TAU } from "../../core/index.js";
import { pop, shrink, star, blob, cylC, casingC, POWDER, ARC, BRASS, SMOKE } from "./_chibi_gunner.js";

export const meta = {
  name: "Gun cylinder (chibi)",
  desc: "Chunky: a teal cylinder pops up at the muzzle and clicks round, a big orange star, a brass casing flips out, one smoke blob rises.",
  tags: ["arcane", "cast", "gun", "gunner", "chibi", "one-shot"],
  size: [90, 60], origin: [36, 32], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: ARC },
};

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8), B = fit(BRASS, 8), S = fit(SMOKE, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const sm = clamp((t - 0.12) / 0.55);
      if (sm > 0 && sm < 1) blob(p, 6 + 3 * sm, -6 - 16 * ease.outCubic(sm), 3.2 * shrink(t, 0.45, 0.67), S[5], S[6]);
      const ck = pop(t, 0, 0.12) * shrink(t, 0.4, 0.6);
      cylC(p, 12, 0, 9 * ck, -Math.PI / 2 + ease.outCubic(clamp((t - 0.05) / 0.12)) * (TAU / 6), A[5], A[6], A[2], (i) => (i < 5 ? F[5] : 0));
      const st = pop(t, 0, 0.06) * shrink(t, 0.06, 0.22);
      star(p, 6, 0, 11 * st, F[5], 0);
      const cu = clamp((t - 0.05) / 0.5);
      if (cu > 0 && cu < 1) { const tt = cu * 0.5; casingC(p, -14 - 30 * tt, -4 - 46 * tt + 150 * tt * tt, tt * 18, B[5]); }
    },
  };
}
