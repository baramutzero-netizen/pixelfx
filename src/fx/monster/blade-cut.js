// 잔영 베기 (용사 학원 원정 마물 '유검의 잔영' mon_blade_0 — 무작위 적 · 기본 공격) — the masterless sword cuts across the target and its
// afterimages follow a beat behind, so one swing leaves three jade arcs; it hits at 0.1 s with a pale flash, steel sparks and jade flecks.
// (0, 0) is the target's feet; the cut comes from the upper left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { JADE, STEEL, RUST, sword, arc } from "./_blade.js";
import { star, blob, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Afterimage cut",
  desc: "A masterless sword cuts across the target with two afterimages a beat behind, leaving three jade arcs, a pale flash and steel sparks.",
  tags: ["monster", "attack", "melee", "sword", "arcane", "one-shot"],
  size: [112, 104], origin: [58, 84], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: JADE, seed: 111, d: false },
};

export const HIT = 0.1;
const CX = -6, CY = -40, RR = 30, A0 = -2.2, A1 = 0.7, ECHO = [0, 0.05, 0.1];

export function create(o) {
  const J = fit(o.palette, 8), S = fit(STEEL, 8), Ru = fit(RUST, 8), R = new Rng(o.seed), d = !!o.d;
  const sparks = Array.from({ length: d ? 3 : 10 }, () => ({ a: R.range(-1.2, 1.4), v: R.range(30, 70), j: R.chance(0.5) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      ECHO.forEach((e, i) => {
        const u = ease.inCubic(clamp((t - e) / (HIT + 0.02))), fade = 1 - smooth(0.12 + e, 0.36 + e, t); if (u <= 0 || fade <= 0) return;
        const ang = A0 + (A1 - A0) * u;
        arc(p, CX, CY, RR, Math.max(A0, ang - 1.3), ang, i ? 4 : 6, J, fade * (i ? 0.55 : 1), d);
        if (i === 0 && u < 1) sword(p, CX + Math.cos(ang) * 6, CY + Math.sin(ang) * 6, ang, RR + 4, 2.4, S, J, Ru, 1, d);
        else if (u < 1 && !d) sword(p, CX + Math.cos(ang) * 6, CY + Math.sin(ang) * 6, ang, RR + 4, 2.4, S, J, Ru, 0.5 * fade, false, true);
      });
      const v = t - HIT; if (v < 0) return;
      const fl = 1 - clamp(v / 0.12);
      if (fl > 0) { if (d) star(p, 0, -24, 10 * fl + 4, J[6], 0.6); else { p.glow(0, -24, 18, J[4], 0.65 * fl); p.line(-12, -36, 12, -12, WHITE, fl); } }
      sparks.forEach((s) => { const u = Math.min(v, 0.35), x = Math.cos(s.a) * s.v * u, y = -24 + Math.sin(s.a) * s.v * u + 120 * u * u, k = 1 - clamp((v - 0.15) / 0.2);
        if (k <= 0) return; if (d) blob(p, x, y, 1.4, s.j ? J[5] : S[5], 0, LINE); else p.dot(x, y, s.j ? J[6] : S[6], k); });
    },
  };
}
