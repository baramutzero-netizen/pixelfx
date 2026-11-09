// spellblade-cut 의 데포르메 판 (용사 학원 마법검사 ss_b) — a chunky lilac crescent with a white edge sweeps down through the chest, a big star pops
// at 0.08 s and three chunky chips fly on. (0, 0) is the feet; she stands to the left.
import { fit, clamp, ease } from "../../core/index.js";
import { pop, shrink, star, blob, crescentC, SPELL, STEEL } from "./_chibi_spellsword.js";
import { HIT } from "./spellblade-cut.js";

export const meta = {
  name: "Spellblade cut (chibi)",
  desc: "Chunky: a lilac crescent with a white edge sweeps down through the chest, a big star pops and three chips fly on.",
  tags: ["arcane", "impact", "slash", "sword", "spellsword", "chibi", "one-shot"],
  size: [100, 92], origin: [48, 80], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: SPELL },
};

const CY = -18;

/** One chunky cut starting at t0 (used by spellblade-tri-d too). */
export function cutD(p, t, t0, A, S, k = {}) {
  const { cx = 2, cy = CY, r = 22, sy = 0.78, a0 = -2.3, a1 = 0.9, w = 7, chips = [[0.1, 1], [0.6, 0], [1.0, 1]], big = 1 } = k;
  const lt = t - t0; if (lt < 0 || lt > 0.62) return;
  const head = ease.outCubic(clamp(lt / HIT)), tail = ease.inQuad(clamp((lt - HIT * 0.8) / 0.26));
  crescentC(p, cx, cy, r, sy, a0, a1, w, A[5], head, tail);
  chips.forEach(([a, c]) => { const u = clamp((lt - HIT) / 0.4); if (u <= 0 || u >= 1) return; const tt = u * 0.4;
    blob(p, 4 + Math.cos(a) * 60 * tt, CY + Math.sin(a) * 60 * tt + 70 * tt * tt, 2 * shrink(lt, HIT + 0.2, HIT + 0.4), c ? S[6] : A[5], c ? 0 : A[6]); });
  star(p, 4, CY, 11 * big * pop(lt, HIT, 0.08) * shrink(lt, HIT + 0.08, HIT + 0.28), A[5], 0.2);
}

export function create(o) {
  const A = fit(o.palette, 8), S = fit(STEEL, 8);
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) { cutD(p, t, 0, A, S); } };
}
