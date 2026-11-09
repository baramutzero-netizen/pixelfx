// 마검 각성 (용사 학원 마법검사 ss_2 — 자신 · 공격 오름) — she draws the spell up into her sword: a rune circle opens on the floor round her and
// turns, lilac flame licks rise from its rim and are drawn inward, and a great spectral sword rises behind her, point up. At 0.35 s it wakes:
// the ghost blade blazes white, a shock ring sweeps the floor, sparks burst, and then flame licks dance round the rim while up-chevrons and
// motes climb either side. (0, 0) is the feet; she faces right.
// part: back (the ring's far half · far flames · the ghost sword · glow — under the unit) | front (near halves · near flames · chevrons · sparks) | all.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { SPELL, STEEL, sword, flame, runeFloor, floorRing, glint } from "./_spellsword.js";

export const meta = {
  name: "Spellblade awaken",
  desc: "A rune circle opens at her feet, flames rise and a spectral sword rises behind her; at 0.35 s it wakes — a blaze, a shock ring, sparks — then flames dance, chevrons climb.",
  tags: ["arcane", "buff", "aura", "sword", "spellsword", "one-shot"],
  size: [120, 128], origin: [60, 98], duration: 1.4, loop: false, fps: 30, bg: "ground",
  options: { palette: SPELL, seed: 73, part: "all" },
};

export const WAKE = 0.35;
const SY = 0.3, RR = 24;

export function create(o) {
  const A = fit(o.palette, 8), S = fit(STEEL, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const licks = Array.from({ length: 12 }, (_, i) => ({ g: (i / 12) * TAU + R.range(-0.2, 0.2), ph: R.range(0, TAU), h: R.range(7, 12), d: R.range(0, 0.15) }));
  const sparks = Array.from({ length: 12 }, () => ({ a: R.range(0, TAU), v: R.range(40, 70) }));
  const chev = [[-20, 0], [20, 0.12], [-14, 0.3], [16, 0.42], [-22, 0.55]];
  const motes = Array.from({ length: 8 }, () => ({ g: R.range(0, TAU), d: R.range(0.35, 0.8) }));
  let t = 0;
  const side = (g) => (Math.sin(g) > 0 ? FRONT : BACK);
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outBack(clamp(t / 0.25)), end = 1 - smooth(1.1, 1.4, t), r = RR * inn;
      const wake = t >= WAKE ? 1 - clamp((t - WAKE) / 0.3) : 0;
      // the rune circle on the floor, turning
      runeFloor(p, 0, 0, r, SY, t * 1.6, wake > 0.3 ? A[6] : A[5], A[3], end, half);
      if (BACK) p.glow(0, -2, 26, A[4], (0.15 + 0.4 * wake) * end);
      // the ghost sword rising behind her, point up
      if (BACK) {
        const up = ease.outCubic(clamp((t - 0.08) / 0.3)), gk = clamp((t - 0.08) / 0.1) * (1 - smooth(0.85, 1.25, t));
        if (gk > 0) {
          const tipY = -12 - 50 * up, x = -7;
          p.glowLine(x, tipY, x, tipY + 40, 8, A[4], (0.3 + 0.5 * wake) * gk);
          sword(p, x, tipY, -Math.PI / 2, 38, 3.2, wake > 0.2 ? A[6] : A[4], wake > 0.2 ? WHITE : A[6], S[5], Math.min(1, gk * 1.2));
          if (wake > 0) glint(p, x, tipY, 12 * wake, WHITE, wake);
        }
      }
      // flame licks round the rim: drawn inward before the wake, dancing after
      licks.forEach((l) => {
        if (!side(l.g)) return;
        const pre = clamp((t - l.d) / WAKE), post = t >= WAKE ? clamp((t - WAKE) / 0.75) : 0;
        const rr = t < WAKE ? r * (1 - 0.35 * pre) : r * (0.9 + 0.1 * post), h = t < WAKE ? l.h * Math.sin(Math.PI * pre) * 0.8 : l.h * Math.sin(Math.PI * Math.min(1, post * 1.15)) * end;
        if (h < 1) return;
        flame(p, Math.cos(l.g) * rr, Math.sin(l.g) * rr * SY, h, l.ph + t * 12, A[4], A[6], 0.85);
      });
      // the wake: a shock ring on the floor and a burst of sparks
      const sv = clamp((t - WAKE) / 0.45);
      if (sv > 0 && sv < 1) { floorRing(p, 0, 0, r + 26 * ease.outCubic(sv), SY, WHITE, (1 - sv) * end, half, 1.5); floorRing(p, 0, 0, r + 16 * ease.outCubic(sv), SY, A[5], (1 - sv) * 0.8 * end, half); }
      if (FRONT) {
        sparks.forEach((k) => { const u = clamp((t - WAKE) / 0.45); if (u <= 0 || u >= 1) return; const d = k.v * 0.45 * ease.outCubic(u);
          p.dot(Math.cos(k.a) * d, -22 + Math.sin(k.a) * d * 0.8, u < 0.4 ? A[6] : A[5], 1 - u); });
        if (t >= WAKE && t < WAKE + 0.04) p.disc(0, -22, 4, WHITE, 0.9);
        // up-chevrons climbing either side
        chev.forEach(([x, d]) => {
          const u = clamp((t - WAKE - d) / 0.5); if (u <= 0 || u >= 1) return;
          const y = -10 - 40 * ease.outCubic(u), k = (u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8) * end, s = 4;
          for (let q = -s; q <= s; q += 0.5) { p.dot(x + q, y + Math.abs(q), A[6], k); p.dot(x + q, y + Math.abs(q) + 1, A[4], k * 0.7); }
        });
      }
      // motes climbing from the rim
      motes.forEach((m) => {
        if (!side(m.g)) return;
        const u = clamp((t - m.d) / 0.5); if (u <= 0 || u >= 1) return;
        p.dot(Math.cos(m.g) * r, Math.sin(m.g) * r * SY - 30 * u, A[6], (1 - u) * end); p.dot(Math.cos(m.g) * r, Math.sin(m.g) * r * SY - 30 * u + 1, A[4], (1 - u) * 0.5 * end);
      });
    },
  };
}
