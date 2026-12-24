// 백열권 리디자인 (용사 학원 필살기 mo_u — 적 한 명 · 1215 기획서 '투기 · 무한 연타 · 한 방향 수렴 · 마지막 정권')
// — fighting spirit boils up beside the target and turns into fists: one clear blow, a storm of thirty-one from the same side, a hush, one giant fist.
// 0.00 a gold vortex of spirit spins up on the caster's side of the target, motes are sucked in, a fist shows in it for a blink, dust and a ring on the floor
// 0.36 one big gold fist shoots out into the belly: a shock ring opens behind the target
// 0.50 thirty-one fists (4 · 6 · 9 · 12), every one from the vortex, fanned wide at the start and closing on head, chest and belly; each grows as it comes,
//      the forearm stretches just before it lands, the knuckles flash, and arm and fist break up into an after-streak while the next is already out
// 1.65 it stops; the streaks are sucked back and the spirit packs into one huge right fist that draws back
// 1.88 the giant fist: white core, a cone of shock right through the target, gold splinters; then it comes apart into heat and gold motes, a few drifting back
// (0, 0) is the target's feet, the caster is on the left (the host flips it). Seven fist shapes (straight · down-slant · up-slant · near · far · big · giant), drawn from the thumb side like a real clenched hand (1216: the user's drawing):
// each has its own silhouette (thumb, knuckle count, how much back of the hand shows, wrist wraps), they are not one fist turned or scaled.
// The caster is not part of it. The screen tint, hit-stop and shake are the host's (TINT, STOPS). part: back (vortex · shock behind the target) | front | all.
import { Particles, Bits, Lights, B, P, Rng, fit, clamp, smooth, ease, hex, fbm, TAU, WHITE } from "../../core/index.js";
import { punchStar } from "./_monk.js";

/** Fighting spirit: dark red field (#2E101B), crimson rim (#EB4435), arm orange (#FF812D), fist gold (#FFC94B), highlight (#FFF19B), white. */
export const SPIRIT = ["#2e101b", "#5c1414", "#a8281e", "#eb4435", "#ff812d", "#ffc94b", "#fff19b", "#ffffff"];

export const meta = {
  name: "Fist storm",
  desc: "A vortex of fighting spirit throws one big fist, then a storm of thirty-one from the same side closing on the target, a hush, and one giant fist with a cone of shock.",
  tags: ["impacts", "fist", "combo", "ultimate", "martial", "one-shot"],
  size: [320, 216], origin: [168, 166], duration: 2.6, loop: false, fps: 30, bg: "ground",
  options: { palette: SPIRIT, seed: 47, part: "all" },
};

/** The sheet is 30 fps and frame n shows t = n / 30: what the host stops or flashes on has to sit ON a frame, or it fires one frame before the fist lands. */
const FPS = 30, at = (n) => n / FPS - 1e-4, host = (t) => Math.ceil((Math.ceil(t * FPS - 1e-3) / FPS) * 1e3) / 1e3;
/** The frames the first and the last fist land on (11 → 0.367 s, 57 → 1.9 s). */
export const FIRST_FRAME = 11, FINAL_FRAME = 57;
/** Timing inside the effect (sheet time). */
export const FIRST = at(FIRST_FRAME), STORM = 0.5, HUSH = 1.65, FINAL = at(FINAL_FRAME), FADE = 2.12;
/** The thirty-one visual blows: 4 left-right · 6 high-mid-low · 9 fast · 12 a storm. Damage is the host's and separate from these. */
export const BLOWS = [0.52, 0.6, 0.68, 0.76, ...Array.from({ length: 6 }, (_, i) => 0.82 + i * 0.048), ...Array.from({ length: 9 }, (_, i) => 1.11 + i * 0.032), ...Array.from({ length: 12 }, (_, i) => 1.405 + i * 0.0205)];
/** Where the host may count damage: the first blow, the start of each stretch, the last — each on the frame that shows it. */
export const HITS = [host(FIRST_FRAME / FPS), ...[0.52, 0.82, 1.11, 1.405].map(host), host(FINAL_FRAME / FPS)], HIT_FRAMES = HITS.map((t) => Math.floor(t * FPS));
export const STOPS = [{ t: host(FIRST_FRAME / FPS), frame: FIRST_FRAME, stop: 0.06, shake: 0.1, amp: 2, axis: "x" }, { t: host(FINAL_FRAME / FPS), frame: FINAL_FRAME, stop: 0.1, shake: 0.26, amp: 4, axis: "x" }];
export const TINT = { color: "#2e101b", from: 0, peak: 0.2, hush: 0.82, to: 2.5 };

