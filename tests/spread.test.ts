import { expect, test } from "vitest";
import { arc } from "../src/angles.ts";
import { spread } from "../site/spread.ts";

test("what has room stays where it is", () => {
  const at = [0, 90, 200];
  spread(at, [10, 10, 10]).forEach((s, i) => expect(arc(at[i]!, s)).toBeCloseTo(0, 9));
});

test("what is together goes apart evenly, also over 0", () => {
  const [a, b] = spread([359, 1], [10, 10]);
  expect(a).toBeCloseTo(355, 9);
  expect(b).toBeCloseTo(5, 9);
});

test("all have their room, and their order stays", () => {
  let seed = 7;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let round = 0; round < 500; round++) {
    const at = Array.from({ length: 17 }, () => random() * 360 * (round % 2 ? 1 : 0.2)), room = at.map(() => 8 + random() * 5), out = spread(at, room);
    const order = at.map((_, i) => i).sort((p, q) => at[p]! - at[q]!);
    order.forEach((i, k) => { const next = order[(k + 1) % order.length]!, gap = (out[next]! - out[i]! + 360) % 360; expect(gap).toBeGreaterThan((room[i]! + room[next]!) / 2 - 1e-6); });
  }
});

test("too many for the circle still come out", () => {
  expect(spread([1, 2, 3, 4], [120, 120, 120, 120]).every(Number.isFinite)).toBe(true);
});
