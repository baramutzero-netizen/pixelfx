// 용사 학원 — 순서 카드 위의 가느다란 보라 선. NEXT 표시 옆(원점 = 오른쪽 끝)에서 왼쪽으로 뻗어 열 번째 카드 위에서 끝난다.
// 1px 심 + 아래 1px 짙은 그림자(밝은 하늘 위에서도 읽히게) · 오른쪽에서 왼쪽으로 흐르는 빛 한 줄기(차례가 흘러가는 쪽) · 끝은 작은 마름모.
import { hex, TAU } from "../../core/index.js";

export const meta = {
  name: "Turn line",
  desc: "A thin violet line running left from the NEXT label over the turn cards, with a glint that flows along it and a small diamond tip.",
  tags: ["ui", "battle", "turn", "line", "loop"],
  size: [196, 11],
  origin: [192, 5],
  duration: 1.6,
  loop: true,
  fps: 10,
  bg: "dark",
  options: { length: 186, palette: ["#2a1648", "#6a3fc0", "#9a6cf0", "#cdb2ff", "#f6eeff"] },
};

export function draw(p, t, o) {
  const C = o.palette.map(hex), L = o.length, ph = (t / meta.duration) % 1;
  for (let x = 0; x <= L; x++) {                       // 심과 그림자
    p.px(-x, 1, C[0], 0.75);
    p.px(-x, 0, x % 12 === 0 ? C[2] : C[1]);           // 12px 마다 밝은 점 (눈금처럼)
  }
  p.px(1, 0, C[2]); p.px(2, 0, C[1]);                  // 오른쪽 끝: 잦아드는 두 점
  // 왼쪽 끝 마름모
  const ex = -L - 3;
  for (let d = -2; d <= 2; d++) for (let e = -(2 - Math.abs(d)); e <= 2 - Math.abs(d); e++) p.px(ex + d, e, Math.abs(d) + Math.abs(e) === 2 ? C[1] : C[3]);
  p.px(ex, 3, C[0], 0.75); p.px(ex - 1, 2, C[0], 0.75); p.px(ex + 1, 2, C[0], 0.75);
  // 흐르는 빛: 머리는 밝고 꼬리는 길게 잦아든다 (끝에 닿으면 마름모가 반짝인다)
  const head = ph * (L + 14);
  for (let k = 0; k < 14; k++) {
    const x = head - k; if (x < 0 || x > L) continue;
    p.px(-Math.round(x), 0, k < 2 ? C[4] : k < 6 ? C[3] : C[2], k < 6 ? 1 : 1 - (k - 6) / 9);
  }
  if (head <= L) p.glow(-Math.round(head), 0, 3, C[3], 0.5);
  const hit = Math.max(0, 1 - Math.abs(ph - 0.95) / 0.06);
  if (hit > 0) { p.px(ex, 0, C[4]); p.glow(ex, 0, 4, C[3], 0.7 * hit); }
}
