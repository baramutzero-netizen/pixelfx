// 태엽 되감기 (용사 학원 원정 마물 '태엽 까마귀' mon_clockcrow_2 — 자신 가속) — a brass clock face opens on the floor round the crow, its hands spin
// backwards and click at 0.3 s; a key turns behind it, two gears whirl at its back and three right-pointing chevrons dash forward.
// (0, 0) is the caster's feet; forward is to the right. part: back (far half of the dial, the key, the gears) | front (near half, chevrons) | all. o.d chunky.
import { fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { floorRing, band, gear, flash, fade, popIn, capsule, LINE } from "./_bellcrab.js";
import { chevronR } from "../arcane/_chibi_timemage.js";
import { BRASSC, STEEL, hand } from "./_clockcrow.js";

export const meta = {
  name: "Rewind spring",
  desc: "A brass clock face opens on the floor, its hands spin backwards and click; a key turns behind, gears whirl and chevrons dash forward.",
  tags: ["monster", "buff", "haste", "self", "clockwork", "one-shot"],
  size: [136, 112], origin: [64, 96], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: BRASSC, seed: 313, part: "all", d: false },
};
export const SET = 0.3;
const SY = 0.32, R0 = 32;

export function create(o) {
  const B = fit(o.palette, 8), S = fit(STEEL, 8), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = fade(t, 0.8, 1.1), v = t - SET; if (k <= 0 || (d && k < 0.2)) return; const s = popIn(t, 0.16) * (d ? k : 1);
      if (d) { band(p, 0, 0, R0 * s, SY, 3, B[4], B[5], keep); band(p, 0, 0, R0 * 0.72 * s, SY, 1.4, B[3], B[3], keep); }
      else { floorRing(p, 0, 0, R0 * s, SY, B[5], k, half, 2); floorRing(p, 0, 0, R0 * 0.72 * s, SY, B[3], k * 0.8, half, 1); }
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, sn = Math.sin(a); if (keep && !keep(a)) continue; const x = Math.cos(a) * R0 * 0.86 * s, y = sn * R0 * 0.86 * SY * s; if (d) capsule(p, x, y, x * 0.92, y * 0.92, 0.8, B[6], false, LINE); else p.dot(x, y, i % 3 ? B[4] : WHITE, k); }
      // hands spinning backwards on the dial (drawn flat on the floor — a squashed sweep)
      const ang = v < 0 ? -t * 22 : -SET * 22 + Math.sin(v * 30) * 0.15 * fade(v, 0, 0.3);
      for (const [L, sp] of [[R0 * 0.62, 1], [R0 * 0.42, 1 / 12]]) { const a = ang * sp, ex = Math.cos(a) * L * s, ey = Math.sin(a) * L * SY * s, side = ey > 0; if ((side && FRONT) || (!side && BACK)) { if (d) capsule(p, 0, 0, ex, ey, 1, B[5], false, LINE); else p.line(0, 0, ex, ey, B[6], k); } }
      if (BACK) {
        // the wind-up key at the back, and two gears behind the body
        const kr = v < 0 ? t * 14 : SET * 14 + v * 3, kx = -18, ky = -46;
        if (k > 0 && (!d || k > 0.4)) { if (d) { capsule(p, kx, ky, kx - 9, ky, 1.2, B[4], false, LINE); for (const sg of [-1, 1]) capsule(p, kx - 9, ky, kx - 13, ky + sg * 5 * Math.cos(kr), 2, B[5], false, LINE); }
          else { p.line(kx, ky, kx - 9, ky, B[4], k); for (const sg of [-1, 1]) p.disc(kx - 13, ky + sg * 4 * Math.cos(kr), 2.5, B[5], k); } }
        gear(p, -22, -26, 7 * s, 8, t * 6, B[4], B[2], k, d); gear(p, -12, -14, 5 * s, 6, -t * 9, S[4], S[2], k, d);
      }
      if (v < 0) return;
      flash(p, 0, -2, 24, B[5], 0.5 * fade(v, 0, 0.2), d);
      if (FRONT) for (let i = 0; i < 3; i++) { const u = clamp((v - i * 0.07) / 0.45); if (u <= 0 || u >= 1) continue; const x = 18 + 34 * ease.outCubic(u), y = -16 - i * 9;
        if (d) chevronR(p, x, y, 5, 3, i % 2 ? S[5] : B[5]); else { p.poly([[x, y - 5], [x + 5, y], [x, y + 5], [x - 2, y + 5], [x + 3, y], [x - 2, y - 5]], i % 2 ? S[5] : B[5], 1 - u); p.line(x - 14, y, x - 4, y, B[4], (1 - u) * 0.6); } }
    },
  };
}
