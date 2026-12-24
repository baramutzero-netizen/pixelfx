// The talking window (a boss's meeting: combat_lab.gd MEETINGS), the kyeong-menu panel's make. Option `part`:
//   "window": the text window, 528 x 68 — ink, a 3 px gold rim lit from the top left, a navy field with a faint
//             lattice (no corner caps, side studs or motes); a shine runs round the rim once a loop.
//   "name":   the speaker's plate, 124 x 24, the same make: it sits on the window's top edge, to the left.
//   "next":   the "more" mark, 17 x 12 at the top left: a gold arrowhead pointing down that bobs 3 px.
// Loops 2.4 s at 20 fps (48 frames).
import { hex } from "../../core/index.js";
import { panel } from "./kyeong-menu.js";

export const meta = {
  name: "Kyeong dialogue",
  desc: "The gold-rimmed navy talking window, its speaker's name plate and a bobbing 'more' arrowhead.",
  tags: ["ui", "dialogue", "panel", "frame", "loop"],
  size: [528, 68],
  origin: [0, 0],
  duration: 2.4,
  loop: true,
  fps: 20,
  bg: "dark",
  options: { part: "window", seed: 6 },
};

const INK = hex("#120d10");
const GOLD = [hex("#8a5a14"), hex("#e8b640"), hex("#fff6d6")];

export function draw(p, t, o) {
  const u = t / meta.duration;
  if (o.part === "name") return panel(p, (u + 0.5) % 1, 124, 24, false, { ...o, plain: true });
  if (o.part === "next") {
    const dy = Math.round(1.5 + 1.5 * Math.sin(u * Math.PI * 2 * 3));   // three bobs a loop, 3 px
    for (let r = 0; r < 9; r++)
      for (let x = r; x <= 16 - r; x++) {
        const edge = x === r || x === 16 - r || r === 0;
        p.px(x, dy + r, edge ? INK : r === 1 ? GOLD[2] : x < 8 ? GOLD[1] : GOLD[0]);
      }
    return;
  }
  panel(p, u, 528, 68, false, { ...o, plain: true });
}
