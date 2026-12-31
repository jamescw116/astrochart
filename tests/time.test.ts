import { expect, test } from "vitest";
import { ClockError, momentOf, momentsOf } from "../src/index.ts";
import { deltaT } from "../src/time.ts";

const at = (local: string, zone: string | number) => momentsOf(local, zone).map((m) => m.toISOString().slice(0, 19));

test("the clocks of Hong Kong", () => {
  expect(at("1990-06-15T14:30", "Asia/Hong_Kong")).toEqual(["1990-06-15T06:30:00"]);
  // With summer time
  expect(at("1965-07-01T12:00", "Asia/Hong_Kong")).toEqual(["1965-07-01T03:00:00"]);
  // Put forward at 3:30, and back at 3:30
  expect(at("1976-04-18T03:45", "Asia/Hong_Kong")).toEqual([]);
  expect(at("1976-10-17T03:00", "Asia/Hong_Kong")).toEqual(["1976-10-16T18:00:00", "1976-10-16T19:00:00"]);
  expect(at("1976-10-17T03:30", "Asia/Hong_Kong")).toEqual(["1976-10-16T19:30:00"]);
  // By the sun, before there were time zones
  expect(at("1900-01-01T00:00", "Asia/Hong_Kong")).toEqual(["1899-12-31T16:23:18"]);
});

test("a day that never was, and half an hour of summer time", () => {
  expect(at("2011-12-30T12:00", "Pacific/Apia")).toEqual([]);
  expect(at("2024-04-07T01:45", "Australia/Lord_Howe")).toHaveLength(2);
});

test("British Columbia stays on summer time from 2026", () => {
  expect(at("2025-12-15T12:00", "America/Vancouver")).toEqual(["2025-12-15T20:00:00"]);
  expect(at("2026-12-15T12:00", "America/Vancouver")).toEqual(["2026-12-15T19:00:00"]);
});

test("hours ahead of UTC in place of a zone", () => {
  expect(at("2000-01-01T00:00", 5.5)).toEqual(["1999-12-31T18:30:00"]);
  expect(() => at("2000-01-01T00:00", Number.NaN)).toThrow(RangeError);
});

test("one moment, or an error that says why not", () => {
  expect(() => momentOf("1976-04-18T03:45", "Asia/Hong_Kong")).toThrow(ClockError);
  expect(() => momentOf("1976-10-17T03:00", "Asia/Hong_Kong")).toThrow(expect.objectContaining({ code: "twice" }));
  expect(momentOf("1976-10-17T03:00", "Asia/Hong_Kong", "second").toISOString()).toBe("1976-10-16T19:00:00.000Z");
});

test("no days or hours that do not exist", () => {
  for (const wrong of ["1990-02-30T10:00", "1990-13-01T10:00", "1990-06-15T24:00", "1990-06-15 14:30", "yesterday"]) expect(() => momentsOf(wrong, 0), wrong).toThrow(RangeError);
  expect(() => momentsOf("1990-06-15T14:30", "Asia/Nowhere")).toThrow(RangeError);
});

test("delta T has no jumps where its formulas meet", () => {
  for (let year = 1601; year <= 2200; year++) expect(Math.abs(deltaT(year) - deltaT(year - 1e-6)), String(year)).toBeLessThan(0.7);
});
