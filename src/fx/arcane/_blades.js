// Twelve spectral swords for 천검난무 (sword-prison), each its own silhouette — the classic sword families that fantasy and action games draw on
// (longsword · claymore · zweihänder · rapier · katana · flamberge · gladius · falchion · scimitar · jian · sabre · rune blade). Generic historical
// shapes, not any game's sprite. A sword stands point down, tip at (x, y). Files starting with _ are helpers, not effects.
import { clamp, hex, WHITE } from "../../core/index.js";

const OUT = hex("#141a44"), GEM = hex("#a678ff"), GEM2 = hex("#e0ccff");
const tip = (u, n) => Math.min(1, u / n);                       // 0 at the point, 1 once the blade is full
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * A sword family. len / wid scale the caller's L and W. blade(u) → [left, right] half widths (1 = W / 2) at u (0 tip … 1 guard);
 * bend(u) shifts the blade sideways (in W); single: one cutting edge (on the right), the back is dark; slot: a hollow down the middle;
 * guard · grip · pommel pick the hilt; gl is the grip length (in L).
 */
export const BLADES = {
  // straight, tapering, a diamond section; plain cross and a wheel pommel
  longsword: { len: 1, wid: 0.82, blade: (u) => { const w = (0.62 + 0.38 * u) * tip(u, 0.16); return [w, w]; }, guard: "bar", gw: 1.25, gl: 0.2, pommel: "wheel", fuller: [0.45, 1] },
  // the highland two-hander: arms sloping down to the blade with ring ends, a long grip
  claymore: { len: 1.1, wid: 0.95, blade: (u) => { const w = (0.7 + 0.3 * u) * tip(u, 0.13); return [w, w]; }, guard: "vee", gw: 1.55, gl: 0.27, pommel: "round", fuller: [0.6, 1] },
  // the longest of all: a blunt ricasso above two parrying hooks, a wide cross with rings
  zweihander: { len: 1.2, wid: 0.9, blade: (u) => { if (u > 0.86) return [0.55, 0.55]; if (u > 0.8) { const h = 1 + 1.1 * (1 - Math.abs(u - 0.83) / 0.03); return [h, h]; } const w = (0.78 + 0.22 * u) * tip(u, 0.1); return [w, w]; }, guard: "rings", gw: 1.7, gl: 0.26, pommel: "pear" },
  // a needle of a blade behind a swept cup and a knuckle bow
  rapier: { len: 1.12, wid: 0.34, min: 1, blade: (u) => { const w = (0.6 + 0.4 * u) * tip(u, 0.08); return [w, w]; }, guard: "cup", gw: 2.4, gl: 0.17, pommel: "round" },
  // a gentle curve, one edge, a slanted point; a small round guard and a long wrapped grip
  katana: { len: 1, wid: 0.5, min: 2.4, single: true, bend: (u) => 1.5 * (1 - u) * (1 - u), blade: (u) => [0.9, u < 0.09 ? 0.9 - 1.8 * (1 - u / 0.09) : 0.9], guard: "disc", gw: 0.85, gl: 0.3, wrap: 3, pommel: "cap" },
  // a flame blade: both edges wave
  flamberge: { len: 1.12, wid: 0.9, bend: (u) => (u > 0.12 && u < 0.9 ? 0.2 * Math.sin(u * 24) : 0), blade: (u) => { const w = (0.72 + 0.14 * Math.sin(u * 24 + 1.5)) * tip(u, 0.12); return [w, w]; }, guard: "bar", gw: 1.5, gl: 0.25, pommel: "round", fuller: [0.5, 1] },
  // short and broad with a waist and a long point; a small oval guard and a ball
  gladius: { len: 0.72, wid: 1.2, blade: (u) => { const w = u < 0.3 ? 0.98 * (u / 0.3) : 0.98 - 0.2 * Math.sin(Math.PI * (u - 0.3) / 0.7); return [w, w]; }, guard: "oval", gw: 0.95, gl: 0.2, wrap: 2, pommel: "ball", fuller: [0.35, 1] },
  // a chopper: straight back, a belly that swells to a clipped point
  falchion: { len: 0.86, wid: 1.15, single: true, blade: (u) => { const r = 0.55 + 0.6 * sm(0.75, 0.2, u), l = 0.5; return u < 0.2 ? [l - (l + r) * (1 - u / 0.2), r] : [l, r]; }, guard: "bar", gw: 1.05, gl: 0.19, pommel: "wheel" },
  // a deep curve that widens before the point; a short cross and a hooked pommel
  scimitar: { len: 0.95, wid: 0.9, single: true, bend: (u) => 2.6 * (1 - u) * (1 - u), blade: (u) => { const r = 0.5 + 0.42 * sm(0.7, 0.25, u); return u < 0.2 ? [0.5 - (0.5 + r) * (1 - u / 0.2) * 0.9, r * (0.35 + 0.65 * (u / 0.2))] : [0.5, r]; }, guard: "bar", gw: 0.9, gl: 0.18, pommel: "hook" },
  // slim, straight and double-edged, a small winged guard and a tassel
  jian: { len: 0.98, wid: 0.5, min: 2.2, blade: (u) => { const w = (0.75 + 0.25 * u) * tip(u, 0.1); return [w, w]; }, guard: "wing", gw: 1.05, gl: 0.18, pommel: "ring", tassel: true, fuller: [0.2, 1] },
  // a cavalry sabre: an easy curve and a D-shaped knuckle guard
  sabre: { len: 1, wid: 0.6, min: 2.4, single: true, bend: (u) => 1.9 * (1 - u) * (1 - u), blade: (u) => [0.8, u < 0.14 ? 0.8 - 1.6 * (1 - u / 0.14) : 0.8], guard: "dee", gw: 1.2, gl: 0.19, pommel: "cap" },
  // a wide rune blade with a hollow down the middle and a gem in the winged guard
  rune: { len: 1.05, wid: 1.15, blade: (u) => { const w = (u < 0.2 ? u / 0.2 : 1) * (0.85 + 0.15 * Math.cos(u * 9)); return [w, w]; }, slot: [0.3, 0.88], guard: "gemwing", gw: 1.6, gl: 0.2, pommel: "gem" },
};
/** Far (tall, showy) six and near six, in the order the prison uses them. */
export const FAR = ["claymore", "katana", "zweihander", "flamberge", "rapier", "longsword"], NEAR = ["gladius", "scimitar", "rune", "jian", "falchion", "sabre"];

