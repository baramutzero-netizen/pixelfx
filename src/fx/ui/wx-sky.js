// 용사 학원 — 날씨 색 칸의 하늘 겹: 요일 한 칸(리본 ~ 카드 아래 · 폭 100) 뒤에 깔리는 날씨.
// 카드가 가운데를 덮으니 양옆 틈 · 리본과 카드 사이 · 빈 칸에서 보인다. 칸 색(카드 색)은 고리 · 도장이 맡고 여기는 날씨 제 빛깔.
// 비는 비스듬히 굵게 내리고 바닥에 튀고, 눈은 흔들리며 내리고, 바람은 가로 줄기와 잎이 휩쓸고, 안개는 옅은 띠가 흐르고,
// 맑음은 비스듬한 햇살이 반투명으로 흔들리고 먼지가 반짝이며 오르고, 무지개는 위에 걸린다.
import { cycle, fract, hex, WHITE } from "../../core/index.js";
import { RAINBOW5 } from "./_wx.js";

export const meta = {
  name: "Weather sky",
  desc: "A weather layer behind one day column: slanting rain with splashes, drifting snow, gusts with tumbling leaves, flowing fog, translucent sun shafts with rising motes, or a rainbow arch.",
  tags: ["ui", "schedule", "weather", "loop", "background"],
  size: [100, 108],
  origin: [50, 0],
  duration: 4,
  loop: true,
  fps: 12,
  bg: "light",
  options: { kind: "rain", seed: 3, k: 1 },
};

const BOT = 104;                                  // 바닥 (카드 아래 끝 근처)
const H = (a) => a.map(hex);
const RAIN = H(["#2f5f8f", "#4f86c0", "#8ec0ec"]), SNOW = H(["#4f8fb8", "#bfe2f2"]), WIND = H(["#4f6278", "#7f97ae", "#ffffff"]);
const LEAF = H(["#a3302a", "#d0503c", "#e0892a", "#5f9a4f"]), SUN = H(["#f6c84a", "#fff1a8", "#ffe08a"]), FOG = H(["#ffffff", "#e6eef2"]);

