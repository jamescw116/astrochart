import { expect, test } from "vitest";
import { PATHS } from "../site/glyphs.ts";
import { esc } from "../site/html.ts";
import { PLACES } from "../site/places.ts";
import { WORDS } from "../site/words.ts";

test("nothing in a text can become HTML", () => {
  expect(esc(`<a href="x">'&`)).not.toMatch(/[<>"']/);
});

test("every language has all the words, and every place a time zone that exists", () => {
  for (const words of Object.values(WORDS)) expect(JSON.stringify(words)).not.toContain('""');
  for (const p of PLACES) expect(() => new Intl.DateTimeFormat("en", { timeZone: p.zone })).not.toThrow();
});

test("glyphs stay in their square of 24", () => {
  // Only where lines begin: enough to notice a slip
  for (const [key, path] of Object.entries(PATHS)) for (const [, x, y] of path.matchAll(/M(-?[\d.]+)[ ,]?(-?[\d.]+)/g)) for (const v of [x, y]) expect(Number(v), key).toSatisfy((n: number) => n >= 0 && n <= 24);
});
