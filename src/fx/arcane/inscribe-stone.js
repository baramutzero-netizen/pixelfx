// 시전 각인 (용사 학원 룬술사 — 기술마다 · 예전 enOrb) — at the orb in her hand: a lapis hexagonal rune stone pops in turning,
// a white stylus spark traces a tiwaz rune onto it, at 0.22 s the rune flashes — a lapis ring, star-gold engraving sparks — and three small
// runes lift off it and float up. (0, 0) is the orb.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { LAPIS, STAR, stone, rune } from "./_enchanter.js";

export const meta = {
  name: "Inscribe stone",
  desc: "A lapis hexagonal rune stone pops in turning, a stylus spark traces a rune onto it, the rune flashes in a lapis ring with gold sparks and three small runes float up.",
  tags: ["arcane", "cast", "rune", "enchanter", "one-shot"],
  size: [72, 72], origin: [36, 44], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: LAPIS, seed: 5 },
};

export const FLASH = 0.22;

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8), R = new Rng(o.seed);
  const sparks = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + R.range(-0.3, 0.3); return { vx: Math.cos(a) * R.range(28, 48), vy: Math.sin(a) * R.range(28, 48) - 10 }; });
  const RUNES = [{ g: 0, dx: -10, d: 0 }, { g: 7, dx: 1, d: 0.06 }, { g: 4, dx: 11, d: 0.12 }];
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outBack(clamp(t / 0.14)), fade = 1 - smooth(0.5, 0.78, t), lit = smooth(FLASH - 0.04, FLASH, t) * (1 - smooth(FLASH + 0.1, 0.5, t) * 0.5);
      if (t < FLASH) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU - t * 6, d = 20 * (1 - t / FLASH); p.dot(Math.cos(a) * d, Math.sin(a) * d, L[6], t / FLASH); }
      p.glow(0, 0, 10 + 8 * lit, L[4], (0.3 + 0.4 * lit) * fade);
      stone(p, 0, 0, 8 * inn, t * 2.2, L[2], L[5], L[6], 8, 0, fade);                    // the stone, turning
      rune(p, 8, 0, 0, 4.4 * inn, lit > 0.3 ? WHITE : L[6], fade, clamp(t / FLASH), 1, L[5]);   // the stylus traces the rune
      const v = clamp((t - FLASH) / 0.35);
      if (v > 0 && v < 1) { p.ring(0, 0, 4 + 16 * ease.outCubic(v), 1.2, L[5], 1 - v); p.ring(0, 0, 2 + 10 * ease.outCubic(v), 1, S[5], (1 - v) * 0.8); }
      const fl = 1 - smooth(FLASH, FLASH + 0.12, t);
      if (t >= FLASH && fl > 0) { p.disc(0, 0, 3 * fl + 1, WHITE, fl); p.glow(0, 0, 15, L[5], 0.55 * fl); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; p.line(0, 0, Math.cos(a) * 11 * fl, Math.sin(a) * 11 * fl, WHITE, fl); } }
      for (const s of sparks) {                                              // engraving sparks
        const u = clamp((t - FLASH) / 0.35); if (u <= 0 || u >= 1) continue;
        const tt = u * 0.35; p.dot(s.vx * tt, s.vy * tt + 60 * tt * tt, u < 0.5 ? S[6] : S[4], 1 - u);
      }
      for (const r of RUNES) {                                               // three small runes lift off
        const u = clamp((t - FLASH - r.d) / 0.46); if (u <= 0) continue;
        const k = u < 0.15 ? u / 0.15 : 1 - smooth(0.55, 1, u);
        rune(p, r.g, r.dx + Math.sin(u * 6 + r.dx) * 2, -6 - 24 * ease.outCubic(u), 3, r.g === 7 ? S[5] : L[6], k, 1, 1, L[4]);
      }
    },
  };
}
