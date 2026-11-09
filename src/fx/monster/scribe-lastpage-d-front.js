// scribe-lastpage 의 데포르메 · 몸 앞 (1107 넷째 — 마물 목업 d5).
import * as B from "./scribe-lastpage.js";

export const meta = { ...B.meta, name: B.meta.name + " — chunky · front", desc: B.meta.desc.slice(0, 120) + " (chunky · front)", tags: [...B.meta.tags, "chunky", "front"], options: { ...B.meta.options, d: true, part: "front" } };
export const create = (o) => B.create(o);
export const HITS = B.HITS, FINAL = B.FINAL;
