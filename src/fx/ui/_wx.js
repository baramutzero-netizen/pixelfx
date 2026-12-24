// 용사 학원 — 날씨 색 칸 (wx-sky · wx-stamp 이 같이 쓴다). 날씨마다 칸 색 (카드 색과 같은 다섯 단: 잉크 · 그늘 · 색 · 밝음 · 가장 밝음)
import { hex } from "../../core/index.js";

export const KINDS = ["sun", "wind", "rain", "fog", "snow", "rainbow"];
const R5 = (a) => a.map(hex);
export const COL = {
  green: R5(["#1f3a1a", "#3b6b33", "#5f9a4f", "#9fd27f", "#e0f8c8"]),
  red:   R5(["#3a120e", "#a3302a", "#d0503c", "#f08a6a", "#ffd8c8"]),
  blue:  R5(["#14243a", "#2f5f8f", "#4f86c0", "#8ec0ec", "#dcefff"]),
  sky:   R5(["#123038", "#2f8a9a", "#4fbfcf", "#9fe6ef", "#e0fbff"]),
  gold:  R5(["#3a2a10", "#8a5e1c", "#c3922c", "#e6c262", "#fff1a8"])
};
// 날씨 → 칸 색 (맑음 녹 · 바람 적 · 비 청 · 안개 · 눈 하늘 · 무지개 금)
export const WX_COL = { sun: "green", wind: "red", rain: "blue", fog: "sky", snow: "sky", rainbow: "gold" };
export const RAINBOW5 = [COL.red, COL.gold, COL.green, COL.sky, COL.blue];
export const CREAM = hex("#f4e3b4"), INK = hex("#2a1c14");