function bake(kind, L0, W0, A, S) {
  const B = BLADES[kind], L = Math.round(L0 * B.len), W = Math.max(B.min ?? 0, W0 * B.wid), hw = W / 2, gh = Math.max(2, Math.round(W0 * 0.26)), gw = B.gw * W0 * 0.62;
  const gl = Math.round(L * B.gl), gp = Math.max(1, W0 * 0.14), pr = Math.max(1.6, W0 * 0.24), top = L + gh + gl + pr * 2 + 3, bendPx = (u) => (B.bend ? B.bend(u) * W0 * 0.62 : 0);
  // 0 nothing · 1 blade · 2 guard · 3 grip · 4 pommel · 5 gem · 6 tassel; sets c (blade centre), l, r (half widths) for shading
  const info = { c: 0, l: 0, r: 0 };
  const code = (dx, d) => {
    const E = d - L;
    // guards first: some reach down over the blade
    if (B.guard === "vee") { const a = Math.abs(dx); if (a <= gw && E >= -a * 0.42 && E < gh - a * 0.42) return 2; if (Math.hypot(a - gw, E + gw * 0.42 - 1) <= 1.9) return Math.hypot(a - gw, E + gw * 0.42 - 1) < 0.8 ? 0 : 2; }
    else if (B.guard === "cup") { if (E <= 1.2 && E > -hw * 5 && dx * dx + (E * 1.25) * (E * 1.25) <= gw * gw * 0.42) return 2; if (E >= 0 && E < 1.4 && Math.abs(dx) <= gw) return 2; if (dx >= gw * 0.62 && dx < gw * 0.62 + 1.2 && E >= 0 && E < gh + gl + 1) return 2; if (E >= gh + gl - 0.2 && E < gh + gl + 1.2 && dx > 0 && dx < gw * 0.62 + 1.2) return 2; }
    else if (B.guard === "wing" || B.guard === "gemwing") { const a = Math.abs(dx), lift = (a / gw) * (a / gw) * gh * 1.5; if (B.guard === "gemwing" && Math.abs(dx) + Math.abs(E - gh * 0.5) * 1.1 <= gh * 0.95) return 5; if (a <= gw && E >= lift - 0.5 && E < gh + lift) return 2; }
    else if (B.guard === "dee") { if (E >= 0 && E < gh && dx >= -gw * 0.5 && dx <= gw) return 2; if (dx > gw - 1.4 && dx <= gw && E >= 0 && E < gh + gl) return 2; if (E >= gh + gl - 1.2 && E < gh + gl + 0.4 && dx > 0 && dx <= gw) return 2; }
    else if (B.guard === "rings") { const a = Math.abs(dx); if (E >= 0 && E < gh && a <= gw) return 2; const rr = Math.hypot(a - gw * 0.55, E + 2.2); if (rr <= 2.6 && rr >= 1.3 && E < 0.5) return 2; }
    else if (B.guard === "disc" || B.guard === "oval") { if (E >= 0 && E < Math.max(2, gh * 0.8) && Math.abs(dx) <= gw) return 2; }
    else if (E >= 0 && E < gh && Math.abs(dx) <= gw) return 2;
    if (d >= 0 && d <= L) {
      const u = d / L, [l, r] = B.blade(u), c = bendPx(u), q = dx - c;
      if (q >= -l * hw - 0.01 && q <= r * hw + 0.01 && l + r > 0) { info.c = c; info.l = l * hw; info.r = r * hw; if (B.slot && u > B.slot[0] && u < B.slot[1] && Math.abs(q) < Math.max(0.8, hw * 0.24)) return 0; return 1; }
      return 0;
    }
    if (E >= gh && E < gh + gl && Math.abs(dx) <= gp) return 3;
    if (E < gh + gl && !(B.tassel && E > gh)) return 0;
    const P0 = gh + gl;
    switch (B.pommel) {
      case "wheel": return Math.hypot(dx, E - P0 - pr) <= pr * 1.15 ? (Math.hypot(dx, E - P0 - pr) < pr * 0.4 ? 5 : 4) : 0;
      case "pear": return Math.hypot(dx * (1 + (E - P0) / (pr * 4)), E - P0 - pr * 1.2) <= pr * 1.25 ? 4 : 0;
      case "cap": return E >= P0 && E < P0 + 2 && Math.abs(dx) <= gp + 0.8 ? 4 : 0;
      case "ball": return Math.hypot(dx, E - P0 - pr * 1.1) <= pr * 1.3 ? 4 : 0;
      case "ring": { const r = Math.hypot(dx, E - P0 - pr * 1.1); if (r <= pr * 1.2 && r >= pr * 0.45) return 4; if (B.tassel) { const ty = P0 + pr * 0.6 - E, sx = pr * 1.2 + 1.5 + Math.sin(ty * 0.45) * 1.1; if (ty >= 0 && ty < 12 && Math.abs(dx - sx) < 0.7 + (ty > 8 ? 1 : 0)) return 6; if (ty >= -1 && ty < 0.6 && dx > 0 && dx < sx + 0.7) return 6; } return 0; }
      case "hook": return Math.hypot(dx, E - P0 - pr) <= pr || (E >= P0 + pr * 0.6 && E < P0 + pr * 2 && dx > 0 && dx < pr * 2.2 && Math.hypot(dx - pr * 0.9, E - P0 - pr * 1.2) <= pr * 1.2) ? 4 : 0;
      case "gem": return Math.abs(dx) + Math.abs(E - P0 - pr * 1.2) <= pr * 1.35 ? 5 : 0;
      default: return Math.hypot(dx, E - P0 - pr) <= pr ? 4 : 0;
    }
  };
  // bake once: every pixel's colour, whether it is blade rim (whitens first), and what it is (0 outline · 1 blade · 2 hilt · 3 grip · 5 gem)
  const reach = Math.ceil(Math.max(gw + 3, hw + Math.abs(bendPx(0)) + 3, 8)), px0 = [];
  for (let py = -Math.ceil(top) - (B.tassel ? 10 : 0) - 2; py <= 2; py++) for (let dx = -reach; dx <= reach; dx++) {
    const d = -py, v = code(dx, d);
    if (!v) { if (code(dx + 1, d) || code(dx - 1, d) || code(dx, d + 1) || code(dx, d - 1)) px0.push([dx, py, OUT, 0, 0]); continue; }
    let c, rim = 0;
    if (v === 1) {
      const u = d / L, q = dx - info.c, eL = q + info.l, eR = info.r - q, ridge = Math.abs(q) < 0.6;
      if (B.single) c = eR < 1.2 ? A[6] : eL < 1.1 ? A[3] : q > 0 ? A[5] : A[4];                              // the edge bright, the back dark
      else if (B.fuller && u >= B.fuller[0] && u <= B.fuller[1] && ridge && info.l > 1.6) c = A[3];           // a fuller: a dark groove up the strong of the blade
      else if (ridge && info.l > 1.2) c = A[6];                                                              // the ridge of a diamond section
      else c = eL < 1 || eR < 1 ? (q < 0 ? A[6] : A[5]) : q < 0 ? A[5] : A[4];                               // lit left facet, shaded right
      rim = eL < 1 || eR < 1 || (ridge && !B.single) ? 1 : 0;
      if (info.l + info.r > 3 && Math.abs(d - L * 0.66 + q * 1.2) < 1.1) { c = WHITE; rim = 1; }             // a glint across the blade
    } else if (v === 5) c = dx < 0 ? GEM2 : GEM;
    else if (v === 6) c = GEM;
    else if (v === 3) c = B.wrap ? (Math.floor((d - L) / B.wrap + (dx > 0 ? 0.5 : 0)) % 2 ? S[2] : S[4]) : dx < 0 ? S[4] : S[2];
    else c = v === 2 ? (code(dx, d + 1) !== 2 || dx < -gw * 0.4 ? S[6] : S[4]) : dx < 0 ? S[6] : S[4];
    px0.push([dx, py, c, rim, v === 4 ? 2 : v === 6 ? 5 : v]);
  }
  return { px: px0, L, A };
}
const BAKED = new Map();
/**
 * Draw one. L and W are the nominal blade length and width (the family scales them). A is the ghost ramp (dark → white), S steel for the hilt.
 * k alpha, glow 0..1 whitens it, ghost: seen through (lit rim and ridge, the inside truly translucent).
 * clipY: nothing is drawn below this line (a sword driven into the floor: put the tip under it); lean shears it sideways per px of height.
 */
