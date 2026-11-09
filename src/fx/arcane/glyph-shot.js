// 각인 사격 — 날아가는 룬 (용사 학원 룬술사 en_b) — a carved rune letter is flicked at the foe: a glowing lapis fehu turning a little,
// white-hot core strokes, two fading ghost letters and star-gold chips trailing behind. Loops while the host moves it. (0, 0) is the rune, flying right.
import { fit, TAU, WHITE } from "../../core/index.js";
import { LAPIS, STAR, rune } from "./_enchanter.js";

export const meta = {
  name: "Glyph shot",
  desc: "A glowing lapis rune letter flies turning a little, white-hot strokes at its core, two ghost letters and gold chips trailing behind.",
  tags: ["arcane", "projectile", "rune", "enchanter", "loop"],
  size: [56, 36], origin: [40, 18], duration: 0.2, loop: true, fps: 30, bg: "dark",
  options: { palette: LAPIS },
};

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const ph = (t / 0.2) * TAU, lean = Math.sin(ph) * 0.18;
      p.glowLine(-26, 0, 0, 0, 5, L[4], 0.35);
      for (let i = 2; i >= 1; i--) rune(p, 0, -i * 10, 0, 6.5, L[i === 1 ? 5 : 4], 0.75 - i * 0.25, 1, 1, null, lean * 0.5);
      for (let i = 0; i < 3; i++) { const x = -8 - ((t * 140 + i * 9) % 26), y = Math.sin(ph + i * 2) * 4; p.dot(x, y, i % 2 ? S[5] : S[6], 0.8 - (-x - 8) / 30); }
      p.glow(0, 0, 11, L[5], 0.55);
      rune(p, 0, 0, 0, 7, L[6], 1, 1, 2, L[5], lean);
      rune(p, 0, 0, 0, 7, WHITE, 1, 1, 1, null, lean);
    },
  };
}
