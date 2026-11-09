// sentry-mistshield 의 데포르메 · 몸 앞 절반 (1107 둘째 — 마물 목업 d1·d2) — 게임은 유닛 위에 놓는다.
import * as B from "./sentry-mistshield.js";

export const meta = { ...B.meta, name: B.meta.name + " — chunky front", desc: B.meta.desc.slice(0, 120) + " (chunky front)", tags: [...B.meta.tags, "chunky", "front"], options: { ...B.meta.options, d: true, part: "front" } };
export const create = (o) => B.create(o);
export const HIT = B.HIT, HITS = B.HITS, FINAL = B.FINAL, SET = B.SET;
