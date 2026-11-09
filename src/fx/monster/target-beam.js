// 표적 광선 (용사 학원 마물 '마력 표적구' mon_target_0 — 적 하나) — the floating target fires a thin violet beam that lands on the chest at
// 0.12 s: a little red / white target face flashes on the spot, a violet star, sparks. (0, 0) is the target's feet; the beam comes from the left. o.d chunky.
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { burst, bits, capsule, LINE } from "./_d12kit.js";
import { MANA, face } from "./_target.js";

export const meta = {
  name: "Target beam",
  desc: "A thin violet practice beam shoots in and lands on the chest: a small red-and-white target face flashes, a violet star, sparks.",
  tags: ["monster", "attack", "beam", "arcane", "one-shot"],
  size: [160, 90], origin: [118, 76], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: MANA, seed: 1211, d: false },
};

export const HIT = 0.12;
const CY = -24, X0 = -112, Y0 = -42;

export function create(o) {
  const P = fit(o.palette, 8), R = new Rng(o.seed), d = !!o.d;
  const sp = Array.from({ length: d ? 4 : 9 }, () => ({ a: R.range(-2.4, 2.4), v: R.range(35, 70), r: R.range(1, 1.6) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const go = ease.outQuad(clamp(t / HIT)), v = t - HIT, bk = 1 - smooth(HIT + 0.04, HIT + 0.16, t);
      if (bk > 0) {
        const x1 = X0 + (2 - X0) * go, y1 = Y0 + (CY - Y0) * go, x0 = v > 0 ? X0 + (2 - X0) * clamp(v / 0.12) : X0, y0 = v > 0 ? Y0 + (CY - Y0) * clamp(v / 0.12) : Y0;
        if (d) capsule(p, x0, y0, x1, y1, 1.8, P[5], WHITE, LINE);
        else { p.glowLine(x0, y0, x1, y1, 4, P[4], 0.5 * bk); p.beam(x0, y0, x1, y1, 2.4, P[5], bk); p.line(x0, y0, x1, y1, WHITE, bk); }
      }
      if (v >= 0) {
        const fk = 1 - smooth(0.12, 0.3, v), fs = Math.min(1, v / 0.05);
        if (fk > 0) face(p, 4, CY, 9 * fs, 1, fk, d);
        burst(p, 4, CY, 11, v, P, d, 0.3); bits(p, 4, CY, sp, v, P, d, 60);
      }
    },
  };
}
