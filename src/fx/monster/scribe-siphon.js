// 생명의 잉크 (용사 학원 원정 마물 '묘실 기록관' mon_scribe_2 — 체력이 낮은 적 · 흡수) — an ink quill stabs in from the attacker's side at
// 0.15 s and draws the target's life out as wine-red ink: drops pulled from the chest stream back toward the attacker in an arc and turn violet
// as they go. (0, 0) is the target's feet; the attacker is to the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { INK, PARCH, LIFE, blot } from "./_scribe.js";
import { star, blob, LINE } from "../holy/_chibi.js";
import { capsule } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Ink of life",
  desc: "An ink quill stabs the target and draws its life out as wine-red ink; drops stream back toward the attacker, turning violet as they go.",
  tags: ["monster", "attack", "drain", "dark", "one-shot"],
  size: [136, 96], origin: [96, 78], duration: 1.05, loop: false, fps: 30, bg: "dark",
  options: { palette: INK, seed: 103, d: false },
};

export const HIT = 0.15;
const CY = -24;

export function create(o) {
  const I = fit(o.palette, 8), Pa = fit(PARCH, 8), L = fit(LIFE, 8), R = new Rng(o.seed), d = !!o.d;
  const drops = Array.from({ length: d ? 4 : 10 }, (_, i) => ({ dl: 0.03 + i * 0.035, h: R.range(14, 30), r: R.range(1.2, 2.4), j: R.range(-4, 4) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // the quill: in, stab, out
      const inn = ease.inCubic(clamp(t / HIT)), out = ease.inQuad(clamp((t - HIT - 0.12) / 0.2)), k = 1 - out;
      if (k > 0) {
        const tx = -6 - 34 * (1 - inn) - 30 * out, ty = CY - 4 - 10 * (1 - inn), a = 0.25, L0 = 22, c = Math.cos(a), s = Math.sin(a);
        if (d) { capsule(p, tx - c * L0, ty - s * L0, tx, ty, 1.6, Pa[5], false, LINE); blob(p, tx - c * L0, ty - s * L0, 2.6, Pa[6], 0, LINE); }
        else { p.line(tx - c * L0, ty - s * L0, tx, ty, Pa[5], k); p.line(tx - c * L0, ty - s * L0 + 1, tx, ty + 1, Pa[3], k);
          for (let q = 0; q < 10; q++) p.line(tx - c * (L0 - q), ty - s * (L0 - q), tx - c * (L0 - q) - 3 - (q % 3), ty - s * (L0 - q) - 4 + q * 0.2, Pa[6], k * 0.8);
          p.dot(tx, ty, I[1], k); p.dot(tx - c, ty - s, I[2], k); }
      }
      const v = t - HIT; if (v < 0) return;
      const fl = 1 - clamp(v / 0.12);
      if (fl > 0) { if (d) star(p, 0, CY, 9 * fl + 4, L[5], 0.4); else { p.glow(0, CY, 16, L[4], 0.6 * fl); p.disc(0, CY, 2 + 2 * fl, L[6], fl); } }
      blot(p, 0, CY, 3.5 * clamp(v / 0.08) * (1 - smooth(0.4, 0.7, v)), I, 1, d, 7);
      // drops streaming back to the attacker (left), turning from red to violet
      drops.forEach((dr, i) => { const u = clamp((v - dr.dl) / 0.42); if (u <= 0 || u >= 1) return;
        const x = -88 * ease.inQuad(u), y = CY + dr.j - Math.sin(Math.PI * u) * dr.h, c = u < 0.45 ? L : I;
        if (d) blob(p, x, y, dr.r + 0.4, c[4], 0, LINE);
        else { p.disc(x, y, dr.r * 0.8, c[4], 1 - u * 0.4); p.dot(x - 0.5, y - 0.5, c[6], 1); p.dot(x + 2, y + 0.5, c[3], 0.5); } });
    },
  };
}
