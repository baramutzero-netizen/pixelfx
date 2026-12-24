// 용사 학원 — 두 칸(이틀) 일과 카드 사이를 잇는 고리. 두루마리 양피지 위에 잉크와 금빛으로.
import { fit, TAU, hex } from "../../core/index.js";

export const meta = {
  name: "Trip link",
  desc: "Links two day slots: the sun rises and sets over two dotted-ink hills, stars and a campfire wake in the night between, footprints walk the road and fade.",
  tags: ["ui", "schedule", "link", "travel", "day", "loop"],
  size: [48, 32],
  origin: [24, 22],
  duration: 2.4,
  loop: true,
  fps: 12,
  bg: "light",
  options: {
    palette: ["#2a1c14", "#3a2a20", "#5e4a36", "#8a6e4e", "#b89a70"],
    sun: ["#8a5e1c", "#c3922c", "#e6c262", "#fff1a8"],
    seed: 1,
  },
};

const HALF = 21, HUMP = 12;
const hill = (x) => { const d = x < 0 ? 0 : 1, u = (x + HALF - d * HALF) / HALF; return -2 - HUMP * Math.sin(Math.PI * u); };

// 해 — 첫날 언덕(-24..0), 둘째 날 언덕(0..24)
const sunAt = (ph) => {
  const day = ph < 0.5 ? 0 : 1, u = (ph - day * 0.5) / 0.5, x = -HALF + day * HALF + u * HALF;
  return [x, hill(Math.min(x, HALF - 0.01) + (u >= 1 ? -0.01 : 0)), u];
};

export function draw(p, t, o) {
  const C = fit(o.palette, 5), G = fit(o.sun, 4), ph = (t / meta.duration) % 1;

  // 땅 — 짧게 끊긴 잉크 줄
  for (let x = -HALF - 2; x <= HALF + 2; x++) if (((x + 40) % 4) < 3) p.px(x, 0, C[2]);

  // 두 언덕 — 해가 지나갈 길 (한 칸 걸러 잉크 점 · 늘 보인다: 이틀)
  for (let x = -HALF + 2; x <= HALF - 2; x++) {
    if (Math.abs(x) < 2 || (x + 40) % 2) continue;
    p.px(x, Math.round(hill(x)), C[2]);
  }

  // 밤 — 해가 언덕 사이로 진 동안 (한가운데 · 처음 · 끝)
  const night = Math.max(0, 1 - Math.abs(ph - 0.5) / 0.1, 1 - Math.min(ph, 1 - ph) / 0.1);
  if (night > 0.2) {
    const tw = Math.floor(ph * 24) % 2;
    [[-5, -15], [4, -17], [0, -10], [-10, -8], [10, -9]].forEach(([x, y], i) => {
      if ((i + tw) % 2 || night > 0.7) p.px(x, y, C[0]);
    });
  }

  // 발자국 — 해를 따라 왼쪽에서 오른쪽으로 걷고, 뒤는 옅어진다
  for (let k = 0; k <= 10; k++) {
    const x = -HALF + k * 4, ts = ((x + HALF) / (2 * HALF)) * meta.duration;
    const age = (((t - ts) % meta.duration) + meta.duration) % meta.duration;
    if (age > 1.4) continue;
    const c = age < 0.15 ? C[0] : age < 0.6 ? C[1] : age < 1 ? C[2] : C[3];
    const y = k % 2 ? 2 : 4;
    p.px(x, y, c), p.px(x + 1, y, c), p.px(x + 1, y - 1, c);
  }

  // 한가운데 — 밤에 쉬는 모닥불 (밤에 크게)
  const fl = Math.floor(ph * 24) % 2;
  p.px(-2, -1, C[1]), p.px(2, -1, C[1]), p.px(-1, -1, C[2]), p.px(1, -1, C[2]), p.px(0, -1, C[1]);
  if (night > 0.05) {
    p.px(0, -2, G[2]), p.px(-1, -2, G[1]), p.px(1, -2, G[1]);
    p.px(fl ? -1 : 1, -3, G[2]), p.px(0, -3, G[3]);
    if (night > 0.5) p.px(0, -4 - fl, G[2]), p.px(fl ? 1 : -1, -5, G[1]);
    p.glow(0, -3, 8, hex("#ffb040"), 0.45 * night);
  } else p.px(0, -2, G[0]);

  // 해 — 언덕을 넘으며 뜨고 진다 (땅 아래는 그리지 않는다)
  const [sx, sy, u] = sunAt(ph);
  const X = Math.round(sx), Y = Math.round(sy), dip = Math.min(u, 1 - u) < 0.12 ? Math.round((0.12 - Math.min(u, 1 - u)) * 40) : 0;
  const cy = Y + dip;
  p.shade(X - 4, cy - 4, X + 5, Math.min(cy + 5, -1), (x, y) => {
    const dx = x - X - 0.5 + 0.5, dy = y - cy, d = Math.hypot(dx, dy) / 3.4;
    if (d > 1) return 0;
    return d > 0.72 ? G[0] : dx + dy < -1 ? G[3] : G[2];
  });
  if (!dip) {
    const r = ph * TAU * 2;
    for (let i = 0; i < 4; i++) { const a = r + (i * TAU) / 4; p.px(Math.round(sx + Math.cos(a) * 5.5), Math.round(sy + Math.sin(a) * 5.5), G[1]); }
  }
  p.glow(sx, cy, 10, G[2], dip ? 0.12 : 0.3);
}
