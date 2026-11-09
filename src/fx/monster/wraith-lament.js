// 통곡의 안개 (용사 학원 원정 보스 성터의 안개 망령 mw_u — 필살기 · 적 전체) — the whole ruin fills with weeping: a fog ring spreads on the floor round
// the foe line, the broken walls of the old castle rise out of the mist behind them, five wailing ghost faces circle above the line, and on each wail (HITS — ever faster)
// a warped cold ring rolls through the line and the faces' mouths flare; at FINAL the faces dive into the line together — a burst of mist and pale streaks.
// 240 px is the line of five (the host sizes it). (0, 0) is the middle of the line at the feet.
// part: back (fog ring far half · ruins · faces · wail rings' far halves — under the units) | front (near halves · low mist · the final streaks) | all. chibi: 데포르메.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { MIST, SOUL, ruins, ghostFace, puff, floorRing, inHalf, halfOf, pop, shrink, blob, band, star, LINE } from "./_boss_a.js";

export const meta = {
  name: "Lament of the mist",
  desc: "A fog ring spreads round the foe line, broken castle walls rise out of the mist behind it, five wailing faces circle above, each wail rolls a warped cold ring through the line, and at the end the faces dive in together.",
  tags: ["monster", "boss", "ultimate", "area", "ghost", "mist", "multi-hit", "one-shot"],
  size: [340, 232], origin: [170, 186], duration: 2.9, loop: false, fps: 30, bg: "ground",
  options: { palette: MIST, seed: 91, part: "all", chibi: false },
};

const acc = (n, from, to, r) => { const g = (to - from) * (1 - r) / (1 - Math.pow(r, n - 1)); return Array.from({ length: n }, (_, i) => from + g * (1 - Math.pow(r, i)) / (1 - r)); };
export const HITS = acc(5, 0.6, 1.8, 0.8).map((x) => Math.round(x * 1000) / 1000);
export const FINAL = 2.15;
const SY = 0.26, RS = 128, FY = -96, FR = 104;

