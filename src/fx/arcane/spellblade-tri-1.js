// spellblade-tri 의 1 번째 칼 (용사 학원 마법검사 ss_1) — one cut, starting at once: the game lays it on that shot's target.
import * as B from "./spellblade-tri.js";

export const meta = { ...B.meta, name: B.meta.name + " — cut 1", desc: "Cut 1 of spellblade-tri (see that effect), starting at once.", duration: 0.6, options: { ...B.meta.options, cut: 0 } };
export const create = (o) => B.create(o);
