// sentry-mistshield 의 몸 뒤 · 바닥 층 절반 (1107 둘째 — 마물 목업 d1·d2) — 게임은 바닥 층(유닛 아래)에 놓는다.
import * as B from "./sentry-mistshield.js";

export const meta = { ...B.meta, name: B.meta.name + " — back", desc: B.meta.desc.slice(0, 120) + " (back)", tags: [...B.meta.tags, "back"], options: { ...B.meta.options, part: "back" } };
export const create = (o) => B.create(o);
export const HIT = B.HIT, HITS = B.HITS, FINAL = B.FINAL, SET = B.SET;
