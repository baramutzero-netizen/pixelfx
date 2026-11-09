// 마력탄 (용사 학원 마총사 gn_b · gn_1) — a teal magic round flies: a mint slug with a white-hot tip, an orange powder tracer behind it
// and rifling rings spinning off its tail. Loops while the host moves it. (0, 0) is the tip, flying right.
import { fit, TAU, WHITE } from "../../core/index.js";
import { POWDER, ARC, slug, tracer } from "./_gunner.js";

export const meta = {
  name: "Magic round",
  desc: "A mint magic slug with a white-hot tip, an orange powder tracer and teal rifling rings spinning off its tail.",
  tags: ["arcane", "projectile", "gun", "gunner", "loop"],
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
      tracer(p, -8, 0, 0, 34, F[5], 0.9, 0.6);
      tracer(p, -8, 0, 0, 18, F[6], 0.8);
      for (let i = 0; i < 3; i++) { const v = (u + i / 3) % 1, x = -10 - v * 22, ry = 2.5 + v * 2.5; for (let g = 0; g < TAU; g += 0.35) { const c = Math.cos(g + u * TAU); p.dot(x + c * 1.2, Math.sin(g) * ry, c > 0 ? A[5] : A[3], (1 - v) * 0.8); } }
      p.glow(-3, 0, 8, A[4], 0.5);
      slug(p, 0, 0, 0, 9, 1.6, A[6], A[4]);
      p.dot(1, 0, WHITE, 1);
    },
  };
}
