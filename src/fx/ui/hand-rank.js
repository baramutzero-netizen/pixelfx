// 용사 학원 — 일과 족보가 맞춰질 때 족보 패 둘레로 한 번 도는 금빛. 두루마리 양피지 위에서 읽히도록 잉크 테 · 진한 금.
import { Particles, P, Rng, fit, sparkle, seg, smooth, ease, clamp, WHITE } from "../../core/index.js";

export const meta = {
  name: "Hand rank",
  desc: "A rank forms on the schedule: two gold sparks race round the plaque's edge from the top, meet at the bottom in a flash, the corners glint and a few sparks pop.",
  tags: ["ui", "schedule", "rank", "combo", "reward", "frame", "one-shot"],
  size: [96, 44],
  origin: [48, 21],
  duration: 0.9,
  loop: false,
  fps: 24,
  bg: "light",
  options: { palette: ["#3a2a20", "#8a5e1c", "#c3922c", "#e6c262", "#fff1a8", "#ffffff"], seed: 3 },
};

const W = 37, H = 10, RUN = 0.4, TRAIL = 0.5;
const PER = 4 * W + 4 * H;
// 둘레 위 한 점 — 위 가운데에서 s 만큼 (dir 1 시계 · -1 반시계)
function onRect(s, dir) {
  let d = ((s % PER) + PER) % PER;
  // 시계 방향: 위 가운데 → 오른쪽 위 → 오른쪽 아래 → 왼쪽 아래 → 왼쪽 위 → 위 가운데
  const pts = [[0, -H], [W, -H], [W, H], [-W, H], [-W, -H], [0, -H]];
  const lens = [W, 2 * H, 2 * W, 2 * H, W];
  for (let i = 0; i < 5; i++) {
    if (d <= lens[i] || i === 4) {
      const u = Math.min(1, d / lens[i]), [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      return [dir * x, y];
    }
    d -= lens[i];
  }
  return [0, -H];
}

export function create(o) {
  const C = fit(o.palette, 6), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, sparks: [C[4], C[3], C[2]] });
  let t = 0, popped = false;
  const corners = [[-W, -H], [W, -H], [W, H], [-W, H]];
  return {
    update(dt) {
      t += dt;
      if (!popped && t >= RUN) {
        popped = true;
        for (let i = 0; i < 12; i++) {
          const a = -Math.PI / 2 + R.range(-1.2, 1.2), sp = R.range(40, 80);
          ps.spawn(P.SPARK, R.range(-6, 6), H, Math.cos(a) * sp, Math.sin(a) * sp * 0.5, R.range(0.15, 0.3));
        }
      }
      ps.update(dt);
    },
    draw(p) {
      const half = PER / 2, head = half * ease.outQuad(clamp(t / RUN)), fade = 1 - smooth(RUN, RUN + 0.45, t);
      // 두 불꽃이 남긴 금 테 (꼬리는 옅어진다)
      for (const dir of [1, -1]) {
        for (let s = 0; s <= head; s += 0.5) {
          const behind = head - s, k = t < RUN ? 1 - behind / (half * TRAIL) : fade;
          if (k <= 0) continue;
          const [x, y] = onRect(s, dir);
          p.dot(Math.round(x), Math.round(y), behind < 3 && t < RUN ? C[4] : k > 0.5 ? C[2] : C[1], Math.min(1, k * 1.6));
        }
        if (t < RUN) {
          const [hx, hy] = onRect(head, dir);
          p.circle(Math.round(hx), Math.round(hy), 1.4, C[4]);
          p.px(Math.round(hx), Math.round(hy), WHITE);
          p.glow(hx, hy, 5, C[3], 0.3);
        }
      }
      // 아래 가운데에서 만나는 번쩍
      const m = t - RUN;
      if (m >= 0 && m < 0.08) { sparkle(p, 0, H, 6, WHITE, C[3], 0.4); p.circle(0, H, 2, C[5]); }
      // 네 모서리 반짝
      corners.forEach(([x, y], i) => {
        const k = seg(t, RUN + 0.04 + i * 0.05, RUN + 0.3 + i * 0.05);
        if (k > 0 && k < 1) sparkle(p, x, y, 3 * Math.sin(k * Math.PI), C[4], C[2], 0.35);
      });
      ps.draw(p);
    },
  };
}
