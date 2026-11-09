// 마검 점화 (용사 학원 마법검사 — 기술마다 시전) — lilac motes are drawn into the blade, a rune runs up it from hilt to tip, at 0.2 s the tip
// flares and periwinkle spell-flame takes along the whole edge, licking up and thinning out. (0, 0) is the middle of the blade; the blade
// lies along ANGLE (up to the front), hilt behind, tip ahead.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { SPELL, STEEL, flame, rune, glint } from "./_spellsword.js";

export const meta = {
  name: "Spellblade ignite",
  desc: "Motes are drawn into a sword, a rune runs up the edge, the tip flares and spell-flame takes along the blade.",
  tags: ["arcane", "cast", "sword", "spellsword", "buff", "one-shot"],
  size: [68, 68], origin: [34, 36], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: SPELL, seed: 61 },
};

export const ANGLE = -0.08, HALF = 7, FLARE = 0.2;

export function create(o) {
  const A = fit(o.palette, 8), S = fit(STEEL, 8), R = new Rng(o.seed);
  const c = Math.cos(ANGLE), s = Math.sin(ANGLE);
  const along = (u) => [c * HALF * (2 * u - 1), s * HALF * (2 * u - 1)];
  const motes = Array.from({ length: 10 }, () => ({ a: R.range(0, TAU), r: R.range(16, 26), u: R.range(0.1, 1), d: R.range(0, 0.06) }));
  const licks = Array.from({ length: 7 }, (_, i) => ({ u: (i + 0.5) / 7, ph: R.range(0, TAU), h: R.range(6, 10), d: i * 0.012 }));
  const sparks = Array.from({ length: 6 }, () => ({ a: R.range(0, TAU), v: R.range(30, 50) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.6, 0.8, t);
      // motes drawn in to the edge
      motes.forEach((m) => {
        const u = clamp((t - m.d) / 0.2); if (u <= 0 || u >= 1) return;
        const [bx, by] = along(m.u), r = m.r * (1 - ease.inQuad(u));
        const x = bx + Math.cos(m.a) * r, y = by + Math.sin(m.a) * r;
        p.dot(x, y, A[6], 0.4 + 0.6 * u); p.dot(x - Math.cos(m.a), y - Math.sin(m.a), A[4], 0.5 * u);
      });
      // the blade itself lit faintly (the sprite holds the steel — this is the magic on it)
      const lit = clamp((t - 0.05) / 0.15) * end;
      if (lit > 0) {
        p.glowLine(...along(0), ...along(1), 6, A[4], 0.35 * lit);
        for (let u = 0; u <= 1; u += 0.04) { const [x, y] = along(u); p.dot(x - s * 1.2, y + c * 1.2, A[5], 0.55 * lit); }
      }
      // a rune running up the edge from hilt to tip
      const ru = clamp((t - 0.02) / 0.18);
      if (ru > 0 && ru < 1) { const [x, y] = along(ru); p.glow(x, y, 6, A[5], 0.6); rune(p, x - s * 3.5, y + c * 3.5, Math.floor(ru * 4), 1.4, A[6]); p.dot(x, y, WHITE); }
      // the tip flares
      const fl = t >= FLARE ? 1 - clamp((t - FLARE) / 0.22) : 0;
      if (fl > 0) { const [x, y] = along(1); p.glow(x, y, 16, A[5], 0.7 * fl); glint(p, x, y, 9 * (0.4 + 0.6 * fl), A[6], fl); glint(p, x, y, 4, WHITE, fl); }
      if (t >= FLARE && t < FLARE + 0.04) { const [x, y] = along(1); p.disc(x, y, 2.5, WHITE, 1); }
      sparks.forEach((k) => { const u = clamp((t - FLARE) / 0.35); if (u <= 0 || u >= 1) return; const [x, y] = along(1), d = k.v * 0.35 * ease.outCubic(u);
        p.dot(x + Math.cos(k.a) * d, y + Math.sin(k.a) * d, u < 0.4 ? A[6] : A[5], 1 - u); });
      // spell-flame along the edge
      licks.forEach((l) => {
        const u = clamp((t - FLARE - l.d) / 0.5); if (u <= 0 || u >= 1) return;
        const [x, y] = along(l.u), h = l.h * Math.sin(Math.PI * Math.min(1, u * 1.3)) * end;
        flame(p, x - s * 1.5, y + c * 0.5, h, l.ph + t * 14, A[4], A[6], 0.85 * (1 - u * 0.5));
      });
      const ember = clamp((t - 0.35) / 0.4);
      if (ember > 0 && ember < 1) for (let i = 0; i < 4; i++) { const [x, y] = along((i + 0.5) / 4); p.dot(x + Math.sin(i * 2 + t * 9) * 2, y - 6 - 12 * ember, i % 2 ? A[5] : S[6], (1 - ember) * end); }
    },
  };
}
