// 천검난무 리디자인 (용사 학원 필살기 ss_u — 적 모두 · 1215 기획서 '검의 감옥 · 공간 절단 · 일섬 · 결계 붕괴')
// — a cage of twelve spectral swords shuts round the enemy line and the space inside it is cut to pieces.
// 0.00 a double rune circle opens (the two turn against each other), a star marks every landing spot and a thin pillar of light comes down on it
// 0.38 the swords drop in three volleys of four, crack the floor and shiver; at 0.65 the cage locks and flares
// 0.65 twenty-two cuts, faster and faster (3 · 5 · 7 · 7): a thin white pre-line, a pointed crescent of light, a violet scar; five of them stay
// 1.65 everything stops; the scars and the swords glow in the dark and the magic draws in to the middle
// 1.83 (frame 55) one great level cut right through the line, white at the core, and every scar lights at once
// 2.05 the swords crack from the tip and burst into glass, the circle shrinks in and is gone
// (0, 0) is the middle of the line's feet; the line is 240 px wide (rx 132). For one foe pass { rx: 64 } (or use sword-prison-solo).
// The caster is not part of it: no character motion, no after-images. The screen tint, the hit-stop and the shake are the host's (see TINT, HITS, STOP).
// part: back (far half of the circles · far swords · pillars — under the units) | front (near halves · near swords, half seen through · cuts · scars · glass) | all.
import { Bits, B, Rng, fit, clamp, smooth, ease, hex, TAU, WHITE } from "../../core/index.js";
import { STEEL, runeFloor, floorRing, glint } from "./_spellsword.js";
import { cracks } from "./spellblade-thousand.js";
import { FAR, NEAR, drawBlade, bladeLen } from "./_blades.js";

/** The cage: abyss, deep blue, circle blue (#4258CC), ghost-sword cobalt (#598BFF), pale, blue-white (#D5F6FF), white. */
export const PRISON = ["#10112e", "#1c2260", "#2c3a96", "#4258cc", "#598bff", "#8cb4ff", "#d5f6ff", "#ffffff"];
/** The cuts: violet outside (#A678FF), blue-white core (#D5F6FF), white centre. */
export const CUT = ["#160c30", "#2c1a5c", "#4a2e94", "#7450d0", "#a678ff", "#c8a8ff", "#d5f6ff", "#ffffff"];

export const meta = {
  name: "Sword prison",
  desc: "Twelve spectral swords cage the enemy line, twenty-two cuts slice the space inside faster and faster, a hush, one great level cut, and the cage bursts into glass.",
  tags: ["arcane", "attack", "area", "ultimate", "sword", "cage", "one-shot"],
  size: [344, 288], origin: [172, 236], duration: 2.6, loop: false, fps: 30, bg: "ground",
  options: { palette: PRISON, cut: CUT, seed: 19, part: "all", rx: 132, targets: [[-88, -20], [-44, -22], [0, -20], [44, -22], [88, -20]] },
};

/** The sheet is 30 fps and frame n shows t = n / 30: what the host stops or flashes on has to sit ON a frame, or it fires one frame before the blow shows. */
const FPS = 30, at = (n) => n / FPS - 1e-4, host = (t) => Math.ceil((Math.ceil(t * FPS - 1e-3) / FPS) * 1e3) / 1e3;
/** The frame the last cut lands on (55 → 1.834 s). */
export const FINAL_FRAME = 55;
/** Timing inside the effect (sheet time, seconds). */
export const VOLLEYS = [0.38, 0.47, 0.56], LOCK = 0.65, HUSH = 1.65, FINAL = at(FINAL_FRAME), BREAK = 2.05;
/** Where the host may count damage: the first cut of each stretch and the last one, each on the frame that shows it. Visual cuts and damage are separate. */
export const HITS = [0.68, 0.96, 1.26, 1.5].map(host).concat(host(FINAL_FRAME / FPS)), HIT_FRAMES = HITS.map((t) => Math.floor(t * FPS));
/** Host hit-stop (s) and shake at the last cut; the tint the host lays over the field from 0 to BREAK, fading by 2.5. */
export const STOP = { t: host(FINAL_FRAME / FPS), frame: FINAL_FRAME, stop: 0.09, shake: 0.22, amp: 3, axis: "x" }, TINT = { color: "#10112e", from: 0, peak: 0.2, hush: 0.82, to: 2.5 };

