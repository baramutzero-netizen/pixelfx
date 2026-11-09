// magic-round 의 데포르메 판 (용사 학원 마총사 gn_b · gn_1) — a chunky mint slug with a white nose, a thick orange tracer and one teal ring rolling off. Loops.
import { fit } from "../../core/index.js";
import { capsule, band, slugC, POWDER, ARC } from "./_chibi_gunner.js";

export const meta = {
  name: "Magic round (chibi)",
  desc: "Chunky: a mint slug with a white nose, a thick orange tracer behind it and one teal ring rolling off its tail.",
  tags: ["arcane", "projectile", "gun", "gunner", "chibi", "loop"],
  size: [60, 24], origin: [48, 12], duration: 0.2, loop: true, fps: 30, bg: "dark",
  options: { palette: ARC },
};

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const u = (t / 0.2) % 1;
      capsule(p, -30, 0, -6, 0, 1.4, F[5], true);
      band(p, -10 - u * 14, 0, 1.6 + u, 3, 1.6, A[5], A[6], (a) => Math.cos(a) <= 0.2);
      slugC(p, 0, 0, 0, 10, 2.2, A[5]);
    },
  };
}
