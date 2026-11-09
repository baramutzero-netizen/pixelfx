// 염수 분사 (용사 학원 원정 보스 '소금 심연의 촉수' mb_1 — 적 전체 · 맞는 적마다) — a jet of stinging brine streams in from the attacker's side
// and bursts on the chest at 0.22 s: white foam, aqua drops spraying on through, salt grains falling, a sting of steam rising off the body.
// (0, 0) is the target's feet; the jet comes from the left. o.d draws it chunky (데포르메).
import { Rng, fit, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { DEEP, AQUA, SALT, drops, crystal } from "./_brine.js";
import { blob, star, LINE } from "../holy/_chibi.js";
import { capsule } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Brine spray",
  desc: "A jet of stinging brine streams in and bursts on the chest: foam, drops spraying on through, salt grains falling, steam rising.",
  tags: ["monster", "boss", "attack", "water", "spray", "one-shot"],
  size: [112, 96], origin: [64, 74], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: AQUA, seed: 72, d: false },
};

export const HIT = 0.22;
const CY = -20, X0 = -64, Y0 = -30;

export function create(o) {
  const A = fit(o.palette, 8), D = fit(DEEP, 8), S = fit(SALT, 8), R = new Rng(o.seed), d = !!o.d;
  const sp = Array.from({ length: d ? 4 : 16 }, () => ({ a: R.range(-1.1, 0.9), v: R.range(30, 70), r: R.range(1.2, 2) }));
  const grains = Array.from({ length: d ? 2 : 7 }, () => ({ x: R.range(-10, 14), d: R.range(0, 0.15), s: R.range(0.7, 1.2) }));
  const steam = Array.from({ length: d ? 2 : 4 }, (_, i) => ({ x: -8 + i * 6 + R.range(-2, 2), d: R.range(0.05, 0.2) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      // the jet: its head runs from the left edge to the chest by HIT, the tail thins out after
      const head = ease.inQuad(clamp(t / HIT)), tail = clamp((t - HIT - 0.02) / 0.26);
      if (head > 0 && tail < 1) {
        const x1 = X0 + (2 - X0) * head, x0 = X0 + (2 - X0) * ease.inQuad(tail);
        const at = (x) => { const u = (x - X0) / (2 - X0); return Y0 + (CY - Y0) * u - 6 * Math.sin(u * Math.PI); };
        const w = (d ? 3 : 3.2) * (1 - 0.7 * tail);
        if (d) { for (let x = x0; x < x1 - 3; x += 5) capsule(p, x, at(x), Math.min(x1, x + 6), at(Math.min(x1, x + 6)), w, A[4], true, LINE); blob(p, x1, at(x1), w + 1, A[5], WHITE, LINE); }
        else {
          for (let x = x0; x <= x1; x += 0.6) {
            const y = at(x), wob = Math.sin(x * 0.5 + t * 40) * 0.6;
            for (let q = -w; q <= w; q += 0.6) p.dot(x, y + q + wob, Math.abs(q) > w - 0.9 ? A[3] : q < -w * 0.3 ? A[6] : A[4], 0.95);
            if ((x * 7) % 5 < 1) p.dot(x, y - w - 1, A[6], 0.7);
          }
          p.glow(x1, at(x1), 8, A[4], 0.5 * (1 - tail));
        }
      }
      const v = t - HIT;
      if (v >= 0) {
        const fl = 1 - clamp(v / 0.16);
        if (fl > 0) {
          if (d) star(p, 2, CY, 12 * (0.7 + 0.3 * fl), A[5], 0.785);
          else { p.glow(2, CY, 20, A[4], 0.65 * fl); p.disc(2, CY, 2 + 5 * (1 - fl), WHITE, fl); for (let a = -1.2; a <= 1.2; a += 0.3) p.line(2, CY, 2 + Math.cos(a) * 14 * (1 - fl * 0.5), CY + Math.sin(a) * 14 * (1 - fl * 0.5), A[6], fl * 0.7); }
        }
        // foam clinging to the chest for a moment
        const fm = 1 - clamp((v - 0.15) / 0.25);
        if (fm > 0) { if (d) { blob(p, 0, CY + 2, 3.5 * fm, A[6], 0, LINE); blob(p, 4, CY - 3, 2.5 * fm, WHITE, 0, LINE); } else for (let i = 0; i < 9; i++) p.dot(-3 + (i * 37) % 9, CY - 5 + (i * 13) % 12, i % 2 ? WHITE : A[6], fm); }
        drops(p, 2, CY, sp, Math.min(v, 0.5), A, 1 - clamp((v - 0.3) / 0.2), d, 150);
        grains.forEach((g, i) => { const u = v - g.d; if (u <= 0) return; const y = CY - 6 + 60 * u * u * 2, kk = 1 - clamp((u - 0.3) / 0.2); if (kk > 0 && y < 2) crystal(p, g.x, y, 3 * g.s, 1.2 * g.s, i % 2 ? 0.6 : -0.6, S, kk, d); });
        steam.forEach((s) => { const u = clamp((v - s.d) / 0.45); if (u <= 0 || u >= 1) return; const y = CY - 10 - 26 * u, x = s.x + Math.sin(u * 7 + s.x) * 2;
          if (d) blob(p, x, y, 2.2 * (1 - u) + 0.8, D[6], 0, LINE); else { p.disc(x, y, 1.5 + 2 * u, D[6], 0.45 * (1 - u)); p.dot(x, y, WHITE, 0.4 * (1 - u)); } });
      }
    },
  };
}
