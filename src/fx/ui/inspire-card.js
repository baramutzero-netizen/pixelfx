// 용사 학원 — 영감 카드 앞면 (전투 손패). 색 다섯(녹 두 번째 숨 · 하늘 집중 · 적 수 읽기 · 황 즉흥 · 청 효율) · 성급 1~3 · 포일 넷.
// 카드는 30 × 40 (게임에서는 3배). 비용 숫자 · 이름은 게임이 HTML 로 얹는다 — 왼쪽 위 보석 · 아래 이름띠 자리만 그린다.
// 포일: glass(유리 — 맑은 하늘빛으로 비치고 빛줄기 둘 · 귀퉁이 금) · gold(황금 — 금테에 도는 빛 · 금빛 훑기 · 반짝임) ·
//       lucky(행운 — 클로버 테 · 아래에서 떠오르는 네잎 · 초록 반짝임) · poly(폴리크롬 — 무지개 띠가 비스듬히 흐르고 테두리 색이 돈다).
import { hex, mix, rand, TAU, WHITE } from "../../core/index.js";
import { INK, GOLD, GLASS, CLOVER, RAINBOW, pal } from "./_inspire.js";

export const meta = {
  name: "Inspiration card",
  desc: "A battle card face in five colours: emblem, 1-3 stars, cost gem, name plate; foils add a glass sheen, running gold rim, rising clovers or rainbow bands.",
  tags: ["ui", "card", "foil", "holo", "loop"],
  size: [40, 50],
  origin: [5, 5],
  duration: 2.4,
  loop: true,
  fps: 12,
  bg: "dark",
  options: { color: "green", stars: 1, foil: "none", coin: true, seed: 3 },
};

const W = 30, H = 40;
const cut = (x, y) => (x === 0 || x === W - 1) && (y === 0 || y === H - 1);
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !cut(x, y);
const edge = (x, y) => { for (let d = 1; d <= 3; d++) if (!inside(x - d, y) || !inside(x + d, y) || !inside(x, y - d) || !inside(x, y + d)) return d - 1; return 3; };
const COIN = ["#8a5a22", "#c98a3a", "#ffdb96"].map(hex);   // 놋쇠 (어둠 · 몸 · 빛) — 레버판 금테와 같은 색
const PLATE = hex("#160f22");                                  // 숫자 판 — 어느 카드 색 위에서도 밝은 숫자가 뜬다
const STAR = ["..#..", ".###.", "#####", ".###.", ".#.#."];

