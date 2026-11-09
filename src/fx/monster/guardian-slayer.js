// 영웅 살해 (용사 학원 원정 보스 '무덤의 수호 기사' mk_u — 체력이 가장 낮은 적 하나 · 처형) — the blow forged to kill a hero: a grave seal
// marks the target, ghost-blue cuts cross it five times, ever faster (0.55 → 1.7 s), each with a spray of gold sparks; then a giant spectral
// greatsword drops out of the dark and drives into the floor right behind the target at 2.05 s — a white flash, a pillar of pale light, cracks
// racing out and a shock ring, rubble and ghost flames. (0, 0) is the target's feet.
// part: back (the seal's far half, the giant sword, the pillar, cracks — under the body) | front (the cuts, sparks, near halves, rubble) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { GOLD, GHOST, IRON, greatsword, seal, wisp, floorRing } from "./_guardian.js";
import { band, blob, star, LINE } from "../holy/_chibi.js";
import { capsule } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Hero slayer",
  desc: "A grave seal marks the target, ghost cuts cross it five times ever faster, then a giant spectral greatsword drives into the floor behind it: flash, pillar, cracks.",
  tags: ["monster", "boss", "attack", "ultimate", "sword", "spirit", "one-shot"],
  size: [236, 216], origin: [118, 180], duration: 2.8, loop: false, fps: 30, bg: "ground",
  options: { palette: GHOST, seed: 84, part: "all", d: false },
};

/** The six hits, sheet time: five cuts ever faster, then the giant sword. */
export const HITS = [0.55, 0.95, 1.25, 1.5, 1.7, 2.05];
export const FINAL = 2.05;
const CY = -22, CUTS = [0.5, -0.6, 1.2, -0.15, 0.85], SY = 0.3, CL = 46;

