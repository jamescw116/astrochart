import { expect, test } from "vitest";
import { aspectsOf } from "../src/aspects.ts";
import type { BodyKey } from "../src/types.ts";

const pair = (a: [BodyKey, number, number], b: [BodyKey, number, number]) => aspectsOf([a, b].map(([key, lon, speed]) => ({ key, lon, speed })));

test("applying and separating, on both sides of exact and over 0 of Aries", () => {
  // The Moon comes up to the square of the Sun, and then leaves it
  expect(pair(["sun", 100, 1], ["moon", 187, 13])).toMatchObject([{ kind: "square", off: 3, phase: "applying" }]);
  expect(pair(["sun", 100, 1], ["moon", 193, 13])).toMatchObject([{ kind: "square", off: 3, phase: "separating" }]);
  // The same from behind
  expect(pair(["sun", 100, 1], ["moon", 7, 13])).toMatchObject([{ kind: "square", off: 3, phase: "applying" }]);
  expect(pair(["sun", 2, 1], ["moon", 358, 13])).toMatchObject([{ kind: "conjunction", off: 4, phase: "applying" }]);
  expect(pair(["sun", 358, 1], ["moon", 2, 13])).toMatchObject([{ kind: "conjunction", off: 4, phase: "separating" }]);
  expect(pair(["sun", 0, 1], ["moon", 177, 13])).toMatchObject([{ kind: "opposition", phase: "applying" }]);
  expect(pair(["sun", 0, 1], ["moon", 183, 13])).toMatchObject([{ kind: "opposition", phase: "separating" }]);
});

test("a retrograde planet can apply to one that is behind it", () => {
  expect(pair(["mars", 50, 0.5], ["mercury", 53, -1])).toMatchObject([{ kind: "conjunction", phase: "applying" }]);
});

test("the stricter of the two decides how far off it may be", () => {
  expect(pair(["sun", 0, 1], ["pluto", 94, 0])).toEqual([]);
  expect(pair(["sun", 0, 1], ["pluto", 92, 0])).toHaveLength(1);
  expect(pair(["sun", 0, 1], ["ceres", 1.5, 0])).toEqual([]);
});

test("none between two asteroids or points", () => {
  expect(pair(["ceres", 10, 0.2], ["lilith", 10, 0.1])).toEqual([]);
});
