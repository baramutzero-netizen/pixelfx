// fist-storm 의 몸 앞 층 (주먹 · 타격광 · 원뿔 충격파) — 게임은 유닛 위에 놓는다 (1215).
import * as B from "./fist-storm.js";

export const meta = { ...B.meta, name: B.meta.name + " — front", desc: "The front half of fist-storm (see that effect), so the host can layer it.", tags: [...B.meta.tags, "front"], options: { ...B.meta.options, part: "front" } };
export const create = (o) => B.create(o);
