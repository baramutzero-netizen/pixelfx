// 용사 학원 — 일과 족보가 맞춰지는 순간: 월요일 쪽에서 두 혜성이 위 · 아래로 갈라져 띠를 그리며 다섯 날을 휘감고 금요일 쪽에서 만나 번쩍,
// 띠가 한 번 하얗게 서고 날 보석이 월요일부터 차례로 박히고, 꺾쇠가 크게 들어와 박히며 불티가 튄다. 끝 장면은 week-rank-loop 첫 장면과 같다.
import { burst, fly, ease, clamp, seg, sparkle, WHITE } from "../../core/index.js";
import { W, H, PER, frame, eachBand, bandCol, brackets, glints, dayGems, ribbon, pal, ramp, route } from "./_week.js";

export const meta = {
  name: "Week rank in",
  desc: "A rank forms on the week: two comets split from Monday and draw a jewelled band round all five days, meet at Friday in a flash, gems set one by one and brackets slam in.",
  tags: ["ui", "schedule", "rank", "frame", "reward", "one-shot"],
  size: [552, 164],
  origin: [276, 84],
  duration: 1.1,
  loop: false,
  fps: 20,
  bg: "light",
  options: { palette: ["#2a1c14", "#8a5e1c", "#c3922c", "#e6c262", "#fff1a8"], rainbow: false, power: 1, seed: 4 },
};

const RUN = 0.42, HALF = 2 * W + 2 * H, L0 = 4 * W + 3 * H;    // L0 — 왼쪽 가운데 (둘레 자리)
const md = (v) => ((v % PER) + PER) % PER;

export function draw(p, t, o) {
  const C = pal(o), pw = o.power ?? 1;
  if (t < RUN) {
    const head = HALF * ease.inOutQuad(clamp(t / RUN));
    eachBand((x, y, j, s) => {                          // 왼쪽 가운데에서 위 · 아래로 head 만큼 그려진 띠
      const dist = Math.min(md(s - L0), md(L0 - s));
      if (dist > head) return;
      const back = head - dist;
      p.dot(x, y, bandCol(ramp(o, C, s, 0), j, back < 10 ? 1 : back < 50 ? 0.5 : 0));
    });
    for (const dir of [-1, 1]) {
      const [hx, hy] = route(head, dir), R = ramp(o, C, dir < 0 ? head : PER - head, 0);
      p.circle(Math.round(hx), Math.round(hy), 4, R[3]);
      p.circle(Math.round(hx), Math.round(hy), 2.2, R[4]);
      p.px(Math.round(hx), Math.round(hy), WHITE);
      sparkle(p, Math.round(hx), Math.round(hy), 7, WHITE, R[3], 0.4);
      for (let i = 1; i < 9; i++) {                      // 혜성 꼬리 불티
        const [tx, ty] = route(Math.max(0, head - i * 6), dir);
        p.dot(Math.round(tx + ((i * 37) % 7) - 3), Math.round(ty - dir * (3 + ((i * 13) % 5))), i < 3 ? WHITE : R[3], 1 - i / 9);
      }
    }
    return;
  }
  const m = t - RUN;
  if (m < 0.06) {                                         // 하얀 띠 · 금요일 쪽 번쩍
    eachBand((x, y) => p.dot(x, y, WHITE));
  } else frame(p, o, C, 0, 1, m > 0.45);
  if (m < 0.14) { const k = 1 - m / 0.14; sparkle(p, W, 0, 22 * k, WHITE, ramp(o, C, 0, 0)[4], 0.7); p.circle(W, 0, 7 * k + 1, WHITE); }
  dayGems(p, o, C, 0, seg(m, 0.06, 0.4));                 // 월요일부터 차례로
  const bk = ease.outBack(clamp((m - 0.04) / 0.22));
  if (m > 0.04) brackets(p, o, C, 14 + 18 * (1 - bk), 0);
  if (m > 0.2) ribbon(p, o, C, 0, Math.min(1, (m - 0.2) / 0.1));
  // if (m > 0.4) glints(p, o, C, 0, pw * seg(m, 0.4, 0.68));   // 1125 — 모서리 반짝 뺌 (사용자)
  if (m > 0.04) {                                         // 모서리에서 튀는 불티
    const a = m - 0.04;
    burst(Math.round(28 * pw), o.seed, (r, i) => {
      const q = i % 4, sx = q === 1 || q === 2 ? 1 : -1, sy = q >= 2 ? 1 : -1, life = r.range(0.25, 0.5);
      if (a > life) return;
      const ang = Math.atan2(sy, sx) + r.range(-0.8, 0.8), sp = r.range(70, 150);
      const [x, y] = fly(sx * (W + 4), sy * (H + 4), Math.cos(ang) * sp, Math.sin(ang) * sp * 0.6, a, 120, 5);
      const k = a / life, R = ramp(o, C, q * PER / 4, 0);
      p.px(Math.round(x), Math.round(y), k < 0.3 ? WHITE : k < 0.6 ? R[4] : R[3]);
    });
  }
}