const CY = -24, SX = -70, AX = -86, SPOT = { head: -43, chest: -25, belly: -9 }, ARM = 11, OUT = hex("#4a0f0a");
/** The seven fists. H half height, back how far the hand runs back, n knuckles, thumb, wraps on the wrist, tone -1 darker. */
const KIND = {
  straight: { H: 5, back: 9, n: 4, thumb: 1, s: 1.65 },
  down: { H: 5.4, back: 8, n: 4, thumb: 0, plate: 1, s: 1.65 },          // from above: the back of the hand shows, no thumb
  up: { H: 4.6, back: 8.5, n: 3, thumb: 2, s: 1.65 },                   // from below: three knuckles, the thumb wrapped right over
  near: { H: 6.2, back: 6.5, n: 4, thumb: 1, s: 2, fat: 1 },        // the near side: seen more from the front, short and thick
  far: { H: 4.4, back: 9.5, n: 3, thumb: 0, s: 1.3, tone: -1 },       // the far side: smaller, a step darker, long thin arm
  big: { H: 5.2, back: 9, n: 4, thumb: 1, s: 2.6, wraps: 2 },
  giant: { H: 5.4, back: 9.5, n: 4, thumb: 1, s: 4.1, wraps: 3, seg: 1 },
};

/**
 * A clenched fist, knuckles leading at (x, y), travelling right along slope (dy/dx): the hand is sheared, not turned, so every row stays crisp.
 * s scale, C ramp, k alpha, hot 0..1 whitens the knuckles, len the forearm trailing behind (in fist units), ghost draws only the rim.
 */
