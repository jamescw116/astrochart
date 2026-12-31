import type { AsteroidData } from "./asteroids.ts";
import { aspectsOf } from "./aspects.ts";
import type { AspectRules } from "./aspects.ts";
import { bodyAt, starsAt } from "./bodies.ts";
import { receptionsOf } from "./dignity.ts";
import type { DignityRules } from "./dignity.ts";
import { housesAt } from "./houses.ts";
import { FIRST_YEAR, LAST_YEAR, instantOf, momentOf } from "./time.ts";
import { ASTEROIDS, PLANETS, POINTS } from "./types.ts";
import type { Chart, HouseSystem } from "./types.ts";

export interface ChartRequest {
  /** A moment, or what a clock showed: `1990-06-15T14:30`. Dates are of the calendar of today, also before a country used it. */
  time: Date | string;
  /** For the time of a clock: the name of its time zone, such as `Asia/Hong_Kong`, or how many hours it was ahead of UTC. */
  zone?: string | number;
  /** When clocks were put back and showed this time twice. Without it, that is a ClockError. */
  which?: "first" | "second";
  /** In degrees, north and east above 0. Without it there are no houses: leave it out too when the time of day is not known. */
  place?: { lat: number; lon: number };
  /** Placidus when nothing is said. */
  houses?: HouseSystem;
  /** Say `false` to leave them out; their data is not loaded then. */
  asteroids?: boolean;
  /** The north node and Lilith. */
  points?: boolean;
  stars?: boolean;
  aspects?: AspectRules;
  /** For the mutual receptions. After Ptolemy when nothing is said. */
  dignities?: DignityRules;
}

/** What `chartOf` needs for its asteroids. A page loads only the years it has to show. */
export const asteroidsFor = async (tt: number): Promise<AsteroidData> => {
  // By the first days of 1900 and of 2101. The data overlap there by some days
  if (tt < -36524.5) return (await import("./data/asteroids-1600.ts")).data;
  if (tt < 36889.5) return (await import("./data/asteroids-1900.ts")).data;
  return (await import("./data/asteroids-2100.ts")).data;
};

/** Works out a whole chart. */
export async function chartOf({ time, zone, which, place, houses = "P", asteroids = true, points = true, stars = true, aspects, dignities }: ChartRequest): Promise<Chart> {
  if (typeof time === "string" && zone === undefined) throw new TypeError("The time of a clock needs its zone");
  const moment = typeof time === "string" ? momentOf(time, zone!, which) : time, ms = moment.getTime();
  // A day more on both sides: what is still 1600 in one place is not yet in another
  if (!(ms >= Date.UTC(FIRST_YEAR, 0, 0) && ms <= Date.UTC(LAST_YEAR + 1, 0, 2))) throw new RangeError(`Only from ${FIRST_YEAR} to ${LAST_YEAR}`);
  if (place && !(Math.abs(place.lat) <= 90 && Math.abs(place.lon) <= 180)) throw new RangeError(`No such place: ${place.lat}, ${place.lon}`);
  const instant = instantOf(moment), data = asteroids ? await asteroidsFor(instant.tt) : undefined;
  const bodies = [...PLANETS, ...(data ? ASTEROIDS : []), ...(points ? POINTS : [])].map((key) => bodyAt(key, instant.tt, data));
  return { bodies, stars: stars ? starsAt(instant.tt) : [], houses: place ? housesAt(instant, place, houses) : null, aspects: aspectsOf(bodies, aspects), receptions: receptionsOf(bodies, dignities) };
}
