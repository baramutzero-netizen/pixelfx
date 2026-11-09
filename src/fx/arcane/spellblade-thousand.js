// 천검 난무 (용사 학원 마법검사 ss_u — 적 모두 · 1105 열넷째 다시 — 사용자 '천검난무가 좀 이쑤시개 난무같은데' → 큰 유령검 몇 자루)
// — five great spectral swords, each as long as a foe is tall, with a broad blade, crossguard and grip, a dark outline and a bright fuller,
// cobalt · violet · rose in turn. A rune circle opens round the enemy line; one by one (faster and faster: 0.55 → 1.86 s) a sword glints into
// being overhead and slams point-first into the line: a shock ring rolls over the floor, cracks run out, light chips fly, and the sword stands
// a moment before it breaks up into motes. At 2.15 s a giant sword twice their size slams into the middle of the line: a column of light,
// a great shock ring, cracks right across, and two thick cuts cross in an X. (0, 0) is the middle of the line's feet; the line is 240 px wide.
// The swords land just behind the line, so a standing sword is drawn under the units and never hides a face.
// part: back (the circle's far half · swords · the column · far cracks — under the units) | front (near halves · near cracks · chips · the X · flashes) | all.
import { Rng, fit, clamp, smooth, ease, hex, TAU, WHITE } from "../../core/index.js";
import { SPELL, STEEL, CUTS, slashLine, runeFloor, floorRing, glint } from "./_spellsword.js";

export const meta = {
  name: "Thousand blades",
  desc: "Five great spectral swords slam one by one into the enemy line with shock rings and cracks, then a giant sword slams into the middle and two thick cuts cross.",
  tags: ["arcane", "attack", "area", "ultimate", "sword", "spellsword", "one-shot"],
  size: [320, 236], origin: [160, 184], duration: 3.0, loop: false, fps: 30, bg: "ground",
  options: { palette: SPELL, seed: 83, part: "all" },
};

/** The six hits, sheet time: five swords ever faster, then the giant. */
export const HITS = [0.55, 1.0, 1.36, 1.64, 1.86, 2.15];
export const FINAL = 2.15;
/** Where each sword lands (x) — just behind the line (LAND y). */
export const XS = [-82, 64, -26, 100, 18];
export const LAND = -5, SY = 0.26, RS = 128, DIVE = 0.12, SHOW = 0.24;
/** Sword sizes: blade length, blade width; the giant is twice. */
export const SW = { L: 50, W: 9 }, GIANT = { L: 86, W: 17 };
const OUT = hex("#2c2450");

/**
 * A great sword pointing down, tip at (x, y): blade length L and width W, crossguard, grip and pommel, a 1 px dark outline.
 * R is its ramp (R[4] blade · R[5] edges · R[6] fuller), S the steel ramp, k the alpha, glow 0..1 whitens it.
 */
export function greatSword(p, x, y, L, W, R, S, k = 1, glow = 0) {
  if (k <= 0) return;
  const hw = W / 2, tipL = W * 1.3, gH = Math.max(2, W * 0.32), gW = W * 1.35, gripL = L * 0.22, gripW = Math.max(1.2, W * 0.2), pr = Math.max(1.4, W * 0.28);
  const top = L + gH + gripL + pr * 2;
  const inside = (dx, d) => {
    if (d < 0) return 0;
    if (d <= L) { const h = d < tipL ? (hw * d) / tipL : hw; return Math.abs(dx) <= h ? (Math.abs(dx) < Math.max(0.6, W * 0.09) && d > tipL * 0.6 ? 3 : Math.abs(dx) > h - 1 ? 2 : 1) : 0; }
    if (d <= L + gH) return Math.abs(dx) <= gW ? 4 : 0;
    if (d <= L + gH + gripL) return Math.abs(dx) <= gripW ? 5 : 0;
    return Math.hypot(dx, d - (L + gH + gripL + pr)) <= pr ? 4 : 0;
  };
  p.shade(x - gW - 2, y - top - 2, x + gW + 2, y + 2, (px, py, o) => {
    const dx = px - x, d = y - py, v = inside(dx, d);
    o.a = k;
    if (!v) return inside(dx + 1, d) || inside(dx - 1, d) || inside(dx, d + 1) || inside(dx, d - 1) ? OUT : 0;
    if (glow > 0.5) return v === 5 ? S[5] : WHITE;
    return v === 1 ? R[4] : v === 2 ? R[5] : v === 3 ? (glow > 0.2 ? WHITE : R[6]) : v === 4 ? S[5] : S[3];
  });
}

