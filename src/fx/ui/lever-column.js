// 용사 학원 — 전투 레버 슬롯의 열기 기둥 (레버판 오른쪽 변에 박힌 놋쇠 · 유리 관 = 레버 받침). 게임에서 실시간으로 그린다.
// level 0..1 (이어지는 값) 만큼 아래에서 위로 녹은 열기가 차오른다. 찰수록 폭주한다:
//   낮을 때 — 결이 느리게 흐르고 거품 몇 알.
//   중간   — 결이 빨라지고 거품이 굵어지며, 열기가 닿은 높이까지 놋쇠 살이 달아오른다.
//   높을 때 — 끓는다: 수면이 튀고 방울이 뛰어오르며, 뚜껑 이음새로 불티 · 아지랑이가 샌다.
//   가득   — 폭주: 흰 맥이 위로 치솟고, 놋쇠 테 전체가 숨쉬듯 달아오르며, 팔을 따라 녹은 열기가 막대로 흘러간다.
// slosh 0..1: 막 부어졌을 때 출렁임 (게임이 차오를 때 1 을 주고 줄여 간다) — 수면이 기울어 흔들리고 바닥에서 열기가 솟는다.
// side "foe" 는 진홍 열기. 원점 (0, 0) = 기둥 가운데, 팔이 나오는 높이. 팔은 오른쪽으로 STICK_X 까지(막대 밑동).
import { fit, mix, hex, clamp, smooth, tileFbm, WHITE } from "../../core/index.js";
import { noiseFor, hotFirst, looped, drift, ember, smokePuff } from "../fire/_lib.js";

export const meta = {
  name: "Lever heat column",
  desc: "A brass-and-glass lever column: molten heat rises like water to level 0..1, boiling wilder as it fills; full, the brass glows and heat runs down the arm.",
  tags: ["ui", "gauge", "heat", "fire", "lever", "slot", "loop", "live"],
  size: [44, 104],
  origin: [14, 56],
  duration: 2,
  loop: true,
  fps: 12,
  bg: "dark",
  options: {
    level: 0.6,
    slosh: 0,
    ticks: 10,
    side: "ally",
    palette: null,
    seed: 4,
  },
};

const D = meta.duration, N = noiseFor(D);
export const STICK_X = 16;                      // 막대 밑동 (팔 끝) — 목업 CSS 와 맞춘다
export const TOP = -36, BOT = 34, GX = 4;       // 유리 안쪽: y TOP..BOT, x -GX..GX
export const HEAT = {
  ally: ["#3a0f0c", "#7a1a12", "#b8261a", "#e8501c", "#ff8a2a", "#ffbe3a", "#ffe26b", "#fff3a6", "#ffffff"],
  foe: ["#24050f", "#55081f", "#8c1034", "#c41c46", "#ec3a5e", "#ff6a84", "#ff9db0", "#ffd2da", "#ffffff"],
};
const BRASS = ["#1d1009", "#4e3214", "#8a5e28", "#c08a3e", "#e5b86a", "#ffdb96"].map(hex);
const STEEL = ["#1d1009", "#3e3a36", "#6c665e", "#a39a8c", "#d8cfbf"].map(hex);
const GLASS = ["#140b07", "#22140d", "#331f15", "#4b3324"].map(hex);
const INK = BRASS[0];

/** 달군 놋쇠: 놋쇠 단계 ri 를 열기 k(0..1) 만큼 열기 쪽으로 */
const hotBrass = (ri, k, H) => (k > 0.02 ? mix(BRASS[ri], H[Math.max(1, 7 - ri)], Math.min(1, k) * 0.7) : BRASS[ri]);

/** 놋쇠 띠: x0..x1 를 가로로, 위 빛 · 가운데 · 아래 그늘 (h 줄). hot 이면 열기 쪽으로 달군다. */
function brassBand(p, x0, x1, y, h, hot, H) {
  const rows = h === 3 ? [5, 3, 2] : h === 2 ? [4, 2] : [3];
  rows.forEach((ri, k) => p.rect(x0, y + k, x1 - x0 + 1, 1, hotBrass(ri, hot, H)));
  p.px(x0, y, INK), p.px(x1, y, INK), p.px(x0, y + h - 1, INK), p.px(x1, y + h - 1, INK);
}

