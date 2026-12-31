// How far this is from the Swiss Ephemeris, which is no part of this package. Whoever has it can look for themselves:
//   node scripts/compare-swiss.ts <folder of the npm package "sweph"> <folder with its .se1 files and sefstars.txt>
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { arc, turn } from "../src/angles.ts";
import { bodyAt, starsAt } from "../src/bodies.ts";
import { asteroidsFor } from "../src/chart.ts";
import { housesFrom, housesAt } from "../src/houses.ts";
import { ASTEROIDS, HOUSE_SYSTEMS, PLANETS, POINTS, STARS } from "../src/types.ts";

const [where, files] = process.argv.slice(2);
if (!where || !files) throw new Error("Where are sweph and its files?");
const s: any = createRequire(import.meta.url)(resolve(where)), C = s.constants, J2000 = 2451545;
s.set_ephe_path(resolve(files));
const IDS: Record<string, number> = { sun: C.SE_SUN, moon: C.SE_MOON, mercury: C.SE_MERCURY, venus: C.SE_VENUS, mars: C.SE_MARS, jupiter: C.SE_JUPITER, saturn: C.SE_SATURN, uranus: C.SE_URANUS, neptune: C.SE_NEPTUNE, pluto: C.SE_PLUTO, ceres: C.SE_CERES, pallas: C.SE_PALLAS, juno: C.SE_JUNO, vesta: C.SE_VESTA, chiron: C.SE_CHIRON, northNode: C.SE_TRUE_NODE, lilith: C.SE_MEAN_APOG };
let seed = 20261230;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

for (const [name, a, b] of [["1600-1800", 2305448, 2378497], ["1800-1900", 2378497, 2415020], ["1900-2030", 2415020, 2462502], ["2030-2100", 2462502, 2488434], ["2101-2200", 2488434, 2524958]] as const) {
  const lines: string[] = [];
  for (const key of [...PLANETS, ...ASTEROIDS, ...POINTS]) {
    let lon = 0, speed = 0, direction = 0, n = 0;
    for (let i = 0; i < 600; i++) {
      const tt = a + random() * (b - a) - J2000, r = s.calc(tt + J2000, IDS[key], C.SEFLG_SWIEPH | C.SEFLG_SPEED);
      if (r.flag < 0) continue;
      const own = bodyAt(key, tt, await asteroidsFor(tt));
      n++; lon = Math.max(lon, Math.abs(arc(own.lon, r.data[0])) * 60); speed = Math.max(speed, Math.abs(own.speed - r.data[3]) * 60);
      if (own.speed < 0 !== r.data[3] < 0) direction++;
    }
    lines.push(n ? `${key} ${lon.toFixed(2)}′ (speed ${speed.toFixed(2)}′ a day${direction ? `, other direction ${direction} of ${n}` : ""})` : `${key}: nothing to compare with`);
  }
  let most = 0, which = "";
  for (let i = 0; i < 200; i++) {
    const tt = a + random() * (b - a) - J2000;
    for (const star of starsAt(tt)) { const r = s.fixstar2(star.key[0]!.toUpperCase() + star.key.slice(1), tt + J2000, C.SEFLG_SWIEPH); if (r.flag < 0) throw new Error(r.error); const d = Math.abs(arc(star.lon, r.data[0])) * 60; if (d > most) { most = d; which = star.key; } }
  }
  console.log(`${name}\n  ${lines.join("\n  ")}\n  ${STARS.length} stars, at most ${most.toFixed(2)}′ (${which})`);
}

console.log("\nHouses, from the same angles of the sky");
for (const system of HOUSE_SYSTEMS) for (const [name, low, high] of [["up to 60°", 0, 60], ["60° to 66°", 60, 66], ["67° to 89°", 67, 89]] as const) {
  let most = 0, other = 0, turned = 0, example = "";
  for (let i = 0; i < 4000; i++) {
    const ramc = random() * 360, lat = (low + random() * (high - low)) * (random() < 0.5 ? -1 : 1), tilt = 23.4 + random() * 0.09, r = s.houses_armc(ramc, lat, tilt, system), own = housesFrom(ramc, lat, tilt, system);
    if (r.flag < 0 !== (own.system !== own.asked)) other++;
    const d = Math.max(...own.cusps.map((c, k) => Math.abs(arc(c, r.data.houses[k]))));
    if (Math.abs(d - 180) < 1e-3 || Math.abs(arc(own.ascendant, r.data.points[0])) > 90) turned++;
    else if (d > most) { most = d; example = `${ramc.toFixed(3)} ${lat.toFixed(3)}`; }
  }
  console.log(`  ${system} ${name}: at most ${(most * 60).toFixed(4)}′${most > 0.01 ? ` at ${example}` : ""}${turned ? `, ${turned} with the ascendant across` : ""}${other ? `, ${other} where only one of the two has an answer` : ""}`);
}
let axes = 0;
for (let i = 0; i < 3000; i++) {
  const tt = -146096 + random() * 219509, dt = s.deltat(tt + J2000), place = { lat: random() * 120 - 60, lon: random() * 360 - 180 }, own = housesAt({ ut: tt - dt, tt }, place, "P"), r = s.houses(tt - dt + J2000, place.lat, place.lon, "P");
  axes = Math.max(axes, Math.abs(arc(own.ascendant, r.data.points[0])), Math.abs(arc(own.midheaven, turn(r.data.points[1]))));
}
console.log(`  Ascendant and midheaven from a time, 1600 to 2200: at most ${(axes * 60).toFixed(3)}′`);