export function create(o) {
  const C = fit(o.palette, 8), V = fit(SOUL, 8), R = new Rng(o.seed), D = !!o.chibi;
  const BACK = o.part !== "front", FRONT = o.part !== "back", half = BACK && FRONT ? null : BACK ? "back" : "front", keep = halfOf(half);
  const low = Array.from({ length: D ? 7 : 18 }, (_, i) => ({ a: (i / (D ? 7 : 18)) * TAU + R.range(-0.2, 0.2), r: R.range(0.75, 1.05), s: R.range(0, 9) }));
  const streaks = Array.from({ length: D ? 6 : 14 }, () => ({ a: R.range(-3, -0.15), v: R.range(90, 170) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outCubic(clamp(t / 0.45)), out = 1 - clamp((t - 2.5) / 0.4), r = RS * inn;
      const wail = HITS.reduce((a, b) => Math.max(a, t >= b ? 1 - clamp((t - b) / 0.2) : 0), 0);
      // floor fog ring
      if (r > 2 && out > 0) {
        if (D) { if (out > 0.05) band(p, 0, 0, r * (0.8 + 0.2 * out), SY, 4 * out, C[4], C[5], keep); }
        else { floorRing(p, 0, 0, r, SY, C[5], 0.8 * out, half, 1.6); floorRing(p, 0, 0, r - 5, SY, V[4], 0.5 * out, half); }
        low.forEach((m, i) => { if (!inHalf(half, m.a)) return; const x = Math.cos(m.a + t * 0.3) * r * m.r, y = Math.sin(m.a + t * 0.3) * r * m.r * SY;
          if (D) blob(p, x, y - 2, 5 * out, i % 2 ? C[5] : V[5], 0); else puff(p, x, y - 3, 9, C[3], i % 2 ? C[5] : V[5], 0.4 * out, m.s); });
      }
      if (BACK) {
        // ruins rising out of the mist behind
        const rh = 64 * ease.outCubic(clamp((t - 0.1) / 0.6)) * out;
        if (rh > 2) { if (D) { for (let i = 0; i < 5; i++) { const x = -132 + i * 66, h = rh * [0.5, 0.75, 0.4, 0.9, 0.6][i]; p.shade(x - 18, -30 - h - 2, x + 18, -28, (px, py) => { const top = -30 - h + (Math.floor((px - x + 18) / 6) % 2 ? 3 : 0); if (py < top) return; return py - top < 1.2 || Math.abs(px - x) > 16.8 ? LINE : py - top < 3.5 ? V[3] : V[2]; }); } }
          else ruins(p, -160, 160, -24, rh, V[2], C[4], 0.45, 1.3); }
        // wailing faces circling above the line
        const dive = clamp((t - FINAL + 0.25) / 0.25);
        for (let i = 0; i < 5; i++) {
          const a = t * 1.1 + (i / 5) * TAU, x = Math.cos(a) * FR * (1 - dive * 0.7), y = FY + Math.sin(a) * 14 + dive * 76 + Math.sin(t * 4 + i) * 3;
          const k = clamp((t - 0.25 - i * 0.06) / 0.2) * (t > FINAL ? 1 - clamp((t - FINAL) / 0.12) : 1);
          if (k <= 0) continue;
          const s = (D ? 9 : 9) * (1 + 0.25 * wail);
          if (!D) p.glow(x, y, s * 2, wail > 0.2 ? V[5] : C[4], 0.3 * k);
          ghostFace(p, x, y, s, i % 2 ? C : V, D ? 1 : 0.85 * k, D ? LINE : 0, t * 6 + i);
          if (wail > 0.1) { if (D) blob(p, x, y + s * 0.38, 2.2 * wail, WHITE, 0); else p.glow(x, y + s * 0.38, 5, WHITE, 0.6 * wail); }
        }
      }
      // wail rings through the line
      HITS.forEach((b, i) => {
        const v = clamp((t - b) / 0.55); if (v <= 0 || v >= 1) return;
        const rr = 20 + (RS + 10) * ease.outCubic(v);
        for (const h of [-30, -8]) {
          if (D) { if (h === -30) band(p, 0, h, rr, 0.22, 3 * (1 - v) + 0.8, i % 2 ? V[5] : C[5], WHITE, keep); }
          else for (let g = 0; g < TAU; g += 0.6 / rr) { if (!inHalf(half, g)) continue; const w = 1 + Math.sin(g * 9 + t * 30) * 0.06; p.dot(Math.cos(g) * rr * w, h + Math.sin(g) * rr * 0.22 * w, i % 2 ? V[5] : C[6], (1 - v) * (h === -30 ? 1 : 0.5)); }
        }
      });
      // the final dive — a burst of mist and pale streaks
      const fv = clamp((t - FINAL) / 0.6);
      if (fv > 0 && fv < 1) {
        if (D) band(p, 0, 0, 30 + 120 * ease.outCubic(fv), SY, 5 * (1 - fv) + 0.8, C[6], WHITE, keep);
        else floorRing(p, 0, 0, 30 + 120 * ease.outCubic(fv), SY, WHITE, 1 - fv, half, 2.4);
        if (FRONT) streaks.forEach((s, i) => { const x = Math.cos(s.a) * s.v * fv * 0.8, y = -40 + Math.sin(s.a) * s.v * fv * 0.6;
          if (D) { if (fv < 0.6) star(p, x, y, 7 * shrink(fv, 0.2, 0.6), i % 2 ? C[6] : V[5], i); }
          else { p.line(x, y, x - Math.cos(s.a) * 10, y - Math.sin(s.a) * 7, i % 2 ? WHITE : C[6], 1 - fv); } });
        if (BACK && !D) puff(p, 0, -40, 30 + 60 * fv, C[3], C[6], 0.5 * (1 - fv), 2);
      }
      if (FRONT && t >= FINAL && t < FINAL + 0.25) { if (D) star(p, 0, -44, 22 * pop(t, FINAL, 0.08) * shrink(t, FINAL + 0.08, FINAL + 0.25), C[6], 0.3); else p.glow(0, -40, 50, C[6], 0.55 * (1 - (t - FINAL) / 0.25)); }
    },
  };
}
