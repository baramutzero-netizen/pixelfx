// The game's menu pieces in the HUD's gold (kyeong-portrait-frame / kyeong-mana-bar): the pause menu and its
// "are you sure" box, and their buttons. Option `part`:
//   "panel":   the pause window, 232 x 196 — ink outside, a 3 px gold rim lit from the top left, ink inside, a deep navy
//              field (lighter at the top) with a faint dithered lattice, diamond caps at the corners and studs halfway
//              along each side, a gold rule with a diamond under the title (y 34). A shine runs once round the rim each
//              loop and a few motes drift up inside.
//   "dialog":  the confirm box, 216 x 92 at the sheet's top left, the same make (no title rule).
//   "button":  a menu button, option `h` tall (24; 16..24), option `w` wide (168; 40..232) drawn at the top left, `mode` —
//                "normal": a dark navy plate, a dull gold line round it, small dark diamonds at the ends;
//                "hover":  warmer plate, bright rim, the end diamonds lit and breathing, a soft gold glow under it, a
//                          glint sweeping across once a loop;
//                "press":  the plate sunk (its top in shadow), the rim a step darker.
//   "track":   a slider's groove, option `w` x 8 (120; 24..200): `mode` "empty" (a dark inset groove in an ink line, a
//              dull gold lip along its bottom) or "fill" (the same groove filled with gold, lit along its top) — the game
//              draws the fill over the empty one up to the value.
//   "thumb":   the slider's knob, 9 x 14: a gold-capped navy peg with a diamond on its face; `mode` "hover" lights it.
//   "cell":    a tile of the main screen's 강화 window, option `w` x `h` (64 x 56; 24..120 x 24..96), `mode` —
//                "normal": a dark navy well, a dull gold line round it, clipped corners;
//                "hover":  a warmer, lighter well, a bright rim with lit corner ticks, a soft glow and a glint sweeping
//                          across once a loop;
//                "max":    fully bought: the well tinted gold, the rim lit gold, a small diamond at the top.
// Loops 2.4 s at 20 fps (48 frames).
import { clamp, seg, smooth, TAU, WHITE, hex, mix, Rng } from "../../core/index.js";

export const meta = {
  name: "Kyeong menu",
  desc: "Gold-rimmed navy menu pieces: a pause panel with corner caps, side studs, a title rule and a running shine; a confirm box; buttons in normal / hover (lit, breathing end diamonds, sweeping glint) / pressed.",
  tags: ["ui", "menu", "panel", "button", "frame", "loop"],
  size: [232, 196],
  origin: [0, 0],
  duration: 2.4,
  loop: true,
  fps: 20,
  bg: "dark",
  options: { part: "panel", mode: "normal", w: 168, seed: 4 },
};

const INK = hex("#120d10");
const GOLD = [hex("#4a2a08"), hex("#8a5a14"), hex("#c08a22"), hex("#e8b640"), hex("#ffe08a"), hex("#fff6d6")];
const NAVY = [hex("#0b0d1a"), hex("#111427"), hex("#171b33"), hex("#1f2540"), hex("#2a3150"), hex("#38406a")];

export function draw(p, t, o) {
  const u = t / meta.duration;
  if (o.part === "button") return button(p, u, clampW(o.w), Math.max(16, Math.min(24, (o.h | 0) || 24)), o.mode || "normal");
  if (o.part === "track") return track(p, Math.max(24, Math.min(200, (o.w | 0) || 120)), o.mode === "fill");
  if (o.part === "thumb") return thumb(p, o.mode === "hover");
  if (o.part === "cell") return cell(p, u, Math.max(24, Math.min(120, (o.w | 0) || 64)), Math.max(24, Math.min(96, (o.h | 0) || 56)), o.mode || "normal");
  if (o.part === "dialog") return panel(p, u, 216, 92, false, o);
  return panel(p, u, 232, 196, true, o);
}

const clampW = (w) => Math.max(40, Math.min(232, (w | 0) || 168));

// a small diamond (radius r) centred at (cx, cy), lit top left
function diamond(p, cx, cy, r, lit, k = 1) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const m = Math.abs(x) + Math.abs(y);
      if (m > r) continue;
      const c = m === r ? INK : x + y < 0 ? GOLD[Math.min(5, 3 + lit)] : m <= 1 ? GOLD[Math.min(5, 2 + lit)] : GOLD[1 + lit];
      if (k >= 1) p.px(cx + x, cy + y, c); else p.dot(cx + x, cy + y, c, k);
    }
}

