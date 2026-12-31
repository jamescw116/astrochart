import { expect, test } from "vitest";
import { kept, moved } from "../site/closer.ts";
import { WHOLE } from "../site/wheel.ts";

/** What of the drawing is under a point of the picture. */
const under = (v: typeof WHOLE, p: { x: number; y: number }) => ({ x: v.x + p.x / v.zoom, y: v.y + p.y / v.zoom });

test("what is under the pointer stays under it", () => {
  const p = { x: 120, y: -80 }, closer = moved(WHOLE, 2, p), more = moved(closer, 1.5, p);
  expect(under(more, p).x).toBeCloseTo(under(WHOLE, p).x, 9);
  expect(under(more, p).y).toBeCloseTo(under(WHOLE, p).y, 9);
});

test("dragging moves it along, but never past the edge", () => {
  const closer = moved(WHOLE, 3, { x: 0, y: 0 });
  expect(moved(closer, 1, { x: 0, y: 0 }, { x: 30, y: 0 }).x).toBeCloseTo(-10, 9);
  expect(moved(closer, 1, { x: 0, y: 0 }, { x: 9999, y: 0 }).x).toBeCloseTo(-228, 9);
});

test("never smaller than whole", () => {
  expect(moved(moved(WHOLE, 2, { x: 200, y: 0 }), 0.1, { x: 0, y: 0 })).toEqual(WHOLE);
  expect(kept({ zoom: 1.005, x: 5, y: 5 })).toEqual(WHOLE);
});
