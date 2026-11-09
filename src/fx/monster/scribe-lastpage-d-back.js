// scribe-lastpage 의 데포르메 · 몸 뒤 (1107 넷째 — 마물 목업 d5).
import * as B from "./scribe-lastpage.js";

export const meta = { ...B.meta, name: B.meta.name + " — chunky · back", desc: B.meta.desc.slice(0, 120) + " (chunky · back)", tags: [...B.meta.tags, "chunky", "back"], options: { ...B.meta.options, d: true, part: "back" } };
export const create = (o) => B.create(o);
export const HITS = B.HITS, FINAL = B.FINAL;