export function panel(p, u, W, H, title, o) {
  const RIM = 3;
  // the field: navy, lighter toward the top, a faint dithered lattice
  for (let y = RIM + 2; y < H - RIM - 2; y++)
    for (let x = RIM + 2; x < W - RIM - 2; x++) {
      const v = 1 - y / H;
      let i = v > 0.8 ? 3 : v > 0.45 ? 2 : 1;
      const d1 = (x + y) % 12, d2 = (x - y + 1200) % 12;
      if ((d1 === 0 || d2 === 0) && (x + y) % 2 === 0) i = Math.max(0, i - 1);
      p.px(x, y, NAVY[i]);
    }
  // inner shadow along the field's top and left
  for (let x = RIM + 2; x < W - RIM - 2; x++) p.px(x, RIM + 2, NAVY[0]);
  for (let y = RIM + 2; y < H - RIM - 2; y++) p.px(RIM + 2, y, NAVY[0]);
  // the frame: ink, gold rim (lit top left), ink
  const per = 2 * (W + H);
  const shineAt = smooth(0, 1, seg(u, 0.05, 0.6)) * per;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (e > RIM + 1) continue;
      const corner = (x === 0 || x === W - 1) && (y === 0 || y === H - 1);
      if (corner) continue;
      if (e === 0 || e === RIM + 1) { p.px(x, y, INK); continue; }
      // which side it is on: top/left lit, bottom/right in shade
      const top = y === e, left = x === e, bottom = H - 1 - y === e, right = W - 1 - x === e;
      let i = top ? 4 : left ? 3 : bottom ? 1 : right ? 2 : 2;
      if (e === 1 && (top || left)) i = Math.min(5, i + 1);   // the outer lip catches the light
      if (e === RIM && !(top || left)) i = Math.max(1, i - 1);
      // the shine running round (clockwise from the top left)
      const along = top ? x : right ? W + y : bottom ? W + H + (W - x) : 2 * W + H + (H - y);
      const d = Math.abs(along - shineAt);
      let c = GOLD[i];
      if (u > 0.05 && u < 0.6 && d < 6) c = d < 2 ? WHITE : GOLD[5];
      p.px(x, y, c);
    }
  // corner caps and side studs
  if (!o.plain)
    for (const [cx, cy] of [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]]) diamond(p, cx, cy, 5, 1);
  // (o.plain — the talking window: no corner caps, no studs along the sides, no motes)
  if (!o.plain)
    for (const [cx, cy] of [[Math.floor(W / 2), 2], [Math.floor(W / 2), H - 3], [2, Math.floor(H / 2)], [W - 3, Math.floor(H / 2)]]) diamond(p, cx, cy, 3, 0);
  if (title) {
    // a gold rule under the title, fading toward its ends, a diamond in the middle
    const y = 34, x0 = 24, x1 = W - 24, mid = Math.floor(W / 2);
    for (let x = x0; x <= x1; x++) {
      const f = 1 - Math.abs(x - mid) / (mid - x0);
      p.dot(x, y, GOLD[3], clamp(f * 1.6, 0, 1));
      p.dot(x, y + 1, GOLD[1], clamp(f * 1.6, 0, 1));
    }
    diamond(p, mid, y, 3, 1);
    diamond(p, x0 + 4, y, 1, 0); diamond(p, x1 - 4, y, 1, 0);
  }
  // motes drifting up inside
  if (o.plain) return;
  const R = new Rng(o.seed || 4);
  const n = title ? 10 : 4;
  for (let i = 0; i < n; i++) {
    const x0 = 12 + Math.floor(R.next() * (W - 24)), off = R.next();
    const ph = (u + off) % 1;
    const y = Math.round(H - 10 - ph * (H - 24));
    const x = x0 + Math.round(Math.sin((ph + off) * TAU) * 2);
    p.dot(x, y, GOLD[3], 0.5 * Math.sin(ph * Math.PI));
  }
}

export function button(p, u, W, H, mode) {
  const hover = mode === "hover", press = mode === "press";
  const breathe = 0.5 + 0.5 * Math.sin(u * TAU * 2);
  if (hover) p.glow(Math.floor(W / 2), H - 2, Math.floor(W / 2), GOLD[2], 0.12 + 0.06 * breathe);
  const L = 4, R2 = W - 5;   // the plate between the end diamonds' centres
  for (let y = 1; y < H - 1; y++)
    for (let x = L; x <= R2; x++) {
      const edge = y === 1 || y === H - 2 || x === L || x === R2;
      if (edge) { p.px(x, y, INK); continue; }
      const rim = y === 2 || y === H - 3 || x === L + 1 || x === R2 - 1;
      if (rim) {
        const lit = y === 2 || x === L + 1;
        const i = press ? (lit ? 1 : 2) : hover ? (lit ? 4 : 2) : (lit ? 2 : 1);
        p.px(x, y, GOLD[i]);
        continue;
      }
      // the plate
      const v = (y - 3) / (H - 6);
      let c;
      if (press) c = y <= 4 ? NAVY[0] : NAVY[1];
      else if (hover) c = v < 0.3 ? NAVY[5] : v < 0.65 ? NAVY[4] : NAVY[3];
      else c = v < 0.3 ? NAVY[3] : v < 0.65 ? NAVY[2] : NAVY[1];
      if (hover) c = mix(c, GOLD[1], 0.18);
      p.px(x, y, c);
    }
  // the glint sweeping across the hovered plate (a slanted band)
  if (hover) {
    const head = -20 + (W + 40) * smooth(0, 1, seg(u, 0.1, 0.55));
    for (let y = 3; y < H - 3; y++)
      for (let x = L + 2; x < R2 - 1; x++) {
        const d = x - head + (y - H / 2) * 0.6;
        if (d > -3 && d < 3) p.dot(x, y, Math.abs(d) < 1 ? GOLD[5] : GOLD[4], Math.abs(d) < 1 ? 0.55 : 0.25);
      }
  }
  // the end diamonds
  const mid = Math.floor(H / 2) - (H % 2 === 0 ? 1 : 0);
  for (const cx of [L, R2]) {
    if (hover) { diamond(p, cx, mid, 4, 2); p.glow(cx, mid, 5, GOLD[3], 0.25 * breathe); p.dot(cx, mid, WHITE, 0.5 + 0.5 * breathe); }
    else diamond(p, cx, mid, 3, press ? 0 : 0);
  }
}

