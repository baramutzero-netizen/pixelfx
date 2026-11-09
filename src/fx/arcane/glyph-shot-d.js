// 각인 사격 — 날아가는 룬 · 데포르메 (용사 학원 룬술사 en_b) — a chunky lapis fehu with a white core flies, one chunky ghost behind.
// Loops while the host moves it. (0, 0) is the rune, flying right.
import { fit, TAU } from "../../core/index.js";
import { LAPIS, runeC } from "./_chibi_enchanter.js";

export const meta = {
  name: "Glyph shot (deform)",
  desc: "Chunky: a lapis rune letter with a white core flies, one chunky ghost letter behind it.",
  tags: ["arcane", "projectile", "rune", "enchanter", "deform", "loop"],
  size: [56, 36], origin: [40, 18], duration: 0.2, loop: true, fps: 30, bg: "dark",
  options: { palette: LAPIS },
};

export function create(o) {
  const L = fit(o.palette, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const lean = Math.sin((t / 0.2) * TAU) * 0.15;
      runeC(p, 0, -11, 0, 5.5, 2, L[4], false, 1, lean * 0.5);
      runeC(p, 0, 0, 0, 7, 2.8, L[5], true, 1, lean);
    },
  };
}