/** Cracks running out over the floor from (x, y): n jagged lines up to L long, squashed by sy; half picks the far / near ones. */
export function cracks(p, x, y, n, L, sy, c, k, seed, half) {
  if (k <= 0 || L < 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + seed, s = Math.sin(a); if (half === "back" && s > 0) continue; if (half === "front" && s <= 0) continue;
    const Li = L * (0.7 + 0.3 * Math.abs(Math.cos(a * 3 + seed)));
    let px = x, py = y;
    for (let d = 1; d < Li; d += 1) {
      const j = Math.sin(d * 0.8 + i * 2.3 + seed * 5) * 1.6;
      const nx = x + Math.cos(a) * d - Math.sin(a) * j, ny = y + (Math.sin(a) * d + Math.cos(a) * j) * sy;
      p.line(px, py, nx, ny, d < 3 ? WHITE : c, k * (1 - d / (Li + 4)));
      px = nx; py = ny;
    }
  }
}

export function create(o) {
  const A = fit(o.palette, 8), S = fit(STEEL, 8), C = CUTS.map((c) => fit(c, 8)), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const chips = HITS.map((b, i) => Array.from({ length: i === 5 ? 18 : 8 }, () => ({ a: -Math.PI / 2 + R.range(-1.3, 1.3), v: R.range(40, i === 5 ? 110 : 75), c: R.chance(0.5) })));
  const motes = HITS.map(() => Array.from({ length: 8 }, () => ({ d: R.range(0, 1), dx: R.range(-6, 6), v: R.range(20, 40) })));
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const end = 1 - smooth(2.65, 3.0, t), open = clamp(t / 0.35);
      const hit = HITS.reduce((a, b) => Math.max(a, t >= b ? 1 - clamp((t - b) / 0.16) : 0), 0), fin = t >= FINAL ? 1 - clamp((t - FINAL) / 0.4) : 0;
      runeFloor(p, 0, 0, RS * (0.85 + 0.15 * ease.outCubic(open)), SY, t * 0.4, hit > 0.4 ? A[6] : A[5], A[3], end * open, half, 16);
      if (BACK) p.glow(0, -10, 130, A[3], (0.1 + 0.14 * hit + 0.35 * fin) * end * open);
      HITS.forEach((b, i) => {
        const giant = i === 5, P = giant ? A : C[i % 3], x = giant ? 0 : XS[i], Z = giant ? GIANT : SW;
        const y0 = giant ? -2 : -54, y1 = LAND + (giant ? 10 : 6);
        // the sword glints into being overhead, hangs, then dives point first; once in it stands, then breaks up
        const appear = clamp((t - (b - DIVE - SHOW)) / 0.1), u = clamp((t - (b - DIVE)) / DIVE), stand = clamp((t - b) / (giant ? 0.65 : 0.45));
        if (BACK && appear > 0 && stand < 1) {
          let y, k, gl;
          if (t < b) { y = y0 + (y1 - y0) * ease.inQuad(u) + (giant ? -6 * (1 - u) : 0); k = appear; gl = u > 0 ? 0.3 : 0; }
          else { y = y1; k = 1 - ease.inQuad(stand); gl = 1 - clamp((t - b) / 0.12); }
          if (appear < 1) glint(p, x, y0 - Z.L * 0.5, (giant ? 22 : 12) * appear, P[6], 1);
          if (u > 0 && u < 1) { p.glowLine(x, y - Z.L, x, y - Z.L - 40, Z.W, P[5], 0.5); for (let s = -Z.W / 2; s <= Z.W / 2; s += 2) p.line(x + s, y - Z.L - 6, x + s * 0.6, y - Z.L - 30 - Math.abs(s) * 2, P[5], 0.5); }
          p.glowLine(x, y, x, y - Z.L, Z.W * 0.9, P[4], (0.25 + 0.5 * gl) * k);
          greatSword(p, x, y, Z.L, Z.W, P, S, k, gl);
          motes[i].forEach((m) => { const w = clamp((stand - 0.4 - m.d * 0.3) / 0.6); if (w <= 0 || w >= 1) return; p.dot(x + m.dx * (giant ? 2 : 1), y - m.d * Z.L - m.v * w, P[6], (1 - w) * end); });
        }
        if (giant && BACK) {   // the column of light
          const cu = clamp((t - b + 0.04) / 0.08), ck = 1 - smooth(b + 0.15, b + 0.6, t);
          if (cu > 0 && ck > 0) { const w = 26 * ck + 6; p.glowLine(0, -140, 0, 0, w, A[5], 0.7 * ck); for (let s = -w * 0.5; s <= w * 0.5; s += 1) p.line(s * 0.6, -128 * cu, s, 0, Math.abs(s) < w * 0.15 ? WHITE : A[6], ck * 0.8 * (1 - Math.abs(s) / (w * 0.55))); }
        }
        // the landing: shock ring · cracks · chips · a flash
        const v = clamp((t - b) / (giant ? 0.6 : 0.45));
        if (v > 0 && v < 1) {
          const rr = giant ? 20 + (RS - 4) * ease.outCubic(v) : 6 + 30 * ease.outCubic(v), sy = SY * (giant ? 1 : 1.3);
          floorRing(p, x, LAND, rr, sy, WHITE, (1 - v) * end, half, giant ? 1.8 : 1.4);
          floorRing(p, x, LAND, rr * 0.75, sy, P[5], (1 - v) * 0.8 * end, half, 1.2);
        }
        const cv = clamp((t - b) / (giant ? 0.75 : 0.55));
        if (cv > 0 && cv < 1) cracks(p, x, LAND, giant ? 10 : 6, (giant ? 70 : 26) * ease.outCubic(Math.min(1, cv * 4)), SY * 1.3, P[5], (1 - cv) * end, i * 1.7, half);
        if (!FRONT) return;
        const st = t >= b ? 1 - clamp((t - b) / (giant ? 0.3 : 0.18)) : 0;
        if (st > 0) { p.glow(x, LAND - 6, giant ? 44 : 20, P[5], 0.6 * st); glint(p, x, LAND - 4, (giant ? 26 : 12) * (0.4 + 0.6 * st), P[6], st); }
        if (t >= b && t < b + 0.04) p.disc(x, LAND - 4, giant ? 7 : 3.5, WHITE, 1);
        chips[i].forEach((c) => { const w = clamp((t - b) / 0.5); if (w <= 0 || w >= 1) return; const tt = w * 0.5, y = LAND - 4 + Math.sin(c.a) * c.v * tt + 130 * tt * tt; if (y > 4) return;
          const xx = x + Math.cos(c.a) * c.v * tt; p.dot(xx, y, c.c ? S[6] : P[6], (1 - w) * end); p.dot(xx, y + 1, c.c ? S[4] : P[4], (1 - w) * 0.6 * end); });
      });
      // the giant's two thick cuts crossing over the line
      if (FRONT) {
        const lt = t - FINAL - 0.02;
        if (lt > 0 && lt < 0.6) {
          const head = ease.outCubic(clamp(lt / 0.1)), tail = ease.inQuad(clamp((lt - 0.12) / 0.4)), f = (1 - smooth(0.4, 0.6, lt)) * end;
          slashLine(p, -136, -88, 136, -6, 16, C[0], f, head, tail);
          slashLine(p, 136, -88, -136, -6, 16, C[2], f, head, tail);
        }
      }
    },
  };
}
