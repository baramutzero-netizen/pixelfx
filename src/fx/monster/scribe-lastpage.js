// 마지막 장 (용사 학원 원정 마물 '묘실 기록관' mon_scribe_3 — 적 전체 · 흡수 필살기) — the last page: a great book opens in the air over the
// party, its pages turn faster and faster, and four times (0.5 · 0.85 · 1.12 · 1.45 s) a fall of ink letters rains onto the row, each time
// pulling wine-red motes up into the book; at the last the book claps shut with a violet flash. Smaller than a boss ultimate.
// (0, 0) is the middle of the party at the feet. part: back (the book, the ink pool's far half) | front (the letters, motes, near halves, flash) | all.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { INK, PARCH, LIFE, glyph, blot, book, floorRing } from "./_scribe.js";
import { band, blob, star, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Last page",
  desc: "A great book opens over the party and rains ink letters onto the row four times, drawing wine-red motes up into its pages, then claps shut.",
  tags: ["monster", "attack", "ultimate", "drain", "dark", "one-shot"],
  size: [260, 186], origin: [130, 150], duration: 2.1, loop: false, fps: 30, bg: "ground",
  options: { palette: INK, seed: 104, part: "all", d: false },
};

/** The four hits, sheet time: three letter falls, the last with the clap. */
export const HITS = [0.5, 0.85, 1.12, 1.45];
export const FINAL = 1.45;
const SY = 0.28, BY = -104, W = 84;

export function create(o) {
  const I = fit(o.palette, 8), Pa = fit(PARCH, 8), L = fit(LIFE, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const falls = HITS.map((h, i) => Array.from({ length: d ? 3 : 9 }, (_, j) => ({ x: R.range(-84, 84), dl: R.range(-0.18, -0.02), n: (i * 3 + j) % 4, r: R.range(-0.5, 0.5) })));
  const motes = HITS.map(() => Array.from({ length: d ? 2 : 6 }, () => ({ x: R.range(-80, 80), dl: R.range(0, 0.1) })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(1.72, 2.02, t), op = ease.outCubic(clamp((t - 0.05) / 0.3));
      // the ink pool spreading under the row
      if (!d || BACK) floorRing(p, 0, 0, 104 * op, SY, I[3], 0.8 * end, half, 2);
      if (d && end > 0.15) band(p, 0, 0, 104 * op, SY, 2.5, I[3], I[5], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
      // the book: opens, pages turn, claps shut at FINAL then fades
      if (BACK && op > 0) {
        const clap = clamp((t - (FINAL - 0.1)) / 0.1), open = op * (1 - clap), k = end * (1 - smooth(FINAL + 0.15, FINAL + 0.45, t));
        const rate = 2 + 6 * clamp(t / FINAL), flip = (t * rate) % 1;
        if (!d) p.glow(0, BY - 10, 40, I[4], 0.35 * k);
        book(p, 0, BY, W, open, t < FINAL - 0.1 ? flip : 0, I, Pa, k, d);
      }
      HITS.forEach((h, i) => {
        // the fall of letters onto the row
        if (FRONT) falls[i].forEach((f) => { const u = (t - h - f.dl) / 0.22; if (u <= 0 || u >= 1.4) return; const uu = Math.min(1, u);
          const y = BY + 6 + (-BY - 30) * ease.inQuad(uu), k = u < 1 ? 1 : 1 - (u - 1) / 0.4;
          glyph(p, f.x * (0.4 + 0.6 * uu), y, 6, f.r, f.n, I[5], I[2], k, d); if (u >= 1) blot(p, f.x, -22, 2 * k, I, k, d, f.n); });
        const v = t - h; if (v < 0) return;
        if (FRONT && v < 0.1) { if (d) star(p, 0, -24, 10, I[5], 0.3 * i); else p.glow(0, -24, 30, I[4], 0.5 * (1 - v / 0.1)); }
        // life drawn up into the book
        if (FRONT) motes[i].forEach((m) => { const u = clamp((v - m.dl) / 0.4); if (u <= 0 || u >= 1) return;
          const x = m.x * (1 - u), y = -24 + (BY + 24) * ease.inQuad(u); if (d) blob(p, x, y, 1.6, L[4], 0, LINE); else { p.disc(x, y, 1.2, L[4], 1 - u * 0.3); p.dot(x, y - 1, L[6], 1); } });
      });
      const v = t - FINAL;
      if (v >= 0 && v < 0.2 && FRONT) { const fl = 1 - v / 0.2; if (d) star(p, 0, BY, 16 * fl + 5, I[6], 0.785); else { p.glow(0, BY, 36, I[5], 0.7 * fl); p.disc(0, BY, 4 * fl + 1, WHITE, fl); } }
      if (v >= 0) { const rv = clamp(v / 0.45); if (rv < 1) { if (d) band(p, 0, 0, 30 + 84 * rv, SY, 2.5 * (1 - rv) + 1, I[5], I[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null); else floorRing(p, 0, 0, 30 + 84 * rv, SY, I[6], 1 - rv, half, 1.6); } }
    },
  };
}
