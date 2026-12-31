import { expect, test } from "vitest";
import { arc, houseOf, inSign, signOf, turn } from "../src/angles.ts";

test("turn keeps every direction from 0 up to 360", () => {
  expect(turn(-30)).toBe(330);
  expect(turn(720)).toBe(0);
  expect(Object.is(turn(-360), 0)).toBe(true);
  expect(turn(-1e-15)).toBeLessThan(360);
});

test("arc goes the shorter way", () => {
  expect(arc(350, 10)).toBe(20);
  expect(arc(10, 350)).toBe(-20);
  expect(arc(0, 180)).toBe(180);
});

test("minutes are cut off, so nothing is shown in the next sign too early", () => {
  expect(inSign(29.9999)).toEqual({ sign: "aries", degrees: 29, minutes: 59 });
  expect(inSign(30)).toEqual({ sign: "taurus", degrees: 0, minutes: 0 });
  expect(inSign(12.499999999999)).toEqual({ sign: "aries", degrees: 12, minutes: 30 });
  expect(signOf(-0.1)).toBe("pisces");
});

test("houseOf works over 0 of Aries, and a body on a cusp is in the house that begins there", () => {
  const cusps = Array.from({ length: 12 }, (_, i) => turn(345 + i * 30));
  expect(houseOf(350, cusps)).toBe(1);
  expect(houseOf(10, cusps)).toBe(1);
  expect(houseOf(15, cusps)).toBe(2);
  expect(houseOf(344.9, cusps)).toBe(12);
});
