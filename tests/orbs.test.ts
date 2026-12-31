import { expect, test } from "vitest";
import { DEFAULT_ORBS, orbFrom, orbsFromText, rulesOf } from "../site/orbs.ts";
import { DEFAULT_ASPECT_RULES, aspectsOf } from "../src/aspects.ts";

test("without a choice the rules are those of the package", () => {
  expect(rulesOf(DEFAULT_ORBS)).toEqual(DEFAULT_ASPECT_RULES);
});

test("a wider orb finds more, and 0 finds none", () => {
  const bodies = [{ key: "sun", lon: 0, speed: 1 }, { key: "moon", lon: 99, speed: 13 }, { key: "pluto", lon: 185, speed: 0 }] as const;
  const kinds = (orbs: Partial<typeof DEFAULT_ORBS>) => aspectsOf(bodies, rulesOf({ ...DEFAULT_ORBS, ...orbs })).map((a) => a.kind);
  expect(kinds({})).toEqual([]);
  expect(kinds({ square: 10 })).toEqual(["square"]);
  expect(kinds({ square: 10, far: 6 })).toEqual(["square", "opposition", "square"]);
  expect(kinds({ square: 0, far: 6 })).toEqual(["opposition"]);
});

test("what is typed stays within the limits", () => {
  expect(["7", "7.3", "-2", "99", "", "x"].map((typed) => orbFrom(typed, 4))).toEqual([7, 7.5, 0, 15, 4, 4]);
});

test("the orbs come back, and nothing that is broken", () => {
  const mine = { ...DEFAULT_ORBS, trine: 7.5, others: 0 };
  expect(orbsFromText(JSON.stringify(mine))).toEqual(mine);
  for (const wrong of [null, "", "{", "7", "[]", '{"trine":"<b>","far":null}']) expect(orbsFromText(wrong)).toEqual(DEFAULT_ORBS);
  expect(orbsFromText('{"trine":400,"far":2}')).toEqual({ ...DEFAULT_ORBS, trine: 15, far: 2 });
});
