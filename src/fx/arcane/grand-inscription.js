// 총원 각인 (용사 학원 룬술사 en_u — 아군 모두 공격 · 속도 증가) — the whole party is inscribed at once: a great lapis rune circle draws itself
// round the ally line with sixteen runes standing on its rim and a hexagram scored across the floor; behind the line a great hexagonal rune stone
// rises. Four pulses (0.45 · 0.85 · 1.25 · 1.65 s) — the stone flashes, a quarter of the rim runes light, a ripple runs over the floor and a volley of
// runes arcs out of the stone and drops onto the line — then at 2.05 s the inscription seals: the stone's dagaz goes white, star-gold rays fan out,
// five columns of rune light stand up along the line, a white burst and a ring wave. (0, 0) is the middle of the line's feet; the line is 240 px wide.
// part: back (circle's far half · hexagram · stone · columns · arcing runes — under the units) | front (near halves · runes landing in front) | all.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { LAPIS, STAR, rune, stone, floorRing, runeCircle } from "./_enchanter.js";

export const meta = {
  name: "Grand inscription",
  desc: "A great lapis rune circle and hexagram round the ally line, a huge rune stone behind; four pulses send runes onto the line, then gold rays and rune-light columns.",
  tags: ["arcane", "buff", "area", "ultimate", "rune", "enchanter", "one-shot"],
  size: [304, 180], origin: [152, 130], duration: 2.8, loop: false, fps: 30, bg: "ground",
  options: { palette: LAPIS, seed: 41, part: "all" },
};

export const PULSES = [0.45, 0.85, 1.25, 1.65];
export const FINAL = 2.05;
const SY = 0.26, RS = 128, SX = 0, SYK = -58, SR = 20;
const LINE = [-96, -48, 0, 48, 96];

