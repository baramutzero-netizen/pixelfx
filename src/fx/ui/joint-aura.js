// 용사 학원 — 합동 영감 오라: 합동 카드에 영감을 준 학생 발밑에 고리가 돌고, 몸을 따라 빛 줄기가 타오르며,
// 학생 수만큼 보석이 허리 높이를 돈다. tier 2 보라 · 3 황금 · 4 무지개. 발이 원점, 뒤(drawBack) · 앞(draw) 두 겹.
import { cycle, hex, TAU, WHITE } from "../../core/index.js";
import { RAINBOW } from "./_inspire.js";

export const meta = {
  name: "Joint inspiration aura",
  desc: "A joint-card aura: a dashed ring turns at the feet, flame wisps climb the body and one gem per student orbits the waist; purple, gold or rainbow.",
  tags: ["ui", "card", "aura", "buff", "status", "loop"],
  size: [52, 64],
  origin: [26, 54],
  duration: 1.6,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { tier: 3, seed: 5 },
};

const D = meta.duration;
// 어두움 → 밝음 (6단). 무지개는 줄기 · 고리마다 RAINBOW 색을 돌려 쓴다
const TIERS = {
  2: ["#1c0b36", "#3f1a78", "#6b2cc0", "#a160f0", "#d6a8ff", "#f6eaff"],
  3: ["#2e1a04", "#7a4a0a", "#c48412", "#f5c030", "#ffe98a", "#fffbe0"],
  4: ["#1a1030", "#3a2a64", "#8a6ad0", "#c8b0ff", "#f0e6ff", "#ffffff"],
};
const RX = 15, RY = 5;                       // 발밑 고리
const GY = -17, GRX = 13, GRY = 4.5;         // 보석 궤도 (허리)
const N_DASH = 10;

const ramp = (o) => (TIERS[o.tier] || TIERS[3]).map(hex);
const rb = (i) => RAINBOW[((i % RAINBOW.length) + RAINBOW.length) % RAINBOW.length];

function ring(p, C, t, o, back) {
  const rain = o.tier === 4, turn = (t / D) * (TAU / N_DASH) * 2;
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU, s = Math.sin(a);
    if (back !== s < 0) continue;
    const x = Math.cos(a) * RX, y = s * RY;
    // 점선 — 돌아가는 밝은 마디 열 개
    const ph = ((((a - turn) / TAU) * N_DASH) % 1 + 1) % 1, lit = ph < 0.45;
    const hue = rain ? rb(Math.floor(((a - turn) / TAU) * N_DASH + 100)) : C[4];
    p.px(x, y, lit ? (ph < 0.12 ? WHITE : hue) : C[2]);
  }
  p.glow(0, 0, 16, rain ? rb(Math.floor((t / D) * 7)) : C[3], back ? 0.18 : 0.1);
}

function wisps(p, C, t, o, back) {
  const rain = o.tier === 4;
  cycle(t, D, 22, o.seed, (r) => r.range(0.55, 0.9), (age, life, r, i) => {
    const u = age / life, a = r.range(0, TAU), s = Math.sin(a);
    if (back !== s < 0) return;
    const h = r.range(26, 40), x0 = Math.cos(a) * (RX - 2), y0 = s * RY;
    const y = y0 - h * (1 - Math.pow(1 - u, 1.6)), x = x0 * (1 - u * 0.45) + Math.sin(u * 7 + i) * 0.8;
    const len = Math.round(r.range(3, 6) * (1 - u * 0.5)), col = rain ? rb(i) : u < 0.4 ? C[4] : C[3];
    const k = Math.min(1, (1 - u) * 2.2) * Math.min(1, u * 8);
    for (let d = 0; d < len; d++) p.dot(x, y + d, d === 0 ? (u < 0.5 ? WHITE : col) : d < len - 1 ? col : C[2], k);
    p.light(x, y, rain ? rb(i) : C[3], 0.25 * k);
  });
}

function gems(p, C, t, o, back) {
  const n = Math.max(2, Math.min(4, o.tier | 0)), rot = (t / D) * (TAU / n);
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU, s = Math.sin(a);
    if (back !== s < 0) continue;
    const x = Math.round(Math.cos(a) * GRX), y = Math.round(GY + s * GRY + Math.sin((t / D) * TAU * 2 + i) * 0.6);
    const c = o.tier === 4 ? rb(i * 2) : C[4], dim = back ? 1 : 0;
    // 마름모 보석 — 먹선, 몸색, 왼쪽 위 반짝
    p.px(x, y - 2, C[0]); p.px(x - 2, y, C[0]); p.px(x + 2, y, C[0]); p.px(x, y + 2, C[0]);
    p.px(x - 1, y - 1, C[0]); p.px(x + 1, y - 1, C[0]); p.px(x - 1, y + 1, C[0]); p.px(x + 1, y + 1, C[0]);
    p.px(x, y, dim ? C[3] : c); p.px(x, y - 1, dim ? C[3] : WHITE); p.px(x - 1, y, dim ? C[2] : c); p.px(x + 1, y, dim ? C[2] : C[3]); p.px(x, y + 1, C[2]);
    p.glow(x, y, 5, c, back ? 0.15 : 0.35);
  }
}

// 고리가 발밑에서 떠올라 좁아지며 사라진다 — 한 바퀴에 두 번
function rises(p, C, t, o, back) {
  for (let j = 0; j < 2; j++) {
    const u = (((t / D) * 2 + j * 0.5) % 1 + 1) % 1, e = 1 - Math.pow(1 - u, 2);
    const y0 = -e * 34, rx = RX * (1 - 0.45 * e), ry = RY * (1 - 0.4 * e), k = Math.min(1, u * 6) * (1 - u);
    if (k < 0.15) continue;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU, s = Math.sin(a);
      if (back !== s < 0) continue;
      const c = o.tier === 4 ? rb(Math.floor((i / 48) * 7 + u * 7)) : k > 0.6 ? C[4] : C[3];
      p.dot(Math.cos(a) * rx, y0 + s * ry, c, k > 0.5 ? 1 : 0.6);
    }
    p.glow(0, y0, rx, o.tier === 4 ? rb(j * 3) : C[3], 0.12 * k);
  }
}

export function drawBack(p, t, o) {
  const C = ramp(o);
  ring(p, C, t, o, true);
  rises(p, C, t, o, true);
  wisps(p, C, t, o, true);
  gems(p, C, t, o, true);
  // 몸 뒤로 은은한 기둥
  const k = 0.14 + 0.05 * Math.sin((t / D) * TAU);
  p.glow(0, -16, 20, o.tier === 4 ? rb(Math.floor((t / D) * 7)) : C[3], k);
}

export function draw(p, t, o) {
  const C = ramp(o);
  ring(p, C, t, o, false);
  rises(p, C, t, o, false);
  wisps(p, C, t, o, false);
  gems(p, C, t, o, false);
}
