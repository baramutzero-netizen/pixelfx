// 용사 학원 — 전투 순서 카드. 위가 오른쪽으로 기운 네모 카드의 뒤 배경(back)과 테두리(front).
// 초상은 게임이 back 과 front 사이에 끼운다. kind: normal(편 색 · 잔잔한 빛줄기) · ult(금테 · 남보라 밤 바탕에 위로 치닫는 속도선 · 별빛 · 윗변의 기운 바늘) · enc(분홍 앙코르 — 무대: 좌우로 흔들리는 조명 두 줄기 · 떨어지는 색종이 · 윗변에서 터지는 색종이).
// enc 도 처음엔 방사 광선 + 불꽃이었다 → "한 번 더!" 를 외치는 공연 무대로 (사용자 1202).
// ult 는 처음엔 붉은 방사 광선 + 불꽃이었는데 해처럼 보여서(사용자 1202) 필살의 집중 · 질주 쪽으로 바꿨다.
import { hex, mix, rand, TAU } from "../../core/index.js";

export const meta = {
  name: "Turn order card",
  desc: "A slanted turn-order card in two layers (back plate and frame): calm team-coloured sheen, or an ultimate card with spinning rays, embers, a running gold rim and flames on top.",
  tags: ["ui", "battle", "turn", "card", "frame", "loop"],
  size: [34, 48],
  origin: [2, 8],
  duration: 1.2,
  loop: true,
  fps: 10,
  bg: "dark",
  options: { team: "a", kind: "normal", layer: "all", seed: 5 },
};

const INK = hex("#20140e"), WHITE = hex("#ffffff");
const TEAM = {
  a: { edge: "#3fa9ff", hi: "#d9f0ff", lite: "#bfe3ff", mid: "#8cc8f4", dark: "#2b6cab" },
  b: { edge: "#ff4a2e", hi: "#ffe6e0", lite: "#ffc7c0", mid: "#f59484", dark: "#a8301c" },
};
const KIND = {
  ult: { rim: ["#b8721a", "#ffd76a", "#fff6c4"], night: ["#120d30", "#1f1756", "#35208a", "#5a2cae"], streak: ["#6f58e8", "#b9a8ff", "#ffffff"], spike: ["#6a3fc0", "#b79cff", "#ffffff"] },
  enc: { rim: ["#b8327a", "#ff8fc4", "#fff0f8"], stage: ["#4a1038", "#7a1c58", "#b02c80", "#e85aa8"], spot: "#ffe0f2", confetti: ["#ffffff", "#ffe27a", "#9af0d0", "#ffb0dc"] },
};
const W = 24, H = 38, SKEW = 6;
const xo = (y) => Math.round((SKEW * (H - 1 - y)) / (H - 1));
const inside = (x, y) => y >= 0 && y < H && x >= xo(y) && x < xo(y) + W;
const edgeDist = (x, y) => {                       // 테두리에서 몇 칸 안쪽인지 (0 = 맨 가장자리)
  if (!inside(x, y)) return -1;
  for (let d = 1; d <= 3; d++) if (!inside(x - d, y) || !inside(x + d, y) || !inside(x, y - d) || !inside(x, y + d)) return d - 1;
  return 3;
};

