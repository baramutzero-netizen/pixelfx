// sword-prison 의 몸 앞 절반 — 게임은 유닛 위에 놓는다 (1215).
import * as B from "./sword-prison.js";

export const meta = { ...B.meta, name: B.meta.name + " — front", desc: "The front half of sword-prison (see that effect), so the host can layer it.", tags: [...B.meta.tags, "front"], options: { ...B.meta.options, part: "front" } };
export const create = (o) => B.create(o);
