// 용사 학원 — 순서 카드 끼어들기(필살기 · 앙코르). 카드가 박히는 자리(원점 = 카드 가운데)에 겹쳐 트는 1초짜리 이펙트.
// 액션 게임의 타격 문법: 예비 동작(모여드는 선 · 조여드는 고리) → 스미어(아래에서 치솟는 빛기둥) → 임팩트 프레임(흰 십자 섬광) →
// 히트 스톱(섬광이 2컷 멈춘다) → 여파(충격 고리 · 방사 속도선 · 튀는 불티) → 잔여(불티가 가라앉으며 사라진다).
import { hex, mix, rand, TAU, clamp, ease, seg } from "../../core/index.js";

export const meta = {
  name: "Turn cut-in",
  desc: "A one-second card cut-in: lines gather, a smear column shoots up, a white cross flash holds for a hit-stop, then a shock ring, speed lines and sparks burst out.",
  tags: ["ui", "battle", "turn", "cut-in", "impact", "hit-stop", "one-shot"],
  size: [140, 124],
  origin: [70, 60],
  duration: 1.0,
  loop: false,
  fps: 20,
  bg: "dark",
  options: { kind: "ult", seed: 11 },
};

const WHITE = hex("#ffffff");
const PAL = {
  ult: ["#7a2a12", "#e8641c", "#ffb347", "#ffe27a", "#fff8d8"],
  enc: ["#7a1c52", "#e8409a", "#ff8fc4", "#ffd0e8", "#fff4fa"],
};
// 때 (초): 예비 0 ~ .24 · 스미어 .24 ~ .30 · 임팩트 .30 · 히트 스톱 ~ .42 · 여파 ~ .78 · 잔여 ~ 1
const T_RISE = 0.24, T_HIT = 0.3, T_STOP = 0.42, T_AFTER = 0.78;

export function draw(p, t, o) {
  const C = (PAL[o.kind] || PAL.ult).map(hex);
  if (t < T_RISE) {                                   // 예비 동작: 선이 가운데로 빨려 들고 고리가 조여든다
    const k = ease.inQuad ? ease.inQuad(t / T_RISE) : (t / T_RISE) ** 2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + rand(o.seed, i) * 0.4, r1 = 52 - 34 * k, r0 = r1 + 6 + 10 * (1 - k);
      p.line(Math.cos(a) * r0, Math.sin(a) * r0 * 0.9, Math.cos(a) * r1, Math.sin(a) * r1 * 0.9, i % 2 ? C[2] : C[3], 0.5 + 0.5 * k);
    }
    p.ring(0, 0, 46 - 30 * k, 1.5, C[3], 0.35 + 0.5 * k);
    p.glow(0, 44, 10 + 8 * k, C[2], 0.25 + 0.4 * k);   // 아래에서 힘이 모인다
    for (let x = -14; x <= 14; x += 2) p.dot(x, 50 - Math.round(3 * k * (1 - Math.abs(x) / 16)), C[4], k);
  } else if (t < T_HIT) {                             // 스미어: 아래에서 가운데까지 치솟는 빛기둥 (2컷)
    const k = clamp((t - (T_RISE - 0.06)) / (T_HIT - T_RISE + 0.06)), top = Math.round(56 - 60 * k);
    for (let y = top; y <= 56; y++) {
      const w = Math.round(3 + 9 * (1 - (y - top) / (58 - top)) * 0.6 + 4);
      for (let x = -w; x <= w; x++) p.px(x, y, Math.abs(x) < w * 0.4 ? C[4] : Math.abs(x) < w * 0.75 ? C[3] : C[2]);
    }
    p.glow(0, top, 16, C[3], 0.6);
  } else if (t < T_STOP) {                            // 임팩트 프레임 + 히트 스톱: 흰 십자 섬광이 그대로 멈춘다
    const first = t < T_HIT + 0.051, R = first ? 54 : 46, wd = first ? 7 : 5;
    for (let d = -R; d <= R; d++) {
      const w = Math.max(0, Math.round(wd * (1 - Math.abs(d) / R)));
      for (let k = -w; k <= w; k++) {
        const c = Math.abs(k) < w * 0.5 ? WHITE : C[4];
        p.px(d, k, c); p.px(k, Math.round(d * 0.92), c);
      }
    }
    for (let d = -30; d <= 30; d++) {                  // 비스듬한 가는 섬광 한 쌍
      const w = Math.abs(d) < 20 ? 1 : 0;
      for (let k = -w; k <= w; k++) { p.px(d + k, Math.round(d * 0.7), C[4]); p.px(d + k, Math.round(-d * 0.7), C[4]); }
    }
    p.disc(0, 0, first ? 20 : 15, WHITE, first ? 0.9 : 0.7);
    p.glow(0, 0, 40, C[3], first ? 1 : 0.7);
  } else {                                             // 여파 → 잔여
    const k = seg(t, T_STOP, T_AFTER), e = ease.outQuart ? ease.outQuart(k) : 1 - (1 - k) ** 4, late = seg(t, T_AFTER, 1);
    if (k < 1) {
      p.ring(0, 0, 12 + 44 * e, Math.max(1, 4 * (1 - k)), C[4], 1 - k);           // 충격 고리
      p.ring(0, 0, 8 + 30 * e, Math.max(1, 2 * (1 - k)), C[2], 0.8 * (1 - k));
      for (let i = 0; i < 14; i++) {                    // 방사 속도선: 밖으로 달아나며 짧아진다
        const a = (i / 14) * TAU + rand(o.seed, i, 7) * 0.3, r0 = 16 + 40 * e, len = (10 + 8 * rand(o.seed, i, 8)) * (1 - k);
        p.line(Math.cos(a) * r0, Math.sin(a) * r0 * 0.9, Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len) * 0.9, i % 3 ? C[3] : C[4], 1 - k * 0.6);
      }
    }
    const tt = t - T_STOP;                              // 불티: 튀어 나가 떨어지며 꺼진다
    for (let i = 0; i < 22; i++) {
      const a = rand(o.seed, i, 3) * TAU, sp = 60 + 90 * rand(o.seed, i, 4), life = 0.3 + 0.28 * rand(o.seed, i, 5);
      if (tt > life) continue;
      const x = Math.cos(a) * sp * tt * (1 - tt * 0.6), y = Math.sin(a) * sp * tt * (1 - tt * 0.6) * 0.8 + 90 * tt * tt;
      const c = tt / life < 0.4 ? C[4] : tt / life < 0.75 ? C[3] : C[1];
      p.px(Math.round(x), Math.round(y), c);
      if (i % 2 === 0 && tt / life < 0.6) p.px(Math.round(x) + 1, Math.round(y), c);
      if (i % 4 === 0 && tt / life < 0.5) { p.px(Math.round(x), Math.round(y) + 1, c); p.px(Math.round(x) + 1, Math.round(y) + 1, c); }
    }
    if (late < 1) p.glow(0, 0, 26 * (1 - e * 0.5), C[2], 0.5 * (1 - k) * (1 - late));
  }
}
