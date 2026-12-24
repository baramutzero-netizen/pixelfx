// 용사 학원 — 레버 아래 카드 토출기가 영감 카드를 뱉는 순간 (토출구 가운데가 원점, 아래로 카드가 나온다).
// 토출구가 그 색으로 번쩍 → 아래로 빛이 쏟아지고 불티가 튄다 · 위 양옆 통풍구에서 김이 두 번(밀어낼 때 · 떨어뜨릴 때) 뿜는다.
// foil 이 있으면 불티가 포일 색 · 모양이 되고, jam(손패 가득)이면 빛 없이 붉은 불티와 그을린 연기만 나온다.
import { Lights, Rng, ease, TAU, WHITE, hex } from "../../core/index.js";
import { Particles, P } from "../../core/sim.js";
import { glint } from "../pickups/_lib.js";
import { GOLD, GLASS, CLOVER, RAINBOW, pal } from "./_inspire.js";

export const meta = {
  name: "Inspiration card dispense",
  desc: "A card dispenser spits a card: the mouth flashes in the card's color, light spills down, sparks spray and two vents puff steam; a jam puffs soot and red sparks.",
  tags: ["ui", "card", "dispenser", "steam", "one-shot"],
  size: [132, 108],
  origin: [66, 38],
  duration: 1.3,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { color: "green", foil: "none", jam: false, seed: 3 },
};

const VENT = [[-15, -9], [15, -9]];         // 통풍구 (토출구 기준, 위 양옆 — 토출기 앞판의 숨구멍)
const STEAM = hex("#efe4cc"), SOOT = hex("#4a3f3c");
export const POP_T = 0.42;                    // 카드를 떨어뜨리는 때 — 두 번째 김

export function create(o) {
  const C = pal(o.color), R = new Rng(o.seed), jam = !!o.jam, foil = jam ? "none" : o.foil || "none";
  const ps = new Particles({ rng: R }), lights = new Lights();
  const sc = jam ? [hex("#ff6a4a"), hex("#ffb07a"), hex("#b02e33")]
    : foil === "gold" ? GOLD.slice(2) : foil === "poly" ? RAINBOW : foil === "lucky" ? CLOVER.slice(1) : foil === "glass" ? GLASS.slice(1) : [C[3], C[4], C[5]];
  if (!jam) { lights.add(0, 4, 30, C[4], 0.7, 0.3); lights.add(0, 2, 10, WHITE, 0.7, 0.12); }
  const puff = (k, delay) => VENT.forEach(([vx, vy], s) => {
    for (let i = 0; i < 5 * k; i++) {
      const dir = s ? 1 : -1;
      ps.spawn(P.VAPOUR, vx + R.range(-1, 1), vy, dir * R.range(14, 40), -R.range(10, 26), R.range(0.55, 0.8), jam ? SOOT : STEAM, R.range(4, 7), delay + R.range(0, 0.06));
    }
  });
  puff(1, 0.02); if (!jam) puff(0.75, POP_T);
  // 토출구 불티 — 양끝에서 아래 · 바깥으로
  const sparks = Array.from({ length: jam ? 8 : foil === "none" ? 12 : 18 }, (_, i) => {
    const side = i % 2 ? 1 : -1, a = Math.PI / 2 + side * R.range(0.5, 1.3), sp = R.range(60, 140);
    return { x: side * R.range(14, 26), y: 1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, life: R.range(0.3, 0.55), age: -(i < 6 ? 0 : POP_T - 0.05) * (jam ? 0 : 1),
      c: sc[i % sc.length], s: R.range(1, 2.2), ph: R.range(0, TAU), rot: R.range(0, TAU), vr: R.range(-12, 12) };
  });
  let t = 0;
  return {
    update(dt) {
      t += dt; lights.update(dt); ps.update(dt);
      for (const s of sparks) {
        s.age += dt; if (s.age < 0 || s.age > s.life) continue;
        s.vx -= s.vx * 3 * dt; s.vy += (foil === "lucky" ? -50 : 220) * dt;
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
      }
    },
    draw(p, layer) {
      if (layer !== "front") ps.draw(p, "back");
      if (layer === "back") return;
      if (!jam) {
        // 토출구 번쩍 — 가로 빛줄이 양끝으로 펴졌다 접힌다 (두 번: 밀 때 · 떨굴 때)
        for (const [t0, k0] of [[0, 1], [POP_T, 0.7]]) {
          const u = (t - t0) / 0.22; if (u < 0 || u > 1) continue;
          const w = 27 * (u < 0.3 ? ease.outExpo(u / 0.3) : 1) * (1 - 0.5 * Math.max(0, u - 0.3)), k = k0 * (1 - u);
          if (u < 0.75) p.rect(-w * (1 - u), -1, w * 2 * (1 - u), 2, u < 0.35 ? WHITE : C[4], 1);
          // 아래로 쏟아지는 빛 — 빛살 몇 줄이 짧아지며 사라진다 (색은 단단히, 부드러움은 빛으로만)
          for (let i = -3; i <= 3; i++) { const L = (10 - Math.abs(i) * 2) * (1 - u) + 2; p.rect(i * 7 - 1, 2, 2, L, Math.abs(i) < 2 ? C[4] : C[3], 1); }
          p.glow(0, 8, 20, C[4], 0.7 * k); p.glow(0, 2, 8, WHITE, 0.4 * k);
        }
      } else {
        // 걸림 — 토출구가 붉게 두 번 깜빡
        const b = Math.floor(t / 0.12);
        if (b < 4 && b % 2 === 0) { p.rect(-26, -1, 52, 2, hex("#ff5a3a"), 0.9); p.glow(0, 0, 12, hex("#ff3a1a"), 0.5); }
      }
      for (const s of sparks) {
        if (s.age < 0 || s.age > s.life) continue;
        const k = 1 - s.age / s.life;
        if (foil === "lucky") { [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => p.dot(s.x + dx, s.y + dy, CLOVER[3], Math.min(1, k * 2))); p.dot(s.x, s.y, CLOVER[4], k * 2); continue; }
        if (foil === "gold") { const wd = Math.abs(Math.cos(s.rot)) * 1.6 + 0.4; p.ellipse(s.x, s.y, wd, 1.7, GOLD[3], Math.min(1, k * 2)); if (wd > 1.2) p.px(s.x, s.y, GOLD[5]); continue; }
        if (k < 0.3 && Math.sin(s.age * 40 + s.ph) < 0) continue;
        glint(p, s.x, s.y, Math.max(1, Math.round(s.s * Math.min(1, k * 2.5))), s.c, 0.35 * k);
      }
      if (!jam) lights.draw(p);
    },
  };
}
