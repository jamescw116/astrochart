import { expect, test } from "vitest";
import { arc, chartOf, houseOf } from "../src/index.ts";
import type { HouseSystem } from "../src/index.ts";
import { housesFrom } from "../src/houses.ts";
// Worked out once with the Swiss Ephemeris, for the same even time. scripts/compare-swiss.ts compares many thousands more
import expected from "./expected.json" with { type: "json" };

const MINUTE = 1 / 60;

test.each(expected)("$time in $zone", async ({ time, zone, place, bodies, stars, houses }) => {
  const chart = await chartOf({ time, zone, place });
  expect(chart.bodies.map((b) => b.key)).toEqual(Object.keys(bodies));
  for (const b of chart.bodies) {
    const [lon, speed] = bodies[b.key] as [number, number];
    expect(Math.abs(arc(b.lon, lon)), b.key).toBeLessThan(0.5 * MINUTE);
    expect(Math.abs(b.speed - speed), b.key).toBeLessThan(0.3 * MINUTE);
  }
  for (const s of chart.stars) expect(Math.abs(arc(s.lon, stars[s.key])), s.key).toBeLessThan(0.05 * MINUTE);
  for (const [system, cusps] of Object.entries(houses)) {
    const own = (await chartOf({ time, zone, place, houses: system as HouseSystem, asteroids: false, stars: false })).houses!;
    own.cusps.forEach((c, i) => expect(Math.abs(arc(c, cusps[i]!)), `${system} ${i + 1}`).toBeLessThan(0.15 * MINUTE));
  }
});

test("near the poles Placidus and Koch say that another system was used", () => {
  expect(housesFrom(100, 70, 23.44, "P")).toMatchObject({ asked: "P", system: "O" });
  expect(housesFrom(100, 66, 23.44, "K")).toMatchObject({ asked: "K", system: "K" });
  expect(housesFrom(100, 90, 23.44, "R").cusps.every(Number.isFinite)).toBe(true);
});

test("every direction is in one house, also where houses run backwards", () => {
  for (const system of ["P", "K", "O", "R", "C", "E", "W"] as const) for (const lat of [0, 45, -60, 70, -80]) for (let ramc = 5; ramc < 360; ramc += 30) {
    const { cusps } = housesFrom(ramc, lat, 23.44, system);
    cusps.forEach((c, i) => { const next = cusps[(i + 1) % 12]!, wide = arc(c, next); expect(houseOf(c + wide / 2, cusps), `${system} ${lat} ${ramc}`).toBe(i + 1); });
  }
});

test("without a place there are no houses, and what is not wanted stays out", async () => {
  const chart = await chartOf({ time: new Date("1990-06-15T04:00:00Z"), asteroids: false, stars: false });
  expect(chart.houses).toBeNull();
  expect(chart.stars).toEqual([]);
  expect(chart.bodies.map((b) => b.key)).not.toContain("ceres");
});

test("the first and the last day work, and nothing outside", async () => {
  for (const time of ["1600-01-01T00:00", "1899-12-31T23:59", "1900-01-01T00:00", "2100-12-31T23:59", "2101-01-01T00:00", "2200-12-31T23:59"]) for (const zone of [-12, 14]) expect((await chartOf({ time, zone })).bodies.every((b) => Number.isFinite(b.lon) && Number.isFinite(b.speed)), time).toBe(true);
  await expect(chartOf({ time: "1590-01-01T00:00", zone: 0 })).rejects.toThrow(RangeError);
  await expect(chartOf({ time: "2202-01-01T00:00", zone: 0 })).rejects.toThrow(RangeError);
  await expect(chartOf({ time: "2000-01-01T00:00" })).rejects.toThrow(TypeError);
  await expect(chartOf({ time: new Date(NaN) })).rejects.toThrow(RangeError);
  await expect(chartOf({ time: new Date(0), place: { lat: 91, lon: 0 } })).rejects.toThrow(RangeError);
});
