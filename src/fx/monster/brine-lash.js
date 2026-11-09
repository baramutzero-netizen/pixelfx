// 촉수 후려치기 (용사 학원 원정 보스 '소금 심연의 촉수' mb_b — 적 단일) — a navy tentacle rears up from behind the attacker's side,
// curls over and lashes down across the target at 0.2 s: a white crack, aqua brine bursting off the body, salt chips, then it whips back.
// (0, 0) is the target's feet; the lash comes from the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { DEEP, AQUA, SALT, spine, tentacle, crystal, drops, puff } from "./_brine.js";
import { star, blob, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Brine lash",
  desc: "A deep-sea tentacle rears up, curls over and lashes down across the target: a white crack, brine bursting, salt chips, then it whips back.",
  tags: ["monster", "boss", "attack", "water", "tentacle", "one-shot"],
  size: [128, 104], origin: [72, 92], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: AQUA, seed: 71, d: false },
};

export const HIT = 0.2;
const CY = -20;

export function create(o) {
  const A = fit(o.palette, 8), D = fit(DEEP, 8), S = fit(SALT, 8), R = new Rng(o.seed), d = !!o.d;
  const sp = Array.from({ length: d ? 5 : 14 }, () => ({ a: R.range(-1.9, 0.5), v: R.range(30, 74), r: R.range(1.3, 2.2) }));
  const chips = Array.from({ length: d ? 2 : 5 }, () => ({ a: R.range(-1.4, 0.2), v: R.range(30, 55), s: R.range(0.8, 1.3) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // the arm: base low on the left, heading swings from rearing (up) through the lash (down-right) and back
      const up = ease.outCubic(clamp(t / 0.12)), lash = ease.inCubic(clamp((t - 0.1) / (HIT - 0.1))), back = ease.inOutCubic(clamp((t - 0.36) / 0.3));
      const h = -1.58 + 0.13 * lash - 0.2 * back, curl = 0.002 + 0.01 * lash - 0.006 * back;
      const L = (40 + 38 * up + 47 * lash) * (1 - 0.6 * back), k = 1 - smooth(0.52, 0.72, t);
      const pts = spine(-62, -6 + 6 * back, h, L, curl, 6);
      if (k > 0) {
        if (!d && t < HIT + 0.06 && lash > 0.2) { // motion smear behind the lashing tip
          const pt = spine(-62, -6, h - 0.05, L * 0.97, curl * 0.7, 6);
          pt.forEach(([x, y], i) => { if (i > pt.length * 0.4) p.dot(x, y, A[4], 0.45 * lash); });
        }
        tentacle(p, pts, d ? 5 : 5.5, D, A, k, d, 1);
      }
      // contact: a white crack, a ring of brine, drops and salt chips
      const v = t - HIT;
      if (v >= 0) {
        const fl = 1 - clamp(v / 0.14);
        if (fl > 0) {
          if (d) star(p, 2, CY, 13 * (0.6 + 0.4 * fl) * (1 + 0.3 * (1 - fl)), A[5], 0.4);
          else { p.glow(2, CY, 22, A[4], 0.7 * fl); p.line(-12, CY - 14, 16, CY + 10, WHITE, fl); p.line(-11, CY - 13, 17, CY + 9, A[6], fl * 0.8); p.disc(2, CY, 3 * fl + 1, WHITE, fl); }
        }
        const rv = clamp(v / 0.32);
        if (rv < 1) {
          if (d) { const r = 6 + 14 * ease.outCubic(rv); for (let a = 0; a < 6.28; a += 0.5) if ((a * 7) % 2 < 1.3) blob(p, 4 + Math.cos(a) * r * 0.55, CY + Math.sin(a) * r, 1.6 * (1 - rv), A[4], 0, LINE); }
          else { const rx = 4 + 6 * ease.outCubic(rv), ry = 6 + 16 * ease.outCubic(rv); for (let a = 0; a < 6.283; a += 0.5 / ry) p.dot(5 + Math.cos(a) * rx, CY + Math.sin(a) * ry, A[5], 1 - rv); }
        }
        drops(p, 4, CY, sp, Math.min(v, 0.5), A, 1 - clamp((v - 0.25) / 0.25), d);
        chips.forEach((c, i) => { const u = Math.min(v, 0.45), x = 4 + Math.cos(c.a) * c.v * u, y = CY + Math.sin(c.a) * c.v * u + 120 * u * u, kk = 1 - clamp((v - 0.3) / 0.15);
          if (kk > 0) crystal(p, x, y, 4 * c.s, 1.6 * c.s, i % 2 ? 1 : -1, S, kk, d); });
      }
    },
  };
}
