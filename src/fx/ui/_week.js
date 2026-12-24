// 용사 학원 — 일과 족보 테 (week-rank-in · week-rank-loop 이 같이 쓴다). 월 ~ 금 다섯 칸(리본 + 카드)을 통째로 감싸는 직사각형 띠.
import { fit, fract, sparkle, hex, WHITE } from "../../core/index.js";

export const W = 264, H = 59;                       // 띠 가운데 줄의 반폭 · 반높이 (1배 — 띠 안쪽 가장자리가 요일 리본 위 · 양옆 · 카드 아래에 1줄 띄워 딱 붙는다 · 1121 사용자 '타이트하게 래핑')
export const PER = 4 * W + 4 * H;
export const BAND = 2;                               // 띠 반굵기 (가운데 ±2 = 5줄: 잉크 · 그늘 · 색 · 밝음 · 잉크)
export const DAYX = [-210, -105, -1, 104, 208];       // 다섯 날 가운데 (두루마리 칸 간격 104.6)
export const RIB = {w: 74, h: 8};                    // 아래 가운데 이름 띠 반폭 · 반높이 (HTML 글 '족보 : 효과' 가 그 위에 · 1121 넓힘)
export const RAINBOW = ([["#1f3a1a", "#3b6b33", "#5f9a4f", "#9fd27f", "#e0f8c8"], ["#3a120e", "#a3302a", "#d0503c", "#f08a6a", "#ffd8c8"],
  ["#14243a", "#2f5f8f", "#4f86c0", "#8ec0ec", "#dcefff"], ["#123038", "#2f8a9a", "#4fbfcf", "#9fe6ef", "#e0fbff"], ["#3a2a10", "#8a5e1c", "#c3922c", "#e6c262", "#fff1a8"]]).map((r) => r.map(hex));

