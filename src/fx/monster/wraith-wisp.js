// 망령의 혼불 (용사 학원 원정 보스 성터의 안개 망령 — 서린 손길 mw_b 가 날아가는 것 · 혼의 갈취 mw_2 의 빼앗은 혼이 돌아오는 것) —
// a cold wisp of mist flying right: a pale core in a teal-violet flame that flickers, a wavering tail of mist behind. Loops (0.2 s); the host moves it.
// (0, 0) is the wisp's head. chibi: 데포르메.
import { fit, TAU, WHITE } from "../../core/index.js";
import { MIST, SOUL, blob, capsule, LINE } from "./_boss_a.js";

export const meta = {
  name: "Mist wisp",
  desc: "A cold wisp flying right: a pale core in a flickering teal-violet flame, a wavering mist tail behind.",
  tags: ["monster", "boss", "projectile", "ghost", "mist", "loop"],
  size: [60, 36], origin: [44, 18], duration: 0.2, loop: true, fps: 30, bg: "dark",
  options: { palette: MIST, chibi: false },
};

export function create(o) {
  const C = fit(o.palette, 8), V = fit(SOUL, 8), D = !!o.chibi;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const ph = (t / 0.2) * TAU;
      if (D) {
        for (let i = 3; i >= 1; i--) blob(p, -i * 7, Math.sin(ph + i) * 2, 5 - i, i % 2 ? V[5] : C[5], 0);
        blob(p, 0, 0, 6, C[6], WHITE);
        return;
      }
      for (let d = 0; d < 36; d += 0.5) {
        const u = d / 36, y = Math.sin(ph + d * 0.25) * 3 * u, w = 4.5 * (1 - u);
        for (let q = -w; q <= w; q += 0.7) p.dot(-d, y + q, u < 0.3 ? C[5] : u < 0.6 ? V[4] : C[3], (1 - u) * 0.85);
      }
      p.glow(0, 0, 12, C[5], 0.5);
      p.disc(0, 0, 5, C[5], 0.9); p.disc(0, 0, 3.4, C[6], 1); p.disc(0.5, -0.5, 1.6, WHITE, 1);
      for (let i = 0; i < 4; i++) { const a = ph + (i / 4) * TAU; p.dot(Math.cos(a) * 6, Math.sin(a) * 6, V[5], 0.7); }
    },
  };
}
