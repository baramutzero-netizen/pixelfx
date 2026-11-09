// spellblade-thousand-d 의 몸 앞 절반 — 게임은 유닛 위에 놓는다 (1105 열두째).
import * as B from "./spellblade-thousand-d.js";

export const meta = { ...B.meta, name: B.meta.name + " — front", desc: "The front half of spellblade-thousand-d (see that effect), so the host can layer it.", tags: [...B.meta.tags, "front"], options: { ...B.meta.options, part: "front" } };
export const create = (o) => B.create(o);
