// 불멸의 맹세 (용사 학원 원정 마물 '맹세의 방패병' mon_oath_1 — 자신 · 방어 강화) — the oath is spoken again: a silver-teal vow ring opens on
// the floor, three vow rings rise up around the body (whole ellipses — the far halves behind, near halves in front), a shield-cross sigil
// lights above the head and sets at 0.3 s, motes drift up. (0, 0) is the caster's feet.
// part: back (far halves, the floor ring's far half — under the body) | front (near halves, the sigil, motes) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { VOW, STONE, vowRing, floorRing } from "./_oath.js";
import { band, blob, star, chevron, LINE } from "../holy/_chibi.js";

export const meta = {
  name: "Undying vow",
  desc: "A silver-teal vow ring opens under the shield-bearer, rings rise around its body and a shield-cross sigil sets above its head; motes drift up.",
  tags: ["monster", "buff", "holy", "self", "one-shot"],
  size: [96, 112], origin: [48, 92], duration: 1.1, loop: false, fps: 30, bg: "ground",
  options: { palette: VOW, seed: 92, part: "all", d: false },
};

export const SET = 0.3;
const SY = 0.3, RR = 20;

export function create(o) {
  const V = fit(o.palette, 8), S = fit(STONE, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const motes = Array.from({ length: d ? 3 : 9 }, () => ({ a: R.range(0, TAU), r: R.range(8, 20), v: R.range(30, 50), dl: R.range(0.1, 0.5) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(0.8, 1.1, t), op = ease.outCubic(clamp(t / 0.22));
      vowRing(p, 0, 0, 26 * op, SY, t * 1.4, V, end, half, d, 6);
      // three rings rise around the body, one after another
      for (let i = 0; i < 3; i++) {
        const u = clamp((t - i * 0.08) / 0.5); if (u <= 0 || u >= 1) continue;
        const y = -4 - 40 * ease.outCubic(u), r = RR * (1 - u * 0.25), k = Math.sin(Math.PI * u) * end;
        if (d) band(p, 0, y, r, SY, 2, V[5], V[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
        else floorRing(p, 0, y, r, SY, i === 1 ? V[6] : V[5], k, half, 1.3);
      }
      // the sigil above the head
      if (FRONT) {
        const sv = t - SET, ap = clamp((t - 0.08) / 0.2), k = ap * end;
        if (k > 0) {
          const y = -60, s = 7 * (sv > 0 && sv < 0.12 ? 1 + 0.35 * (1 - sv / 0.12) : 1);
          if (d) { blob(p, 0, y, s * 0.9, V[4], V[6], LINE); p.beam(0, y - s * 0.7, 0, y + s * 0.7, 1.6, WHITE); p.beam(-s * 0.5, y - s * 0.1, s * 0.5, y - s * 0.1, 1.6, WHITE); }
          else {
            p.glow(0, y, 14, V[4], 0.5 * k);
            for (let yy = -s; yy <= s; yy += 0.5) { const w = s * 0.75 * (yy < 0 ? 1 : 1 - (yy / s) ** 2); for (let xx = -w; xx <= w; xx += 0.5) p.dot(xx, y + yy, Math.abs(xx) > w - 0.8 ? V[3] : V[5], k * 0.85); }
            p.line(0, y - s * 0.7, 0, y + s * 0.6, WHITE, k); p.line(-s * 0.45, y - s * 0.15, s * 0.45, y - s * 0.15, WHITE, k);
          }
          if (sv >= 0 && sv < 0.15) { if (d) star(p, 0, y, 10 * (1 - sv / 0.15) + 3, WHITE, 0); else p.glow(0, y, 18, WHITE, 0.6 * (1 - sv / 0.15)); }
        }
        motes.forEach((m) => { const u = clamp((t - m.dl) / 0.55); if (u <= 0 || u >= 1) return;
          const x = Math.cos(m.a) * m.r, y = Math.sin(m.a) * m.r * SY - m.v * u;
          if (d) star(p, x, y, 3 * (1 - u) + 1.5, V[5], 0); else { p.dot(x, y, V[6], (1 - u) * end); p.dot(x, y + 1, V[4], (1 - u) * 0.6 * end); } });
        if (t > SET && t < SET + 0.5) { const u = (t - SET) / 0.5; for (const sx of [-1, 1]) { const x = sx * 16, y = -30 - 14 * u, k2 = 1 - u;
          if (d) chevron(p, x, y, 4, 1.6, V[5]); else { p.line(x - 3, y + 3, x, y, V[6], k2); p.line(x, y, x + 3, y + 3, V[6], k2); } } }
      }
    },
  };
}
