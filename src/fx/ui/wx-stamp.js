// 용사 학원 — 날씨 색 칸의 도장: 카드 오른쪽 위 귀에 박힌 원판. 바깥 고리가 그 칸 색(카드 색)이고 안 크림 판에 굵은 날씨 그림이 움직인다.
// hot(그 칸 색 카드를 놓았다)이면 고리가 한 단 밝아지고 빛이 고리를 돌며 귀퉁이가 반짝인다.
import { sparkle, fract, hex, WHITE } from "../../core/index.js";
import { COL, WX_COL, RAINBOW5, CREAM, INK } from "./_wx.js";

export const meta = {
  name: "Weather stamp",
  desc: "A weather badge on a day slot: a ring in the slot's card colour around a bold moving sun, gust, rain cloud, fog, snowflake or rainbow; brighter with light running round when matched.",
  tags: ["ui", "schedule", "weather", "badge", "loop"],
  size: [28, 28],
  origin: [14, 14],
  duration: 2,
  loop: true,
  fps: 12,
  bg: "light",
  options: { kind: "rain", hot: false, seed: 2 },
};

const PAL = { k: "#2a1c14", y: "#f6c84a", o: "#e0892a", w: "#ffffff", g: "#c9d3dc", G: "#7d8ea0", b: "#3f78b8", B: "#8ec0ec" };
const SUN = ["......o......", "..o...o...o..", "...o.kkk.o...", "....kyyyk....", "...kyywyyk...", ".ookyyyyykoo.", "...kyyyyyk...", "....kyyyk....", "...o.kkk.o...", "..o...o...o..", "......o......"];
const SUN2 = [".............", ".....o.o.....", "...o.kkk.o...", "....kyyyk....", "..okyywyyko..", "...kyyyyyk...", "..okyyyyyko..", "....kyyyk....", "...o.kkk.o...", ".....o.o.....", "............."];
const CLOUD = [".....kkk.....", "...kkwwwk....", "..kwwwwwwkk..", ".kwwwwwwwwwk.", ".kgwwwwwwwgk.", "..kkkkkkkkk.."];
const WIND = ["........GG...", ".........G...", "GGGGGGGGGG...", ".............", "..GGGGGGGGGG.", "...........G.", ".........GG..", ".............", "GGGGGGG......", ".......G.....", "......G......"];
const FLAKE = ["....B....", "..B.B.B..", "...BwB...", "BBwwwwwBB", "...BwB...", "..B.B.B..", "....B...."];

export function draw(p, t, o) {
  const kind = o.kind || "rain", C = COL[WX_COL[kind] || "blue"], ph = t / meta.duration, hot = !!o.hot, f = Math.floor(ph * 4) % 2;
  p.shade(-13, -13, 13, 13, (x, y, out) => {                 // 원판 — 잉크 테 · 색 고리(위 밝음 · 아래 그늘) · 안쪽 그늘 줄 · 크림 판
    const d = Math.hypot(x, y);
    if (d > 12) return;
    if (d > 11) { out.c = INK; out.a = 1; return; }
    if (d > 8.4) {
      let c = y < -3 ? C[3] : y > 4 ? C[1] : C[2];
      if (hot) { const s = fract(Math.atan2(y, x) / (Math.PI * 2) + 0.5 - ph); c = s < 0.1 ? WHITE : s < 0.2 ? C[4] : y < -3 ? C[4] : y > 4 ? C[2] : C[3]; }
      out.c = c; out.a = 1; return;
    }
    if (d > 7.6) { out.c = C[1]; out.a = 1; return; }
    out.c = CREAM; out.a = 1;
  });
  if (kind === "sun") p.sprite(f ? SUN2 : SUN, PAL, -6, -5);
  else if (kind === "rain" || kind === "snow") {
    p.sprite(CLOUD, PAL, -6, -6);
    for (let i = 0; i < 3; i++) {
      const x = -3 + i * 3, u = fract(ph * (kind === "rain" ? 2 : 1) + i * 0.33), y = 1 + Math.floor(u * 5);
      if (kind === "rain") { p.px(x - Math.floor(u * 2), y, hex(PAL.b)); p.px(x - Math.floor(u * 2) - 1, y + 1, hex(PAL.b)); }
      else { const xx = x + (Math.floor(u * 4) % 2); p.px(xx, y, hex(PAL.b)); p.px(xx - 1, y, hex(PAL.B)); p.px(xx + 1, y, hex(PAL.B)); p.px(xx, y - 1, hex(PAL.B)); p.px(xx, y + 1, hex(PAL.B)); }
    }
  } else if (kind === "wind") p.sprite(WIND, PAL, -6 + (f ? 1 : 0), -5);
  else if (kind === "fog") {
    const G = hex(PAL.G), g = hex(PAL.g);
    [[-4, "..GGGG.GGGG.."], [-1, ".GGGGGG.GGG.."], [2, "...GGG.GGGGG."], [5, "..GGGGG.GG..."]].forEach(([y, row], i) => {
      const off = (i + f) % 2 ? 1 : -1;
      [...row].forEach((ch, x) => { if (ch === "G") { p.px(x - 6 + off, y, i % 2 ? g : G); } });
    });
  } else if (kind === "snow") {
    p.sprite(FLAKE, PAL, -4, -3);
  } else if (kind === "rainbow") {
    p.shade(-7, -6, 7, 3, (x, y, out) => {                    // 굵은 세 띠 무지개
      const d = Math.hypot(x, y - 3);
      if (y > 3) return;
      const R = d < 2.5 ? null : d < 4 ? RAINBOW5[4] : d < 5.5 ? RAINBOW5[2] : d < 7 ? RAINBOW5[1] : d < 8 ? RAINBOW5[0] : null;
      if (R) { out.c = R[2]; out.a = 1; }
    });
    [[-6, 3], [5, 3]].forEach(([x, y]) => { p.px(x, y, WHITE); p.px(x + 1, y, WHITE); p.px(x, y + 1, hex(PAL.g)); p.px(x + 1, y + 1, hex(PAL.g)); p.px(x + (x < 0 ? -1 : 2), y + 1, hex(PAL.g)); });
    if (f) p.px(0, -4, WHITE);
  }
  if (hot) {                                                   // 맞춘 칸 — 귀퉁이 반짝
    const a = Math.sin(ph * Math.PI * 2);
    if (a > 0.2) sparkle(p, 9, -9, 3 * a, WHITE, C[4], 0.4);
    if (a < -0.4) sparkle(p, -9, 9, 2, WHITE, C[4], 0.3);
  }
}