export function create(o) {
  const L = fit(o.palette, 8), S = fit(STAR, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const volleys = PULSES.map((_, i) => Array.from({ length: 3 }, (_, j) => ({ x: LINE[(i + j * 2) % 5] + R.range(-8, 8), g: [0, 8, 9, 7, 3, 13][(i + j) % 6], d: j * 0.06 })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(2.4, 2.8, t), draw = clamp(t / 0.4);
      const pulse = PULSES.reduce((a, b) => Math.max(a, t >= b ? 1 - clamp((t - b) / 0.15) : 0), 0), fin = t >= FINAL ? 1 - clamp((t - FINAL) / 0.3) : 0;
      const ph = PULSES.filter((b) => t >= b).length;                        // how many pulses so far — lights the rim runes a quarter at a time
      // the great circle
      floorRing(p, 0, 0, RS, SY, pulse > 0.4 || fin > 0.3 ? L[6] : L[5], end, half, 1.6, Math.PI / 2, TAU * draw);
      floorRing(p, 0, 0, RS - 9, SY, L[3], end * 0.9, half, 1, Math.PI / 2, TAU * draw);
      runeCircle(p, 0, 0, RS - 4.5, SY, 16, -Math.PI / 2 + t * 0.15, 4, L[5], end * smooth(0.2, 0.45, t), half, L[3], (i) => (fin > 0 ? 1 : i % 4 < ph ? 0.6 + 0.4 * pulse : 0));
      [...PULSES, FINAL].forEach((b, i) => { const v = clamp((t - b) / 0.5); if (v > 0 && v < 1) floorRing(p, 0, 0, RS + (i === 4 ? 22 : 14) * ease.outCubic(v), SY, i === 4 ? WHITE : L[5], (1 - v) * end, half, i === 4 ? 1.6 : 1); });
      if (BACK) {
        // the hexagram scored across the floor
        const hx = clamp((t - 0.15) / 0.5);
        if (hx > 0) for (let tri = 0; tri < 2; tri++) for (let e = 0; e < 3; e++) {
          const a0 = -Math.PI / 2 + tri * Math.PI + (e / 3) * TAU, a1 = a0 + TAU / 3, rr = RS - 12, u = clamp(hx * 3 - e);
          if (u <= 0) continue;
          const x0 = Math.cos(a0) * rr, y0 = Math.sin(a0) * rr * SY, x1 = x0 + (Math.cos(a1) * rr - x0) * u, y1 = y0 + (Math.sin(a1) * rr * SY - y0) * u;
          p.line(x0, y0, x1, y1, pulse > 0.4 || fin > 0.3 ? L[6] : L[4], end * 0.85);
        }
        p.glow(0, -6, 110, L[3], (0.14 + 0.12 * pulse + 0.3 * fin) * end * draw);
        // the great rune stone rises behind the line
        const up = ease.outBack(clamp((t - 0.1) / 0.4)), sk = end * clamp((t - 0.1) / 0.15);
        if (sk > 0) {
          const y = SYK + 30 * (1 - up), lit = Math.max(pulse, fin, 0.25);
          p.glow(SX, y, 44, L[4], (0.3 + 0.35 * pulse + 0.5 * fin) * sk);
          stone(p, SX, y, SR, Math.PI / 6 + Math.sin(t * 1.4) * 0.06, L[2], L[5], fin > 0.2 ? WHITE : L[6], 11, lit, sk);
          for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i / 6) * TAU + t * 0.6; p.dot(SX + Math.cos(a) * (SR + 6), y + Math.sin(a) * (SR + 6), i < ph ? S[5] : L[4], sk); }
          PULSES.forEach((b) => { const v = clamp((t - b) / 0.4); if (v > 0 && v < 1) p.ring(SX, y, SR + 2 + 22 * ease.outCubic(v), 1.2, L[6], (1 - v) * sk); });
        }
        // the finale — gold rays and five columns of rune light
        const fr = clamp((t - FINAL) / 0.55);
        if (fr > 0 && fr < 1) for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU, L1 = SR + 6 + 52 * ease.outCubic(fr);
          p.line(SX + Math.cos(a) * (SR + 4), SYK + Math.sin(a) * (SR + 4), SX + Math.cos(a) * L1, SYK + Math.sin(a) * L1 * 0.75, i % 2 ? S[5] : S[6], 1 - fr);
        }
        const cl = clamp((t - FINAL) / 0.6);
        if (cl > 0 && cl < 1) LINE.forEach((x, i) => {
          const h = 80 * ease.outCubic(clamp(cl * 1.6)), k = (1 - smooth(0.4, 1, cl)) * end;
          for (let y = 0; y > -h; y -= 1) { const f = 1 - (-y / h); p.blend(x, y, WHITE, 0.55 * k * f); for (const d of [-3, -2, -1, 1, 2, 3]) p.blend(x + d, y, L[5], 0.35 * k * f * (1 - Math.abs(d) / 4)); }
          rune(p, [8, 0, 11, 9, 7][i], x, -h - 6, 4, S[6], k, 1, 1, S[4]);
        });
        if (fin > 0) { p.glow(SX, SYK, 64, L[5], 0.6 * fin); p.disc(SX, SYK, 9 * fin + 1, WHITE, fin); }
      }
      // a volley of runes arcs out of the stone and drops onto the line on every pulse
      PULSES.forEach((b, i) => volleys[i].forEach((n) => {
        const u = clamp((t - b - n.d) / 0.55); if (u <= 0 || u >= 1) return;
        const x = SX + (n.x - SX) * u, y = SYK + (-30 - SYK) * u - Math.sin(u * Math.PI) * 34, k = (u < 0.1 ? u / 0.1 : 1 - smooth(0.8, 1, u)) * end;
        if ((u < 0.75 && BACK) || (u >= 0.75 && FRONT)) rune(p, n.g, x, y, 4.5, u > 0.85 ? WHITE : L[6], k, 1, 1.2, L[4]);
        if (FRONT && u > 0.85) p.glow(n.x, -30, 10, L[5], (1 - u) * 4 * end);
      }));
    },
  };
}
