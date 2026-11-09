// 낡은 대검 (용사 학원 원정 보스 '무덤의 수호 기사' mk_b — 적 전열) — the chipped greatsword comes down from high on the attacker's side
// in one heavy arc across the target, hitting at 0.1 s: a broad ghost-blue crescent left in the air, a gold flash, sparks and iron chips,
// a puff of grave dust at the feet. (0, 0) is the target's feet; the blow comes from the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { GOLD, GHOST, IRON, greatsword } from "./_guardian.js";
import { star, blob, band, LINE } from "../holy/_chibi.js";
import { shape } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Old greatsword",
  desc: "A chipped greatsword comes down in one heavy arc across the target: a ghost-blue crescent, a gold flash, sparks, iron chips and grave dust.",
  tags: ["monster", "boss", "attack", "melee", "sword", "one-shot"],
  size: [136, 120], origin: [66, 98], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: GHOST, seed: 81, d: false },
};

export const HIT = 0.1;
const HX = -46, HY = -62, L = 84, A0 = -0.35, A1 = 1.15, CY = -22;

export function create(o) {
  const H = fit(o.palette, 8), G = fit(GOLD, 8), I = fit(IRON, 8), R = new Rng(o.seed), d = !!o.d;
  const sparks = Array.from({ length: d ? 4 : 14 }, () => ({ a: R.range(-1.4, 0.9), v: R.range(40, 90), g: R.chance(0.6) }));
  const chips = Array.from({ length: d ? 2 : 4 }, () => ({ a: R.range(-1.8, -0.4), v: R.range(30, 60), r: R.range(0, TAU) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const sw = ease.inCubic(clamp((t - 0.02) / (HIT + 0.03))), ang = A0 + (A1 - A0) * sw, gone = smooth(0.18, 0.34, t);
      // the crescent of the swing (inner radius 30 → the tip), fading from the leading edge back
      const tr = 1 - smooth(0.12, 0.34, t);
      if (sw > 0 && tr > 0) {
        if (d) {
          const pts = []; const a0 = Math.max(A0, ang - 1.4);
          for (let a = a0; a <= ang; a += 0.1) pts.push([HX + Math.cos(a) * (L + 2), HY + Math.sin(a) * (L + 2)]);
          for (let a = ang; a >= a0; a -= 0.1) pts.push([HX + Math.cos(a) * (L - 18 * (1 - (ang - a) / 1.4) - 4), HY + Math.sin(a) * (L - 18 * (1 - (ang - a) / 1.4) - 4)]);
          if (pts.length > 4 && tr > 0.3) shape(p, pts, H[4], LINE);
        } else {
          p.shade(HX - L - 4, HY - L - 4, HX + L + 4, HY + L + 4, (px, py) => {
            const dx = px - HX, dy = py - HY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
            if (r < 30 || r > L + 2 || a > ang || a < A0) return;
            const back = (ang - a) / 1.6; if (back > 1) return;
            const wid = 18 * (1 - back) * (1 - back * 0.3); if (r < L - wid) return;
            const e = 1 - back;
            if ((px * 7 + py * 13) % 10 > 10 * e * tr) return;
            return r > L - 1.5 ? WHITE : back < 0.12 ? H[6] : back < 0.5 ? H[5] : H[4];
          });
        }
      }
      // the blade itself, at the leading edge until just after the blow
      if (gone < 1) greatsword(p, HX, HY, ang, L, 4, I, G, 1 - gone, d);
      const v = t - HIT;
      if (v >= 0) {
        const fl = 1 - clamp(v / 0.14);
        if (fl > 0) { if (d) star(p, 2, CY, 14 * (0.6 + 0.4 * fl) + 2, G[5], 0.3); else { p.glow(2, CY, 24, G[4], 0.75 * fl); p.disc(2, CY, 2 + 4 * fl, WHITE, fl); p.line(-16, CY - 12, 18, CY + 12, WHITE, fl); } }
        sparks.forEach((s) => { const u = Math.min(v, 0.4), x = 2 + Math.cos(s.a) * s.v * u, y = CY + Math.sin(s.a) * s.v * u + 140 * u * u, k = 1 - clamp((v - 0.2) / 0.2);
          if (k <= 0) return; if (d) blob(p, x, y, 1.5, s.g ? G[5] : H[5], 0, LINE); else { p.dot(x, y, s.g ? G[6] : H[6], k); p.dot(x - Math.cos(s.a) * 2, y - Math.sin(s.a) * 2, s.g ? G[4] : H[4], k * 0.7); } });
        chips.forEach((c) => { const u = Math.min(v, 0.5), x = Math.cos(c.a) * c.v * u, y = CY + Math.sin(c.a) * c.v * u + 160 * u * u, k = 1 - clamp((v - 0.3) / 0.2), r = c.r + v * 18;
          if (k <= 0) return; if (d) blob(p, x, y, 1.6, I[4], 0, LINE); else { p.line(x - Math.cos(r) * 1.6, y - Math.sin(r) * 1.6, x + Math.cos(r) * 1.6, y + Math.sin(r) * 1.6, I[5], k); } });
        const du = clamp(v / 0.5);
        if (du < 1) for (const sx of [-1, 1]) { const x = sx * (6 + 14 * ease.outCubic(du)), r = 2 + 4 * du;
          if (d) blob(p, x, -1, r * (1 - du) + 1, I[5], 0, LINE); else p.disc(x, -2, r, I[4], 0.5 * (1 - du)); }
      }
    },
  };
}
