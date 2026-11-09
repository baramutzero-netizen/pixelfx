// 무례한 노크 — 날아가는 한 발 (용사 학원 마총사 gn_2) — a heavy magic slug: a fat mint round with a white-hot nose, a thick orange tracer,
// and teal rifling rings spiralling off it in a corkscrew. Loops while the host moves it. (0, 0) is the nose, flying right.
import { fit, TAU, WHITE } from "../../core/index.js";
import { POWDER, ARC, slug, tracer } from "./_gunner.js";

export const meta = {
  name: "Heavy slug",
  desc: "A fat mint magic slug with a white-hot nose, a thick orange tracer and teal rifling rings corkscrewing off it.",
  tags: ["arcane", "projectile", "gun", "gunner", "loop"],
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
      tracer(p, -12, 0, 0, 48, F[4], 0.8, 1.6);
      tracer(p, -12, 0, 0, 30, F[6], 0.9, 0.6);
      for (let i = 0; i < 4; i++) { const v = (u + i / 4) % 1, x = -14 - v * 34, ry = 4 + v * 4; for (let g = 0; g < TAU; g += 0.25) { const c = Math.cos(g + u * TAU * 2); p.dot(x + c * 2 + Math.sin(g) * 1.5, Math.sin(g) * ry, c > 0 ? A[5] : A[3], (1 - v) * 0.85); } }
      p.glow(-5, 0, 12, A[4], 0.55);
      slug(p, 0, 0, 0, 14, 2.8, A[6], A[4]);
      p.disc(-1, 0, 1.2, WHITE, 1);
    },
  };
}