const N = 12, SY = 0.27, CYC = -3, DIVE = 0.1;
/** The cut times: 3 broad · 5 crossing · 7 fast · 7 all at once. */
export const CUTS_T = [0.68, 0.78, 0.88, 0.96, 1.02, 1.08, 1.14, 1.2, 1.26, 1.296, 1.332, 1.368, 1.404, 1.44, 1.476, 1.5, 1.517, 1.534, 1.551, 1.568, 1.585, 1.602];

/** A cut along a bowed line: pointed at both ends, w thick in the middle; only tail..head shows. V is the cut ramp. */
function cut(p, s, V, k, head, tail) {
  if (k <= 0 || head <= tail) return;
  const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pad = s.w + Math.abs(s.bow) + 2;
  p.shade(Math.min(s.x0, s.x1) - pad, Math.min(s.y0, s.y1) - pad, Math.max(s.x0, s.x1) + pad, Math.max(s.y0, s.y1) + pad, (px, py, out) => {
    const u = ((px - s.x0) * dx + (py - s.y0) * dy) / (L * L); if (u < tail || u > head || u < 0 || u > 1) return;
    const e = (px - s.x0) * nx + (py - s.y0) * ny - s.bow * 4 * u * (1 - u), th = (s.w * Math.pow(Math.sin(Math.PI * u), 0.6)) / 2, ae = Math.abs(e);
    if (ae > th + 1.2) return;
    out.a = k;
    if (ae > th + 0.2) return th > 1.2 ? V[2] : 0;
    if (ae < Math.max(0.6, th * 0.2)) return WHITE;
    if (ae < th * 0.5) return head - u < 0.16 ? WHITE : V[6];
    return ae < th * 0.78 ? V[5] : e < 0 ? V[4] : V[3];
  });
}
/** The same path as a 1 px line (the pre-line), or jagged (the scar). */
function path(p, s, c, k, jag = 0) {
  if (k <= 0) return;
  const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.ceil(L / 3);
  let qx = s.x0, qy = s.y0;
  for (let i = 1; i <= n; i++) {
    const u = i / n, b = s.bow * 4 * u * (1 - u) + (jag && i < n ? Math.sin(i * 2.4 + s.j) * jag : 0), x = s.x0 + dx * u + nx * b, y = s.y0 + dy * u + ny * b;
    p.line(qx, qy, x, y, c, k * (jag ? 1 : Math.sin(Math.PI * u) * 0.6 + 0.4));
    qx = x; qy = y;
  }
}

