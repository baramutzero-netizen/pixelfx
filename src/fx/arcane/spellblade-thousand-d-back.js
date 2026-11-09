// spellblade-thousand-d 의 몸 뒤 · 바닥 층 절반 — 게임은 바닥 층(유닛 아래)에 놓는다 (1105 열두째).
import * as B from "./spellblade-thousand-d.js";

export const meta = { ...B.meta, name: B.meta.name + " — back", desc: "The back half of spellblade-thousand-d (see that effect), so the host can layer it.", tags: [...B.meta.tags, "back"], options: { ...B.meta.options, part: "back" } };
export const create = (o) => B.create(o);
