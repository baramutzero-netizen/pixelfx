// sword-prison 의 적 한 명 판 (front 층) — 감옥 모양은 그대로 두고 범위만 줄인다 (rx 64 · 가운데 한 명) (1215).
import * as B from "./sword-prison.js";

export const meta = { ...B.meta, name: B.meta.name + " (one foe) — front", desc: "sword-prison shrunk round a single foe, front half.", tags: [...B.meta.tags, "solo", "front"], size: [200, 272], origin: [100, 220], options: { ...B.meta.options, part: "front", rx: 64, targets: [[0, -20]] } };
export const create = (o) => B.create(o);