export function create(o) {
  const A = fit(o.palette, 8), V = fit(o.cut, 8), S = fit(STEEL, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", RX = o.rx, K = RX / 132, T = o.targets.map(([x, y]) => [x * K, y]);
  // the twelve swords round the ellipse: the far ones tall (130 ~ 160 % of a unit), the near ones short and half seen through
  const SW = Array.from({ length: N }, (_, i) => {
    const g = ((i + 0.5) / N) * TAU, s = Math.sin(g), d = (s + 1) / 2;
    const kind = s < 0 ? FAR[i - 6] : NEAR[i], L0 = Math.round(82 - 34 * d), W = Math.round(11 - 4 * d), L = bladeLen(kind, L0), sink = Math.round(L * 0.22);
    // every sword is driven into the floor: the last fifth of the blade is under it, and each leans its own way a little
    return { i, g, far: s < 0, kind, L0, x: Math.cos(g) * RX, y: CYC + s * RX * SY, L, sink, vis: L - sink, lean: R.range(-0.1, 0.1) * (s < 0 ? 1 : 0.7), W, v: VOLLEYS[i % 3] + (i >> 2) * 0.012, ph: R.range(0, TAU) };
  });
  // the cuts: 70 % go through a foe's chest, the rest right across the line; every one its own length, angle, thickness and bow
  const mid = [0, -20];
  let lastA = 0;
  const CUTS = CUTS_T.map((t, i) => {
    const wide = [2, 6, 9, 13, 17, 20].includes(i), stage = i < 3 ? 0 : i < 8 ? 1 : i < 15 ? 2 : 3;
    const [cx, cy] = wide ? [mid[0] + R.range(-30, 30) * K, mid[1] + R.range(-8, 6)] : T[(i * 3 + 1) % T.length];
    let a; do a = (wide ? R.range(-0.32, 0.32) : R.pick([R.range(0.45, 1.05), R.range(-1.05, -0.45), R.range(-0.25, 0.25)])) + (R.chance(0.5) ? Math.PI : 0); while (Math.abs(Math.sin(a - lastA)) < 0.25 && !wide);
    lastA = a;
    const c = Math.cos(a), s = Math.sin(a) * 0.8;
    const L = Math.min((wide ? R.range(105, 128) * K : R.range(34, 58) * (0.75 + 0.25 * K)) * (stage === 0 ? 1.15 : 1), (150 - Math.abs(cx)) / Math.max(0.05, Math.abs(c)));
    return { t, x0: cx - c * L, y0: cy - s * L, x1: cx + c * L, y1: cy + s * L, bow: R.range(-1, 1) * (wide ? 9 : 6), w: (wide ? R.range(9, 13) : R.range(5, 9)) * (stage === 0 ? 1.3 : 1), dur: stage < 2 ? 0.15 : 0.1, hx: cx, hy: cy, wide, keep: [0, 2, 9, 13, 20].includes(i), j: R.range(0, 9) };
  });
  const LAST = { x0: -150 * Math.max(K, 0.6), y0: -21, x1: 150 * Math.max(K, 0.6), y1: -21, bow: 0, w: 17, j: 0 };
  const bits = new Bits({ ground: () => 44 });
  const inward = Array.from({ length: 26 }, () => ({ a: R.range(0, TAU), r: R.range(60, 150) * K, d: R.range(0, 0.07), v: R.range(0.8, 1.2) }));
  const stars = SW.map(() => R.range(0, 0.12));
  let t = 0, burst = new Set();
  return {
    update(dt) {
      t += dt;
      for (const w of SW) {                                                // each sword bursts into glass, far ones first
        const tb = BREAK + 0.07 + (w.i % 6) * 0.016;
        if (burst.has(w) || t < tb) continue;
        burst.add(w);
        if (w.far ? !BACK : !FRONT) continue;
        for (let q = 0; q < (w.far ? 18 : 9); q++) {
          const h = R.range(0.05, 1) * w.vis, a = R.range(-Math.PI, 0);
          bits.add({ kind: B.SHARD, x: w.x + w.lean * h + R.range(-w.W / 2, w.W / 2), y: w.y - h, vx: Math.cos(a) * R.range(40, 130) + w.x * 0.25, vy: Math.sin(a) * R.range(30, 120) - 20, a: R.range(0, TAU), va: R.range(-14, 14), s: R.range(3, 8), c: R.chance(0.45) ? "#a678ff" : R.chance(0.5) ? "#598bff" : "#d5f6ff", g: 0.45, drag: 1.6, life: Math.min(R.range(0.26, 0.46), meta.duration - 0.06 - t) });
        }
      }
      bits.update(dt);
    },
    draw(p) {
      const open = ease.outCubic(clamp(t / 0.3)), shut = smooth(BREAK, BREAK + 0.38, t), end = 1 - shut;
      const lock = t >= LOCK ? 1 - clamp((t - LOCK) / 0.12) : 0, hush = t >= HUSH && t < FINAL ? 1 : 0, fin = t >= FINAL ? 1 - clamp((t - FINAL) / 0.3) : 0;
      const beat = 0.5 + 0.5 * Math.sin(t * 9);
      // ── the double circle: outer and inner turn against each other; at the end it cracks and shrinks in
      const rs = open * (1 - 0.55 * ease.inCubic(shut)), ck = open * end * (hush ? 0.6 : 1);
      if (ck > 0) {
        runeFloor(p, 0, CYC, RX * 1.02 * rs, SY, t * 0.7, lock > 0.3 || fin > 0.6 ? WHITE : A[4], A[3], ck, half, 16);
        runeFloor(p, 0, CYC, RX * 0.6 * rs, SY, -t * 1.1, A[3], A[2], ck * 0.85, half, 9);
        floorRing(p, 0, CYC, RX * 0.3 * rs, SY, A[3], ck * 0.6, half);
        if (shut > 0 && shut < 0.7) cracks(p, 0, CYC, 9, RX * 0.9 * rs, SY, A[6], (1 - shut / 0.7) * 0.9, 2.2, half);
      }
      if (BACK) p.glow(0, -14, RX * 0.95, A[3], (0.1 + 0.2 * lock + 0.12 * beat * (t > LOCK && t < HUSH ? 1 : 0) + 0.4 * fin) * open * end);
      // ── the swords
      for (const w of SW) {
        if (w.far ? !BACK : !FRONT) continue;
        const see = w.far ? 1 : 0.55, a0 = w.v - DIVE - 0.16, UP = 46;
        // a star on the landing spot and a thin pillar of light coming down on it
        const mark = clamp((t - stars[w.i]) / 0.12) * (1 - smooth(w.v - 0.03, w.v + 0.05, t));
        if (mark > 0) {
          glint(p, w.x, w.y, 3 + 1.5 * Math.sin(t * 30 + w.ph), A[6], mark * see);
          const down = ease.outCubic(clamp((t - 0.1 - stars[w.i]) / 0.2)), top = Math.max(w.y - 150, -180);
          p.line(w.x, top, w.x, top + (w.y - top) * down, (u) => (u > 0.85 ? WHITE : A[5]), (u) => mark * see * (0.25 + 0.6 * u));
          p.glowLine(w.x, top + (w.y - top) * Math.max(0, down - 0.3), w.x, top + (w.y - top) * down, 3, A[5], 0.35 * mark);
        }
        if (burst.has(w)) { const bt = t - (BREAK + 0.07 + (w.i % 6) * 0.016); if (bt < 0.1) { glint(p, w.x + w.lean * w.vis * 0.5, w.y - w.vis * 0.5, 14 * (1 - bt / 0.1) + 2, WHITE, see); p.glowLine(w.x, w.y, w.x + w.lean * w.vis, w.y - w.vis, w.W * 1.5, A[6], 0.8 * (1 - bt / 0.1) * see); } continue; }
        if (t < a0) continue;
        const u = clamp((t - (w.v - DIVE)) / DIVE), st = t - w.v;
        const G = w.y + 2;                                                     // the floor line where it goes in
        let y = G + w.sink, k = see, gl = 0, dx = 0;
        if (st < 0) { y = G + w.sink - (UP + w.sink) * (1 - ease.inQuad(u)) - 4 * (1 - u); k = see * clamp((t - a0) / 0.1); gl = u > 0 ? 0.3 : 1 - clamp((t - a0) / 0.14); if (t - a0 < 0.12) glint(p, w.x, y - w.L * 0.6, 12 * (1 - (t - a0) / 0.12) + 2, A[6], see); }
        else { gl = Math.max(1 - clamp(st / 0.1), lock, fin > 0.7 ? 1 : 0); dx = st < 0.22 ? Math.round(Math.sin(st * 110) * 1.6 * (1 - st / 0.22)) : 0; }
        if (u > 0 && st < 0) { p.glowLine(w.x, y - w.L, w.x, y - w.L - 24, w.W, A[5], 0.5 * see); for (let s = -w.W / 2; s <= w.W / 2; s += 2) p.line(w.x + s, y - w.L * 1.25 - 5, w.x + s * 0.5, y - w.L * 1.25 - 18 - Math.abs(s) * 2, A[5], 0.5 * see); }
        const hgt = Math.max(0, G - (y - w.L));
        p.glowLine(w.x, Math.min(y, G), w.x + w.lean * hgt, y - w.L, w.W * 0.9, A[4], (0.2 + 0.45 * gl + 0.1 * beat) * k);
        if (st >= 0) { p.ellipse(w.x, G, w.W * 0.9 + 2, 1.6, hex("#070a22"), see); p.glow(w.x, G - 1, w.W + 5, A[5], (0.35 + 0.15 * beat) * see); }   // the slit it stands in, lit from inside
        drawBlade(p, w.x + dx, y, w.kind, w.L0, w.W, A, S, w.far ? k : k * 1.1, gl, !w.far, G, w.lean);
        if (st >= 0) {                                                         // the floor broken up round it: two lifted slabs, rubble, short cracks that stay
          const hw = w.W * 0.5 + 1, ka = see * Math.min(1, st / 0.05), up = Math.min(1, st / 0.08);
          for (const sg of [-1, 1]) {
            const bx = w.x + sg * hw, tall = (3 + (w.i % 3)) * up * (w.far ? 1 : 0.75);
            p.tri(bx, G + 1, bx + sg * (5 + (w.i % 2) * 2), G + 1, bx + sg * 2, G - tall, A[2], ka); p.line(bx, G + 1, bx + sg * 2, G - tall, A[5], ka);
            p.px(bx + sg * (7 + (w.i % 3)), G + 1, A[4]); p.px(bx + sg * (9 + ((w.i * 3) % 4)), G + (sg > 0 ? 0 : 2), A[3]);
          }
          if (st >= 0.4) cracks(p, w.x, G, 5, 10, SY * 1.4, A[4], 0.75 * see, w.i * 1.7, null);
        }
        // the crack running up the blade from the tip before it bursts
        const cr = clamp((t - BREAK) / 0.1);
        if (cr > 0) { let qx = w.x, qy = G; for (let d = 3; d < w.vis * cr; d += 3) { const nx = w.x + w.lean * d + Math.sin(d * 1.9 + w.ph) * w.W * 0.3, ny = G - d; p.line(qx, qy, nx, ny, WHITE, see); qx = nx; qy = ny; } }
        // the landing: a small shock ring, cracks in the floor, a flash
        if (st >= 0 && st < 0.4) {
          const v = st / 0.4;
          floorRing(p, w.x, w.y + 2, 4 + 15 * ease.outCubic(v), SY * 1.3, v < 0.25 ? WHITE : A[5], (1 - v) * see, null, 1.2);
          cracks(p, w.x, w.y + 2, 5, 13 * ease.outCubic(Math.min(1, v * 4)), SY * 1.4, A[6], (1 - v) * see, w.i * 1.7, null);
          for (let q = 0; q < 5; q++) { const a = -Math.PI / 2 + (q - 2) * 0.5 + Math.sin(w.ph + q) * 0.2, sp = 46 + 20 * ((q * 7 + w.i) % 3), tt = st, yy = w.y + Math.sin(a) * sp * tt + 180 * tt * tt; if (yy < w.y + 3) p.dot(w.x + Math.cos(a) * sp * tt, yy, q % 2 ? A[6] : WHITE, (1 - v) * see); }
          if (st < 0.14) { glint(p, w.x, w.y, 9 * (1 - st / 0.14) + 2, A[6], see); p.glow(w.x, w.y - 4, 16, A[5], 0.6 * (1 - st / 0.14)); }
        }
      }
      // the cage locks: one ring of light over the whole thing
      if (BACK && lock > 0) { p.glow(-RX * 0.5, CYC - 24, RX * 0.6, A[5], 0.4 * lock); p.glow(RX * 0.5, CYC - 24, RX * 0.6, A[5], 0.4 * lock); }
      if (FRONT) {
        // ── the scars stay, dark violet, and all light at once on the last cut
        const lit = t >= FINAL ? 1 - clamp((t - FINAL - 0.06) / 0.2) : 0;
        for (const s of CUTS) {
          const age = t - s.t - s.dur * 0.5;
          if (age < 0 || (t >= FINAL && lit <= 0)) continue;
          if (lit <= 0 && age < 0.04) continue;
          // only five stay, drawn two px thick; the rest close up in a quarter second, or it turns into a cobweb
          if (!s.keep) { if (age < 0.26 && t < HUSH) path(p, s, V[3], 0.8 * (1 - age / 0.26), 0); continue; }
          const c = lit > 0 ? (lit > 0.5 ? WHITE : V[6]) : hush ? V[5] : V[4], k = lit > 0 ? Math.min(1, lit * 2) : 1;
          const st = Math.abs(s.y1 - s.y0) > Math.abs(s.x1 - s.x0);                  // two px thick, one colour
          path(p, st ? { ...s, x0: s.x0 + 1, x1: s.x1 + 1 } : { ...s, y0: s.y0 + 1, y1: s.y1 + 1 }, c, k, 0.4); path(p, s, c, k, 0.4);
          if (lit > 0.4) p.glowLine(s.x0, s.y0, s.x1, s.y1, 5, V[5], 0.4 * lit);
        }
        // ── the cuts: a thin white pre-line, the crescent drawing on and wiping off, a blue-white flash on the foe it crosses
        if (t < HUSH + 0.02) for (const s of CUTS) {
          const lt = t - s.t;
          if (lt < -0.045 || lt > s.dur) continue;
          if (lt < 0) { path(p, s, WHITE, 0.85); continue; }
          const head = ease.outCubic(clamp(lt / (s.dur * 0.35))), tail = ease.inQuad(clamp((lt - s.dur * 0.3) / (s.dur * 0.7)));
          cut(p, s, V, 1, head, tail);
          p.glowLine(s.x0 + (s.x1 - s.x0) * tail, s.y0 + (s.y1 - s.y0) * tail, s.x0 + (s.x1 - s.x0) * head, s.y0 + (s.y1 - s.y0) * head, s.w * 0.8, V[4], 0.4);
          if (lt < 0.07) { glint(p, s.hx, s.hy, (s.wide ? 8 : 6) * (1 - lt / 0.07) + 2, A[6], 1); p.glow(s.hx, s.hy, 12, A[6], 0.5 * (1 - lt / 0.07)); }
        }
        // ── the hush: the magic draws in to the middle
        if (hush) {
          const h = (t - HUSH) / (FINAL - HUSH);
          for (const m of inward) { const u = clamp((h - m.d) * m.v / 0.8); if (u <= 0 || u >= 1) continue; const r0 = m.r * (1 - ease.inQuad(u)), r1 = m.r * (1 - ease.inQuad(Math.min(1, u + 0.12)));
            p.line(Math.cos(m.a) * r0, -21 + Math.sin(m.a) * r0 * 0.5, Math.cos(m.a) * r1, -21 + Math.sin(m.a) * r1 * 0.5, u > 0.6 ? WHITE : A[5], 0.9); }
          p.glow(0, -21, 6 + 16 * h, A[6], 0.25 + 0.6 * h); glint(p, 0, -21, 2 + 7 * h * h, WHITE, 1);
          path(p, LAST, WHITE, h > 0.8 ? 0.9 : 0);
        }
        // ── the last cut: level, right through the line, white at the core
        const lt = t - FINAL;
        if (lt >= 0 && lt < 0.26) {
          const head = ease.outExpo(clamp(lt / 0.05)), tail = ease.inCubic(clamp((lt - 0.09) / 0.17));
          // half again as thick and as bright as it was: it has to top the twenty-two before it
          cut(p, { ...LAST, w: LAST.w * 1.5 * (1 - 0.5 * clamp((lt - 0.08) / 0.18)) }, V, 1, head, tail);
          p.glowLine(LAST.x0 * 0.78, -21, LAST.x1 * 0.78, -21, K < 0.9 ? 26 : 33, A[6], 0.85 * (1 - lt / 0.26)); p.glowLine(LAST.x0 * 0.7, -21, LAST.x1 * 0.7, -21, 14, WHITE, 0.6 * (1 - clamp(lt / 0.12)));
          if (lt < 0.07) { for (let q = -1; q <= 1; q++) p.line(LAST.x0 - 6, -21 + q, LAST.x1 + 6, -21 + q, WHITE, 1); for (const [x, y] of T) glint(p, x, y, 11 * (1 - lt / 0.07) + 3, WHITE, 1); }
        }
        if (lt >= 0.05 && lt < 0.4) for (let q = 0; q < 14; q++) {                      // slivers thrown up and down off the cut
          const v = (lt - 0.05) / 0.35, x = LAST.x0 + ((q + 0.5) / 14) * (LAST.x1 - LAST.x0) + Math.sin(q * 5.1) * 6, d = (q % 2 ? -1 : 1) * (4 + 26 * ease.outCubic(v) * (0.5 + 0.5 * Math.abs(Math.sin(q * 2.7))));
          p.line(x, -21 + d, x + (q % 3 - 1), -21 + d * 0.72, q % 3 ? V[5] : WHITE, 1 - v);
        }
      }
      for (const b of bits.list) {                                         // glass: small lit triangles tumbling
        const k = Math.min(1, b.life / 0.18), c = Math.cos(b.a), n = Math.sin(b.a), r = b.s * 0.5, col = hex(b.c);
        p.tri(b.x + c * r, b.y + n * r, b.x - c * r * 0.6 - n * r * 0.7, b.y - n * r * 0.6 + c * r * 0.7, b.x - c * r * 0.5 + n * r * 0.5, b.y - n * r * 0.5 - c * r * 0.5, col, k);
        p.line(b.x + c * r, b.y + n * r, b.x - c * r * 0.6 - n * r * 0.7, b.y - n * r * 0.6 + c * r * 0.7, WHITE, k);
      }
      for (const b of bits.list) p.light(b.x, b.y, A[5], 0.35 * Math.min(1, b.life / 0.3));
    },
  };
}
