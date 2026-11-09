// 묘역 수호 (용사 학원 원정 마물 '맹세의 방패병' mon_oath_2 — 자신 · 보호막) — the grave ground answers: four small tombstones push up out of
// the floor in a ring around the shield-bearer (two behind, two in front), the vow ring lights, and at 0.35 s a pale teal dome of shield
// closes over it with a shimmer, then thins out. (0, 0) is the caster's feet.
// part: back (the far stones, the dome's far half, the floor ring's far half) | front (the near stones, the dome's near rim, glints) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { STONE, VOW, MOSS, tombShield, vowRing, floorRing } from "./_oath.js";
import { band, blob, star, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Grave ward",
  desc: "Small tombstones push up in a ring around the shield-bearer, the vow ring lights and a pale teal dome of shield closes over it with a shimmer.",
  tags: ["monster", "shield", "holy", "self", "one-shot"],
  size: [112, 112], origin: [56, 92], duration: 1.2, loop: false, fps: 30, bg: "ground",
  options: { palette: VOW, seed: 93, part: "all", d: false },
};

export const SET = 0.35;
const SY = 0.32, RR = 30;

export function create(o) {
  const V = fit(o.palette, 8), S = fit(STONE, 8), M = fit(MOSS, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const stones = [0.6, 2.5, 3.8, 5.6].map((a, i) => ({ a, dl: i * 0.05 }));
  const glints = Array.from({ length: d ? 3 : 8 }, () => ({ a: R.range(Math.PI * 1.05, Math.PI * 1.95), dl: R.range(0, 0.3) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.85, 1.2, t);
      vowRing(p, 0, 0, RR * ease.outCubic(clamp(t / 0.25)), SY, -t, V, end, half, d, 8);
      stones.forEach((s) => {
        const far = Math.sin(s.a) <= 0; if (far ? !BACK : !FRONT) return;
        const u = ease.outBack ? ease.outBack(clamp((t - s.dl) / 0.22)) : ease.outCubic(clamp((t - s.dl) / 0.22)), sink = smooth(0.8, 1.15, t);
        const h = 16 * u * (1 - sink); if (h < 2) return;
        tombShield(p, Math.cos(s.a) * RR, Math.sin(s.a) * RR * SY, 9, h, Math.cos(s.a) * 0.15, S, V, M, t > SET ? 1 - clamp((t - SET) / 0.6) : 0, 1, d);
      });
      const v = t - SET; if (v < 0) return;
      const k = (v < 0.08 ? v / 0.08 : 1) * (1 - smooth(0.4, 0.8, v)), r = RR * 0.92, top = 52;
      if (k > 0) {
        // the dome: an outline ellipse over the body, faint fill
        if (d) {
          band(p, 0, 0, r, SY, 2.5, V[4], V[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
          if (BACK) for (let a = Math.PI; a <= TAU; a += 0.35) blob(p, Math.cos(a) * r, -Math.sin(a + Math.PI) * top * 0.98 + 0, 1.6, V[5], 0, LINE);
        } else {
          for (let a = Math.PI; a <= TAU; a += 0.6 / r) { const x = Math.cos(a) * r, y = Math.sin(a) * top; if (BACK) p.dot(x, y, V[5], k * 0.8); }
          if (BACK) for (let yy = -top + 2; yy < -2; yy += 3) for (let xx = -r + 2; xx < r - 2; xx += 3) { if ((xx / r) ** 2 + (yy / top) ** 2 > 0.92) continue; if (((Math.floor(xx) + Math.floor(yy) * 2) & 7) !== 0) continue; p.dot(xx, yy, V[5], k * 0.55); }
          if (BACK) for (let a = Math.PI; a <= TAU; a += 0.6 / r) p.dot(Math.cos(a) * (r - 1.5), Math.sin(a) * (top - 1.5), V[3], k * 0.5);
          floorRing(p, 0, 0, r, SY, V[6], k, half, 1.4);
        }
      }
      if (FRONT && v < 0.14) { if (d) star(p, 0, -top * 0.7, 9 * (1 - v / 0.14) + 3, WHITE, 0); else p.glow(0, -top * 0.6, 24, V[5], 0.5 * (1 - v / 0.14)); }
      if (FRONT) glints.forEach((g) => { const u = clamp((v - g.dl) / 0.3); if (u <= 0 || u >= 1) return; const x = Math.cos(g.a) * r, y = Math.sin(g.a) * top;
        if (d) star(p, x, y, 3.5 * (1 - u) + 1, WHITE, 0); else { p.dot(x, y, WHITE, 1 - u); p.dot(x - 1, y, V[6], (1 - u) * 0.6); p.dot(x + 1, y, V[6], (1 - u) * 0.6); } });
    },
  };
}
