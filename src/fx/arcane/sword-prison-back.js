// sword-prison 의 몸 뒤 · 바닥 층 절반 — 게임은 유닛 아래에 놓는다 (1215).
import * as B from "./sword-prison.js";

export const meta = { ...B.meta, name: B.meta.name + " — back", desc: "The back half of sword-prison (see that effect), so the host can layer it.", tags: [...B.meta.tags, "back"], options: { ...B.meta.options, part: "back" } };
export const create = (o) => B.create(o);
