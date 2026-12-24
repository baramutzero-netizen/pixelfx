// 용사 학원 — 일과 족보가 유지되는 동안: 다섯 날을 감싼 띠를 따라 빛 마디가 흐르고, 날 보석이 차례로 반짝이고,
// 모서리 꺾쇠가 번쩍이고, 위로 불티가 오른다. 아래 가운데 이름 띠(글은 HTML).
import { cycle, WHITE } from "../../core/index.js";
import { W, H, BAND, frame, brackets, glints, dayGems, ribbon, pal, ramp } from "./_week.js";

export const meta = {
  name: "Week rank loop",
  desc: "A rank holds on the week: light runs round a jewelled band wrapping all five days, day gems wink in turn, corner brackets glint, sparks drift up.",
  tags: ["ui", "schedule", "rank", "frame", "loop"],
  size: [552, 164],
  origin: [276, 84],
  duration: 2,
  loop: true,
  fps: 12,
  bg: "light",
  options: { palette: ["#2a1c14", "#8a5e1c", "#c3922c", "#e6c262", "#fff1a8"], rainbow: false, power: 1, seed: 4 },
};

export function draw(p, t, o) {
  const C = pal(o), ph = t / meta.duration, pw = o.power ?? 1;
  frame(p, o, C, ph);
  dayGems(p, o, C, ph);
  brackets(p, o, C, 14, ph);
  ribbon(p, o, C, ph);
  // glints(p, o, C, ph, pw);   // 1125 — 모서리 반짝 뺌 (사용자)
  // 위 띠에서 오르는 불티 (센 족보일수록 많이)
  cycle(t, meta.duration, Math.round(22 * pw), o.seed, (g) => g.range(0.7, 1.2), (age, life, r) => {
    const k = age / life, x = r.range(-W + 8, W - 8), y = -H - BAND - 2 - age * r.range(9, 15), wob = Math.sin(age * 7 + r.range(0, 6)) * 1.2;
    const R = ramp(o, C, x + W, 0);
    p.dot(Math.round(x + wob), Math.round(y), k < 0.15 ? WHITE : k < 0.5 ? R[4] : R[3], 1 - k);
  });
}
