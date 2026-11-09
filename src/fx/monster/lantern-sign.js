// 거짓 이정표 (용사 학원 마물 '길 잃은 등불' mon_lantern_1 — 적 전체 명중 저하 · 맞는 적마다) — a false signpost: over each head a ghostly
// purple arrow sign pops up at 0.3 s and keeps swinging to point the wrong way, two green wisps circle above it, a chevron points down.
// (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { chev, shape, LINE, blob } from "./_d12kit.js";
import { WISP, DUSK, wisp } from "./_lantern.js";
import { pop } from "../holy/_chibi.js";

export const meta = {
  name: "False signpost",
  desc: "A ghostly purple arrow sign pops up over the head and keeps swinging the wrong way, green wisps circling it, a chevron pointing down.",
  tags: ["monster", "debuff", "accuracy", "dark", "one-shot"],
  size: [100, 120], origin: [50, 110], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: DUSK, seed: 1242, d: false },
};

export const SET = 0.3;
const HY = -66;

export function create(o) {
  const P = fit(o.palette, 8), W = fit(WISP, 8), d = !!o.d;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const s = pop(t, SET - 0.12, 0.18) * (1 - smooth(0.85, 1.05, t)), sw = Math.sin((t - SET) * 9) * 0.5 * smooth(SET, SET + 0.1, t);
      if (s > 0) {
        const c = Math.cos(sw), sn = Math.sin(sw), L = 14 * s, H = 5 * s, tr = (x, y) => [x * c - y * sn, HY + x * sn + y * c];
        const pts = [[-L, -H], [L * 0.5, -H], [L * 0.5, -H * 1.8], [L * 1.2, 0], [L * 0.5, H * 1.8], [L * 0.5, H], [-L, H]].map(([x, y]) => tr(x, y));
        if (d) shape(p, pts, P[4], LINE); else { p.glow(0, HY, 16 * s, P[4], 0.35); p.poly(pts, P[3], 0.85); p.polyline(pts.concat([pts[0]]), P[6], 0.9); }
        if (!d) p.line(0, HY + 6 * s, 0, HY + 14 * s, P[4], 0.7);
        for (let i = 0; i < 2; i++) { const a = t * 5 + i * Math.PI, x = Math.cos(a) * 18, y = HY - 4 + Math.sin(a) * 5; wisp(p, x, y, 2.6, t, s, d); }
      }
      const u = clamp((t - SET) / 0.5); if (u > 0 && u < 1) chev(p, 0, -44 + 10 * u, 5, -1, W[5], 1 - u, d);
    },
  };
}
