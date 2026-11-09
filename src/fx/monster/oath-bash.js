// 묘비 방패 (용사 학원 원정 마물 '맹세의 방패병' mon_oath_0 — 적 전열 · 기본 공격) — the tombstone shield shoves in from the attacker's side
// and slams flat into the target at 0.12 s: a grey stone thud, a teal flash on the engraved cross, stone chips and grave dust kicked up.
// (0, 0) is the target's feet; the shove comes from the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { STONE, VOW, MOSS, tombShield } from "./_oath.js";
import { star, blob, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Tombstone shield bash",
  desc: "A tombstone shield shoves in and slams the target: a stone thud, a teal flash on its engraved cross, stone chips and grave dust.",
  tags: ["monster", "attack", "melee", "shield", "one-shot"],
  size: [104, 96], origin: [56, 80], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: STONE, seed: 91, d: false },
};

export const HIT = 0.12;
const CY = -22;

export function create(o) {
  const S = fit(o.palette, 8), V = fit(VOW, 8), M = fit(MOSS, 8), R = new Rng(o.seed), d = !!o.d;
  const chips = Array.from({ length: d ? 3 : 9 }, () => ({ a: R.range(-2.6, -0.3), v: R.range(30, 70), s: R.range(0.8, 1.8) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const sh = ease.inCubic(clamp(t / HIT)), back = smooth(HIT + 0.05, 0.36, t), k = 1 - smooth(0.3, 0.46, t);
      const x = -40 + 30 * sh - 8 * back, lean = -0.18 + 0.18 * sh;
      if (!d && sh < 1) for (let i = 1; i <= 2; i++) tombShield(p, x - i * 7, 0, 20, 34, lean, S, V, M, 0, 0.18 * (3 - i) * sh, false);
      tombShield(p, x, 0, 20, 34, lean, S, V, M, t > HIT ? 1 - clamp((t - HIT) / 0.25) : 0, k, d);
      const v = t - HIT;
      if (v < 0) return;
      const fl = 1 - clamp(v / 0.12);
      if (fl > 0) { if (d) star(p, 0, CY, 11 * fl + 4, V[5], 0.785); else { p.glow(0, CY, 18, V[4], 0.6 * fl); p.disc(0, CY, 2 + 3 * fl, WHITE, fl); } }
      chips.forEach((c) => { const u = Math.min(v, 0.45), cx = -2 + Math.cos(c.a) * c.v * u * 0.6 + 10 * u, cy = CY + 6 + Math.sin(c.a) * c.v * u + 150 * u * u, kk = 1 - clamp((v - 0.25) / 0.2);
        if (kk <= 0 || cy > 2) return; if (d) blob(p, cx, cy, c.s, S[5], 0, LINE); else { p.disc(cx, cy, c.s * 0.6, S[4], kk); p.dot(cx - 0.5, cy - 0.5, S[6], kk); } });
      const du = clamp(v / 0.4);
      if (du < 1) for (const sx of [-1, 1]) { const dx = sx * (4 + 12 * ease.outCubic(du)), r = 1.5 + 3 * du;
        if (d) blob(p, dx, -1, r * (1 - du) + 0.8, S[5], 0, LINE); else p.disc(dx, -2, r, S[4], 0.45 * (1 - du)); }
    },
  };
}