export function draw(p, t, o) {
  const kind = o.kind || "rain", T = meta.duration, k = o.k ?? 1, ph = t / T;
  if (kind === "rain") {
    cycle(t, T, 520, o.seed, (g) => g.range(0.4, 0.55), (age, life, r) => {
      const u = age / life, x0 = r.range(-60, 64), y = -6 + u * (BOT + 6), x = x0 - u * 24, far = r.next() < 0.4;
      if (u < 0.95) {
        for (let i = 0; i < (far ? 3 : 5); i++) p.px(Math.round(x + i * 0.25), Math.round(y - i), far ? RAIN[1] : i < 2 ? RAIN[0] : RAIN[1]);
      } else { const s = Math.round(((u - 0.95) / 0.05) * 2); p.px(Math.round(x) - 1 - s, BOT - 1 - s, RAIN[0]); p.px(Math.round(x) + 1 + s, BOT - 1 - s, RAIN[0]); }
    });
  } else if (kind === "snow") {
    cycle(t, T, 150, o.seed, (g) => g.range(2.4, 3.8), (age, life, r) => {
      const u = age / life, x = Math.round(r.range(-52, 52) + Math.sin(age * r.range(1.5, 2.6) + r.range(0, 6)) * 4), y = Math.round(-4 + u * (BOT + 4));
      if (r.next() < 0.4) { p.px(x, y, WHITE); p.px(x - 1, y, SNOW[0]); p.px(x + 1, y, SNOW[0]); p.px(x, y - 1, SNOW[0]); p.px(x, y + 1, SNOW[0]); }
      else { p.px(x, y, WHITE); p.px(x + 1, y, SNOW[0]); p.px(x, y + 1, SNOW[0]); }
    });
  } else if (kind === "wind") {
    // 돌풍 — 몇 갈래 긴 줄기가 한꺼번에 빠르게 쓸고 지나간다 (꼬리는 옅어지고 · 앞머리 하나는 둥글게 말린다) · 잎이 그 돌풍을 타고 돌며 날아간다 (1122 '좀 더 바람 같은 느낌')
    const G = 3, D = 1.85;                                                   // 4초에 돌풍 셋 · 한 번에 1.85초 (앞 돌풍이 빠질 때 다음이 들어온다)
    for (let g = 0; g < G; g++) {
      const ts = g * (T / G) + (g === 1 ? 0.2 : 0), u = ((((t - ts) % T) + T) % T) / D;
      if (u >= 1) continue;
      const by = 14 + ((g * 37 + 11) % 60), fade = Math.min(1, u * 5, (1 - u) * 4);
      const hx = -60 + (1 - Math.pow(1 - u, 1.5)) * 190;                     // 빠르게 들어와 조금 늦춰진다
      for (let j = 0; j < 4; j++) {                                          // 한 돌풍 = 줄기 넷 (높이 · 길이 · 늦게 오는 정도가 다르다)
        const y0 = by + j * 7 + ((g + j) % 2) * 3, lag = j * 7 + ((g * 3 + j * 5) % 6), len = 26 + ((g * 11 + j * 13) % 22), ph0 = g * 23 + j * 9;
        const head = hx - lag;
        for (let i = 0; i < len; i++) {
          const x = head - i, y = y0 + Math.sin((x + ph0) * 0.09) * 3 - i * 0.04;
          const a = fade * Math.pow(1 - i / len, 0.7) * (i < 2 ? 1 : 0.85);
          if (a > 0.04) p.blend(Math.round(x), Math.round(y), i < 2 ? WIND[2] : i < 8 ? WIND[1] : WIND[0], a * k);
          if (i > 1 && i < len * 0.6 && a > 0.2) p.blend(Math.round(x), Math.round(y) + 1, WIND[0], a * 0.45 * k);   // 아래쪽 그늘 한 줄 (밝은 종이 위에서 보이게)
        }
        if (j === 1) {                                                       // 앞머리가 위로 둥글게 말린다 (~@)
          const cy = y0 + Math.sin((head + ph0) * 0.09) * 3 - 4;
          for (let s = 0; s < 30; s++) {
            const ang = Math.PI / 2 - (s / 30) * Math.PI * 1.75, r = 5.5 - s * 0.12;
            p.blend(Math.round(head + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * r), s < 8 ? WIND[1] : WIND[0], fade * 0.95 * k);
          }
        }
      }
      for (let q = 0; q < 3; q++) {                                          // 돌풍을 탄 잎 — 위아래로 크게 출렁이며 빙글 돈다
        const uq = u * 1.1 - q * 0.08; if (uq < 0 || uq > 1) continue;
        const x = Math.round(-62 + uq * 150 - q * 9), y = Math.round(by + 6 + q * 9 + Math.sin(uq * 9 + q * 2) * 7);
        const c = LEAF[(g + q) % 4], f = Math.floor((t * 12 + q * 2) % 4);
        const LF = [[[-1, 0], [0, 0], [1, 0], [0, -1], [2, -1]], [[0, -1], [0, 0], [1, 0], [1, 1], [-1, -2]], [[0, -1], [0, 0], [0, 1], [1, 0], [-1, 2]], [[-1, -1], [0, 0], [1, 1], [0, -1], [2, 2]]][f];   // 잎 — 4장 돌기 (넓은 면 · 줄기)
        LF.forEach(([dx, dy], n) => p.px(x + dx, y + dy, n === 4 ? LEAF[0] : c));
      }
    }
    cycle(t, T, 10, o.seed, (g) => g.range(0.5, 0.8), (age, life, r) => {   // 돌풍 사이 — 옅은 실바람 몇 줄
      const u = age / life, y = Math.round(r.range(8, BOT - 8)), hx = -60 + u * 130, len = 12;
      for (let i = 0; i < len; i++) p.blend(Math.round(hx - i), y, WIND[1], 0.35 * Math.sin(u * Math.PI) * (1 - i / len) * k);
    });
  } else if (kind === "fog") {
    for (let b = 0; b < 6; b++) {                                            // 옆으로 흐르는 옅은 띠 (돌아 나와 이어진다)
      const y = 6 + b * 19, sp = (b % 2 ? 1 : -1) * 35, n = 5;
      for (let i = 0; i < n; i++) {
        const x = (((i / n) * 140 + sp * t + b * 37) % 140 + 140) % 140 - 70;
        p.disc(x, y + Math.sin(ph * Math.PI * 2 + i + b) * 2, 12 + ((i * 7 + b * 3) % 5), FOG[i % 2], 0.32 * k);
      }
    }
  } else if (kind === "sun") {
    for (let y = 0; y < BOT; y++) for (let x = -50; x < 50; x++) {           // 비스듬한 햇살 (반투명 · 천천히 옆으로)
      const s = fract((x + y * 0.55) / 30 + ph);
      if (s < 0.24) p.blend(x, y, s < 0.12 ? SUN[1] : SUN[2], 0.5 * k * Math.sin((s / 0.24) * Math.PI) * (1 - y / (BOT * 1.4)));
    }
    cycle(t, T, 60, o.seed, (g) => g.range(1.4, 2.4), (age, life, r) => {   // 오르는 먼지 반짝
      const u = age / life, x = Math.round(r.range(-48, 48) + Math.sin(age * 3 + r.range(0, 6)) * 2), y = Math.round(BOT - 6 - u * 80);
      const tw = Math.sin(u * Math.PI);
      if (tw > 0.85) { p.px(x, y, WHITE); p.px(x - 1, y, SUN[0]); p.px(x + 1, y, SUN[0]); p.px(x, y - 1, SUN[0]); p.px(x, y + 1, SUN[0]); }
      else if (tw > 0.3) p.px(x, y, SUN[0]);
    });
  } else if (kind === "rainbow") {
    const cy = 60, R0 = 46;                                                  // 위에 걸린 무지개 (빛이 한 번씩 훑는다)
    for (let b = 0; b < 5; b++) {
      const R = RAINBOW5[b];
      for (let w = 0; w < 2; w++) {
        const r = R0 - b * 2 - w;
        for (let a = 0; a <= 180; a += 0.6) {
          const rad = (a * Math.PI) / 180, x = Math.round(-Math.cos(rad) * r), y = Math.round(cy - Math.sin(rad) * r);
          p.px(x, y, fract(a / 180 - ph) < 0.06 ? R[4] : R[3]);
        }
      }
    }
    cycle(t, T, 14, o.seed, (g) => g.range(0.8, 1.4), (age, life, r) => {
      const u = age / life, a = r.range(0.05, 0.95) * Math.PI, x = -Math.cos(a) * (R0 - 5), y = cy - Math.sin(a) * (R0 - 5) + u * 20;
      p.px(Math.round(x), Math.round(y), u < 0.4 ? WHITE : RAINBOW5[Math.floor(r.next() * 5)][3]);
    });
  }
}
