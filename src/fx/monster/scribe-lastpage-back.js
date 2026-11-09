// scribe-lastpage 의 몸 뒤 · 바닥 층 절반 (1107 넷째 — 마물 목업 d5).
import * as B from "./scribe-lastpage.js";

export const meta = { ...B.meta, name: B.meta.name + " — back", desc: B.meta.desc.slice(0, 120) + " (back)", tags: [...B.meta.tags, "back"], options: { ...B.meta.options, part: "back" } };
export const create = (o) => B.create(o);
export const HITS = B.HITS, FINAL = B.FINAL;