export function create(o) {
  const H = fit(o.palette, 8), G = fit(GOLD, 8), I = fit(IRON, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const sparks = CUTS.map(() => Array.from({ length: d ? 3 : 9 }, () => ({ a: R.range(0, TAU), v: R.range(30, 70) })));
  const cracks = Array.from({ length: d ? 5 : 8 }, (_, i) => ({ a: (i / (d ? 5 : 8)) * TAU + R.range(-0.2, 0.2), L: R.range(40, 70), j: Array.from({ length: 6 }, () => R.range(-4, 4)) }));
  const rubble = Array.from({ length: d ? 4 : 10 }, () => ({ a: -Math.PI / 2 + R.range(-1.3, 1.3), v: R.range(50, 100), s: R.range(1.2, 2.4) }));
  const flames = Array.from({ length: d ? 4 : 7 }, (_, i) => ({ x: (i - (d ? 1.5 : 3)) * 18, f: R.range(0, TAU), h: R.range(10, 18) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(2.45, 2.8, t), mk = ease.outCubic(clamp(t / 0.35));
      // the mark under the target
      seal(p, 0, 0, 26 * mk, SY, -t * 1.2, G, end * (t < FINAL ? 1 : 1 - clamp((t - FINAL) / 0.3) * 0.6), half, d, 8);
      if (BACK && !d) p.glow(0, -4, 30, H[3], 0.3 * mk * end);
      // the five cuts (thin, so the body still shows), each with gold sparks
      CUTS.forEach((a, i) => {
        const v = t - HITS[i]; if (v < -0.06 || v > 0.35) return;
        const draw = clamp((v + 0.06) / 0.06), k = 1 - clamp((v - 0.05) / 0.3), c = Math.cos(a), s = Math.sin(a), L = CL;
        if (FRONT) {
          if (d) { if (k > 0.25) capsule(p, -c * L * draw + c * L * (draw - 1) * 0, CY - s * L * draw, c * L * draw, CY + s * L * draw, 1.2 * k + 0.5, H[5], true, LINE); }
          else for (let q = -L; q <= -L + 2 * L * draw; q += 0.5) {
            const bend = (1 - (q / L) ** 2) * 6, x = c * q - s * bend, y = CY + s * q + c * bend;
            p.dot(x, y, WHITE, k); p.dot(x - s, y + c, H[5], k * 0.8); p.dot(x + s, y - c, H[4], k * 0.5);
          }
          if (v >= 0) sparks[i].forEach((q, j) => { const u = Math.min(v, 0.3), x = Math.cos(q.a) * q.v * u, y = CY + Math.sin(q.a) * q.v * u + 100 * u * u, kk = 1 - clamp((v - 0.15) / 0.15);
            if (kk <= 0) return; if (d) blob(p, x, y, 1.4, j % 2 ? G[5] : H[5], 0, LINE); else p.dot(x, y, j % 2 ? G[6] : H[6], kk); });
          if (v >= 0 && v < 0.08) { if (d) star(p, 0, CY, 8, G[5], a); else p.glow(0, CY, 14, G[4], 0.6 * (1 - v / 0.08)); }
        }
      });
      // the giant sword: gathers above, drops, drives in behind the target
      const fall = ease.inQuad(clamp((t - (FINAL - 0.14)) / 0.14)), app = clamp((t - (FINAL - 0.42)) / 0.2);
      if (BACK && app > 0) {
        const tipY = -42 + 44 * fall, k = app * (1 - smooth(2.35, 2.75, t));
        if (k > 0) {
          if (!d) p.glow(0, tipY - 40, 32, H[3], 0.35 * k);
          greatsword(p, 0, tipY - 74, Math.PI / 2, 74, 7, I, G, k, d, H);
        }
      }
      const v = t - FINAL;
      if (v >= 0) {
        const fl = 1 - clamp(v / 0.18), pil = 1 - clamp(v / 0.55);
        if (BACK && pil > 0) {
          if (d) { for (let y = -6; y > -92; y -= 12) blob(p, 0, y, 7 * pil + 2, y % 24 ? H[5] : G[5], WHITE, LINE); }
          else { p.shade(-14, -96, 14, 0, (px, py) => { const w = 12 * pil * (0.6 + 0.4 * (1 + py / 96)); const u = Math.abs(px) / Math.max(0.5, w); if (u > 1) return; return u < 0.35 ? WHITE : u < 0.7 ? H[6] : H[5]; }); p.glow(0, -60, 50, H[4], 0.6 * pil); }
          // cracks racing out over the floor
          cracks.forEach((c) => { const u = ease.outCubic(clamp(v / 0.25)), k = 1 - smooth(0.3, 0.7, v); if (k <= 0) return;
            let x = 0, y = 0; for (let s = 0; s < 6; s++) { const L = (c.L * u) / 6, nx = x + Math.cos(c.a) * L, ny = y + Math.sin(c.a) * L * SY + c.j[s] * 0.3 * u;
              if (d) capsule(p, x, y, nx, ny, 1, I[1], false, LINE); else { p.line(x, y, nx, ny, I[0], k); p.line(x, y - 1, nx, ny - 1, H[5], k * 0.6); } x = nx; y = ny; } });
        }
        if (fl > 0 && FRONT) { if (d) star(p, 0, -30, 22 * fl + 6, H[6], 0.785); else { p.glow(0, -30, 46, WHITE, 0.8 * fl); p.disc(0, -30, 6 * fl + 1, WHITE, fl); } }
        const rv = clamp(v / 0.5);
        if (rv < 1) { if (d) band(p, 0, 0, 20 + 90 * ease.outCubic(rv), SY, 4 * (1 - rv) + 1, H[5], H[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
          else { floorRing(p, 0, 0, 20 + 90 * ease.outCubic(rv), SY, WHITE, 1 - rv, half, 2); floorRing(p, 0, 0, 14 + 76 * ease.outCubic(rv), SY, H[5], (1 - rv) * 0.7, half, 1.5); } }
        if (FRONT) rubble.forEach((r, i) => { const u = Math.min(v, 0.6), x = Math.cos(r.a) * r.v * u, y = Math.sin(r.a) * r.v * u + 200 * u * u, k = 1 - clamp((v - 0.4) / 0.2);
          if (k <= 0 || y > 4) return; if (d) blob(p, x, y, r.s, I[4], 0, LINE); else { p.disc(x, y, r.s * 0.7, I[3], k); p.dot(x - 0.5, y - 0.5, I[5], k); } });
        if (BACK) flames.forEach((f) => { const u = clamp((v - 0.05) / 0.6); if (u <= 0 || u >= 1) return; wisp(p, f.x * (0.6 + 0.4 * u), -Math.abs(f.x) * 0.1, f.h * Math.sin(Math.PI * u), f.f + t * 14, H, 1, d); });
      }
    },
  };
}
