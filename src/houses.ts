import { SiderealTime, e_tilt } from "astronomy-engine";
import { turn } from "./angles.ts";
import { turningTime } from "./time.ts";
import type { Instant } from "./time.ts";
import type { HouseSystem, Houses } from "./types.ts";

const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD), tan = (d: number) => Math.tan(d * RAD);
const asin = (v: number) => Math.asin(Math.max(-1, Math.min(1, v))) / RAD, atan = (v: number) => Math.atan(v) / RAD, atan2 = (y: number, x: number) => Math.atan2(y, x) / RAD;

/**
 * Cusps from the angles of the sky.
 * @param ramc the right ascension that is on the meridian, in degrees
 * @param lat the latitude of the place
 * @param tilt how far the ecliptic is tilted against the equator
 */
export function housesFrom(ramc: number, lat: number, tilt: number, asked: HouseSystem): Houses {
  // At the pole itself every direction is south
  const at = Math.max(-89.9999, Math.min(89.9999, lat));
  /** The point of the ecliptic that rises when `ra` is on the meridian, at a place where the pole stands `pole` high. */
  const rises = (ra: number, pole: number) => turn(atan2(cos(ra), -(sin(ra) * cos(tilt) + tan(pole) * sin(tilt))));
  /** The point of the ecliptic with this right ascension. */
  const above = (ra: number) => turn(atan2(sin(ra), cos(ra) * cos(tilt)));
  // Beyond the polar circles the point that rises can come before the midheaven. The custom, which the Swiss Ephemeris follows too, is to take the point across as the ascendant then.
  // Regiomontanus and Campanus turn as a whole, with the midheaven, and their houses run backwards through the signs there
  const highest = above(ramc), east = rises(ramc, at), across = turn(east - highest) > 180 ? 180 : 0, whole = asked === "R" || asked === "C";
  const ascendant = turn(east + across), midheaven = turn(highest + (whole ? across : 0));

  // From the 11th, 12th, 2nd and 3rd all others follow: they stand across
  const from = (h11: number, h12: number, h2: number, h3: number) => [ascendant, h2, h3, midheaven + 180, h11 + 180, h12 + 180, ascendant + 180, h2 + 180, h3 + 180, midheaven, h11, h12].map(turn);
  const every30 = (start: number) => Array.from({ length: 12 }, (_, i) => turn(start + i * 30));
  /** A third of the way along the ecliptic, between the axes. */
  const porphyry = () => { const up = turn(ascendant - midheaven) / 3, down = turn(midheaven + 180 - ascendant) / 3; return from(midheaven + up, midheaven + 2 * up, ascendant + down, ascendant + 2 * down); };
  /** Circles through the north and south of the horizon, which cross the equator `h` degrees east of the meridian. */
  const circle = (h: number) => rises(ramc + h - 90, atan(tan(at) * sin(h))) + across;
  /** The point that has done `part` of its way between the meridian and the horizon. How long that way is depends on the point, so it is found step by step. */
  const placidus = (start: number, part: number) => {
    const way = (ra: number) => ramc + start + part * asin(tan(at) * tan(tilt) * sin(ra)) - ra;
    // `way` falls all the time where this system works, so its zero can be closed in on
    let low = ramc + start - 90 * part - 1, high = ramc + start + 90 * part + 1;
    for (let i = 0; i < 50; i++) { const mid = (low + high) / 2; if (way(mid) > 0) low = mid; else high = mid; }
    return above((low + high) / 2);
  };
  const cusps: Record<HouseSystem, () => number[]> = {
    P: () => from(placidus(30, 1 / 3), placidus(60, 2 / 3), placidus(120, 2 / 3), placidus(150, 1 / 3)),
    // A third of the time in which the point at the midheaven came up from the horizon
    K: () => { const third = (90 + asin(tan(at) * tan(tilt) * sin(ramc))) / 3; return from(rises(ramc - 2 * third, at), rises(ramc - third, at), rises(ramc + third, at), rises(ramc + 2 * third, at)); },
    O: porphyry,
    // The equator in equal parts
    R: () => from(circle(30), circle(60), circle(120), circle(150)),
    // The circle through east, west and the point overhead in equal parts
    C: () => { const up = (a: number) => circle(atan2(sin(a) * cos(at), cos(a))); return from(up(30), up(60), up(120), up(150)); },
    E: () => every30(ascendant),
    W: () => every30(Math.floor(ascendant / 30) * 30),
  };
  // Beyond the polar circles some points never rise, and these two need all of them to
  const works = !((asked === "P" || asked === "K") && Math.abs(at) >= 90 - tilt), system = works ? asked : "O";
  return { system, asked, cusps: cusps[system](), ascendant, midheaven };
}

export function housesAt(instant: Instant, place: { lat: number; lon: number }, system: HouseSystem): Houses {
  const time = turningTime(instant);
  return housesFrom(turn(SiderealTime(time) * 15 + place.lon), place.lat, e_tilt(time).tobl, system);
}
