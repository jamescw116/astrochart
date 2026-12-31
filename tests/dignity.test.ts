import { expect, test } from "vitest";
import { DEFAULT_DIGNITY_RULES, SIGNS, dignitiesOf, receptionsOf } from "../src/index.ts";
import type { BodyKey, SignKey } from "../src/index.ts";

const of = (key: BodyKey) => Object.fromEntries(SIGNS.flatMap((s) => { const d = dignitiesOf(key, s); return d.length ? [[s, d.join("+")]] : []; }));
const inSigns = (...all: [BodyKey, SignKey][]) => receptionsOf(all.map(([key, sign]) => ({ key, lon: SIGNS.indexOf(sign) * 30 + 10, speed: 1 })));

test("the table of Ptolemy", () => {
  expect(of("sun")).toEqual({ leo: "domicile", aries: "exaltation", aquarius: "detriment", libra: "fall" });
  expect(of("moon")).toEqual({ cancer: "domicile", taurus: "exaltation", capricorn: "detriment", scorpio: "fall" });
  expect(of("mercury")).toEqual({ gemini: "domicile", virgo: "domicile+exaltation", sagittarius: "detriment", pisces: "detriment+fall" });
  expect(of("venus")).toEqual({ taurus: "domicile", libra: "domicile", pisces: "exaltation", scorpio: "detriment", aries: "detriment", virgo: "fall" });
  expect(of("mars")).toEqual({ aries: "domicile", scorpio: "domicile", capricorn: "exaltation", libra: "detriment", taurus: "detriment", cancer: "fall" });
  expect(of("jupiter")).toEqual({ sagittarius: "domicile", pisces: "domicile", cancer: "exaltation", gemini: "detriment", virgo: "detriment", capricorn: "fall" });
  expect(of("saturn")).toEqual({ capricorn: "domicile", aquarius: "domicile", libra: "exaltation", cancer: "detriment", leo: "detriment", aries: "fall" });
  for (const key of ["uranus", "neptune", "pluto", "ceres", "lilith"] as const) expect(of(key)).toEqual({});
});

test("receptions need something good on both sides, or something bad", () => {
  expect(inSigns(["moon", "leo"], ["sun", "cancer"])).toEqual([{ between: ["moon", "sun"], by: [["domicile"], ["domicile"]], helps: true }]);
  expect(inSigns(["mars", "aquarius"], ["sun", "libra"])).toEqual([{ between: ["mars", "sun"], by: [["detriment"], ["detriment"]], helps: false }]);
  // Venus is at home where Mars is, but Mars is not where Venus is
  expect(inSigns(["mars", "taurus"], ["venus", "leo"])).toEqual([]);
});

test("another school can have its own table", () => {
  const rules = { ...DEFAULT_DIGNITY_RULES, mercury: { domicile: ["gemini", "virgo"], exaltation: ["aquarius"] } } as const;
  expect(dignitiesOf("mercury", "aquarius", rules)).toEqual(["exaltation"]);
  expect(dignitiesOf("mercury", "aquarius")).toEqual([]);
});
