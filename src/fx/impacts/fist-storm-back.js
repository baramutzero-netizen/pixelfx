// fist-storm 의 몸 뒤 층 (투기 소용돌이 · 적 뒤로 터지는 충격) — 게임은 유닛 아래에 놓는다 (1215).
import * as B from "./fist-storm.js";

export const meta = { ...B.meta, name: B.meta.name + " — back", desc: "The back half of fist-storm (see that effect), so the host can layer it.", tags: [...B.meta.tags, "back"], options: { ...B.meta.options, part: "back" } };
export const create = (o) => B.create(o);