export function cell(p, u, W, H, mode) {
  const hover = mode === "hover", max = mode === "max";
  const breathe = 0.5 + 0.5 * Math.sin(u * TAU * 2);
  if (hover) p.glow(Math.floor(W / 2), Math.floor(H / 2), Math.floor(Math.max(W, H) / 2), GOLD[2], 0.1 + 0.05 * breathe);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, y, W - 1 - x, H - 1 - y);
      const cornerCut = (Math.min(x, W - 1 - x) + Math.min(y, H - 1 - y)) < 2;
      if (cornerCut) continue;
      if (e === 0 || (Math.min(x, W - 1 - x) + Math.min(y, H - 1 - y)) === 2 && e <= 1) { p.px(x, y, INK); continue; }
      if (e === 1) {
        const lit = y === 1 || x === 1;
        const i = hover ? (lit ? 4 : 3) : max ? (lit ? 4 : 2) : (lit ? 2 : 1);
        p.px(x, y, GOLD[i]);
        continue;
      }
      if (e === 2) { p.px(x, y, INK); continue; }
      // the well: lighter toward its top, a faint dithered lattice
      const v = (y - 3) / (H - 6);
      let c = hover ? (v < 0.3 ? NAVY[4] : v < 0.7 ? NAVY[3] : NAVY[2]) : (v < 0.3 ? NAVY[2] : v < 0.7 ? NAVY[1] : NAVY[0]);
      if ((x + y) % 10 === 0 && (x + y) % 2 === 0) c = hover ? NAVY[2] : NAVY[0];
      if (hover) c = mix(c, GOLD[1], 0.16);
      if (max) c = mix(c, GOLD[1], 0.32);
      if (y === 3 || x === 3) c = hover ? NAVY[1] : NAVY[0];   // inner shadow under the rim
      p.px(x, y, c);
    }
  // corner ticks: lit on hover
  if (hover) {
    for (const [cx, cy, dx, dy] of [[3, 3, 1, 1], [W - 4, 3, -1, 1], [3, H - 4, 1, -1], [W - 4, H - 4, -1, -1]]) {
      p.px(cx, cy, GOLD[5]);
      p.dot(cx + dx, cy, GOLD[4], 0.6 + 0.4 * breathe); p.dot(cx, cy + dy, GOLD[4], 0.6 + 0.4 * breathe);
    }
    const head = -20 + (W + 40) * smooth(0, 1, seg(u, 0.1, 0.55));
    for (let y = 3; y < H - 3; y++)
      for (let x = 3; x < W - 3; x++) {
        const d = x - head + (y - H / 2) * 0.6;
        if (d > -3 && d < 3) p.dot(x, y, Math.abs(d) < 1 ? GOLD[5] : GOLD[4], Math.abs(d) < 1 ? 0.4 : 0.18);
      }
  }
  if (max) diamond(p, Math.floor(W / 2), 1, 3, 1);
}

export function track(p, W, fill) {
  const H = 8;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const edge = y === 0 || y === H - 1 || x === 0 || x === W - 1;
      if (edge) { if (!((x === 0 || x === W - 1) && (y === 0 || y === H - 1))) p.px(x, y, INK); continue; }
      if (fill) {
        const c = y === 1 ? GOLD[5] : y === 2 ? GOLD[4] : y < H - 2 ? GOLD[3] : GOLD[1];
        p.px(x, y, c);
      } else {
        const c = y === 1 ? NAVY[0] : y === H - 2 ? GOLD[1] : NAVY[1];
        p.px(x, y, c);
      }
    }
}

export function thumb(p, hover) {
  const W = 9, H = 14;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const corner = (x === 0 || x === W - 1) && (y === 0 || y === H - 1);
      if (corner) continue;
      const edge = x === 0 || x === W - 1 || y === 0 || y === H - 1;
      if (edge) { p.px(x, y, INK); continue; }
      const rim = x === 1 || y === 1 || x === W - 2 || y === H - 2;
      if (rim) { const lit = x === 1 || y === 1; p.px(x, y, GOLD[hover ? (lit ? 5 : 3) : (lit ? 4 : 2)]); continue; }
      p.px(x, y, hover ? NAVY[5] : NAVY[3]);
    }
  diamond(p, 4, 7, 2, hover ? 2 : 1);
}