// 둘레 위 한 점 (왼쪽 위에서 시계 방향으로 s) · 바깥쪽 법선
export function ring(s) {
  let d = ((s % PER) + PER) % PER;
  if (d < 2 * W) return [-W + d, -H, 0, -1];
  d -= 2 * W;
  if (d < 2 * H) return [W, -H + d, 1, 0];
  d -= 2 * H;
  if (d < 2 * W) return [W - d, H, 0, 1];
  d -= 2 * W;
  return [-W, H - d, -1, 0];
}
// 왼쪽 가운데에서 위(-1) · 아래(+1)로 돌아 오른쪽 가운데까지 s → [x, y, 바깥 법선]
export function route(s, dir) {
  if (s < H) return [-W, dir * s, -1, 0];
  s -= H;
  if (s < 2 * W) return [-W + s, dir * H, 0, dir];
  s -= 2 * W;
  return [W, dir * (H - Math.min(s, H)), 1, 0];
}
// 색 — C 는 다섯 단 (0 잉크 · 1 그늘 · 2 색 · 3 밝음 · 4 가장 밝음). 무지개면 위치마다 다섯 색이 돈다
export function ramp(o, C, s, ph) { return o.rainbow ? RAINBOW[Math.floor(fract(s / PER * 2.5 + ph) * 5) % 5] : C; }
// 띠 한 칸 색 (j: +BAND+1 바깥 잉크 · +BAND 밝음 · … · -BAND 그늘 · -(BAND+1) 안쪽 잉크) — lit 0..1 이면 밝은 마디
export function bandCol(R, j, lit = 0) {
  if (Math.abs(j) === BAND + 1) return R[0];
  if (j === BAND) return lit > 0.5 ? R[4] : R[3];
  if (j === -BAND) return R[1];
  return lit > 0.7 ? R[4] : lit > 0.2 ? R[3] : R[2];
}
// 띠를 한 덩어리로 칠한다 — 모서리에서 잉크 줄이 띠를 가로막지 않게 (1121 사용자 '모서리들이 검은선이 막지않도록')
// 칸마다 바깥 가장자리에서 들어온 깊이(가로 · 세로 중 작은 쪽)로 j 를 정하고, 둘레 위 자리 s 는 가까운 변에 맞춘다
export function eachBand(cb) {
  const O = BAND + 1, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  for (let y = -H - O; y <= H + O; y++) for (let x = -W - O; x <= W + O; x++) {
    const dh = H + O - Math.abs(y), dv = W + O - Math.abs(x), d = Math.min(dh, dv);
    if (d > 2 * O) continue;
    const s = dh <= dv ? (y < 0 ? cl(x + W, 0, 2 * W) : 2 * W + 2 * H + cl(W - x, 0, 2 * W))
                       : (x > 0 ? 2 * W + cl(y + H, 0, 2 * H) : 4 * W + 2 * H + cl(H - y, 0, 2 * H));
    cb(x, y, O - d, s);
  }
}
// 띠 위 칸인가
export function inBand(x, y) {
  const O = BAND + 1, dh = H + O - Math.abs(y), dv = W + O - Math.abs(x);
  return dh >= 0 && dv >= 0 && Math.min(dh, dv) <= 2 * O;
}
// 띠 한 바퀴 — 밝은 마디가 시계 방향으로 흐른다 (march false 면 멈춘 띠)
export function frame(p, o, C, ph, k = 1, march = true) {
  eachBand((x, y, j, s) => {
    let lit = 0;
    if (march) { const f = fract(s / PER * 6 - ph); lit = f < 0.07 ? 1 - f / 0.07 : 0; }
    p.dot(x, y, bandCol(ramp(o, C, s, ph), j, lit), k);
  });
}
// 네 모서리 꺾쇠 (L 길이 · 굵기 5) — 한 덩어리로 칠하고 바깥 둘레만 잉크 (팔 둘이 겹치는 모서리에 잉크 줄이 안 생긴다)
export function brackets(p, o, C, L, ph, k = 1) {
  const Li = Math.round(L);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], q) => {
    const R = ramp(o, C, q * PER / 4, ph), cx = sx * (W + BAND + 3), cy = sy * (H + BAND + 3);
    const inS = (a, b) => a >= 0 && b >= 0 && ((a <= Li && b <= 4) || (b <= Li && a <= 4));   // a: 가로 안쪽 · b: 세로 안쪽
    const onB = (a, b) => inBand(cx - sx * a, cy - sy * b);
    for (let b = 0; b <= Li; b++) for (let a = 0; a <= Li; a++) {
      if (!inS(a, b) || onB(a, b)) continue;                                  // 띠 위는 띠가 그대로 — 꺾쇠는 띠 바깥으로 솟은 몫만
      const out = (u, v) => !inS(u, v) && !onB(u, v);                         // 띠와 맞닿은 쪽은 잉크 줄을 긋지 않는다
      const edge = out(a - 1, b) || out(a + 1, b) || out(a, b - 1) || out(a, b + 1);
      const w = Math.min(a <= 4 ? a : 9, b <= 4 ? b : 9);
      p.dot(cx - sx * a, cy - sy * b, edge ? R[0] : w <= 1 ? R[3] : w >= 3 ? R[1] : R[2], k);
    }
    // gem(p, R, cx - sx * 2, cy - sy * 2, 2, k);   // 1125 — 모서리 보석 뺌 (사용자)
  });
}
// 마름모 보석 (r 반지름)
export function gem(p, R, x, y, r, k = 1, hot = 0) {
  for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
    const d = Math.abs(dx) + Math.abs(dy);
    if (d > r + 1) continue;
    const c = d === r + 1 ? R[0] : hot > 0.5 ? (d === 0 ? WHITE : R[4]) : dx + dy < 0 ? R[4] : dx + dy > 0 ? R[1] : R[3];
    p.dot(x + dx, y + dy, c, k);
  }
}
// 다섯 날 보석 — 위 변에 날마다 하나 (on 0..1 이 왼쪽부터 켜진다 · hot 은 반짝)
export function dayGems(p, o, C, ph, on = 1, k = 1) {
  DAYX.forEach((x, i) => {
    if (on * 5 < i + 0.5) return;
    const R = ramp(o, C, x + W, ph), hot = fract(ph * 2 - i * 0.12) < 0.1 ? 1 : 0;
    gem(p, R, x, -H, 3, k, hot);
  });
}
// 아래 가운데 이름 띠 (글은 HTML) — 네모 판 · 양옆 꼬리 없음 (1121 사용자 '버튼 양옆에 화살표는 없애고') · 네 귀만 한 칸 깎는다
export function ribbon(p, o, C, ph, k = 1) {
  const R = ramp(o, C, PER * 0.625, ph), { w, h } = RIB, y0 = H + 5;            // 아래 변에 걸쳐 매달린다 (손패 머리 딱지 · 학생 얼굴 위로 2줄 띄움 · 1121)
  for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) {
    const ex = Math.abs(x) === w, ey = Math.abs(y) === h;
    if (ex && ey) continue;
    const edge = ex || ey || (Math.abs(x) === w - 1 && Math.abs(y) === h - 1);
    const c = edge ? R[0] : y < -h + 3 ? R[3] : y > h - 2 ? R[1] : R[2];
    p.dot(x, y0 + y, c, k);
  }
}
export function glints(p, o, C, ph, k = 1) {
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], i) => {
    const a = Math.sin((ph + i * 0.25) * Math.PI * 2);
    if (a > 0.3) sparkle(p, sx * (W + BAND + 1), sy * (H + BAND + 1), 6 * (a - 0.3) * k, WHITE, ramp(o, C, i * PER / 4, ph)[3], 0.35 * k);
  });
}
export const pal = (o) => fit(o.palette, 5);