export function draw(p, t, o) {
  const ph = t / meta.duration, T = TEAM[o.team === "b" ? "b" : "a"], K = KIND[o.kind];
  const col = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, hex(v)]));
  const back = o.layer !== "front", front = o.layer !== "back";

  if (back) {
    for (let y = 0; y < H; y++) for (let x = xo(y); x < xo(y) + W; x++) {
      if (K && K.night) {                             // 필살기: 남보라 밤 — 위는 짙고 아래로 갈수록 보랏빛 (네 단 · 단 경계는 한 칸씩 엇갈려 섞는다)
        const N = K.night.map(hex), u = y / H, i = u < 0.3 ? 0 : u < 0.58 ? 1 : u < 0.82 ? 2 : 3;
        const edge = [0.3, 0.58, 0.82].some(e => Math.abs(u - e) < 0.03) && (x + y) % 2 === 0;
        p.px(x, y, edge ? N[Math.min(3, i + 1)] : N[i]);
      } else if (K) {                                 // 앙코르: 무대 — 위는 짙은 장밋빛, 아래는 밝은 분홍. 위 두 곳에서 내려오는 조명이 좌우로 흔들린다
        const G = K.stage.map(hex), u = y / H, i = u < 0.28 ? 0 : u < 0.55 ? 1 : u < 0.8 ? 2 : 3;
        const edge = [0.28, 0.55, 0.8].some(e => Math.abs(u - e) < 0.03) && (x + y) % 2 === 0;
        let c = edge ? G[Math.min(3, i + 1)] : G[i];
        const lx = x - xo(y), sw = Math.sin(ph * TAU) * 0.34;
        for (const [sx, dir] of [[5, 1], [W - 6, -1]]) {
          const a = Math.atan2(lx - sx, y + 5) - dir * sw - dir * 0.12, wd = 0.17;
          if (Math.abs(a) < wd) c = mix(c, hex(K.spot), Math.abs(a) < wd * 0.55 ? 0.5 : (x + y) % 2 ? 0.34 : 0.2);
        }
        p.px(x, y, c);
      } else {                                        // 일반: 세 단 띠 + 지나가는 빛줄기
        const u = y / H, sweep = (((x + y * 0.6) / 34 - ph * 2) % 1 + 1) % 1;
        const base = u < 0.34 ? col.lite : u < 0.7 ? mix(col.lite, col.mid, 0.5) : col.mid;
        p.px(x, y, sweep < 0.09 ? col.hi : sweep < 0.14 ? mix(base, col.hi, 0.5) : base);
      }
    }
    if (K && K.streak) {                              // 필살기: 카드의 기울기를 따라 위로 치닫는 속도선 (머리는 희고 꼬리는 보랏빛) + 깜빡이는 별빛
      const S = K.streak.map(hex);
      for (let i = 0; i < 11; i++) {
        const lane = 1 + Math.floor(rand(o.seed, i, 1) * (W - 2)), sp = 2 + Math.floor(rand(o.seed, i, 2) * 3), len = 5 + Math.floor(rand(o.seed, i, 3) * 9);
        const head = Math.round(H - ((((rand(o.seed, i, 4) + ph * sp) % 1) + 1) % 1) * (H + len));
        for (let k = 0; k < len; k++) { const y = head + k; if (y < 0 || y >= H) continue;
          p.px(xo(y) + lane, y, k < 1 ? S[2] : k < len * 0.4 ? S[1] : S[0], k < len * 0.4 ? 1 : 0.8); }
      }
      for (let i = 0; i < 4; i++) {                    // 네 갈래 별빛: 번갈아 켜진다
        const on = Math.floor(ph * 6 + i * 1.5) % 4 === 0; if (!on) continue;
        const y = 4 + Math.floor(rand(o.seed, i, 7) * (H - 12)), x = xo(y) + 3 + Math.floor(rand(o.seed, i, 8) * (W - 6));
        p.px(x, y, WHITE); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (inside(x + dx, y + dy)) p.px(x + dx, y + dy, S[1]); });
      }
      p.glow(15, H + 2, 14, hex("#b04ce0"), 0.35);    // 아래에서 차오르는 보랏빛
    } else if (K) {                                   // 앙코르: 색종이가 팔랑이며 떨어진다 (한 바퀴에 꼭 맞게)
      const cf = K.confetti.map(hex);
      for (let i = 0; i < 12; i++) {
        const sp = 1 + Math.floor(rand(o.seed, i, 1) * 2), y = Math.floor((((rand(o.seed, i, 2) + ph * sp) % 1) + 1) % 1 * (H + 2)) - 1;
        const x = xo(Math.max(0, Math.min(H - 1, y))) + 2 + Math.floor(rand(o.seed, i, 3) * (W - 4)) + Math.round(Math.sin(ph * TAU * sp * 2 + i * 1.7));
        const flat = Math.floor(ph * 12 * sp + i) % 2 === 0;       // 가로로 누웠다 세로로 섰다
        if (inside(x, y)) p.px(x, y, cf[i % 4]);
        if (flat ? inside(x + 1, y) : inside(x, y + 1)) p.px(flat ? x + 1 : x, flat ? y : y + 1, cf[i % 4]);
      }
    }
  }

  if (front) {
    const rim = K ? K.rim.map(hex) : [col.dark, col.edge, col.hi];
    const per = 2 * (W + H), run = ph * per;          // 테두리를 따라 도는 빛 (필살기)
    for (let y = -1; y <= H; y++) for (let x = -1; x <= SKEW + W; x++) {
      const d = edgeDist(x, y);
      if (d < 0) {                                    // 바깥 한 줄: 먹선
        if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) p.px(x, y, INK);
        continue;
      }
      if (d > (K ? 1 : 0)) continue;
      let c = d === 0 ? rim[1] : rim[0];
      if (K) {
        const lx = x - xo(y), s = y === 0 || (d === 1 && y === 1) ? lx : lx >= W - 2 ? W + y : y >= H - 2 ? W + H + (W - lx) : 2 * W + H + (H - y);
        const gap = (((s - run) % per) + per) % per;
        if (gap < 7 || Math.abs(gap - per / 2) < 3.5) c = rim[2];
      } else if (y === 0 || x === xo(y)) c = d === 0 ? rim[1] : rim[0];
      p.px(x, y, c);
    }
    if (!K) {                                          // 일반: 왼쪽 위 모서리 빛 한 점 · 아래 가운데 작은 마름모
      p.px(xo(0) + 1, 1, col.hi); p.px(xo(0) + 2, 1, col.hi); p.px(xo(1) + 1, 2, col.hi);
    } else if (K.spike) {                              // 필살기: 윗변 위로 가는 기운 바늘이 솟았다 잦아든다 (불꽃 대신) · 모서리 반짝임
      const sp = K.spike.map(hex);
      for (let lx = 1; lx < W - 1; lx += 2) {
        const a = 0.5 + 0.5 * Math.sin(ph * TAU * 2 + lx * 1.3), b = 0.5 + 0.5 * Math.sin(ph * TAU * 3 - lx * 0.7);
        const h = Math.round(1 + 5 * a * b + (lx % 6 === 1 ? 2 * a : 0));
        for (let k = 1; k <= h; k++) p.px(xo(0) + lx, -1 - k, k === h ? sp[2] : k > h * 0.5 ? sp[1] : sp[0]);
      }
      const tw = Math.sin(ph * TAU * 2) > 0;
      [[xo(0) - 1, -1], [xo(0) + W, -1], [xo(H - 1) - 1, H], [xo(H - 1) + W, H]].forEach(([x, y], i) => {
        if ((i % 2 === 0) === tw) { p.px(x, y, WHITE); p.px(x - 1, y, rim[2]); p.px(x + 1, y, rim[2]); p.px(x, y - 1, rim[2]); p.px(x, y + 1, rim[2]); }
      });
      p.glow(xo(0) + W / 2, -2, 9, sp[1], 0.3);
    } else {                                           // 앙코르: 윗변에서 색종이가 포물선으로 튀어 오른다 · 모서리 반짝임
      const cf = K.confetti.map(hex);
      for (let i = 0; i < 9; i++) {
        const q = (((rand(o.seed, i, 11) + ph * 2) % 1) + 1) % 1, lx = 2 + Math.floor(rand(o.seed, i, 12) * (W - 4)), dr = (rand(o.seed, i, 13) - 0.5) * 8;
        const hh = 4 + rand(o.seed, i, 14) * 5, x = xo(0) + lx + Math.round(dr * q), y = -2 - Math.round(hh * 4 * q * (1 - q));
        p.px(x, y, cf[i % 4]); if (i % 3 === 0) p.px(x + 1, y, cf[i % 4]);
      }
      const tw = Math.sin(ph * TAU * 2) > 0;
      [[xo(0) - 1, -1], [xo(0) + W, -1], [xo(H - 1) - 1, H], [xo(H - 1) + W, H]].forEach(([x, y], i) => {
        if ((i % 2 === 0) === tw) { p.px(x, y, WHITE); p.px(x - 1, y, rim[2]); p.px(x + 1, y, rim[2]); p.px(x, y - 1, rim[2]); p.px(x, y + 1, rim[2]); }
      });
      p.glow(xo(0) + W / 2, -2, 9, hex("#ff8fc4"), 0.3);
    }
  }
}
