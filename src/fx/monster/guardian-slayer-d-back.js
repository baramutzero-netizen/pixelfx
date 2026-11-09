// guardian-slayer 의 데포르메 · 몸 뒤 절반 (1106 둘째 — 보스 목업 B) — 게임은 바닥 층(유닛 아래)에 놓는다.
import * as B from "./guardian-slayer.js";

export const meta = { ...B.meta, name: B.meta.name + " — chunky back", desc: B.meta.desc.slice(0, 120) + " (chunky · back)", tags: [...B.meta.tags, "chunky", "back"], options: { ...B.meta.options, d: true, part: "back" } };
export const create = (o) => B.create(o);
export const HIT = B.HIT, HITS = B.HITS, FINAL = B.FINAL, SET = B.SET;
