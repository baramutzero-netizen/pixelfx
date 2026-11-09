// sentry-mistshield 의 몸 앞 절반 (1107 둘째 — 마물 목업 d1·d2) — 게임은 유닛 위에 놓는다.
import * as B from "./sentry-mistshield.js";

export const meta = { ...B.meta, name: B.meta.name + " — front", desc: B.meta.desc.slice(0, 120) + " (front)", tags: [...B.meta.tags, "front"], options: { ...B.meta.options, part: "front" } };
export const create = (o) => B.create(o);
export const HIT = B.HIT, HITS = B.HITS, FINAL = B.FINAL, SET = B.SET;
