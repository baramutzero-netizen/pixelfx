// 용사 학원 — 경과 보고 무대 오른쪽 위의 오전 · 오후 표시: 청동 테 원판 안의 일출(am) · 일몰(pm).
// am: 청록 → 살구빛 하늘, 수평선 위로 반쯤 솟은 해가 숨 쉬듯 오르내리고 햇살이 번갈아 길어진다. 물 위에 반짝임.
// pm: 보라 → 주황 하늘, 해가 거의 잠기고 긴 주황 반사가 흔들린다. 첫 별이 깜빡인다.
// progress(0..1)를 주면 하루가 흐른다: 새벽 → 한낮 → 노을 → 첫 별. 움직임(햇살 · 물결 · 별)은 두 박자뿐이라 2컷 시트로 구울 수 있다.
import { sparkle, hex, mix, WHITE } from "../../core/index.js";

export const meta = {
  name: "Day phase badge",
  desc: "A bronze-rimmed badge of the sun over the sea. progress 0..1 walks one day: dawn, blue noon, sunset, first star. Without it, phase am or pm loops.",
  tags: ["ui", "report", "sun", "sunrise", "sunset", "badge", "loop"],
  size: [40, 40],
  origin: [20, 20],
  duration: 2.4,
  loop: true,
  fps: 12,
  bg: "dark",
  options: { phase: "am", progress: null, seed: 3 },
};

const INK = hex("#2a1c14");
const RING = ["#7a4d1e", "#b9822f", "#e2b565", "#f6dc9a"].map(hex);   // 그늘 → 빛
// 하루의 세 색: 새벽 · 한낮 · 노을. 하늘은 위 → 수평선, 물은 깊은 곳 → 얕은 곳, 해는 테 → 속.
const KEY = [
  { sky: ["#1c4660", "#27667a", "#3f8f92", "#86bfa2", "#f0c98a", "#ffe9b4"], sea: ["#174a60", "#226a7a", "#3a8f96"], sun: ["#f39a2e", "#ffd45a", "#fff6cf"], ray: "#fff3c2", glint: "#fff0b8" },
  { sky: ["#2565a8", "#3582c6", "#4f9fd8", "#74bbe6", "#a2d8f0", "#d6f1f8"], sea: ["#1b5488", "#2873aa", "#4a9aca"], sun: ["#f7bd3c", "#ffe670", "#fffbe2"], ray: "#fffbe2", glint: "#eafaff" },
  { sky: ["#2c2150", "#56306a", "#93406a", "#cf5544", "#f08a3c", "#ffc35c"], sea: ["#1f1840", "#33235a", "#5a3068"], sun: ["#d9462a", "#ff9838", "#ffdc84"], ray: "#ffc873", glint: "#ff9d4a" },
].map((k) => ({ sky: k.sky.map(hex), sea: k.sea.map(hex), sun: k.sun.map(hex), ray: hex(k.ray), glint: hex(k.glint) }));
const HORIZON = 3, R_IN = 14.6;
const smooth = (v) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
const inDisc = (x, y) => Math.hypot(x, y) <= R_IN - 0.6;

/** 하루의 d(0 새벽 .. 1 해넘이) 지점 색. */
function colors(d) {
  const [a, b, k] = d < 0.5 ? [KEY[0], KEY[1], smooth(d / 0.34)] : [KEY[1], KEY[2], smooth((d - 0.62) / 0.34)];
  const m = (x, y) => mix(x, y, k);
  return { sky: a.sky.map((c, i) => m(c, b.sky[i])), sea: a.sea.map((c, i) => m(c, b.sea[i])), sun: a.sun.map((c, i) => m(c, b.sun[i])), ray: m(a.ray, b.ray), glint: m(a.glint, b.glint) };
}

