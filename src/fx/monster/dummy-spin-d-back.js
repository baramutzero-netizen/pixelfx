// dummy-spin 의 데포르메 판 몸 뒤(바닥 층) 장 — 용사 학원 원정 보스 목업 A (1106). 효과와 때(HIT 등)는 dummy-spin.js 그대로.
import * as B from "./dummy-spin.js";

export * from "./dummy-spin.js";
export const meta = { ...B.meta, name: B.meta.name + " (chibi) — back", tags: [...B.meta.tags, "chibi", "back"], options: { ...B.meta.options, chibi: true, part: "back" } };
export const create = (o) => B.create(o);
