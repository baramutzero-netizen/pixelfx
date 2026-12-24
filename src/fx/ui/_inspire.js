// 용사 학원 — 영감 카드 공용: 다섯 색 (녹 · 하늘 · 적 · 황 · 청) · 포일 넷의 색표.
import { hex } from "../../core/index.js";

export const INSPIRE = {
  green:  ["#0f2a17", "#1d5a2c", "#2f8c3f", "#5cc257", "#a6ea84", "#e4fcc8"],
  sky:    ["#0d2536", "#174d70", "#2a86bd", "#5cc2ea", "#a6e6fb", "#e8fbff"],
  red:    ["#2e0c10", "#661a20", "#b02e33", "#e85a4c", "#f9a58a", "#ffe6da"],
  yellow: ["#2e2006", "#6a4b0c", "#b8861a", "#ecc23e", "#fae58c", "#fffbe0"],
  blue:   ["#10143a", "#1f2c78", "#3449bc", "#6680ea", "#aebefc", "#eef1ff"],
};
export const INK = hex("#1a120e");
export const GOLD = ["#5a3608", "#a8680e", "#e0a524", "#ffd75a", "#fff2b0", "#ffffff"].map(hex);
export const GLASS = ["#2a4a5c", "#5e8ea6", "#9fd0e4", "#d6f3fb", "#ffffff"].map(hex);
export const CLOVER = ["#0d3a1c", "#1f7a36", "#46c25a", "#9cf08a", "#eaffd8"].map(hex);
export const RAINBOW = ["#ff5a6e", "#ffa04a", "#ffe35a", "#6ee07a", "#4ac8ff", "#7a7cff", "#d66aff"].map(hex);
export const pal = (color) => (INSPIRE[color] || INSPIRE.green).map(hex);
