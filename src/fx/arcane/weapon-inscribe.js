// 무기 각인 (용사 학원 룬술사 en_1 — 아군 모두 치명타 · 치명 피해 증가) — at an ally's feet a lapis rune circle draws itself with six small runes
// standing on it; in front of her, at weapon height, a white stylus spark traces a big tiwaz (↑). At 0.35 s the rune flashes and is pressed
// into her weapon hand — star-gold engraving sparks burst, a ring of rune light climbs her body from feet to head and two gold up-chevrons rise.
// part: back (circle's far half · far half of the climbing ring — under the unit) | front (near halves · the traced rune · sparks · chevrons) | all.
// (0, 0) is her feet, facing right.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { LAPIS, STAR, rune, floorRing, runeCircle } from "./_enchanter.js";

export const meta = {
  name: "Weapon inscribe",
  desc: "A lapis rune circle at the feet while a stylus traces a big up-rune at weapon height; it flashes into the weapon hand, gold sparks burst and a rune ring climbs the body.",
  tags: ["arcane", "buff", "rune", "enchanter", "one-shot"],
  size: [132, 112], origin: [62, 92], duration: 1.2, loop: false, fps: 30, bg: "ground",
  options: { palette: LAPIS, seed: 17, part: "all" },
};

export const PRESS = 0.35;
const SY = 0.32, HX = 14, HY = -30;

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const sparks = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU + R.range(-0.25, 0.25); return { vx: Math.cos(a) * R.range(30, 55), vy: Math.sin(a) * R.range(30, 50) - 15 }; });
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const draw = ease.outCubic(clamp(t / 0.3)), out = 1 - smooth(0.95, 1.18, t), hit = t >= PRESS ? 1 - clamp((t - PRESS) / 0.15) : 0;
      const r = 22 + 2 * hit;
      floorRing(p, 0, 0, r, SY, hit > 0.3 ? L[6] : L[5], out, half, 1.4, Math.PI / 2, TAU * draw);
      floorRing(p, 0, 0, r - 4, SY, L[3], 0.8 * out, half, 1, Math.PI / 2, TAU * draw);
      runeCircle(p, 0, 0, r - 2, SY, 6, t * 0.8, 3.4, L[5], out * smooth(0.1, 0.3, t), half, null, () => hit);
      if (BACK) p.glow(0, 0, 18, L[4], (0.15 + 0.35 * hit) * out);
      const w = clamp((t - PRESS) / 0.45);
      if (w > 0 && w < 1) floorRing(p, 0, 0, r + 22 * ease.outCubic(w), SY, L[5], (1 - w) * out, half);
      const c = clamp((t - PRESS) / 0.5);                                    // a ring of rune light climbs the body
      if (c > 0 && c < 1) { const y = -4 - 50 * ease.outCubic(c), rr = 13 - 3 * c; floorRing(p, 0, y, rr, 0.35, c < 0.3 ? WHITE : L[6], (1 - c) * out, half, 1.2); }
      if (!FRONT) return;
      const tr = clamp(t / PRESS), mv = clamp((t - PRESS) / 0.18);           // the big rune, traced, then pressed into the hand
      if (t < PRESS + 0.18) {
        const x = HX + 4 * (1 - draw) - 8 * ease.inCubic(mv), y = HY - 2 * Math.sin(t * 9) * (1 - mv), s = 9 * (1 - 0.7 * ease.inCubic(mv));
        p.glow(x, y, 12, L[4], 0.4 * draw);
        rune(p, 8, x, y, s, hit > 0.2 ? WHITE : L[6], draw, tr, 1.6, L[5]);
      }
      if (hit > 0) { p.disc(HX - 8, HY + 4, 3 * hit + 1, WHITE, hit); p.glow(HX - 8, HY + 4, 18, L[5], 0.6 * hit); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; p.line(HX - 8, HY + 4, HX - 8 + Math.cos(a) * 12 * hit, HY + 4 + Math.sin(a) * 12 * hit, WHITE, hit); } }
      for (const s of sparks) {                                              // engraving sparks
        const u = clamp((t - PRESS) / 0.45); if (u <= 0 || u >= 1) continue;
        const tt = u * 0.45; p.dot(HX - 8 + s.vx * tt, HY + 4 + s.vy * tt + 90 * tt * tt, u < 0.5 ? S[6] : S[4], (1 - u) * out);
      }
      [-1, 1].forEach((sd, i) => {                                           // two gold up-chevrons
        const u = clamp((t - PRESS - 0.1 - i * 0.08) / 0.6); if (u <= 0 || u >= 1) return;
        const x = sd * 18, y = -18 - 34 * ease.outCubic(u), q = 4, k = (u < 0.15 ? u / 0.15 : 1 - smooth(0.6, 1, u)) * out;
        for (const dy of [0, 6]) { p.line(x - q, y + dy + q, x, y + dy, S[5], k); p.line(x, y + dy, x + q, y + dy + q, S[5], k); p.line(x - q, y + dy + q + 1, x, y + dy + 1, S[3], k * 0.6); p.line(x, y + dy + 1, x + q, y + dy + q + 1, S[3], k * 0.6); }
      });
    },
  };
}
