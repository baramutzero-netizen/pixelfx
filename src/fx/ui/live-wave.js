// 용사 학원 — 대회 중계 상황창에 얹는 "중계 중" 표시: 붉은 점 하나와 오르내리는 음량 막대 다섯.
import { hex, TAU } from "../../core/index.js";

export const meta = {
  name: "Live wave",
  desc: "An on-air marker: a blinking red dot beside five little level bars that bounce in a seamless loop.",
  tags: ["ui", "commentary", "on-air", "equalizer", "loop"],
  size: [24, 14],
  origin: [0, 11],
  duration: 0.8,
  loop: true,
  fps: 10,
  bg: "dark",
  options: { bars: ["#b8721a", "#ffd36a", "#fff3cf"], dot: ["#7a1410", "#e8402e", "#ffb0a0"], ink: "#140a0c" },
};

export function draw(p, t, o) {
  const ph = t / meta.duration, B = o.bars.map(hex), D = o.dot.map(hex), K = hex(o.ink);
  const on = ph < 0.6;                                                    // 붉은 점: 켜졌다 꺼졌다
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const r = Math.abs(dx) + Math.abs(dy); if (r > 3 || (Math.abs(dx) === 2 && Math.abs(dy) === 2)) continue;
    p.px(3 + dx, -5 + dy, r > 2 ? K : on ? (dx < 0 && dy < 0 ? D[2] : D[1]) : D[0]);
  }
  for (let i = 0; i < 5; i++) {                                           // 막대 다섯: 서로 다른 박자로 (한 바퀴에 꼭 맞는 정수 배)
    const h = 2 + Math.round(3.5 * (1 + Math.sin(ph * TAU * (1 + (i % 2)) + i * 1.9)) + (i === 2 ? 1 : 0)), x = 9 + i * 3;
    for (let k = 0; k <= h; k++) { p.px(x, -k, k === h ? B[2] : k > h * 0.5 ? B[1] : B[0]); p.px(x + 1, -k, k === h ? B[1] : B[0]); }
    p.px(x, 1, K, 0.6); p.px(x + 1, 1, K, 0.6);
  }
}
