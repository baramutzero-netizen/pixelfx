// 영웅의 마지막 일격 (용사 학원 원정 마물 '유검의 잔영' mon_blade_3 — 체력이 낮은 적 · 필살기) — the last blow of the hero it once served:
// jade afterimage blades cross the target three times, ever faster (0.45 · 0.75 · 1.0 s), then the sword draws back and drives one straight
// thrust through at 1.35 s — a jade line out the far side, a white flash, a ring and a scatter of shards. Smaller than a boss ultimate.
// (0, 0) is the target's feet; the sword comes from the left. part: back (the thrust's exit line, the floor ring's far half) | front (cuts,
// the sword, flash, shards, near halves) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { JADE, STEEL, RUST, sword, arc, floorRing } from "./_blade.js";
import { band, blob, star, LINE } from "../holy/_chibi.js";
import { capsule } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Hero's last blow",
  desc: "Jade afterimage blades cross the target three times ever faster, then the sword drives one straight thrust through it: a jade line, a flash, shards.",
  tags: ["monster", "attack", "ultimate", "sword", "arcane", "one-shot"],
  size: [184, 120], origin: [90, 96], duration: 1.9, loop: false, fps: 30, bg: "ground",
  options: { palette: JADE, seed: 114, part: "all", d: false },
};

/** The four hits, sheet time: three crossing cuts, then the thrust. */
export const HITS = [0.45, 0.75, 1.0, 1.35];
export const FINAL = 1.35;
const CY = -24, SY = 0.3, CUTS = [[-2.4, 0.4], [-0.7, 2.2], [3.4, 5.6]];

export function create(o) {
  const J = fit(o.palette, 8), S = fit(STEEL, 8), Ru = fit(RUST, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const shards = Array.from({ length: d ? 4 : 12 }, () => ({ a: R.range(-1.1, 1.1), v: R.range(40, 90), r: R.range(0, TAU) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(1.55, 1.84, t);
      if (!d) floorRing(p, 0, 0, 22 * ease.outCubic(clamp(t / 0.3)), SY, J[3], 0.7 * end, half, 1.2);
      else if (end > 0.15) band(p, 0, 0, 22 * ease.outCubic(clamp(t / 0.3)), SY, 2, J[3], J[5], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
      CUTS.forEach(([a0, a1], i) => {
        const h = HITS[i], u = ease.inCubic(clamp((t - (h - 0.1)) / 0.1)), fade = 1 - smooth(h + 0.05, h + 0.3, t); if (u <= 0 || fade <= 0 || !FRONT) return;
        const ang = a0 + (a1 - a0) * u; arc(p, 0, CY, 22, Math.min(a0, a1) + (a1 > a0 ? 0 : 0), ang, 4, J, fade, d);
        const v = t - h; if (v >= 0 && v < 0.1) { if (d) star(p, 0, CY, 8, J[6], ang); else p.glow(0, CY, 14, J[5], 0.6 * (1 - v / 0.1)); }
      });
      // the thrust: the sword draws back on the left, then drives through
      const ap = clamp((t - 1.05) / 0.12), go = ease.inQuad(clamp((t - (FINAL - 0.1)) / 0.1)), out = smooth(FINAL + 0.12, FINAL + 0.35, t);
      if (FRONT && ap > 0 && out < 1) { const x = -64 - 6 * (1 - go) + 60 * go; sword(p, x, CY, 0, 40, 3, S, J, Ru, ap * (1 - out), d); if (!d) sword(p, x - 10, CY, 0, 40, 3, S, J, Ru, 0.3 * ap * (1 - out), false, true); }
      const v = t - FINAL; if (v < 0) return;
      const ln = 1 - clamp(v / 0.4);
      if (BACK && ln > 0) { if (d) capsule(p, 0, CY, 70, CY, 2 * ln + 0.8, J[5], true, LINE); else for (let x = 0; x <= 76 * Math.min(1, v / 0.06); x += 0.5) { p.dot(x, CY, WHITE, ln); p.dot(x, CY - 1, J[6], ln * 0.8); p.dot(x, CY + 1, J[5], ln * 0.7); } }
      const fl = 1 - clamp(v / 0.16);
      if (FRONT && fl > 0) { if (d) star(p, 0, CY, 16 * fl + 5, WHITE, 0); else { p.glow(0, CY, 30, J[5], 0.75 * fl); p.disc(0, CY, 4 * fl + 1, WHITE, fl); } }
      const rv = clamp(v / 0.45);
      if (rv < 1) { if (d) band(p, 0, 0, 14 + 44 * ease.outCubic(rv), SY, 3 * (1 - rv) + 1, J[5], J[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
        else floorRing(p, 0, 0, 14 + 44 * ease.outCubic(rv), SY, J[6], 1 - rv, half, 1.8); }
      if (FRONT) shards.forEach((s) => { const u = Math.min(v, 0.5), x = 6 + Math.cos(s.a) * s.v * u, y = CY + Math.sin(s.a) * s.v * u + 120 * u * u, k = 1 - clamp((v - 0.3) / 0.2), r = s.r + v * 14;
        if (k <= 0 || y > 2) return; if (d) blob(p, x, y, 1.4, J[5], 0, LINE); else p.line(x - Math.cos(r) * 2, y - Math.sin(r) * 2, x + Math.cos(r) * 2, y + Math.sin(r) * 2, J[6], k); });
    },
  };
}
