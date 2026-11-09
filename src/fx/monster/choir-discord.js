// 불협 종소리 (용사 학원 원정 마물 '종탑 성가석' mon_choir_1 — 적 전체 공격력 감소 · 맞는 적마다) — over each target's head two sour notes wobble
// and clash (violet and stone grey, off-beat), a cracked violet ring rings out and at 0.3 s two violet chevrons sink down past the head.
// (0, 0) is the target's feet. o.d chunky.
import { fit, clamp, ease } from "../../core/index.js";
import { ringV, chevs, note, flash, star, fade, popIn } from "./_bellcrab.js";
import { STONE, HYMN } from "./_choir.js";

export const meta = {
  name: "Discordant chime",
  desc: "Two sour notes wobble and clash over the head, a cracked violet ring rings out, two violet chevrons sink down.",
  tags: ["monster", "debuff", "sound", "arcane", "one-shot"],
  size: [104, 120], origin: [52, 104], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: HYMN, seed: 322, d: false },
};
export const SET = 0.3;
const HY = -62;

export function create(o) {
  const H = fit(o.palette, 8), S = fit(STONE, 8), d = !!o.d;
  const gap = (a) => Math.abs(Math.sin(a * 2.5 + 1)) > 0.3;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const s = popIn(t, 0.14), k = fade(t, 0.65, 0.95), v = t - SET;
      const w1 = Math.sin(t * 19) * 3, w2 = Math.sin(t * 23 + 2) * 3, clash = v < 0 ? 1 - v * -2 : 1;
      note(p, -9 + w1 * 0.4 + (v < 0 ? -v * 20 : 0), HY + 4 + w1, 5.5 * s, H[5], k, d);
      note(p, 7 + w2 * 0.4 - (v < 0 ? -v * 20 : 0), HY + 1 + w2, 5 * s, S[5], k, d);
      if (v < 0) return;
      flash(p, 0, HY, 18, H[5], 0.4 * fade(v, 0, 0.2), d);
      if (v < 0.16) star(p, 0, HY - 2, 7 * (1 - v / 0.16) + 1.5, H[6], 0.4);
      const ru = clamp(v / 0.4); if (ru < 1) ringV(p, 0, HY, 8 + 14 * ease.outCubic(ru), 4 + 6 * ease.outCubic(ru), H[4], 1 - ru, d, 2 * (1 - ru) + 0.7, null, gap);
      const cu = clamp((v - 0.04) / 0.5); if (cu > 0 && cu < 1) chevs(p, 0, HY + 6 + 20 * ease.outCubic(cu), 2, 1, 6, 7, H[4], S[5], 1 - cu, d);
    },
  };
}
