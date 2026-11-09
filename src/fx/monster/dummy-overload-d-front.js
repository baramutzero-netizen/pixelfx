// dummy-overload 의 데포르메 판 몸 앞 장 — 용사 학원 원정 보스 목업 A (1106). 효과와 때(HIT 등)는 dummy-overload.js 그대로.
import * as B from "./dummy-overload.js";

export * from "./dummy-overload.js";
export const meta = { ...B.meta, name: B.meta.name + " (chibi) — front", tags: [...B.meta.tags, "chibi", "front"], options: { ...B.meta.options, chibi: true, part: "front" } };
export const create = (o) => B.create(o);
