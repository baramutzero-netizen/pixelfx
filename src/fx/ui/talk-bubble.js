// 용사 학원 — 난롯가 토론: 말하는 학생 머리 위에 뜨는 작은 말풍선. 안의 그림(icon 0..7)이 이야깃거리다.
// 검 · 책 · 물음표 · 느낌표 · 전구 · 하트 · 별 · 음표. 두 박자로 1px 까딱인다 (2컷 시트로 구울 수 있다).
import { hex } from "../../core/index.js";

export const meta = {
  name: "Talk bubble",
  desc: "A small speech bubble with one of eight topic icons (sword, book, ?, !, bulb, heart, star, note) that nods one pixel on two beats.",
  tags: ["ui", "report", "speech", "bubble", "icon", "emote", "loop"],
  size: [22, 22],
  origin: [11, 21],
  duration: 1.2,
  loop: true,
  fps: 10,
  bg: "dark",
  options: { icon: 0, seed: 1 },
};

const INK = hex("#2a1c14"), PAPER = hex("#fff8e6"), SHADE = hex("#e6d6b4");
const ICONS = [
  { c: { w: "#eef3f8", s: "#9fb0c8", b: "#c9912f", g: "#7a4d1e" }, m: [
    ".......ww", "......wsw", ".....wsw.", "....wsw..", "b..wsw...", ".bwsw....", "..bb.....", ".g.bb....", "g........"] },
  { c: { r: "#b5433f", p: "#fff4d8", l: "#a08a6a", d: "#6e2a2a" }, m: [
    ".........", ".rrrrrrr.", ".rpppppr.", ".rplllpr.", ".rpppppr.", ".rplllpr.", ".rpppppr.", ".rrrrrrr.", ".ddddddd."] },
  { c: { q: "#3f7fc4" }, m: [
    "..qqqqq..", ".qq...qq.", "......qq.", ".....qq..", "....qq...", "....qq...", ".........", "....qq...", "....qq..."] },
  { c: { e: "#d6452f" }, m: [
    "...eee...", "...eee...", "...eee...", "...eee...", "....e....", "....e....", ".........", "...eee...", "...eee..."] },
  { c: { y: "#ffcf4a", h: "#fff6cf", k: "#8a8f9c", o: "#d99a1c" }, m: [
    "..ooooo..", ".oyhyyyo.", ".ohyyyyo.", ".oyyyyyo.", ".oyyyyyo.", "..oyyyo..", "...kkk...", "...kkk...", "....k...."] },
  { c: { p: "#e8557a", h: "#ffb3c6" }, m: [
    ".pp...pp.", "phpp.pppp", "phppppppp", "ppppppppp", ".ppppppp.", "..ppppp..", "...ppp...", "....p....", "........."] },
  { c: { s: "#f2b01e", h: "#fff0a8" }, m: [
    "....s....", "....s....", "...shs...", "ssshhhsss", ".sshhhss.", "..sssss..", "..sssss..", ".ss...ss.", ".s.....s."] },
  { c: { n: "#5a4a8a" }, m: [
    "...nnnnnn", "...n....n", "...n....n", "...n....n", "...n....n", ".nnn..nnn", "nnnn.nnnn", "nnnn.nnnn", ".nn...nn."] },
].map((i) => ({ m: i.m, c: Object.fromEntries(Object.entries(i.c).map(([k, v]) => [k, hex(v)])) }));

export function draw(p, t, o) {
  const f = Math.floor((t / meta.duration) * 2) % 2, up = f ? 1 : 0;
  const icon = ICONS[((o.icon | 0) % ICONS.length + ICONS.length) % ICONS.length];
  // 풍선: 둥근 네모 (x -10..9, y -20..-5) + 아래 꼬리
  const X0 = -10, X1 = 9, Y0 = -20 + up, Y1 = -5 + up;
  const inside = (x, y) => {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const cx = x < X0 + 2 ? X0 + 2 : x > X1 - 2 ? X1 - 2 : x, cy = y < Y0 + 2 ? Y0 + 2 : y > Y1 - 2 ? Y1 - 2 : y;
    return Math.hypot(x - cx, y - cy) <= 2.3;
  };
  const tail = (x, y) => { const d = y - Y1; return d >= 1 && d <= 3 && x >= -1 && x <= 2 - d; };
  const body = (x, y) => inside(x, y) || tail(x, y);
  for (let y = Y0 - 1; y <= Y1 + 5; y++) for (let x = X0 - 1; x <= X1 + 1; x++) {
    if (body(x, y)) p.px(x, y, y >= Y1 - 1 && inside(x, y) ? SHADE : PAPER);
    else if (body(x - 1, y) || body(x + 1, y) || body(x, y - 1) || body(x, y + 1)) p.px(x, y, INK);
  }
  icon.m.forEach((row, j) => { for (let i = 0; i < 9; i++) { const c = icon.c[row[i]]; if (c) p.px(-5 + i, Y0 + 3 + j, c); } });
}
