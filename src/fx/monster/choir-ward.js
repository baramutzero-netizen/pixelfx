// 공명 장벽 (용사 학원 원정 마물 '종탑 성가석' mon_choir_2 — 자신 보호막) — the stone's hymn turns into a barrier: violet notes rise round the body
// and three resonant hoops of violet light close round it (a full ring each — far half behind the body, near half in front); they set bright at 0.35 s
// and hum, a soft violet dome glows behind. (0, 0) is the caster's feet. part: back | front | all. o.d chunky.
import { fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { floorRing, band, note, flash, ringV, fade, popIn } from "./_bellcrab.js";
import { STONE, HYMN } from "./_choir.js";

export const meta = {
  name: "Resonant ward",
  desc: "Violet notes rise round the body and three hoops of violet light close round it and set bright, a soft dome glowing behind.",
  tags: ["monster", "buff", "shield", "self", "arcane", "one-shot"],
  size: [128, 120], origin: [64, 104], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { palette: HYMN, seed: 323, part: "all", d: false },
};
export const SET = 0.35;
const RX = 30;

export function create(o) {
  const H = fit(o.palette, 8), S = fit(STONE, 8), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const notes = Array.from({ length: d ? 3 : 6 }, (_, i) => ({ a: (i / (d ? 3 : 6)) * TAU, t0: i * 0.05 }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = fade(t, 0.85, 1.2), v = t - SET; if (k <= 0) return; const z = d ? k : 1;
      if (BACK && !d && v > -0.1) ringV(p, 0, -30, RX * 0.95, 36, H[4], 0.35 * k * clamp((v + 0.1) / 0.2), false, 1, null, (a) => Math.sin(a) < 0.3);
      if (BACK && !d && v > 0) p.glow(0, -28, 34, H[4], 0.25 * k);
      [[-6, 1], [-26, 0.86], [-46, 0.7]].forEach(([hy, rr], i) => {
        const u = ease.outCubic(clamp((t - i * 0.06) / SET)), r = RX * rr * (1.6 - 0.6 * u) , kk = u * k, hum = v > 0 ? 1 + Math.sin(v * 14 + i) * 0.04 : 1;
        if (d) band(p, 0, hy, r * hum * z, 0.3, v > 0 ? 3 : 2, H[4], v > 0 ? H[6] : H[5], keep);
        else { floorRing(p, 0, hy, r * hum, 0.3, v > 0 ? H[6] : H[4], kk, half, v > 0 ? 2 : 1.2); floorRing(p, 0, hy + 1, r * hum, 0.3, H[2], kk * 0.6, half, 1); }
      });
      notes.forEach((n) => { const u = clamp((t - n.t0) / 0.8); if (u <= 0 || u >= 1) return; const a = n.a + u * 2, x = Math.cos(a) * RX * 0.9, y = -8 - 50 * u + Math.sin(a) * 4; if (keep && !keep(a)) return; note(p, x, y, 4, Math.sin(a) > 0 ? H[5] : S[5], (1 - u) * k, d); });
      if (v >= 0) flash(p, 0, -26, 30, H[5], 0.45 * fade(v, 0, 0.25), d);
    },
  };
}