export function draw(p, t, o) {
  const f = Math.floor((t / meta.duration) * 4) % 2;            // 두 박자
  const d = o.progress == null ? (o.phase === "pm" ? 0.93 : 0.13) : Math.max(0, Math.min(1, o.progress));
  const h = Math.sin(Math.PI * d);                              // 해 높이 0..1
  const { sky, sea, sun, ray, glint } = colors(d);
  const sx = Math.round(-8 + 16 * d), sy = Math.round(HORIZON + 2.6 - 12.6 * h), sr = h > 0.6 ? 5 : 6;

  p.shade(-19, -19, 19, 19, (x, y, out) => {
    const r = Math.hypot(x, y);
    if (r > 19) return;
    out.a = 1;
    if (r > 18) { out.c = INK; return; }
    if (r > 15.6) {                                             // 청동 테 — 왼쪽 위에서 빛
      const lit = (-x - y) / r;
      out.c = lit > 0.75 ? RING[3] : lit > 0.15 ? RING[2] : lit > -0.6 ? RING[1] : RING[0];
      return;
    }
    if (r > R_IN) { out.c = INK; return; }
    if (y < HORIZON) {                                          // 하늘 — 굵은 띠 (수평선 쪽이 밝다)
      const ds = Math.hypot(x - sx, y - sy);
      if (ds <= sr) { out.c = ds < sr - 3.2 ? sun[2] : ds < sr - 1 ? sun[1] : sun[0]; return; }
      const u = (y + R_IN) / (HORIZON + R_IN);                  // 0 위 → 1 수평선
      let i = u < 0.3 ? 0 : u < 0.52 ? 1 : u < 0.7 ? 2 : u < 0.84 ? 3 : u < 0.94 ? 4 : 5;
      if (ds < sr + 2.2 && i < 5) i++;                          // 해 둘레가 한 단 밝다
      out.c = sky[i];
      return;
    }
    if (y < HORIZON + 1) { out.c = sky[5]; return; }            // 수평선 — 밝은 한 줄
    const band = y - HORIZON;                                   // 물 — 아래로 갈수록 어둡다
    out.c = band < 3 ? sea[2] : band < 7 ? sea[1] : sea[0];
  });

  // 햇살 — 세로 · 가로 · 대각, 낮게 뜬 해는 2:1 기울기 둘을 더한다. 긴 것과 짧은 것이 번갈아 바뀐다 (수평선 위에서만)
  const dirs = [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [0, 1]];
  if (h < 0.6) dirs.push([2, -1], [-2, -1]);
  dirs.forEach(([vx, vy], i) => {
    const n = Math.hypot(vx, vy), long = ((i + 1) >> 1) % 2 === f;
    const k0 = Math.ceil((sr + 2) / n), k1 = Math.floor((sr + (long ? 6 : 3.5)) / n);
    for (let k = k0; k <= k1; k++) {
      const y = sy + vy * k;
      for (let j = 0; j < (Math.abs(vx) === 2 ? 2 : 1); j++) {
        const x = sx + vx * k + Math.sign(vx) * j;
        if (y < HORIZON && inDisc(x, y)) p.px(x, y, ray);
      }
    }
  });

  // 한낮 구름 — 아래가 물든 두 조각이 한 칸씩 흐른다. 해와 그 둘레는 피한다
  if (h > 0.5) {
    const cx = f ? 1 : 0;
    [[-12 + cx, -3, 5], [7 - cx, -1, 5]].forEach(([x, y, w]) => {
      for (let k = 0; k < w; k++) {
        if (inDisc(x + k, y) && Math.hypot(x + k - sx, y - sy) > sr + 1.5) p.px(x + k, y, WHITE);
        if (k > 0 && k < w - 1 && inDisc(x + k, y + 1) && Math.hypot(x + k - sx, y + 1 - sy) > sr + 1.5) p.px(x + k, y + 1, sky[4]);
      }
    });
  }

  // 물 위 반사 — 해 아래 짧은 줄들이 좌우로 흔들린다 (해가 낮을수록 길고 굵다)
  const rows = h < 0.5 ? [[1, 7], [3, 6], [5, 4], [7, 4], [9, 2]] : [[2, 5], [4, 3], [6, 3], [8, 1]];
  rows.forEach(([dy, w], i) => {
    const y = HORIZON + dy, off = ((i + f) % 2 ? 1 : -1) * (i ? 1 : 0), x0 = sx + Math.round(-w / 2) + off;
    for (let x = x0; x < x0 + w; x++) if (inDisc(x, y)) p.px(x, y, i === 0 ? (d > 0.75 ? sun[1] : WHITE) : glint);
  });
  // 옆 물결 — 어두운 물에 밝은 점선
  [[-9, 5, 3], [7, 7, 3], [-6, 9, 2]].forEach(([x, dy, w], i) => {
    const y = HORIZON + dy, xx = x + ((i + f) % 2);
    for (let k = 0; k < w; k++) if (inDisc(xx + k, y)) p.px(xx + k, y, sea[2]);
  });

  if (d > 0.84) {                                               // 첫 별 — 해가 기울면 왼쪽 위에서 깜빡
    const on = smooth((d - 0.84) / 0.08);
    sparkle(p, -7, -8, (f ? 2.6 : 1.4) * on, WHITE, sky[5], 0.3);
    if (on > 0.6) p.px(-1, -11, f ? sky[3] : WHITE);
  }
  p.glow(sx, Math.min(sy, HORIZON - 1), 6, sun[1], 0.26);        // 해 둘레의 옅은 빛
}
