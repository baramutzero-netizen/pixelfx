// 용사 학원 — 대회 중계 상황창(반투명 글 상자)의 바탕. 9칸으로 늘여 쓴다 (가장자리 8px 고정 · 가운데가 늘어난다).
// 짙은 바탕이 왼쪽은 진하고 오른쪽으로 갈수록 옅어지다 디더로 풀린다 (이름 배너와 같은 "한쪽이 트인" 모양).
// 윗변은 살구빛 한 줄 + 갈색 한 줄, 아랫변은 먹선 + 점선. 왼쪽 위 모서리는 두 칸 깎는다. 강조 막대 · 움직이는 요소는 게임이 따로 얹는다.
import { hex } from "../../core/index.js";

export const meta = {
  name: "Live panel",
  desc: "A translucent nine-slice caption panel for live commentary: dark fill that thins out and dithers away to the right, with a pale top rule and a dotted bottom rule.",
  tags: ["ui", "panel", "nine-slice", "translucent", "commentary", "static"],
  size: [48, 32],
  origin: [0, 0],
  duration: 0.4,
  loop: true,
  fps: 5,
  bg: "dark",
  options: { fill: "#150c14", edge: "#e9cdbf", inner: "#8a5a4a", ink: "#140a0c" },
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function draw(p, t, o) {
  const [W, H] = meta.size, F = hex(o.fill), E = hex(o.edge), I = hex(o.inner), K = hex(o.ink);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x + y < 2) continue;                                             // 왼쪽 위 모서리 깎기
    const k = x < 8 ? 1 : x < 40 ? 1 - ((x - 8) / 32) * 0.42 : 0.58 * (1 - (x - 40) / 8);   // 오른쪽으로 옅어진다
    if (x >= 40 && (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 > 1 - (x - 40) / 8) continue;   // 끝 8px 는 디더로 풀린다
    let c = F, a = 0.8 * k;
    if (y === 0 || (x + y === 2)) { c = E; a = 0.95 * k; }               // 윗변 살구빛
    else if (y === 1) { c = I; a = 0.85 * k; }                           // 그 아래 갈색
    else if (y === H - 1) { c = K; a = 0.85 * k; }                       // 아랫변 먹선
    else if (y === H - 2 && x % 2 === 0) { c = I; a = 0.7 * k; }         // 점선
    p.px(x, y, c, a);
  }
}
