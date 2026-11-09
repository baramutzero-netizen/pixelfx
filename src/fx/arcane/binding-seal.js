// 마력 봉인 (용사 학원 룬술사 en_2 — 적 모두 공격력 감소) — a chain of lapis runes swings in round a foe's waist, coiling tighter; at 0.4 s it
// snaps shut and turns wax-crimson, a crimson wax seal is stamped on the chest with a dark nauthiz pressed into it (white flash, a crimson ring),
// a seal ring burns onto the floor and two crimson down-chevrons sink. The chain then dulls and loosens away.
// part: back (far half of the chain and floor ring — under the unit) | front (near halves · the wax seal · chevrons) | all. (0, 0) is the foe's feet.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { LAPIS, WAX, rune, floorRing } from "./_enchanter.js";

export const meta = {
  name: "Binding seal",
  desc: "A lapis rune chain coils round the waist and snaps shut crimson; a wax seal with a dark rune is stamped on the chest, a seal ring burns and down-chevrons sink.",
  tags: ["arcane", "debuff", "rune", "enchanter", "one-shot"],
  size: [112, 112], origin: [56, 92], duration: 1.4, loop: false, fps: 30, bg: "ground",
  options: { palette: WAX, seed: 23, part: "all" },
};

export const SEAL = 0.4;
const CY = -15, WY = -20;

export function create(o) {
  const C = fit(o.palette, 8), L = fit(LAPIS, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const drips = Array.from({ length: 3 }, (_, i) => ({ x: (i - 1) * 3.5 + R.range(-1, 1), L: R.range(2, 5) }));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const inn = ease.outCubic(clamp(t / SEAL)), snap = t >= SEAL ? 1 - clamp((t - SEAL) / 0.15) : 0, red = smooth(SEAL - 0.04, SEAL + 0.08, t);
      const out = 1 - smooth(1.05, 1.38, t), loose = smooth(0.9, 1.38, t);
      // the chain: links (short dashes) and runes round an ellipse at the waist, swinging in tighter
      const r = 30 - 15 * inn - 2 * snap + 6 * loose, y = WY - 10 * (1 - inn), sy = 0.36, spin = t * (6 - 4 * red);
      const N = 14;
      for (let i = 0; i < N; i++) {
        const a = spin + (i / N) * TAU, s = Math.sin(a); if (half === "back" && s > 0) continue; if (half === "front" && s <= 0) continue;
        const x = Math.cos(a) * r, yy = y + s * r * sy, k = out * (s > 0 ? 1 : 0.6) * clamp(t / 0.1);
        const col = red > 0.5 ? (snap > 0.3 ? WHITE : i % 2 ? C[5] : C[4]) : i % 2 ? L[5] : L[6];
        if (i % 3 === 0) rune(p, 12 + (i % 2), x, yy, 3.2, col, k, 1, 1, red > 0.5 ? C[3] : L[4]);
        else { const ta = a + Math.PI / 2, dx = Math.cos(ta) * 2.5, dy = Math.sin(ta) * 2.5 * sy; p.line(x - dx, yy - dy, x + dx, yy + dy, col, k); p.line(x - dx, yy - dy + 1, x + dx, yy + dy + 1, red > 0.5 ? C[2] : L[2], k * 0.7); }
      }
      // the seal ring burnt onto the floor
      floorRing(p, 0, 0, 16 + 2 * snap, 0.32, red > 0.5 ? C[5] : L[4], out * (0.4 + 0.6 * red), half, 1.3);
      const w = clamp((t - SEAL) / 0.45);
      if (w > 0 && w < 1) floorRing(p, 0, 0, 18 + 22 * ease.outCubic(w), 0.32, C[5], (1 - w) * out, half);
      if (BACK) p.glow(0, WY, 22, red > 0.5 ? C[3] : L[3], 0.25 * out);
      if (!FRONT) return;
      // the crimson wax seal stamped on the chest
      const st = clamp((t - SEAL + 0.06) / 0.06), sk = st * out;
      if (sk > 0) {
        const sc = t < SEAL ? 1.6 - 0.6 * st : 1 + 0.25 * snap, rr = 4.5 * sc;
        p.disc(0, CY, rr + 1, C[2], sk);
        p.disc(0, CY, rr, C[4], sk);
        for (let g = 0; g < TAU; g += 0.35) p.dot(Math.cos(g) * (rr + 0.5), CY + Math.sin(g) * (rr + 0.5), C[3], sk);   // the wax's crimped rim
        p.disc(-rr * 0.35, CY - rr * 0.35, rr * 0.28, C[6], sk * 0.8);
        for (const d of drips) { const dl = d.L * clamp((t - SEAL) / 0.4); for (let q = 0; q <= dl; q += 0.5) p.dot(d.x, CY + rr * 0.85 + q, C[4], sk); p.dot(d.x, CY + rr * 0.85 + dl + 0.5, C[3], sk); }
        rune(p, 12, 0, CY, rr * 0.55, C[1], sk, 1, 1.2);
      }
      if (snap > 0) { p.disc(0, CY, 4 * snap + 1, WHITE, snap); p.glow(0, CY, 20, C[5], 0.6 * snap); }
      const v = clamp((t - SEAL) / 0.35);
      if (v > 0 && v < 1) p.ring(0, CY, 6 + 18 * ease.outCubic(v), 1.2, C[5], 1 - v);
      [-1, 1].forEach((sd, i) => {                                            // two crimson down-chevrons sink
        const u = clamp((t - SEAL - 0.12 - i * 0.08) / 0.6); if (u <= 0 || u >= 1) return;
        const x = sd * 20, yy = -44 + 26 * ease.outCubic(u), q = 4, k = (u < 0.15 ? u / 0.15 : 1 - smooth(0.6, 1, u)) * out;
        for (const dy of [0, 6]) { p.line(x - q, yy + dy - q, x, yy + dy, C[5], k); p.line(x, yy + dy, x + q, yy + dy - q, C[5], k); p.line(x - q, yy + dy - q + 1, x, yy + dy + 1, C[2], k * 0.6); p.line(x, yy + dy + 1, x + q, yy + dy - q + 1, C[2], k * 0.6); }
      });
    },
  };
}
