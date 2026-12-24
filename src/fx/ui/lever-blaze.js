// 용사 학원 — 레버 슬롯: 열기가 가득 차 피버를 기다리는 동안 레버(막대 · 손잡이)가 이글거린다 (반복). 게임에서 실시간으로 그린다.
// 막대 안에 녹은 맥이 위로 흐르고, 막대 양옆으로 불혀가 핥고 올라가며, 손잡이는 불꽃 테에 휩싸여 불티 · 아지랑이를 뿜는다.
// power 0..1: 켜질 때 · 꺼질 때 (게임이 0→1 로 올리고 1→0 으로 내린다). 원점 (0, 0) = 막대 밑동 가운데 (팔 높이).
import { fit, hex, mix, clamp, WHITE } from "../../core/index.js";
import { noiseFor, hotFirst, flameTongue, looped, drift, ember, BACK_LAYERS } from "../fire/_lib.js";
import { HEAT } from "./lever-column.js";

export const meta = {
  name: "Lever blaze",
  desc: "The lever ablaze while the heat is full: molten veins run up the stick, flames lick up both sides and the knob burns in a ring of fire, shedding embers and haze.",
  tags: ["ui", "heat", "fire", "lever", "slot", "loop", "live"],
  size: [44, 112],
  origin: [22, 100],
  duration: 2,
  loop: true,
  fps: 12,
  bg: "dark",
  options: { power: 1, side: "ally", palette: null, seed: 6 },
};

const D = meta.duration, N = noiseFor(D);
export const STICK_H = 68, KNOB = { x: 0, y: -71.5, r: 8.5 };

export function draw(p, t, o) {
  const F = fit(o.palette || HEAT[o.side === "foe" ? "foe" : "ally"], 9).map(hex), H = hotFirst(F), S = o.seed * 19;
  const pw = clamp(o.power ?? 1);
  if (pw <= 0.01) return;
  const ph = t / D, TAU = Math.PI * 2, NN = (rate, seed, off) => N(t, rate, seed, off);
  const breath = 0.5 + 0.5 * Math.sin(ph * TAU * 3);

  // ── 뒤 빛: 막대 · 손잡이 둘레가 달아오른다
  p.glowLine(0, 0, 0, -STICK_H, 7 + breath * 2, H[3], (0.26 + breath * 0.1) * pw);
  p.glow(KNOB.x, KNOB.y - 3, 20 + breath * 4, H[3], (0.45 + breath * 0.15) * pw);

  // ── 막대 안 녹은 맥: 밝은 덩이가 밑동에서 손잡이로 치솟는다 (막대 그림 위에 겹친다 · 가운데 3줄)
  for (let y = 0; y >= -STICK_H; y--) {
    const f = 0.5 + 0.5 * Math.sin(y * 0.45 + ph * TAU * 8), up = -y / STICK_H;
    if (pw < 0.5 && f < 1 - pw) continue;
    if (f > 0.55 - up * 0.25) p.px(0, y, f > 0.85 ? H[0] : f > 0.7 ? H[1] : H[3]);
  }

  // ── 막대 양옆 불혀: 아래에서 생겨 막대를 핥으며 오르다 사그라든다 (아래는 작고 식은 · 위는 크고 밝게)
  if (pw > 0.2) looped(t, D, 26, S + 10, (r) => ({ side: r.next() < 0.5 ? -1 : 1, y0: -r.range(2, 40), vy: -r.range(28, 46), life: r.range(0.5, 0.9), h: r.range(5, 10), w: r.range(1.3, 2.2), n: r.int(0, 999) }), (q, age) => {
    if (age > q.life) return;
    const y = q.y0 + q.vy * age, k = age / q.life;
    if (y < -STICK_H) return;
    const h = q.h * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (0.7 + 0.3 * -y / STICK_H) * pw;
    flameTongue(p, q.side * 2.5, y, h, q.w, q.side * 1.2, NN, S + q.n, H, y > -24 ? BACK_LAYERS : undefined, 0.35, 0.8);
  });

  // ── 손잡이 불꽃 테: 둘레를 따라 짧은 불혀가 돌아가며 솟는다 (위로 갈수록 크게) — 가운데에 촛불처럼 하나 세우지 않는다
  const nr = 9;
  for (let i = 0; i < nr; i++) {
    const a = (i / nr) * TAU + ph * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const x = KNOB.x + ca * (KNOB.r - 1), y = KNOB.y + sa * (KNOB.r - 1);
    const lift = clamp(0.3 - sa * 0.7);                       // 위쪽(sa<0) 일수록 크다 · 아래쪽은 없다
    if (lift < 0.15) continue;
    const h = (2 + lift * 12 + NN(5, S + 30 + i) * 2.5) * pw;
    flameTongue(p, x, y, h, 1.4 + lift * 1.1, ca * 2, NN, S + 40 + i, H, lift < 0.4 ? BACK_LAYERS : undefined, 0.4, 0.9);
  }
  // 손잡이 겉: 달아오른 테 (반투명 — 손잡이 그림이 비친다)
  if (pw > 0.4) p.ring(KNOB.x, KNOB.y, KNOB.r - 0.5, 1, breath > 0.5 ? H[2] : H[3]);
  if (pw > 0.4) p.px(KNOB.x - 3, KNOB.y - 3, WHITE);

  // ── 불티 · 아지랑이: 손잡이 위로
  looped(t, D, 10, S + 70, (r) => ({ x: r.range(-6, 6), vx: r.range(-6, 6), vy: -r.range(18, 30), life: r.range(0.5, 1.0), s: r.next() < 0.3 ? 2 : 1, ph: r.range(0, 6) }), (q, age) => {
    if (age > q.life) return;
    const [x, y] = drift(KNOB.x + q.x, KNOB.y - 5, q.vx, q.vy, age, 0, -6, 1, 0.8);
    if (y > -meta.origin[1] + 1) ember(p, x, y, (1 - age / q.life) * pw, q.s, [H[0], H[2], H[4], H[6]], q.ph + age * 20);
  });
  for (let j = 0; j < 8; j++) for (let x = -6; x <= 6; x++) {
    const y = KNOB.y - KNOB.r - 6 - j, n = N(t, 6, S + 80, x * 0.6 + y * 0.35);
    if (n > 0.4 && y > -meta.origin[1]) p.blend(x + Math.round(Math.sin(y * 0.7 + ph * TAU * 5)), y, mix(H[3], H[5], j / 8), 0.2 * pw * (1 - j / 8));
  }
}
