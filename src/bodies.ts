import { Body, C_AUDAY, Ecliptic, EclipticGeoMoon, GeoMoonState, GeoVector, HelioState, RotateVector, Rotation_EQJ_ECT, Vector, e_tilt } from "astronomy-engine";
import { arc, turn } from "./angles.ts";
import { asteroidAt, isAsteroid } from "./asteroids.ts";
import type { AsteroidData } from "./asteroids.ts";
import { evenTime } from "./time.ts";
import type { BodyKey, PlacedBody, PlacedStar, StarKey } from "./types.ts";
import { STARS } from "./types.ts";

const RAD = Math.PI / 180;
const NAMES = { sun: Body.Sun, mercury: Body.Mercury, venus: Body.Venus, mars: Body.Mars, jupiter: Body.Jupiter, saturn: Body.Saturn, uranus: Body.Uranus, neptune: Body.Neptune, pluto: Body.Pluto } as const;

/** The true north node: where the path the Moon is on just now crosses the ecliptic of date, going north. */
function northNode(tt: number): number {
  const time = evenTime(tt), m = GeoMoonState(time), toDate = Rotation_EQJ_ECT(time);
  const p = RotateVector(toDate, new Vector(m.x, m.y, m.z, time)), v = RotateVector(toDate, new Vector(m.vx, m.vy, m.vz, time));
  // The path stands across r × v. The node is at a right angle to that and to the pole of the ecliptic
  return turn(Math.atan2(p.y * v.z - p.z * v.y, p.x * v.z - p.z * v.x) / RAD);
}

/** The mean apogee of the Moon, put onto the ecliptic. Mean elements after Meeus, "Astronomical Algorithms", chapter 47. */
function lilith(tt: number): number {
  const T = tt / 36525;
  const perigee = 83.3532465 + 4069.0137287 * T - 0.01032 * T ** 2 - T ** 3 / 80053 + T ** 4 / 18999000;
  const node = 125.0445479 - 1934.1362891 * T + 0.0020754 * T ** 2 + T ** 3 / 467441 - T ** 4 / 60616000;
  const along = (perigee + 180 - node) * RAD, tilt = 5.1453964 * RAD;
  return turn(node + Math.atan2(Math.sin(along) * Math.cos(tilt), Math.cos(along)) / RAD + e_tilt(evenTime(tt)).dpsi / 3600);
}

function asteroid(key: Parameters<typeof asteroidAt>[1], tt: number, data: AsteroidData): number {
  const time = evenTime(tt), earth = HelioState(Body.Earth, time);
  let x = 0, y = 0, z = 0, far = 0;
  // It is seen where it was when the light left it
  for (let i = 0; i < 3; i++) {
    const [hx, hy, hz] = asteroidAt(data, key, tt - far / C_AUDAY);
    x = hx - earth.x; y = hy - earth.y; z = hz - earth.z; far = Math.hypot(x, y, z);
  }
  // And the light seems to come from a little ahead of where the Earth is going
  return Ecliptic(new Vector(x / far + earth.vx / C_AUDAY, y / far + earth.vy / C_AUDAY, z / far + earth.vz / C_AUDAY, time)).elon;
}

/** Where a body is seen from the middle of the Earth, along the ecliptic of date. `tt` is in even time. */
export function longitudeOf(key: BodyKey, tt: number, asteroids?: AsteroidData): number {
  if (key === "moon") return turn(EclipticGeoMoon(evenTime(tt)).lon);
  if (key === "northNode") return northNode(tt);
  if (key === "lilith") return lilith(tt);
  if (isAsteroid(key)) {
    if (!asteroids) throw new Error(`${key} needs the data of the asteroids`);
    return asteroid(key, tt, asteroids);
  }
  return Ecliptic(GeoVector(NAMES[key], evenTime(tt), true)).elon;
}

export function bodyAt(key: BodyKey, tt: number, asteroids?: AsteroidData): PlacedBody {
  // The Moon and its node change their speed within hours. For all others a longer look is truer: it evens out the seams of the data
  const h = key === "moon" || key === "northNode" ? 0.02 : 0.25;
  return { key, lon: longitudeOf(key, tt, asteroids), speed: arc(longitudeOf(key, tt - h, asteroids), longitudeOf(key, tt + h, asteroids)) / (2 * h) };
}

/** Right ascension and declination of J2000 in degrees, and how far they move in a year, in thousandths of a second of arc. After the Hipparcos catalogue. */
const CATALOGUE: Record<StarKey, readonly [ra: number, dec: number, raMoves: number, decMoves: number]> = {
  algol: [47.0422185, 40.9556467, 2.99, -1.66],
  aldebaran: [68.9801628, 16.5093024, 63.45, -188.94],
  sirius: [101.2871553, -16.7161159, -546.01, -1223.07],
  regulus: [152.092962, 11.9672088, -248.73, 5.59],
  arcturus: [213.9153003, 19.1824092, -1093.39, -2000.06],
  antares: [247.3519154, -26.4320026, -12.11, -23.3],
  vega: [279.2347348, 38.7836889, 200.94, 286.23],
  fomalhaut: [344.4126927, -29.6222371, 328.95, -164.67],
};

export function starsAt(tt: number): PlacedStar[] {
  const time = evenTime(tt), earth = HelioState(Body.Earth, time), years = tt / 365.25;
  return STARS.map((key) => {
    const [ra0, dec0, raMoves, decMoves] = CATALOGUE[key], dec = (dec0 + (decMoves * years) / 3600000) * RAD, ra = (ra0 + (raMoves * years) / 3600000 / Math.cos(dec0 * RAD)) * RAD;
    return { key, lon: Ecliptic(new Vector(Math.cos(dec) * Math.cos(ra) + earth.vx / C_AUDAY, Math.cos(dec) * Math.sin(ra) + earth.vy / C_AUDAY, Math.sin(dec) + earth.vz / C_AUDAY, time)).elon };
  });
}
