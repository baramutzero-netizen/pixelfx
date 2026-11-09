// heavy-slug 의 데포르메 판 (용사 학원 마총사 gn_2) — a fat chunky mint slug, a thick orange tracer and two teal rings rolling off. Loops.
import { fit } from "../../core/index.js";
import { capsule, band, slugC, POWDER, ARC } from "./_chibi_gunner.js";

export const meta = {
  name: "Heavy slug (chibi)",
  desc: "Chunky: a fat mint slug with a white nose, a thick orange tracer and two teal rings rolling off its tail.",
  tags: ["arcane", "projectile", "gun", "gunner", "chibi", "loop"],
  size: [80, 36], origin: [62, 18], duration: 0.2, loop: true, fps: 30, bg: "dark",
  options: { palette: ARC },
};

export function create(o) {
  const A = fit(o.palette, 8), F = fit(POWDER, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const u = (t / 0.2) % 1;
      capsule(p, -48, 0, -10, 0, 2.4, F[5], true);
      for (let i = 0; i < 2; i++) { const v = (u + i / 2) % 1; band(p, -14 - v * 26, 0, 2 + v * 1.5, 3, 2, A[5], A[6], (a) => Math.cos(a) <= 0.2); }
      slugC(p, 0, 0, 0, 15, 3.4, A[5]);
    },
  };
}