export function drawBlade(p, x, y, kind, L0, W0, A, S, k = 1, glow = 0, ghost = false, clipY = Infinity, lean = 0) {
  if (k <= 0) return;
  const key = kind + "|" + L0 + "|" + W0 + "|" + A[4] + "|" + S[4];
  let b = BAKED.get(key); if (!b) BAKED.set(key, (b = bake(kind, L0, W0, A, S)));
  const hot = glow > 0.5, X = Math.round(x), Y = Math.round(y);
  for (const [dx0, dy, c, rim, v] of b.px) {
    if (Y + dy > clipY) continue;                                            // the part driven into the floor
    const dx = dx0 + (lean ? Math.round(lean * (Math.min(clipY, Y) - (Y + dy))) : 0);
    if (ghost) {
      if (!v) continue;
      if (v === 1) p.blend(X + dx, Y + dy, hot ? WHITE : rim ? A[6] : A[4], rim || hot ? Math.min(1, k * 1.5) : k * 0.5);
      else p.blend(X + dx, Y + dy, v === 3 ? A[5] : hot ? WHITE : v === 5 ? GEM : A[6], Math.min(1, k * 1.4));
    } else p.dot(X + dx, Y + dy, v && v !== 3 && (hot || (glow > 0.2 && rim)) ? WHITE : c, k);
  }
}
/** How tall a drawn sword stands above its tip (for crack lines, glows and bursts). */
export const bladeLen = (kind, L0) => Math.round(L0 * BLADES[kind].len);
