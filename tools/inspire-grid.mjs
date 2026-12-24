// 영감 카드 한눈에 보기 — 행: 색 다섯 · 열: 1★ 2★ 3★ + 포일 넷 (3★ 아님 · 1★). node tools/inspire-grid.mjs [frame index] [out]
import { loadEffect, renderFrames, upscale, canvas, save } from "./lib/fxlib.mjs";

const fx = await loadEffect("ui/inspire-card");
const fi = +(process.argv[2] ?? 3), out = process.argv[3] ?? "records/ui/inspire-card/grid.png", K = 4;
const COLORS = ["green", "sky", "red", "yellow", "blue"];
const COLS = [[1, "none"], [2, "none"], [3, "none"], [1, "glass"], [1, "gold"], [1, "lucky"], [2, "poly"]];
const [w, h] = fx.meta.size, cw = w * K + 8, ch = h * K + 8;
const C = canvas(cw * COLS.length + 8, ch * COLORS.length + 8);
COLORS.forEach((color, r) => COLS.forEach(([stars, foil], c) => {
  const R = renderFrames(fx, { options: { color, stars, foil }, bg: "dark" });
  const f = R.frames[fi % R.n];
  C.paste(upscale(f.color, R.w, R.h, K), R.w * K, R.h * K, 8 + c * cw, 8 + r * ch);
}));
save(out, C.png());
console.log(out);
