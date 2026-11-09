// 심연의 소용돌이 (용사 학원 원정 보스 '소금 심연의 촉수' mb_u — 적 전체 필살기) — the floor under the whole line splits open into a deep-sea
// whirlpool: a navy abyss ringed with foam, spiral arms of brine turning faster and faster. Five tentacles burst up from the far rim one after
// another (0.5 → 1.8 s, ever faster) and lash down into it with a splash; at 2.15 s the whole pool heaves — a column of brine spouts up from
// the middle and comes crashing down, a foam wave sweeps out across the floor and spray rains on everything. (0, 0) is the middle of the line's feet;
// the line is 240 px wide. part: back (abyss, arms, far rim, tentacles, the spout — under the units) | front (near rim, splashes, the wave's near half, spray) | all. o.d chunky.
import { Rng, fit, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { DEEP, AQUA, SALT, spine, tentacle, drops, floorRing } from "./_brine.js";
import { band, blob, star, LINE } from "../holy/_chibi.js";
import { capsule } from "../arcane/_chibi_timemage.js";

export const meta = {
  name: "Abyss vortex",
  desc: "A deep-sea whirlpool opens under the line; five tentacles lash down ever faster, then a spout of brine crashes down and a foam wave sweeps out.",
  tags: ["monster", "boss", "attack", "area", "ultimate", "water", "tentacle", "one-shot"],
  size: [360, 236], origin: [180, 184], duration: 2.9, loop: false, fps: 30, bg: "ground",
  options: { palette: AQUA, seed: 74, part: "all", d: false },
};

/** The six hits, sheet time: five tentacles ever faster, then the spout. */
export const HITS = [0.5, 0.95, 1.31, 1.59, 1.81, 2.15];
export const FINAL = 2.15;
const RX = 136, SY = 0.27, XS = [-96, 88, -44, 50, 0];

export function create(o) {
  const A = fit(o.palette, 8), D = fit(DEEP, 8), S = fit(SALT, 8), R = new Rng(o.seed), d = !!o.d, BACK = o.part !== "front", FRONT = o.part !== "back";
  const half = BACK && FRONT ? null : BACK ? "back" : "front";
  const splash = XS.map(() => Array.from({ length: d ? 3 : 10 }, () => ({ a: -Math.PI / 2 + R.range(-1.2, 1.2), v: R.range(40, 80), r: R.range(1.4, 2.2) })));
  const rain = Array.from({ length: d ? 6 : 22 }, () => ({ a: -Math.PI / 2 + R.range(-1.3, 1.3), v: R.range(70, 130), r: R.range(1.6, 2.4) }));
  const arms = d ? 4 : 6;
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      const open = ease.outCubic(clamp(t / 0.45)), end = 1 - smooth(2.5, 2.9, t), fin = t >= FINAL ? 1 - clamp((t - FINAL) / 0.35) : 0;
      const rx = RX * open * (1 - ease.inCubic(clamp((t - 2.42) / 0.46))), rot = 1.2 * t + 1.1 * t * t + (t > FINAL ? 6 * (t - FINAL) : 0);
      // the abyss and its spiral arms (all on the floor, under the units)
      if (BACK && rx > 2) {
        if (d) {
          band(p, 0, 0, rx * 0.55, SY, rx * 0.5, D[2], D[1], null);
          for (let j = 0; j < arms; j++) for (let r = 14; r < rx * 0.95; r += 9) { const a = rot + (j / arms) * TAU + r * 0.03; blob(p, Math.cos(a) * r, Math.sin(a) * r * SY, 1.5 + r / rx, r > rx * 0.6 ? A[4] : D[4], 0, LINE); }
        } else {
          p.shade(-rx - 1, -rx * SY - 1, rx + 1, rx * SY + 1, (px, py) => {
            const q = Math.hypot(px / rx, py / (rx * SY)); if (q > 1) return;
            const a = Math.atan2(py / SY, px), sw = Math.sin((a - rot) * arms + q * 9);
            return q < 0.25 ? D[0] : sw > 0.55 ? (q > 0.8 ? A[2] : q > 0.45 ? D[4] : D[3]) : q < 0.55 ? D[1] : D[2];
          });
          p.glow(0, 0, rx * 0.5, A[2], 0.25 * end);
        }
        if (!d) floorRing(p, 0, 0, rx, SY, A[5], end, "back", 2);
        else band(p, 0, 0, rx, SY, 4, A[5], A[6], (a) => Math.sin(a) <= 0);
      }
      if (FRONT && rx > 2) { if (d) band(p, 0, 0, rx, SY, 4, A[5], A[6], (a) => Math.sin(a) > 0); else { floorRing(p, 0, 0, rx, SY, A[5], end, "front", 2); floorRing(p, 0, 0, rx + 3, SY, A[6], end * 0.6, "front"); } }
      // five tentacles: up from the far rim, lash down at their hit, sink back
      XS.forEach((x, i) => {
        const H = HITS[i], u = clamp((t - (H - 0.3)) / 0.3), back = clamp((t - H - 0.12) / 0.3);
        if (u <= 0 || back >= 1) return;
        const sgn = x > 0 ? -1 : x < 0 ? 1 : (i % 2 ? -1 : 1), by = -Math.sqrt(Math.max(0, 1 - (x / RX) ** 2)) * RX * SY;
        if (BACK) {
          const lash = ease.inCubic(clamp((u - 0.5) / 0.5)), L = (34 + 40 * ease.outCubic(u) + 34 * lash) * (1 - 0.7 * back);
          const pts = spine(x, by + 2, -Math.PI / 2 - 0.1 * sgn, L, sgn * (0.003 + 0.022 * lash), 5);
          tentacle(p, pts, d ? 7 : 8, D, A, 1 - back, d, sgn);
        }
        if (FRONT && t >= H) {
          const v = t - H, lx = x * 0.55, k = 1 - clamp((v - 0.25) / 0.2);
          drops(p, lx, 2, splash[i], Math.min(v, 0.45), A, k, d, 180);
          if (v < 0.12) { if (d) star(p, lx, -2, 9 * (1 - v / 0.12) + 3, A[5], 0.785); else { p.glow(lx, -2, 16, A[4], 0.6 * (1 - v / 0.12)); p.disc(lx, -2, 3, WHITE, 1 - v / 0.12); } }
        }
      });
      // the finale: a spout of brine from the middle, a foam wave sweeping out, spray raining down
      if (t >= FINAL - 0.12) {
        const v = t - FINAL, rise = ease.outCubic(clamp((v + 0.12) / 0.2)), fall = ease.inQuad(clamp((v - 0.18) / 0.3));
        const top = -112 * rise * (1 - fall), w = 18 * (1 - 0.5 * fall);
        if (BACK && rise > 0 && fall < 1) {
          if (d) { capsule(p, 0, -2, 0, top + w * 0.6, w * 0.6, A[4], false, LINE); blob(p, 0, top + w * 0.6, w * 0.9, A[5], WHITE, LINE); }
          else {
            p.shade(-w - 2, top - 4, w + 2, 2, (px, py) => { const u = (py - top) / Math.max(1, -top), hw = w * (0.5 + 0.5 * u) + Math.sin(py * 0.4 + t * 30) * 1.2;
              if (Math.abs(px) > hw) return; return Math.abs(px) > hw - 1.5 ? A[3] : (px + py * 0.3) % 6 < 2 ? A[6] : A[4]; });
            p.glow(0, top * 0.5, 40, A[4], 0.5 * (1 - fall));
          }
        }
        const wv = clamp(v / 0.5);
        if (v >= 0 && wv < 1) {
          const r = 30 + 150 * ease.outCubic(wv), k = 1 - wv;
          if (d) band(p, 0, 0, r, SY, 4 * k + 1, A[6], WHITE, half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);
          else { floorRing(p, 0, 0, r, SY, WHITE, k, half, 2); floorRing(p, 0, 0, r * 0.92, SY, A[5], k * 0.8, half, 2); }
        }
        if (FRONT && v >= 0.12) drops(p, 0, -90, rain, Math.min(v - 0.12, 0.6), A, 1 - clamp((v - 0.45) / 0.3), d, 260);
      }
    },
  };
}
