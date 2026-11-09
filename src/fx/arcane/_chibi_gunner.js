// Chunky (데포르메) shapes for the 용사 학원 마총사 -d effects, in the style of ../holy/_chibi.js: flat fills, a 1 px dark outline, a white highlight —
// a chunky slug, a chunky rune cylinder, a chunky casing and a floor-half test. Files starting with _ are helpers, not effects.
import { TAU, WHITE } from "../../core/index.js";
import { LINE, blob, band } from "../holy/_chibi.js";
import { capsule } from "./_chibi_timemage.js";
export { LINE, pop, shrink, blob, star, band, chevron } from "../holy/_chibi.js";
export { capsule, shape } from "./_chibi_timemage.js";
export { POWDER, ARC, BRASS, SMOKE } from "./_gunner.js";

/** keep() for band(): the far half of a floor ring ("back"), the near half ("front") or all (null). */
export const halfOf = (half) => (half === "back" ? (a) => Math.sin(a) <= 0 : half === "front" ? (a) => Math.sin(a) > 0 : null);

/** A chunky slug: a fat capsule pointing along a, nose at (x, y), length L, radius r — fill, a white nose. */
export function slugC(p, x, y, a, L, r, fill, line = LINE) {
  const c = Math.cos(a), s = Math.sin(a);
  capsule(p, x - c * L, y - s * L, x - c * r, y - s * r, r, fill, true, line);
  blob(p, x - c * r * 0.6, y - s * r * 0.6, r * 0.75, WHITE, 0, line);
}

/** A chunky rune cylinder facing us at (x, y), radius r, turned rot: a thick rim band and six round chambers; lit(i) → colour | 0. */
export function cylC(p, x, y, r, rot, rim, inner, dark, lit, line = LINE) {
  if (r < 3) return;
  band(p, x, y, r, 1, Math.max(2, r * 0.22), rim, inner, null, line);
  for (let i = 0; i < 6; i++) { const a = rot + (i / 6) * TAU, c = lit ? lit(i) : 0; blob(p, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, Math.max(1.2, r * 0.2), c || dark, c ? WHITE : 0, line); }
  blob(p, x, y, Math.max(1, r * 0.14), rim, 0, line);
}

/** A chunky brass casing at (x, y), turned a. */
export function casingC(p, x, y, a, fill, line = LINE) { capsule(p, x - Math.cos(a) * 2, y - Math.sin(a) * 2, x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.3, fill, false, line); }
