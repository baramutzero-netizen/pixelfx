// 무너진 성가 (용사 학원 원정 마물 '종탑 성가석' mon_choir_3 — 적 전체 필살기) — three singing stone faces rise behind the line and sing: three violet
// sound waves wash over the line (0.5 · 0.85 · 1.15 s — each a violet ring on the floor and an arc down over the heads), then at 1.5 s the stones crack
// and fall — chunks rain onto the line, a great violet ring, grey dust. (0, 0) is the middle of the line's feet; the line is 240 px wide.
// part: back (the faces, far halves, falling chunks behind) | front (near halves, chunks landing, dust) | all. o.d chunky.
import { Rng, fit, clamp, ease, smooth, TAU } from "../../core/index.js";
import { floorRing, band, puff, ringV, flash, note, fade, popIn } from "./_bellcrab.js";
import { STONE, HYMN, singer, chip } from "./_choir.js";

export const meta = {
  name: "Crumbling hymn",
  desc: "Three singing stone faces rise behind the line and send three violet sound waves over it, then crack and fall — chunks rain down, a great violet ring.",
  tags: ["monster", "attack", "area", "ultimate", "sound", "arcane", "stone", "one-shot"],
  size: [364, 256], origin: [182, 206], duration: 2.2, loop: false, fps: 30, bg: "ground",
  options: { palette: HYMN, seed: 324, part: "all", d: false },
};
export const HITS = [0.5, 0.85, 1.15, 1.5];
export const FINAL = 1.5;
const SY = 0.27, FX = [-74, 0, 74], FY = [-84, -94, -84];

export function create(o) {
  const H = fit(o.palette, 8), S = fit(STONE, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
  const chunks = Array.from({ length: d ? 7 : 16 }, (_, i) => ({ x: FX[i % 3] + R.range(-18, 18), y0: FY[i % 3] + R.range(-16, 16), s: R.range(2.5, 5), r: R.range(0, 6), dl: R.range(0, 0.12), z: R.range(-1, 1) }));
  const notes = Array.from({ length: d ? 4 : 9 }, (_, i) => ({ f: i % 3, t0: 0.3 + (i * 0.11) % 1, x: R.range(-10, 10) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const rise = ease.outCubic(clamp(t / 0.35)), v = t - FINAL;
      // the singing faces (behind the line), opening their mouths on each wave
      if (BACK) FX.forEach((x, i) => { const fall = clamp((v - i * 0.04) / 0.12); if (fall >= 1) return; let open = 0; HITS.slice(0, 3).forEach((h) => { const u = t - h + 0.12; if (u > 0 && u < 0.3) open = Math.max(open, Math.sin((u / 0.3) * Math.PI)); });
        singer(p, x + (v > -0.12 && v < 0 ? Math.sin(t * 60) * 1.5 : 0), FY[i] + 40 * (1 - rise) + 30, 54, S, H, open, rise * (1 - fall), d); });
      notes.forEach((n) => { if (!BACK) return; const u = clamp((t - n.t0) / 0.6); if (u <= 0 || u >= 1 || t > FINAL) return; note(p, FX[n.f] + n.x + u * 8, FY[n.f] - 6 - 30 * u, 4, H[5], 1 - u, d); });
      // three sound waves washing over the line
      HITS.slice(0, 3).forEach((h, i) => { const u = clamp((t - h + 0.15) / 0.5); if (u <= 0 || u >= 1) return;
        const y = -150 + 120 * ease.inQuad(clamp(u / 0.3)); if (u < 0.3 && BACK) ringV(p, 0, y, 120 * (0.6 + u), 14, H[4 + (i % 2)], 0.9 * (1 - u), d, 3, null, (a) => Math.sin(a) > -0.2);
        const w = clamp((u - 0.3) / 0.7); if (w > 0) { const r = 40 + 110 * ease.outCubic(w); if (d) band(p, 0, 0, r, SY, 3 * (1 - w) + 0.8, H[5], H[6], keep); else { floorRing(p, 0, 0, r, SY, H[5], 1 - w, half, 2.2); floorRing(p, 0, 0, r * 0.94, SY, H[3], (1 - w) * 0.7, half, 1.4); } } });
      HITS.slice(0, 3).forEach((h) => flash(p, 0, -40, 90, H[4], 0.25 * fade(t - h, 0, 0.25) * (t >= h ? 1 : 0), d));
      if (v < -0.12) return;
      // the stones crack and fall onto the line
      chunks.forEach((c) => { const u = clamp((v + 0.05 - c.dl) / 0.32); if (u <= 0) return; const y = c.y0 + 24 + (0 - c.y0 - 24) * ease.inQuad(u), x = c.x * (1 - 0.25 * u), land = v + 0.05 - c.dl - 0.32;
        const isFront = c.z > 0; if (land < 0) { if ((isFront && FRONT) || (!isFront && BACK)) chip(p, x, y, c.s, c.r + u * 4, S[3 + (c.z > 0 ? 1 : 0)], S[6], 1, d); }
        else if (FRONT && land < 0.3) { const k = 1 - land / 0.3; chip(p, x + land * 20 * c.z, -2 - Math.sin(land * 10) * 4 * k, c.s * 0.6, c.r, S[3], S[5], k, d); if (!d) puff(p, x, -2, 3 + 8 * land, S[4], S[6], k * 0.5); } });
      if (v < 0) return;
      flash(p, 0, -50, 120, H[5], 0.4 * fade(v, 0, 0.35), d);
      for (const [dl, c] of [[0, H[6]], [0.08, H[4]], [0.16, S[5]]]) { const u = clamp((v - dl) / 0.5); if (u > 0 && u < 1) { const r = 40 + 140 * ease.outCubic(u); if (d) band(p, 0, 0, r, SY, 4 * (1 - u) + 1, c, c, keep); else floorRing(p, 0, 0, r, SY, c, 1 - u, half, 2); } }
    },
  };
}
