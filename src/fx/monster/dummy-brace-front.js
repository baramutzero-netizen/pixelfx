// dummy-brace 의 몸 앞 장 — 용사 학원 원정 보스 목업 A (1106). 효과와 때(HIT 등)는 dummy-brace.js 그대로.
import * as B from "./dummy-brace.js";

export * from "./dummy-brace.js";
export const meta = { ...B.meta, name: B.meta.name + " — front", tags: [...B.meta.tags, "front"], options: { ...B.meta.options, part: "front" } };
export const create = (o) => B.create(o);
