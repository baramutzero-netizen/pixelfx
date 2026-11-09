// gargoyle-quake 의 데포르메 판 (굵은 테두리 · 단순한 모양 · 파티클 적게) — 용사 학원 원정 보스 목업 A (1106). 효과와 때(HIT 등)는 gargoyle-quake.js 그대로.
import * as B from "./gargoyle-quake.js";

export * from "./gargoyle-quake.js";
export const meta = { ...B.meta, name: B.meta.name + " (chibi)", tags: [...B.meta.tags, "chibi"], options: { ...B.meta.options, chibi: true } };
export const create = (o) => B.create(o);
