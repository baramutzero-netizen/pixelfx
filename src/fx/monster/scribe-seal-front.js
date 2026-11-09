// scribe-seal 의 몸 앞 절반 (1107 넷째 — 마물 목업 d5).
import * as B from "./scribe-seal.js";

export const meta = { ...B.meta, name: B.meta.name + " — front", desc: B.meta.desc.slice(0, 120) + " (front)", tags: [...B.meta.tags, "front"], options: { ...B.meta.options, part: "front" } };
export const create = (o) => B.create(o);
export const SET = B.SET;
