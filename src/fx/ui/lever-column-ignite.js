// 용사 학원 — 레버 슬롯: 열기가 가득 찬 순간 불이 기둥에서 팔을 타고 막대를 올라 손잡이에서 터진다 (한 번).
// 원점 · 팔 · 막대 자리는 ui/lever-column 과 같다 (기둥 가운데 = 팔 높이 · 막대 밑동 STICK_X · 손잡이 가운데 KNOB).
import { fit, hex, mix, clamp, seg, smooth, ease, Rng, WHITE, sparkle } from "../../core/index.js";
import { noiseFor, hotFirst, flameTongue, ember, spark } from "../fire/_lib.js";
import { STICK_X, TOP } from "./lever-column.js";

export const meta = {
  name: "Lever heat ignite",
  desc: "The moment the heat column fills: fire races out along the lever's arm, climbs the stick in licking flames and bursts at the knob in a flash of sparks.",
  tags: ["ui", "heat", "fire", "lever", "slot", "ignite"],
  size: [56, 112],
  origin: [14, 92],
  duration: 1.15,
  loop: false,
  fps: 24,
  bg: "dark",
  options: { side: "ally", palette: null, seed: 5 },
};

const HEAT = {
  ally: ["#3a0f0c", "#7a1a12", "#b8261a", "#e8501c", "#ff8a2a", "#ffbe3a", "#ffe26b", "#fff3a6", "#ffffff"],
  foe: ["#24050f", "#55081f", "#8c1034", "#c41c46", "#ec3a5e", "#ff6a84", "#ff9db0", "#ffd2da", "#ffffff"],
};
const ARM0 = 7, STICK_H = 68, KNOB = { x: STICK_X, y: -71.5 };
const T_ARM = 0.16, T_UP = 0.46, T_END = meta.duration;
const N = noiseFor(0);

export function draw(p, t, o) {
  const F = fit(o.palette || HEAT[o.side === "foe" ? "foe" : "ally"], 9).map(hex), H = hotFirst(F), S = o.seed * 17;
  const R = new Rng(S);
  const fade = 1 - smooth(0.6, T_END - 0.08, t);          // 다 타고 사그라든다 (줄 · 불혀가 작아지며 흩어진다)
  if (fade <= 0) return;
  const NN = (rate, seed, off) => N(t, rate, seed, off);

  // ── 1. 팔: 기둥 고리에서 막대 밑동까지 불머리가 달린다 · 지나간 자리는 달아오른 줄
  const ua = ease.outQuad(seg(t, 0, T_ARM)), hx = ARM0 + (STICK_X - ARM0) * ua;
  for (let x = ARM0; x <= hx; x++) {
    const k = fade * (0.55 + 0.45 * Math.sin(t * 40 + x));
    p.dot(x, -1, mix(H[4], H[1], k), fade), p.dot(x, 0, H[4], fade * 0.9);
    if (fade > 0.3 && (x + Math.floor(t * 30)) % 3 === 0) flameTongue(p, x, -2, (2 + 2 * k) * fade, 1, 0.5, NN, S + x, H, undefined, 0.3, 0.6);
  }
  if (t < T_ARM + 0.05) { p.glow(hx, -1, 6, H[1], 0.7); p.px(hx, -1, WHITE); }

  // ── 2. 막대: 밑동에서 손잡이까지 기어오르며 양옆으로 불혀가 날름 · 머리는 흰 불꽃
  const uu = ease.inOutQuad(seg(t, T_ARM, T_UP)), top = -STICK_H * uu;
  if (t >= T_ARM) {
    for (let y = 0; y >= top; y -= 1) {
      const k = fade * clamp(1 - (y - top) / -40 * 0.6);
      p.dot(STICK_X - 1, y, mix(H[4], H[2], k), fade), p.dot(STICK_X + 1, y, mix(H[5], H[3], k), fade * 0.85);
    }
    // 불혀: 막대를 따라 위로 흘러가는 자리마다 (크기 · 쪽 · 기울기 제각각) — 사그라들 때 작아진다
    for (let i = 0; i < 14; i++) {
      const r = new Rng(S + 200 + i), y = -((r.range(0, STICK_H) + t * r.range(30, 60)) % STICK_H);
      if (y < top || fade < 0.08) continue;
      const side = r.next() < 0.5 ? -1 : 1, h = r.range(2.5, 6.5) * (0.6 + 0.4 * Math.sin(t * r.range(14, 26) + i)) * fade;
      flameTongue(p, STICK_X + side * 2, y, h, r.range(0.9, 1.5), side * r.range(0.6, 1.6), NN, S + 100 + i, H, undefined, 0.35, 0.7);
    }
    if (t < T_UP + 0.04) {
      flameTongue(p, STICK_X, top, 9, 2.6, 0, NN, S + 7, H, undefined, 0.5, 1);
      p.glow(STICK_X, top, 10, H[1], 0.8);
      p.px(STICK_X, top, WHITE);
    }
    p.glowLine(STICK_X, 0, STICK_X, top, H[3], 0.22 * fade);
  }

  // ── 3. 손잡이: 닿는 순간 흰 번쩍 · 고리 · 사방 불티 · 남는 불꽃
  if (t >= T_UP) {
    const tb = t - T_UP, b = seg(tb, 0, 0.5);
    if (tb < 0.045) { p.circle(KNOB.x, KNOB.y, 6, WHITE, 0.9); p.glow(KNOB.x, KNOB.y, 15, H[1], 0.8); }   // 1 컷 흰 번쩍
    else if (tb < 0.1) { p.ring(KNOB.x, KNOB.y, 7, 1, WHITE, 0.8); p.glow(KNOB.x, KNOB.y, 12, H[2], 0.5); }
    p.ring(KNOB.x, KNOB.y, 8 + b * 16, 1.4 * (1 - b), H[2], (1 - b) * 0.9);
    sparkle(p, KNOB.x, KNOB.y, 14 * (1 - b), WHITE, H[2], 0.9 * (1 - b));
    for (let i = 0; i < 16; i++) {
      const r = new Rng(S + 300 + i), a = r.range(0, Math.PI * 2), sp = r.range(40, 95), life = r.range(0.3, 0.6);
      if (tb > life) continue;
      const k = 1 - tb / life, d = sp * tb * (1 - tb * 0.9), x = KNOB.x + Math.cos(a) * d, y = KNOB.y + Math.sin(a) * d + 60 * tb * tb;
      spark(p, x, y, Math.cos(a) * sp * k, Math.sin(a) * sp * k + 80 * tb, k, [WHITE, H[1], H[3], H[6]]);
    }
    flameTongue(p, KNOB.x, KNOB.y - 6, 8 * fade, 3 * fade, N(t, 3, S + 61), NN, S + 61, H, undefined, 0.45, 1);
    p.glow(KNOB.x, KNOB.y, 14, H[2], 0.5 * fade);
    for (let i = 0; i < 6; i++) {
      const r = new Rng(S + 500 + i), born = r.range(0, 0.4), life = r.range(0.35, 0.6), age = tb - born;
      if (age < 0 || age > life) continue;
      ember(p, KNOB.x + r.range(-5, 5) + age * r.range(-8, 8), KNOB.y - 6 - age * r.range(18, 30), 1 - age / life, r.next() < 0.3 ? 2 : 1, [H[0], H[2], H[4], H[6]], age * 30);
    }
  }
  R.next();
}