export function draw(p, t, o) {
  const F = fit(o.palette || HEAT[o.side === "foe" ? "foe" : "ally"], 9).map(hex), H = hotFirst(F);
  const lv = clamp(o.level ?? 0), full = lv >= 0.999, S = o.seed * 13, sl = clamp(o.slosh ?? 0);
  const heat = smooth(0.05, 1, lv);                          // 폭주 정도 0..1 (찰수록 가파르게)
  const ph = t / D, TAU = Math.PI * 2;
  const breath = full ? 0.5 + 0.5 * Math.sin(ph * TAU * 3) : 0;
  const inner = BOT - TOP;
  // 수면 (소수까지 — 차오르는 동안 한 픽셀씩 올라간다)
  const surfF = BOT + 1 - lv * (inner + 1), surf = Math.round(surfF);

  // 수면 높이 (x 마다): 잔물결 + 끓음 + 부을 때 기울어 출렁임
  const amp = 0.35 + heat * 0.9 + sl * 1.6;
  const surfAt = (x) => surfF + N(t, 3 + Math.round(heat * 3), S + x, x * 0.7) * amp
    + Math.sin(x * 0.75 + t * 13) * sl * 1.8 + Math.sin(x * 1.9 - ph * TAU * 7) * heat * heat * 0.6;

  // ── 뒤 빛: 열기가 판 · 놋쇠에 번진다 (찰수록 넓고 진하게)
  if (lv > 0.01) {
    const cy = (Math.max(TOP, surf) + BOT) / 2;
    p.glow(0, cy, 12 + lv * 14, H[4], 0.08 + heat * 0.16 + breath * 0.08);
    p.glow(0, surf, 7 + heat * 4, H[2], 0.1 + heat * 0.2);
  }

  // ── 판에 박는 죔쇠 둘 (왼쪽 · 위아래) — 가득이면 달아오른다
  const clampHot = full ? 0.5 + breath * 0.4 : 0;
  for (const yy of [TOP + 8, BOT - 9]) {
    p.rect(-12, yy, 6, 5, INK);
    p.rect(-11, yy + 1, 4, 3, hotBrass(2, clampHot, H));
    p.rect(-11, yy + 1, 4, 1, hotBrass(4, clampHot, H));
    p.px(-10, yy + 2, INK);
    p.px(-11, yy + 3, BRASS[1]);
  }

  // ── 유리 관 몸통: 바깥 테(놋쇠 살) — 열기가 닿은 높이까지 달아오른다 (가득이면 전체가 숨쉰다)
  p.rect(-GX - 3, TOP - 1, GX * 2 + 7, inner + 3, INK);
  for (let y = TOP; y <= BOT; y++) {
    const wet = y >= surf ? 1 : 0, dk = clamp((y - surf) / 12);  // 수면 바로 밑이 가장 뜨겁다
    const k = full ? 0.55 + 0.35 * breath + 0.1 * Math.sin(y * 0.4 - ph * TAU * 6) : wet * heat * (0.35 + 0.4 * (1 - dk));
    p.px(-GX - 2, y, hotBrass(4, k, H)), p.px(-GX - 1, y, hotBrass(3, k, H));
    p.px(GX + 1, y, hotBrass(2, k * 0.85, H)), p.px(GX + 2, y, hotBrass(1, k * 0.85, H));
  }
  // 빈 유리: 둥근 관처럼 — 왼쪽은 비치고 가운데 · 오른쪽으로 짙어진다
  for (let y = TOP; y <= BOT; y++) for (let x = -GX; x <= GX; x++) {
    const g = x <= -GX + 1 ? 3 : x >= GX - 1 ? 0 : x >= GX - 3 ? 1 : 2;
    p.px(x, y, y < TOP + 2 ? GLASS[Math.max(0, g - 1)] : GLASS[g]);
  }

  // ── 녹은 열기
  if (lv > 0.003) {
    const speed = 1 + Math.round(heat * 3);                  // 찰수록 결이 빨리 치솟는다
    for (let x = -GX; x <= GX; x++) {
      const sy = Math.round(surfAt(x));
      for (let y = Math.max(sy, TOP); y <= BOT; y++) {
        const depth = (y - sy) / Math.max(1, BOT - sy);      // 0 수면 .. 1 바닥
        const n = tileFbm(x * 0.35 + 3, (y + ph * 32 * speed) * 0.18, 0, 32 * 0.18, S, 2);
        let idx = 2.1 + heat * 0.7 - depth * (2.6 - heat * 0.6) + n * (2.2 + heat * 0.6) + (x >= GX - 1 ? -1.1 : 0) + (x <= -GX + 1 ? 0.5 : 0);
        if (heat > 0.6) idx += (heat - 0.6) * 2.2 * Math.max(0, Math.sin(y * 0.42 + ph * TAU * 4 + x * 0.2));   // 위로 치솟는 흰 맥
        if (full) idx += breath * 0.45 - 0.1;
        p.px(x, y, F[Math.max(1, Math.min(8, Math.round(idx + 1.4)))]);
      }
      // 수면 띠: 밝은 테, 출렁임 꼭짓점은 흰 점
      if (sy >= TOP && sy <= BOT) {
        p.px(x, sy, H[heat > 0.5 ? 0 : 1]);
        const w = surfAt(x) - surfF;
        if (sy - 1 >= TOP && w < -0.5) p.px(x, sy - 1, H[3]);
      }
    }
    // 부을 때: 바닥 주둥이에서 열기가 솟구친다 (가운데 밝은 줄기 + 거품 무리)
    if (sl > 0.05) {
      const top = surf + 2;
      for (let y = BOT; y >= top; y--) {
        const w = Math.round(N(t, 9, S + 5, y * 0.3) * 1.2);
        const k = (y - top) / Math.max(1, BOT - top);
        if (k < 1 - sl * 1.2) continue;
        p.px(w, y, H[k > 0.6 ? 1 : 2]); if (sl > 0.4) p.px(w + 1, y, H[3]);
      }
      p.glow(0, BOT - 2, 8, H[2], 0.5 * sl);
    }
    // 거품: 바닥에서 생겨 흔들리며 오르다 수면에서 톡 — 찰수록 많고 굵고 빠르다
    const nb = 2 + Math.round(heat * 14 + sl * 8);
    looped(t, D, nb, S + 50, (r) => ({ x: r.range(-GX + 1, GX - 1), life: r.range(0.6, 1.3), s: r.next(), ph: r.range(0, 6.3) }), (q, age) => {
      const life = q.life * (1 - heat * 0.45), span = BOT - surf, y = BOT - (age / life) * span, x = q.x + Math.sin(age * 9 + q.ph) * 0.8;
      if (age > life) return;
      if (y < surf + 1) {                                    // 터짐 — 뜨거울수록 방울이 튄다
        p.px(x, surf - 1, H[1]); p.glow(x, surf - 1, 3 + heat * 2, H[2], 0.3 + heat * 0.3);
        if (heat > 0.55) p.px(x + (q.ph > 3 ? 1 : -1), surf - 2 - Math.round(heat * 2), H[2]);
        return;
      }
      const big = q.s < 0.2 + heat * 0.5;
      if (big) { p.px(x, y, H[3]); p.px(x + 1, y, H[4]); p.px(x, y - 1, H[1]); }
      else p.px(x, y, H[2]);
    });
    // 끓음: 뜨거우면 수면에서 방울이 뛰어올랐다 떨어진다
    if (heat > 0.5) {
      const nd = Math.round((heat - 0.5) * 16);
      looped(t, D, nd, S + 60, (r) => ({ x: r.range(-GX, GX), vy: -r.range(18, 34), life: r.range(0.25, 0.45) }), (q, age) => {
        if (age > q.life) return;
        const y = surf - 1 + q.vy * heat * age + 120 * age * age, x = Math.round(q.x);
        if (y > surf - 1 || y < TOP - 3) return;
        p.px(x, y, H[age < q.life * 0.5 ? 1 : 3]);
      });
    }
    // 유리 반사: 왼쪽에 세로 빛줄 (열기 위로는 더 밝게)
    for (let y = TOP + 2; y <= BOT - 3; y++) if ((y + 40) % 9 !== 0) p.blend(-GX + 1, y, WHITE, y >= surf ? 0.28 : 0.12);
  } else {
    for (let y = TOP + 2; y <= BOT - 3; y++) if ((y + 40) % 9 !== 0) p.blend(-GX + 1, y, WHITE, 0.1);
  }

  // ── 눈금: 오른쪽 살에 칸 수만큼 (빈 칸은 어둡게 · 찬 칸은 달군 놋쇠)
  const nt = Math.max(2, o.ticks | 0);
  for (let k = 1; k < nt; k++) {
    const y = Math.round(BOT + 1 - ((inner + 1) * k) / nt), lit = lv * nt >= k - 0.01;
    p.px(GX + 1, y, lit ? H[1] : BRASS[4]);
    p.px(GX + 2, y, lit ? H[3] : BRASS[3]);
    p.px(GX + 3, y, INK);
    if (!lit) p.px(GX, y, BRASS[2]);
  }

  // ── 뚜껑 · 바닥 놋쇠 (띠 3줄) + 김 구멍 — 뚜껑은 열기가 높이 찰수록 달아오른다
  const capHot = full ? 0.6 + breath * 0.4 : smooth(0.6, 1, lv) * 0.5;
  const baseHot = full ? 0.6 + breath * 0.4 : heat * 0.45;
  brassBand(p, -GX - 3, GX + 3, TOP - 4, 3, capHot, H);
  p.rect(-GX - 2, TOP - 1, GX * 2 + 5, 1, mix(BRASS[1], H[5], capHot * 0.6));
  brassBand(p, -GX - 3, GX + 3, BOT + 1, 3, baseHot, H);
  p.rect(-GX - 4, BOT + 4, GX * 2 + 9, 1, INK);
  p.rect(-GX - 3, BOT + 4, GX * 2 + 7, 1, hotBrass(2, baseHot * 0.6, H));
  p.rect(-2, TOP - 7, 5, 3, INK);
  p.rect(-1, TOP - 6, 3, 2, capHot > 0.3 ? H[3] : BRASS[3]);
  p.px(-1, TOP - 6, capHot > 0.3 ? H[1] : BRASS[5]);

  // ── 뚜껑 이음새로 새는 아지랑이 · 불티 (뜨거울수록 · 가득이면 김이 쉭 뿜어진다) — 불꽃은 세우지 않는다
  if (heat > 0.55) {
    const k = (heat - 0.55) / 0.45;
    looped(t, D, Math.round(2 + k * 8), S + 70, (r) => ({ x: r.range(-GX - 2, GX + 2), vx: r.range(-4, 4), vy: -r.range(12, 22), life: r.range(0.5, 1.0), s: r.next() < 0.25 ? 2 : 1, ph: r.range(0, 6) }), (q, age) => {
      if (age > q.life) return;
      const [x, y] = drift(q.x, TOP - 5, q.vx, q.vy, age, 0, -6, 1, 0.8);
      if (y > -meta.origin[1] + 1) ember(p, x, y, 1 - age / q.life, q.s, [H[0], H[2], H[4], H[6]], q.ph + age * 20);
    });
    // 아지랑이: 뚜껑 위 공기가 일렁인다 (반투명 열기 점들이 흔들리며 오른다)
    const hh = Math.round(10 * k);
    for (let j = 0; j < hh; j++) for (let x = -GX - 1; x <= GX + 1; x++) {
      const y = TOP - 8 - j, n = N(t, 6, S + 80, x * 0.6 + y * 0.35);
      if (n > 0.45) p.blend(x + Math.round(Math.sin(y * 0.7 + ph * TAU * 5)), y, H[3], 0.18 * k * (1 - j / 10));
    }
  }
  if (full) {
    looped(t, D, 3, S + 90, (r) => ({ side: r.next() < 0.5 ? -1 : 1, life: r.range(0.5, 0.8), s: r.range(1.2, 1.8) }), (q, age) => {
      if (age > q.life) return;
      const [x, y] = drift(q.side * (GX + 3), TOP - 2, q.side * 22, -6, age, 0, -10, 2.2, 1);
      if (y > -meta.origin[1] + 3) smokePuff(p, x, y, 1 - age / q.life, q.s, H[6], false, 0.55);
    });
  }

  // ── 팔: 기둥 가운데에서 막대 밑동까지 (놋쇠 고리 + 쇠 팔 + 축 볼트) — 가득이면 녹은 열기가 막대로 흘러간다
  const armHot = full ? 0.7 + breath * 0.3 : heat * 0.25;
  p.rect(GX + 2, -4, 4, 8, INK);
  p.rect(GX + 3, -3, 2, 6, hotBrass(3, armHot, H));
  p.px(GX + 3, -3, full ? H[2] : BRASS[5]);
  p.rect(GX + 5, -2, STICK_X - GX - 6, 4, INK);
  for (let x = GX + 5; x < STICK_X - 1; x++) {
    if (full) {                                              // 흐르는 맥: 밝은 덩이가 오른쪽(막대)으로 달려간다
      const f = 0.5 + 0.5 * Math.sin(x * 0.9 - ph * TAU * 6);
      p.px(x, -1, f > 0.7 ? H[0] : H[2]); p.px(x, 0, f > 0.4 ? H[3] : H[5]);
    } else {
      p.px(x, -1, mix(STEEL[4], H[2], armHot * 0.7)); p.px(x, 0, mix(STEEL[2], H[4], armHot * 0.7));
    }
  }
  p.rect(STICK_X - 3, -3, 6, 6, INK);
  p.rect(STICK_X - 2, -2, 4, 4, full ? H[3] : mix(STEEL[3], H[3], armHot * 0.6));
  p.px(STICK_X - 2, -2, full ? H[1] : STEEL[4]);
  p.px(STICK_X, 0, INK);
  if (armHot > 0.05) p.glowLine(GX + 3, 0, STICK_X, 0, 4 + armHot * 3, H[3], 0.25 * armHot);
  if (full) {
    p.glowLine(-GX - 2, TOP, -GX - 2, BOT, 4, H[3], 0.15 + breath * 0.12);
    p.glowLine(GX + 2, TOP, GX + 2, BOT, 4, H[3], 0.1 + breath * 0.1);
  }
}