export function fist(p, x, y, kind, s, slope, C, k = 1, hot = 0, len = 6, ghost = false) {
  if (k <= 0 || s < 0.3) return;
  const K = KIND[kind], H = K.H, bk = K.back, cxb = -(bk + 0.8) / 2, hw = (bk - 0.8) / 2, wr = H - 1.4, t0 = K.tone ? 1 : 0;
  const gold = C[5 - t0], hi = C[6 - t0], org = C[4 - t0], red = C[3 - t0], ky = (i) => -H + (H * 2 * (i + 0.5)) / K.n, px1 = 1 / s;
  const fh = H / K.n, FO = K.n === 3 ? [0.5, 0, 0.8] : [0.7, 0, 0.2, 1.1], TR = H * 0.27, ty = K.thumb > 1 ? H * 0.22 : 0;
  const TA = [-bk * 0.74, -H * 0.52 + ty], TB = [-fh - 2.6, -H * 0.16 + ty];
  const thumbD = (U, V) => { const dx = TB[0] - TA[0], dy = TB[1] - TA[1], q = clamp(((U - TA[0]) * dx + (V - TA[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(U - TA[0] - dx * q, V - TA[1] - dy * q); };
  const U0 = -bk - 3.6, FL = Math.min(len, ARM), bulge = (g) => Math.sin(Math.min(1, g / 0.68) * Math.PI * 0.5) * (g > 0.68 ? 1 - 0.3 * ((g - 0.68) / 0.32) : 1);
  const code = (U, V) => {
    // seen from the thumb side, like a real clenched hand: the thumb lies slanting across the front of the first two fingers,
    // and the fingers are four rounded bars stacked one on another, the middle two furthest forward
    if (K.thumb && thumbD(U, V) <= TR) return 3;
    for (let i = 0; i < K.n; i++) { const xe = -FO[i] - fh, dv = Math.abs(V - ky(i)); if (dv <= fh + 0.02 && (U <= xe ? U >= -bk * 0.5 : Math.hypot(U - xe, dv) <= fh)) return 2; }
    if (Math.pow(Math.abs(U - cxb) / hw, 4) + Math.pow(Math.abs(V) / H, 4) <= 1) return 1;
    if (U < -bk + 0.6 && U >= -bk - 3.6 && Math.abs(V) <= wr) return 4;
    // the forearm: thin at the wrist, the muscle swelling towards the elbow (more underneath); past it the arm is spirit, a tapering streak
    if (U < U0 && U >= U0 - FL) { const m = bulge((U0 - U) / ARM); if (V >= -wr * (1 + 0.22 * m) && V <= wr * (1 + 0.55 * m)) return 5; }
    if (U < U0 - FL && U >= U0 - len) { const f = (U0 - FL - U) / Math.max(0.01, len - FL); if (Math.abs(V - wr * 0.15) <= wr * 1.25 * (1 - 0.6 * f)) return 6; }
    return 0;
  };
  const L = (bk + 4 + len) * s + 3, Hh = (H * 1.6 + 2) * s + 2, yb = y - slope * L;
  p.shade(x - L, Math.min(y, yb) - Hh, x + s + 3, Math.max(y, yb) + Hh, (px, py, o) => {
    const dx = px - x, U = dx / s, V = (py - y - slope * dx) / s;
    if (V < -H * 1.3 - 2 * px1 || V > H * 1.6 + 2 * px1) return 0;
    const c = code(U, V);
    // an arm with no streak behind it must not end in a straight cut: its last 45 % thins out into the spirit
    o.a = k * (len - FL < 0.5 && U < U0 - FL * 0.55 ? Math.pow(clamp((U - (U0 - FL)) / (FL * 0.45)), 1.3) : 1);
    if (!c) { const n = code(U + px1, V) || code(U - px1, V) || code(U, V + px1) || code(U, V - px1); return n && n !== 6 ? (ghost ? gold : OUT) : 0; }
    if (ghost) return 0;
    if (c === 6) { const f = (U0 - FL - U) / Math.max(0.01, len - FL); o.a = k * (1 - f) * (1 - f) * 0.9; return Math.abs(V - wr * 0.15) < 0.6 ? gold : f < 0.4 ? org : red; }
    if (c === 5) {                                                             // lit along the top, the underside in shadow, one muscle line
      const g = (U0 - U) / ARM, m = bulge(g), top = -wr * (1 + 0.22 * m), bot = wr * (1 + 0.55 * m);
      if (g > 0.12 && g < 0.86 && Math.abs(V - (bot - (bot - top) * 0.36)) < 0.5 * px1) return C[2];
      if (len - FL < 0.5 && U < U0 - FL * 0.7) return V < top + (bot - top) * 0.4 ? hi : gold;      // and turns gold as it goes
      return V < top + (bot - top) * 0.26 ? gold : V > bot - (bot - top) * 0.3 ? red : org;
    }
    if (c === 4) { if (K.wraps) for (let w = 0; w < K.wraps; w++) if (Math.abs(U + bk + 0.6 + w * 1.25) < 0.55 * px1) return OUT; return V < -wr * 0.4 ? org : V > wr * 0.45 ? C[2] : red; }
    if (c === 3) {                                                             // the thumb: outlined underneath and round the tip where it lies on the fingers, a pale nail
      if (hot > 0.5 && U > -3) return WHITE;
      const under = code(U, V + px1), front = code(U + px1, V);
      if ((under !== 3 && under) || (front !== 3 && front === 2)) return OUT;
      if (s >= 2.2 && Math.hypot(U - TB[0] + TR * 0.1, V - TB[1] + TR * 0.1) < TR * 0.5) return C[7 - t0] === WHITE && !t0 ? C[6] : hi;
      return thumbD(U, V - px1) > TR ? hi : s >= 2.2 && thumbD(U, V + px1 * 1.5) > TR ? org : gold;
    }
    if (c === 2) {                                                             // a finger: lit along its top, a dark line where the next one starts
      if (hot > 0.5) return WHITE;
      const i = Math.min(K.n - 1, Math.max(0, Math.floor(((V + H) / (H * 2)) * K.n))), dv = V - ky(i);
      if (i < K.n - 1 && dv > fh - 1.05 * px1 && code(U + px1, V) === 2) return OUT;
      if (i > 0 && code(U, V - px1) === 3) return org;                         // the thumb's shadow
      return hot > 0 || dv < -fh + 1.05 * px1 ? hi : s >= 2.2 && dv > fh * 0.35 ? org : gold;
    }
    // the hand: finger grooves running back from the knuckles, the back of the hand lit from above, the heel in shadow
    if (Math.abs(U + bk * 0.5 + 0.5 * px1) < 0.55 * px1 && V > -H * 0.05 + ty && V < H - 0.8) return OUT;   // where the fingers tuck into the palm
    if (K.seg && Math.abs(U + bk * 0.5) < 0.55 * px1 && Math.abs(V) < H - 1) return OUT;
    if (hot > 0.5 && U > -3) return hi;
    if (K.plate && V < H * 0.2 && U < -bk * 0.5) return hi;
    return V < -H * 0.42 ? hi : V > H * 0.5 ? org : gold;
  });
}

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), BACK = o.part !== "front", FRONT = o.part !== "back";
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]], haze: C[2] }), bits = new Bits({ ground: () => 2 }), lights = new Lights();
  // the storm: every fist leaves the vortex (fanned wide) and lands on head, chest or belly
  const ORDER = ["near", "far", "near", "far", "down", "straight", "up", "down", "straight", "up"], POOL = ["straight", "down", "up", "near", "far", "straight", "big"];
  const TR = [0.2, 0.15, 0.11, 0.085], HOLD = [0.05, 0.04, 0.03, 0.02], BACKT = [0.2, 0.14, 0.1, 0.07];
  const blows = BLOWS.map((t, i) => {
    const stage = i < 4 ? 0 : i < 10 ? 1 : i < 19 ? 2 : 3, kind = i < 10 ? ORDER[i] : POOL[(i * 5 + (i >> 2)) % POOL.length];
    const spot = kind === "down" ? "head" : kind === "up" ? "belly" : i % 3 === 0 ? "chest" : i % 3 === 1 ? "head" : "belly";
    const ey = SPOT[spot] + R.range(-3.5, 3.5) + (kind === "near" ? 3 : kind === "far" ? -3 : 0), ex = -5 + R.range(-3, 3);
    // out of the aura, anywhere up and down its height; the slant fists come from right above and right below
    const fan = kind === "down" ? R.range(-40, -28) : kind === "up" ? R.range(20, 28) : (ey - CY) * 1.25 + R.range(-10, 10);
    return { t, kind, stage, ex, ey, sx: SX + R.range(-6, 6), sy: CY + fan, tr: TR[stage], hold: HOLD[stage], back: BACKT[stage], s: KIND[kind].s * (stage === 3 ? R.range(0.92, 1.12) : 1) };
  });
  const first = { t: FIRST, kind: "big", ex: -6, ey: SPOT.chest + 2, sx: SX, sy: CY + 4, tr: 0.09, hold: 0.12, back: 0.14, s: KIND.big.s, stage: -1 };
  const all = [first, ...blows], done = new Set(), arcs = [], lines = [];
  const suck = Array.from({ length: 18 }, () => ({ x: R.range(-30, 40), y: CY + R.range(-30, 24), d: R.range(0, 0.08), l: R.range(8, 18) }));
  const motes = Array.from({ length: 22 }, () => ({ a: R.range(0, TAU), r: R.range(26, 60), d: R.range(0, 0.22) }));
  let t = 0, fin = false, gone = false;
  return {
    update(dt) {
      t += dt;
      for (const b of all) if (!done.has(b) && t >= b.t) {
        done.add(b);
        const k = b.stage < 0 ? 2.2 : b.kind === "big" ? 1.4 : b.stage === 3 ? 0.7 : 1;
        lights.add(b.ex + 4, b.ey, 20 * Math.sqrt(k), C[5], 0.55 + 0.2 * k, 0.1);
        if (FRONT) for (let i = 0; i < 4 * k; i++) { const a = R.range(-0.7, 0.7); ps.spawn(P.SPARK, b.ex + 8, b.ey, Math.cos(a) * R.range(120, 260), Math.sin(a) * R.range(120, 260) - 20, R.range(0.08, 0.2)); }
        lines.push({ t: b.t, y: b.ey + R.range(-3, 3), l: R.range(16, 34) * (0.8 + 0.2 * k), x: 12 + R.range(0, 10) });
        if (b.stage < 0 || b.stage >= 2 ? (b.stage < 0 || R.chance(0.4)) : R.chance(0.6)) arcs.push({ t: b.t, y: b.ey, r: (b.stage < 0 ? 20 : 9 + 3 * Math.max(0, b.stage)) * (0.8 + 0.4 * R.next()), life: b.stage < 0 ? 0.32 : 0.2 });
      }
      if (t > 0.05 && t < HUSH && BACK && R.chance(dt * 34)) ps.spawn(P.EMBER, AX + R.range(-22, 22), R.range(-70, -6), R.range(-10, 20), R.range(-50, -20), R.range(0.25, 0.5), R.chance(0.5) ? C[5] : C[4]);
      if (!fin && t >= FINAL) {
        fin = true;
        lights.add(0, CY, 70, C[6], 1.1, 0.3); lights.add(40, CY, 60, C[4], 0.7, 0.4);
        if (FRONT) {
          for (let i = 0; i < 26; i++) { const a = R.range(-1.15, 1.15) + (R.chance(0.2) ? Math.PI : 0); ps.spawn(P.SPARK, 2, CY + R.range(-6, 6), Math.cos(a) * R.range(140, 380), Math.sin(a) * R.range(140, 380) - 30, R.range(0.15, 0.4)); }
          for (let i = 0; i < 22; i++) { const a = R.range(-1.3, 1.3); bits.add({ kind: B.SHARD, x: 4, y: CY + R.range(-8, 8), vx: Math.cos(a) * R.range(90, 300), vy: Math.sin(a) * R.range(90, 300) - 40, a, va: R.range(-16, 16), s: R.range(3, 7), c: R.chance(0.5) ? "#ffc94b" : "#fff19b", g: 0.5, drag: 2.2, life: R.range(0.25, 0.5) }); }
          for (let i = 0; i < 7; i++) ps.spawn(P.DUST, R.range(-14, 30), R.range(-3, 0), R.range(20, 110), R.range(-30, -6), R.range(0.3, 0.55), C[1], R.range(4, 7));
        }
      }
      if (!gone && t >= FADE) {                                                // the giant fist comes apart: heat and gold motes, a few drifting back to the caster
        gone = true;
        if (FRONT) for (let i = 0; i < 46; i++) {
          const back = i % 3 === 0, x = R.range(-74, -6), y = CY + R.range(-16, 16), life = Math.min(R.range(0.2, 0.42), meta.duration - 0.24 - t);
          ps.spawn(back ? P.MOTE : P.EMBER, x, y, back ? R.range(-150, -70) : R.range(-20, 40), R.range(-60, -10), life, i % 2 ? C[5] : C[6], 1, R.range(0, 0.12));
        }
      }
      ps.update(dt); bits.update(dt); lights.update(dt);
    },
    draw(p) {
      const hush = t >= HUSH && t < FINAL, hu = clamp((t - HUSH) / 0.2), live = 1 - smooth(HUSH - 0.02, HUSH + 0.1, t), heat = smooth(0.5, 1.6, t);
      // ── the spirit on the caster's side: a great gold blaze standing on the floor, taller and wider as the storm builds; the arms come out of it
      const va = ease.outBack(clamp(t / 0.24)) * live, HT = (60 + 16 * heat) * va, RW = (25 + 9 * heat) * va;
      if (BACK && va > 0.05) {
        p.glow(AX, -HT * 0.45, RW * 2.6, C[4], 0.32 * va); p.glow(AX, -HT * 0.4, RW * 1.5, C[5], 0.4 * va);
        p.shade(AX - RW - 8, -HT - 14, AX + RW + 8, 3, (px, py, out) => {
          const h = -py / HT; if (h < -0.03 || h > 1.2) return 0;
          const w = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, h) * 0.86 + 0.1)), 0.75) * (1 - 0.3 * h);
          const n = fbm(px * 0.085, py * 0.07 + t * 4.6, 7, 2), lick = fbm(px * 0.2, py * 0.11 + t * 7.5, 3, 2);
          const d = Math.abs(px - AX + (n - 0.5) * 9 * h) / (RW * Math.max(0.05, w)) + (lick - 0.5) * (0.5 + 0.9 * h) + Math.max(0, h - 0.9) * 2;
          if (d > 1) return 0;
          out.a = va > 0.9 ? 1 : va;
          return d < 0.07 ? WHITE : d < 0.34 ? C[6] : d < 0.74 ? C[5] : d < 0.92 ? C[4] : C[3];
        });
        for (let q = 0; q < 7; q++) { const v = (t * 1.9 + q * 0.37) % 1, x = AX + Math.sin(q * 2.3) * RW * 0.8 * (1 - v * 0.4), y = -HT * (0.15 + 1.05 * v); p.line(x, y, x, y - 5 - 6 * v, v < 0.5 ? C[6] : C[5], (1 - v) * va); }   // sparks of it rising
        for (const m of motes) { const u = clamp((t - m.d) / 0.24); if (u <= 0 || u >= 1) continue; const r0 = m.r * (1 - ease.inQuad(u)), r1 = m.r * (1 - ease.inQuad(Math.min(1, u + 0.16))), g = m.a - u * 1.6; p.line(AX + Math.cos(g) * r0, CY + Math.sin(g) * r0, AX + Math.cos(g - 0.2) * r1, CY + Math.sin(g - 0.2) * r1, u > 0.6 ? C[6] : C[4], 0.9); }
        const fr = clamp(t / 0.3);                                                                  // dust and a short ring on the floor under it
        if (fr < 1) { for (let g = 0; g < TAU; g += 0.04) p.dot(AX + Math.cos(g) * (6 + 30 * ease.outCubic(fr)), Math.sin(g) * (6 + 30 * ease.outCubic(fr)) * 0.28, fr < 0.3 ? C[6] : C[4], 1 - fr); for (let q = 0; q < 7; q++) p.disc(AX + (q - 3) * 8 * ease.outCubic(fr), -1 - 4 * fr * (q % 2 ? 1 : 0.5), 2.5 + 2 * fr, C[1], 0.4 * (1 - fr)); }
        for (let g = 0; g < TAU; g += 0.05) p.dot(AX + Math.cos(g) * RW * 1.05, Math.sin(g) * RW * 0.27, C[4], 0.5 * va);   // the ring it stands in
      }
      // ── behind the target: shock arcs and speed lines thrown out of its back, wider as the storm builds
      if (BACK) {
        for (const a of arcs) { const v = (t - a.t) / a.life; if (v < 0 || v >= 1) continue; const r = a.r * (0.5 + 0.9 * ease.outCubic(v)), x0 = 8 + 26 * ease.outCubic(v) * (a.r / 12);
          for (let g = -1.2; g <= 1.2; g += 0.5 / r) { const th = Math.cos(g) > 0.75 ? 2 : 1; for (let q = 0; q < th; q++) p.dot(x0 + Math.cos(g) * r * 0.42 - q, a.y + Math.sin(g) * r, v < 0.25 ? WHITE : Math.abs(g) < 0.6 ? C[6] : C[4], 1 - v); } }
        for (const l of lines) { const v = (t - l.t) / 0.12; if (v < 0 || v >= 1) continue; const x0 = l.x + 30 * v; p.line(x0, l.y, x0 + l.l * (1 - v * 0.5), l.y, (u) => (u < 0.3 ? C[6] : C[4]), 1 - v); }
      }
      if (!FRONT) { lights.draw(p); return; }
      // ── the fists: each grows out of the blaze on a long forearm, lands, and is pulled back while the next ones are already out (six to eight at once)
      const armLen = (b, x, s) => Math.max(3, (x - b.sx) / s - KIND[b.kind].back - 3.6 + 3);
      for (const pass of [0, 1]) for (const b of all) {
        const u = (t - (b.t - b.tr)) / b.tr, after = t - b.t - b.hold;
        if (u < 0 || after > b.back || (t > HUSH && b.stage >= 0) || (after > 0 ? pass : !pass)) continue;
        const slope = (b.ey - b.sy) / (b.ex - b.sx);
        if (after > 0) {                                                       // pulled back along its own line, thinning out; a streak where it was
          const f = after / b.back, x = b.ex + (b.sx + 22 - b.ex) * ease.inOutQuad(f), y = b.ey + (x - b.ex) * slope, k = 0.85 * (1 - f) * (1 - f * 0.5);
          p.line(b.ex - 40 * (1 - f * 0.5), b.ey - slope * 40 * (1 - f * 0.5) - 2, b.ex - 2, b.ey - slope * 2 - 2, (q) => (q > 0.7 ? C[6] : C[4]), (q) => (1 - f) * q);
          fist(p, x, y, b.kind, b.s * (1 - 0.12 * f), slope, C, k, 0, armLen(b, x, b.s));
          continue;
        }
        const e = ease.inQuad(clamp(u)), x = b.sx + 20 + (b.ex - b.sx - 20) * e, y = b.ey + (x - b.ex) * slope;
        const s = b.s * (0.6 + 0.4 * clamp(u * 1.3)), hit = u >= 1;
        if (u < 1) for (let q = -1; q <= 1; q += 2) p.line(x - (26 + 8 * q) * e - 12 * s, y - slope * ((26 + 8 * q) * e + 12 * s) + q * 5 * s, x - 12 * s, y - slope * 12 * s + q * 5 * s, C[6], 0.55);   // speed lines along the arm
        fist(p, x, y, b.kind, s, slope, C, 1, hit ? 1 : u > 0.8 ? 0.4 : 0, armLen(b, x, s));
        if (hit) { const hk = 1 - (t - b.t) / Math.max(0.03, b.hold); punchStar(p, b.ex + 5, b.ey, (b.stage < 0 ? 20 : b.kind === "big" ? 13 : 9) * (0.6 + 0.4 * hk), C[6], 1, 8, 0.4 + b.t * 7); p.glow(b.ex + 3, b.ey, 8 * b.s, C[6], 0.6 * hk); }
      }
      // ── the hush: streaks are sucked back, the spirit packs into the giant fist and it draws back
      const GX = -34, gu = clamp((t - HUSH - 0.02) / 0.16);
      if (hush) {
        for (const q of suck) { const v = clamp((hu - q.d) / 0.7); if (v <= 0 || v >= 1) continue; const x = q.x + (GX - 30 - q.x) * ease.inQuad(v), y = q.y + (CY - q.y) * ease.inQuad(v); p.line(x, y, x + q.l * (1 - v), y + (q.y - CY) * 0.1, v > 0.6 ? C[6] : C[4], 1 - v * 0.4); }
        for (let r = 0; r < 3; r++) { const v = (hu * 1.4 + r / 3) % 1, rr = 34 * (1 - v) + 8; for (let g = -0.9; g <= 0.9; g += 0.7 / rr) { p.dot(4 + Math.cos(g) * rr * 0.5, CY + Math.sin(g) * rr, C[3], 0.5 * v); p.dot(-4 - Math.cos(g) * rr * 0.5, CY + Math.sin(g) * rr, C[3], 0.5 * v); } }   // the air round the target bends
      }
      if (t >= HUSH + 0.02 && t < FADE + 0.28) {
        const fly = clamp((t - (FINAL - 0.05)) / 0.05), pull = t < FINAL - 0.05 ? 9 * ease.outCubic(clamp((t - HUSH - 0.08) / 0.12)) : 0;
        const gx = t < FINAL ? GX - pull + (GX + 28 + pull) * 0 + (-6 - (GX - pull)) * ease.inCubic(fly) : -6 + (t < FINAL + 0.1 ? Math.sin((t - FINAL) * 90) * 1.5 * (1 - (t - FINAL) / 0.1) : 0);
        const gs = KIND.giant.s * (t < FINAL - 0.05 ? 0.35 + 0.65 * ease.outBack(gu) : 1), fade = 1 - smooth(FADE, FADE + 0.24, t), hot = t < HUSH + 0.1 ? 1 : t >= FINAL && t < FINAL + 0.12 ? 1 : fly > 0 && t < FINAL ? 0.4 : 0;
        p.glow(gx - 20, CY, 34 * gs / 3.3, C[4], 0.45 * fade); p.glow(gx - 4, CY, 16, C[6], (0.3 + 0.5 * hot) * fade);
        if (t < FINAL - 0.05) for (let q = 0; q < 9; q++) { const g = q * 0.7 + t * 9, r = 22 * gs / 3.3 + 3 * Math.sin(t * 40 + q); p.line(gx - 18 + Math.cos(g) * r, CY + Math.sin(g) * r * 0.8, gx - 18 + Math.cos(g) * (r + 5), CY + Math.sin(g) * (r + 5) * 0.8, q % 2 ? C[4] : C[3], 0.8 * gu); }   // spirit licking round it
        if (fly > 0 && t < FINAL) for (let q = -2; q <= 2; q++) p.line(gx - 60 - 30 * fly, CY + q * 7, gx - 44, CY + q * 7, q === 0 ? C[6] : C[4], 0.8);
        const gl = 10.5, ax = gx - (KIND.giant.back + 3.6 + gl) * gs, ah = (KIND.giant.H - 1.4) * gs * 1.3;
        // the end of the arm is not cut off: it streams away as gold spirit, licks of it trailing back and motes coming off
        p.glow(ax + 10, CY + 2, ah * 1.5, C[5], 0.5 * fade); p.glow(ax + 4, CY + 2, ah * 0.9, C[6], 0.4 * fade);
        for (let q = 0; q < 11; q++) {
          const yy = CY + 2 + ((q + 0.5) / 11 - 0.5) * ah * 2.1, ph = t * 13 + q * 1.9, l = (9 + 13 * (0.5 + 0.5 * Math.sin(ph))) * (1 - 0.5 * Math.abs((q + 0.5) / 11 - 0.5) * 2) * (gs / 4.1) + 14 * fly;
          p.line(ax + 16 * (gs / 4.1), yy, ax - l, yy + Math.sin(ph * 0.7) * 3 - 2, (u) => (u < 0.35 ? C[6] : u < 0.7 ? C[5] : C[4]), (u) => fade * (1 - u * u));
          p.line(ax + 12 * (gs / 4.1), yy + 1, ax - l * 0.6, yy + 1 + Math.sin(ph * 0.7) * 2, C[5], fade * 0.7);
        }
        for (let q = 0; q < 9; q++) { const v = (t * 2.6 + q * 0.31) % 1; p.dot(ax - 4 - 26 * v, CY + 2 + Math.sin(q * 4.1) * ah * (1 - v * 0.3) - 10 * v * v, v < 0.4 ? C[6] : C[5], fade * (1 - v)); }
        fist(p, gx, CY, "giant", gs, 0, C, fade, hot, gl);
      }
      // ── the last blow: a white core, a cone of shock right through the target, a ring on the floor
      const lt = t - FINAL;
      if (lt >= 0 && lt < 0.42) {
        const v = lt / 0.42, e = ease.outCubic(v), Lc = 22 + 100 * e;
        if (lt < 0.05) p.disc(4, CY, 17, WHITE, 1);
        punchStar(p, 4, CY, 38 * (1 - v * 0.7), v < 0.2 ? WHITE : C[6], 1 - v, 10, 0.3);
        p.poly([[8, CY - 3], [8 + Lc, CY - 4 - Lc * 0.42], [8 + Lc, CY + 4 + Lc * 0.42], [8, CY + 3]], v < 0.15 ? C[6] : C[5], 0.3 * (1 - v) * (1 - v));
        for (const sg of [-1, 1]) { p.line(8, CY + sg * 5, 8 + Lc, CY + sg * (5 + Lc * 0.42), C[4], (1 - v) * 0.9); p.line(8, CY + sg * 4, 8 + Lc, CY + sg * (4 + Lc * 0.42), (q) => (q < 0.3 ? WHITE : C[5]), (q) => (1 - v) * (1 - q * 0.6)); p.line(8, CY + sg * 2, 8 + Lc * 0.8, CY + sg * (2 + Lc * 0.2), C[4], (1 - v) * 0.7); }
        for (let r = 0; r < 3; r++) { const xr = 10 + (Lc - 6) * (0.45 + r * 0.27), hh = (xr - 8) * 0.42 + 3; if (xr > 8 + Lc) continue; for (let g = -1; g <= 1; g += 0.5 / hh) p.dot(xr + (1 - g * g) * hh * 0.3, CY + g * hh, v < 0.2 ? WHITE : r ? C[5] : C[6], (1 - v) * (1 - r * 0.2)); }
        for (let g = 0; g < TAU; g += 0.03) p.dot(6 + Math.cos(g) * (10 + 44 * e), Math.sin(g) * (10 + 44 * e) * 0.26, v < 0.2 ? WHITE : C[4], (1 - v) * 0.9);
        p.glow(30, CY, 50, C[5], 0.5 * (1 - v));
      }
      ps.draw(p);
      for (const b of bits.list) { const k = Math.min(1, b.life / 0.18), c = Math.cos(b.a), n = Math.sin(b.a), r = b.s * 0.5; p.tri(b.x + c * r, b.y + n * r, b.x - c * r * 0.6 - n * r * 0.6, b.y - n * r * 0.6 + c * r * 0.6, b.x - c * r * 0.5 + n * r * 0.5, b.y - n * r * 0.5 - c * r * 0.5, hex(b.c), k); p.light(b.x, b.y, C[5], 0.4 * k); }
      lights.draw(p);
    },
  };
}
