// gargoyle-petrify 의 몸 뒤(바닥 층 — 유닛 아래) 장 — 용사 학원 원정 보스 목업 A (1106). 효과와 때(HIT 등)는 gargoyle-petrify.js 그대로.
import * as B from "./gargoyle-petrify.js";

export * from "./gargoyle-petrify.js";
export const meta = { ...B.meta, name: B.meta.name + " — back", tags: [...B.meta.tags, "back"], options: { ...B.meta.options, part: "back" } };
export const create = (o) => B.create(o);
