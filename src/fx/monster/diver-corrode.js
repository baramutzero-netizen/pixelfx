// 부식 염수 (용사 학원 원정 마물 '침몰한 잠수병' mon_diver_1 — 적 전체 방어력 감소 · 맞는 적마다) — rust-brown brine bubbles fizz up round each
// target and burst into corroding drips; little rust stains bloom on the body and at 0.3 s two rust chevrons sink past the head.
// (0, 0) is the target's feet. o.d chunky.
import { Rng, fit, clamp, ease } from "../../core/index.js";
import { bubbles, chevs, flash, blob, LINE, fade, popIn } from "./_bellcrab.js";
import { RUSTB, DEEPW } from "./_diver.js";

export const meta = {
  name: "Corroding brine",
  desc: "Rust-brown brine bubbles fizz up round the body and burst into drips, rust stains bloom and two rust chevrons sink past the head.",
  tags: ["monster", "debuff", "water", "rust", "one-shot"],
  size: [108, 120], origin: [54, 104], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: RUSTB, seed: 352, d: false },
};
export const SET = 0.3;
const HY = -62;

export function create(o) {
  const R0 = fit(o.palette, 8), W = fit(DEEPW, 8), R = new Rng(o.seed), d = !!o.d;
  const bb = Array.from({ length: d ? 5 : 13 }, () => ({ x: R.range(-16, 16), t0: R.range(0, 0.45), v: R.range(55, 95), r: R.range(1.4, 2.8), w: R.range(0, 6) }));
  const st = Array.from({ length: d ? 3 : 6 }, () => ({ x: R.range(-9, 9), y: R.range(-44, -12), r: R.range(1.4, 2.6), t0: R.range(0.1, 0.35) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = fade(t, 0.7, 1.0), v = t - SET;
      bubbles(p, 0, -6, bb, t, R0[3], R0[5], k, d, 0.5);
      st.forEach((s) => { const g = popIn(t - s.t0, 0.15) * k; if (g <= 0) return; if (d) blob(p, s.x, s.y, s.r * g, R0[2], 0, LINE); else { p.disc(s.x, s.y, s.r * g, R0[2], 0.75 * k); p.dot(s.x + 0.5, s.y - 0.5, R0[4], k); } });
      if (v < 0) return;
      flash(p, 0, HY + 8, 16, R0[4], 0.35 * fade(v, 0, 0.2), d);
      const cu = clamp((v - 0.02) / 0.5); if (cu > 0 && cu < 1) chevs(p, 0, HY + 4 + 20 * ease.outCubic(cu), 2, 1, 6, 7, R0[3], W[4], 1 - cu, d);
    },
  };
}