function icon(p, kind, cx, cy, C, t, ph) {
  const hi = C[5], mid = C[4];
  if (kind === "green") {                                  // 두 번째 숨 — 한 바퀴 돌아드는 굵은 화살 (숨을 다시 고른다) · 천천히 돈다
    const r = 5, rot = Math.floor(ph * 12) / 12 * TAU, a0 = rot - 0.2 * Math.PI, a1 = rot + 1.3 * Math.PI;
    p.arc(cx, cy, r, 2.2, a0, a1, (u) => (u > 0.55 ? hi : mid));
    const hx = cx + Math.cos(a1) * r, hy = cy + Math.sin(a1) * r, tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1);
    p.tri(hx + tx * 3.6, hy + ty * 3.6, hx - nx * 3.4 - tx * 0.6, hy - ny * 3.4 - ty * 0.6, hx + nx * 3.4 - tx * 0.6, hy + ny * 3.4 - ty * 0.6, hi);
    p.circle(cx, cy, 1.2, mid);
  } else if (kind === "sky") {                             // 집중 — 눈 · 눈동자가 가끔 반짝
    p.ellipse(cx, cy, 6.5, 3.6, mid); p.ellipse(cx, cy, 5.4, 2.6, C[1]);
    p.circle(cx, cy, 2.6, hi); p.circle(cx, cy, 1.3, C[0]);
    p.px(cx + 1, cy - 1, WHITE);
    for (const s of [-1, 1]) p.line(cx - 7, cy, cx - 6, cy + s, mid), p.line(cx + 7, cy, cx + 6, cy + s, mid);
    if (Math.sin(ph * TAU) > 0.85) p.px(cx - 1, cy - 1, WHITE);
  } else if (kind === "red") {                             // 수 읽기 — 모래시계 · 모래가 흘러내린다
    p.rect(cx - 5, cy - 7, 11, 1, mid); p.rect(cx - 5, cy + 6, 11, 1, mid);
    p.tri(cx - 4, cy - 6, cx + 4, cy - 6, cx, cy, C[1]); p.tri(cx - 4, cy + 6, cx + 4, cy + 6, cx, cy, C[1]);
    p.line(cx - 4, cy - 6, cx, cy, mid); p.line(cx + 4, cy - 6, cx, cy, mid); p.line(cx - 4, cy + 6, cx, cy, mid); p.line(cx + 4, cy + 6, cx, cy, mid);
    const f = (ph * 2) % 1, top = Math.round(2 + f * 3);
    p.tri(cx - 3 + f * 2, cy - 6 + top, cx + 3 - f * 2, cy - 6 + top, cx, cy - 1, hi);
    p.tri(cx - 3, cy + 5, cx + 3, cy + 5, cx, cy + 5 - Math.round(1 + f * 3), hi);
    if (Math.floor(ph * 24) % 2 === 0) p.px(cx, cy + 1, hi), p.px(cx, cy + 3, hi);
  } else if (kind === "yellow") {                          // 즉흥 — 번개 · 끝에 불티
    p.poly([[cx + 2, cy - 7], [cx - 4, cy + 1], [cx - 0.5, cy + 1], [cx - 2, cy + 7], [cx + 4, cy - 1], [cx + 0.5, cy - 1]], mid);
    p.poly([[cx + 1.5, cy - 5], [cx - 2.5, cy + 0.5], [cx + 0.5, cy + 0.5], [cx - 1, cy + 4], [cx + 2.5, cy - 0.5], [cx - 0.5, cy - 0.5]], hi);
    const sp = Math.floor(ph * 12) % 3;
    [[cx - 5, cy - 4], [cx + 5, cy + 4], [cx + 5, cy - 5]].forEach(([x, y], i) => { if (i === sp) { p.px(x, y, WHITE); p.px(x - 1, y, hi); p.px(x + 1, y, hi); p.px(x, y - 1, hi); p.px(x, y + 1, hi); } });
  } else {                                                 // 효율 — 위로 솟는 화살 · 아래 단 세 칸이 차오른다
    p.tri(cx, cy - 7, cx - 5, cy - 1, cx + 5, cy - 1, hi);
    p.rect(cx - 2, cy - 1, 5, 4, mid);
    const lv = Math.floor(ph * 4) % 4;
    for (let i = 0; i < 3; i++) p.rect(cx - 5 + i * 4, cy + 4, 3, 3, i < lv ? hi : C[1]);
  }
}

