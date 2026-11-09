// spellblade-tri-d 의 2 번째 칼 (용사 학원 마법검사 ss_1 · 데포르메) — one cut, starting at once: the game lays it on that shot's target.
import * as B from "./spellblade-tri-d.js";

export const meta = { ...B.meta, name: B.meta.name + " — cut 2", desc: "Cut 2 of spellblade-tri-d (see that effect), starting at once.", duration: 0.6, options: { ...B.meta.options, cut: 1 } };
export const create = (o) => B.create(o);
