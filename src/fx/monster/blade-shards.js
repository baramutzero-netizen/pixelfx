// 파편 연무 (용사 학원 원정 마물 '유검의 잔영' mon_blade_1 — 무작위 적 하나 · 세 번) — the sword breaks into a mist of jade shards that slice
// through the target three times (0.12 · 0.34 · 0.56 s), each volley from a new angle, ringing off with sparks; the shards reform and fade.
// (0, 0) is the target's feet. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { JADE, STEEL } from "./_blade.js";
import { star, blob, LINE } from "../holy/_chibi.js";
import { shape } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Shard mist",
  desc: "A sword breaks into a mist of jade shards that slice through the target three times from new angles, ringing off with sparks.",
  tags: ["monster", "attack", "multi", "sword", "arcane", "one-shot"],
  size: [140, 104], origin: [70, 84], duration: 0.95, loop: false, fps: 30, bg: "dark",
  options: { palette: JADE, seed: 112, d: false },
};

/** The three volleys, sheet time. */
export const HITS = [0.12, 0.34, 0.56];
const CY = -24, ANG = [2.6, -2.8, 3.4];

export function create(o) {
  const J = fit(o.palette, 8), S = fit(STEEL, 8), R = new Rng(o.seed), d = !!o.d;
  const vol = HITS.map(() => Array.from({ length: d ? 3 : 7 }, () => ({ o: R.range(-9, 9), dl: R.range(-0.04, 0.02), L: R.range(4, 7) })));
  const sparks = HITS.map(() => Array.from({ length: d ? 2 : 6 }, () => ({ a: R.range(0, TAU), v: R.range(25, 55) })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      HITS.forEach((h, i) => {
        const a = ANG[i], c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c;
        vol[i].forEach((q) => {
          const u = (t - (h - 0.1) - q.dl) / 0.18; if (u <= 0 || u >= 1) return;
          const dist = 60 - 120 * u, x = -c * dist + nx * q.o, y = CY - s * dist + ny * q.o * 0.6, k = u < 0.8 ? 1 : (1 - u) / 0.2;
          if (d) shape(p, [[x + c * q.L, y + s * q.L], [x + nx * 1.6, y + ny * 1.6], [x - c * q.L * 0.6, y - s * q.L * 0.6], [x - nx * 1.6, y - ny * 1.6]], J[5], LINE);
          else { p.line(x - c * q.L, y - s * q.L, x + c * q.L, y + s * q.L, J[6], k); p.line(x - c * q.L * 2.2, y - s * q.L * 2.2, x - c * q.L, y - s * q.L, J[4], k * 0.5); }
        });
        const v = t - h; if (v < 0 || v > 0.3) return;
        const fl = 1 - clamp(v / 0.1);
        if (fl > 0) { if (d) star(p, 0, CY, 8 * fl + 3, J[6], a); else { p.glow(0, CY, 14, J[4], 0.6 * fl); p.disc(0, CY, 1.5 + 2 * fl, WHITE, fl); } }
        sparks[i].forEach((q) => { const u = Math.min(v, 0.25), x = Math.cos(q.a) * q.v * u, y = CY + Math.sin(q.a) * q.v * u + 100 * u * u, k = 1 - clamp((v - 0.1) / 0.15);
          if (k <= 0) return; if (d) blob(p, x, y, 1.2, S[5], 0, LINE); else p.dot(x, y, S[6], k); });
      });
    },
  };
}