export function draw(p, t, o) {
  const ph = t / meta.duration, C = pal(o.color), foil = o.foil || "none", stars = Math.max(1, Math.min(3, o.stars | 0 || 1));
  const per = 2 * (W + H) - 4, run = ph * per;
  const perim = (x, y) => (y === 0 ? x : x === W - 1 ? W + y : y === H - 1 ? W + H + (W - x) : 2 * W + H + (H - y));
  // 바탕 — 위는 밝게 · 아래로 짙게, 가는 사선 무늬
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inside(x, y)) continue;
    const d = edge(x, y);
    let c;
    if (d === 0) c = (y < 2 || x < 2) ? C[4] : C[2];
    else if (d === 1) c = C[1];
    else {
      const u = y / H, base = u < 0.45 ? C[2] : u < 0.75 ? mix(C[2], C[1], 0.6) : C[1];
      c = (x + y) % 6 === 0 ? mix(base, C[3], 0.22) : base;
    }
    if (foil === "glass" && d > 0) c = mix(c, GLASS[d === 1 ? 2 : 3], 0.45);
    if (foil === "gold" && d === 0) c = (((perim(x, y) - run) % per + per) % per) < 6 ? GOLD[5] : (y < 2 || x < 2) ? GOLD[3] : GOLD[2];
    if (foil === "gold" && d === 1) c = GOLD[1];
    if (foil === "lucky" && d === 0) c = (((perim(x, y) - Math.floor(run)) % 4 + 4) % 4 < 2) ? CLOVER[4] : WHITE;
    if (foil === "poly" && d <= 1) c = RAINBOW[Math.floor(((perim(x, y) / per - ph) % 1 + 1) % 1 * 7) % 7];
    p.px(x, y, c);
  }
  // 바깥 먹선
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
    if (inside(x, y)) continue;
    if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) p.px(x, y, INK);
  }
  // 문장 원판 + 아이콘
  const cx = 15, cy = 17;
  p.circle(cx, cy, 9.2, INK); p.circle(cx, cy, 8.4, C[0]); p.ring(cx, cy, 8.4, 1, foil === "gold" ? GOLD[3] : C[3]);
  p.glow(cx, cy, 9, C[3], 0.28 + 0.1 * Math.sin(ph * TAU));
  icon(p, o.color, cx, cy, C, t, ph);
  // 별 (아래 가운데)
  const sy = 28, sx0 = 15 - (stars * 6 - 1) / 2;
  for (let i = 0; i < stars; i++) {
    const tw = stars === 3 && Math.floor(ph * 6) % 3 === i;
    p.sprite(STAR, { "#": tw ? WHITE : (stars === 3 ? GOLD[4] : stars === 2 ? GOLD[3] : C[5]) }, sx0 + i * 6, sy);
  }
  // 이름띠 (아래) — 글자는 게임이 얹는다
  p.rect(3, 34, W - 6, 4, INK); p.rect(4, 34, W - 8, 3, C[0]); p.rect(4, 34, W - 8, 1, mix(C[0], C[2], 0.5));

  // ── 포일 ──
  if (foil === "glass") {                                   // 맑게 비치는 유리 — 사선 빛줄기 둘 · 오른쪽 아래 귀퉁이 금
    for (const [off, w] of [[0, 3], [0.18, 1]]) {
      const s = ((ph + off) % 1) * (W + H + 20) - 10;
      for (let y = 0; y < H; y++) for (let k = 0; k < w; k++) { const x = Math.round(s - y * 0.6) + k; if (inside(x, y) && edge(x, y) > 0) p.blend(x, y, WHITE, k === 0 && w > 1 ? 0.35 : 0.6); }
    }
    p.line(W - 2, H - 9, W - 6, H - 5, GLASS[4]); p.line(W - 6, H - 5, W - 5, H - 2, GLASS[3]); p.line(W - 4, H - 7, W - 2, H - 6, GLASS[3]);
    if (Math.sin(ph * TAU * 2) > 0.6) p.px(2, 2, WHITE);
  } else if (foil === "gold") {                             // 황금 — 금빛 훑기 · 네 귀 반짝 · 빛
    const s = ph * (W + H) * 1.4 - 12;
    for (let y = 0; y < H; y++) for (let k = 0; k < 4; k++) { const x = Math.round(s - y * 0.5) + k; if (inside(x, y) && edge(x, y) > 1) p.blend(x, y, GOLD[4], 0.38); }
    [[-1, -1], [W, -1], [-1, H], [W, H]].forEach(([x, y], i) => { if (Math.floor(ph * 8 + i * 2) % 4 === 0) { p.px(x, y, WHITE); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => p.px(x + a, y + b, GOLD[4])); } });
    p.glow(W / 2, H / 2, 20, GOLD[3], 0.16);
  } else if (foil === "lucky") {                            // 행운 — 오른쪽 위 네잎 문장 · 아래에서 네잎이 떠오른다 · 초록 반짝
    const kx = W - 7, ky = 6;
    p.circle(kx, ky, 3.6, INK);
    [[0, -1.5], [0, 1.5], [-1.5, 0], [1.5, 0]].forEach(([dx, dy]) => p.circle(kx + dx, ky + dy, 1.5, CLOVER[3]));
    p.px(kx, ky, CLOVER[4]); p.px(kx + 1, ky + 3, CLOVER[2]); p.px(kx + 2, ky + 4, CLOVER[2]);
    for (let i = 0; i < 4; i++) {
      const q = (rand(o.seed, i, 1) + ph) % 1, x = 4 + Math.floor(rand(o.seed, i, 2) * (W - 8)) + Math.round(Math.sin((q + i) * TAU) * 1.5), y = Math.round(H - 3 - q * (H - 6));
      const a = q < 0.15 ? q / 0.15 : q > 0.8 ? (1 - q) / 0.2 : 1;
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => p.dot(x + dx, y + dy, CLOVER[3], a));
      p.dot(x, y, CLOVER[4], a); p.glow(x, y, 3, CLOVER[3], 0.25 * a);
    }
    if (Math.floor(ph * 10) % 5 === 0) { p.px(W - 3, 3, WHITE); p.px(W - 4, 3, CLOVER[4]); p.px(W - 2, 3, CLOVER[4]); p.px(W - 3, 2, CLOVER[4]); p.px(W - 3, 4, CLOVER[4]); }
  } else if (foil === "poly") {                             // 폴리크롬 — 비스듬한 무지개 띠가 흐른다
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!inside(x, y) || edge(x, y) < 2) continue;
      const b = ((x + y * 0.7) / 16 - ph) % 1, i = Math.floor(((b % 1) + 1) % 1 * 7);
      p.blend(x, y, RAINBOW[i], 0.2);
    }
    const s = ph * (W + H) * 1.2 - 10;
    for (let y = 0; y < H; y++) { const x = Math.round(s - y * 0.6); if (inside(x, y)) p.blend(x, y, WHITE, 0.55); }
    p.glow(W / 2, H / 2, 18, RAINBOW[Math.floor(ph * 7) % 7], 0.18);
  }
  // 비용 동전 — 포일 빛보다 위에 (맨 나중) (왼쪽 위 모서리에 걸친다) — 숫자는 게임이 얹는다. 1212: 숫자가 뒤 색에 묻혀서, 어두운 판 · 놋쇠 테 · 먹선으로 따로 세운다.
  // 1212 둘째: 안쪽 카드 색 고리는 지저분해서 뺐다 — 놋쇠 테 · 먹선 · 어두운 판만 · 황금 포일이면 테가 금빛으로 돈다
  // 1212 셋째: coin:false — 비용을 보이지 않는 곳(학생 명부 · 경과 보고)에서는 동전을 그리지 않는다
  if (o.coin !== false) {
    const BX = 3, BY = 3, BR = 6.6;
    p.circle(BX, BY, BR + 0.9, INK);
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
      const d = Math.hypot(x, y); if (d > BR || d < BR - 1.6) continue;
      const lit = x + y < -2, dim = x + y > 3;
      let c = lit ? COIN[2] : dim ? COIN[0] : COIN[1];
      if (foil === "gold") { const a = (Math.atan2(y, x) / TAU + 1 - ph) % 1; c = a < 0.12 ? GOLD[5] : lit ? GOLD[4] : dim ? GOLD[1] : GOLD[3]; }
      p.px(BX + x, BY + y, c);
    }
    p.circle(BX, BY, BR - 1.6, INK);
    p.circle(BX, BY, BR - 2.1, PLATE);
  }
}
