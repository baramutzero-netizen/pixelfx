// 청동 껍질 (용사 학원 원정 마물 '금 간 종게' mon_bellcrab_2 — 자신 방어 강화) — bronze plates circle the crab and clamp into a shell round its body
// at 0.3 s: a full bronze ellipse round the body (far half behind it, near half in front), a floor ring, a glint running round, two chevrons rising.
// (0, 0) is the caster's feet. part: back | front | all. o.d chunky.
import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { BRONZE, CRACKG, floorRing, band, chevs, shard, ringV, popIn, fade } from "./_bellcrab.js";

export const meta = {
  name: "Bronze shell",
  desc: "Bronze plates circle in and clamp into a shell ellipse round the body, a floor ring, a glint running round and two chevrons rising.",
  tags: ["monster", "buff", "defense", "self", "bell", "one-shot"],
  size: [128, 112], origin: [64, 96], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: BRONZE, seed: 303, part: "all", d: false },
};
export const SET = 0.3;
const CY = -26, RX = 30, RY = 34;

export function create(o) {
  const B = fit(o.palette, 8), G = fit(CRACKG, 8), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front", mine = (a) => (half === "back" ? Math.sin(a) <= 0 : half === "front" ? Math.sin(a) > 0 : true);
  const N = 6;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const k = fade(t, 0.8, 1.1), v = t - SET; if (k <= 0) return; const z = d ? k : 1;
      // plates spiralling in to the shell
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * TAU, u = ease.inOutQuad(clamp(t / SET)), a = a0 + (1 - u) * 2.2 + t * 1.5, r = 1 + (1 - u) * 0.6;
        const x = Math.cos(a) * RX * r, y = CY + Math.sin(a) * 9 * r - Math.sin(a0 * 2 + t * 3) * 3;
        const front = Math.sin(a) > 0; if (front ? !FRONT : !BACK) continue;
        const pk = fade(t, SET - 0.02, SET + 0.06); if (pk > 0) shard(p, x + 4, y, Math.PI, 9, 4, B[4], B[6], pk, d);
      }
      if (v < 0) return;
      const s = popIn(v, 0.12) * k;
      // the shell — two bronze hoops round the body (waist · chest), far halves behind it, near halves in front; a faint dome behind
      const keep = half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null;
      for (const [hy, hr] of [[CY + 10, RX], [CY - 8, RX * 0.82]]) { if (d) band(p, 0, hy, hr * s, 0.32, 3.2, B[4], B[5], keep); else { floorRing(p, 0, hy, hr * s, 0.32, B[4], k, half, 2.4); floorRing(p, 0, hy + 1, hr * s, 0.32, B[2], k * 0.7, half, 1); } }
      if (BACK && !d) ringV(p, 0, CY + 4, RX * 0.95 * s, RY * s, B[5], k * 0.35, false, 1, null, (a) => Math.sin(a) < 0.2);
      const gl = (v * 5) % TAU; if (v < 0.7 && (!keep || keep(gl))) { const gx = Math.cos(gl) * RX * s, gy = CY + 10 + Math.sin(gl) * RX * 0.32 * s; if (d) band(p, gx, gy, 2, 1, 2, WHITE, WHITE); else p.disc(gx, gy, 1.6, WHITE, k); }
      if (d) band(p, 0, 0, (RX + 4) * z, 0.3, 3, B[3], B[5], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null); else floorRing(p, 0, 0, RX + 4, 0.3, B[5], k, half, 1.5);
      const ru = clamp(v / 0.35); if (ru < 1) { if (d) band(p, 0, 0, RX + 6 + 18 * ru, 0.3, 2 * (1 - ru) + 0.6, G[5], G[6], half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null); else floorRing(p, 0, 0, RX + 6 + 18 * ru, 0.3, G[5], 1 - ru, half, 1); }
      if (FRONT) { const cu = clamp((v - 0.05) / 0.5); if (cu > 0 && cu < 1) chevs(p, RX + 6, -18 - 26 * ease.outCubic(cu), 2, -1, 5, 7, G[5], G[4], 1 - cu, d); }
    },
  };
}
