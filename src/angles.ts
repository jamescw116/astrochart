import { ELEMENTS, SIGNS } from "./types.ts";
import type { Element, SignKey } from "./types.ts";

/** The same direction, from 0 up to 360. */
export const turn = (degrees: number): number => {
  const d = degrees % 360;
  // The second step is for a tiny negative number, which would round to 360 itself
  return d < 0 ? (d + 360) % 360 : d + 0;
};

/** From `from` to `to` the shorter way: above -180, up to 180. */
export const arc = (from: number, to: number): number => {
  const d = turn(to - from);
  return d > 180 ? d - 360 : d;
};

export const signOf = (lon: number): SignKey => SIGNS[Math.floor(turn(lon) / 30)]!;
export const elementOf = (sign: SignKey): Element => ELEMENTS[SIGNS.indexOf(sign) % 4]!;

/** The number of the house, 1 to 12. */
export const houseOf = (lon: number, cusps: readonly number[]): number => {
  // Beyond the polar circles the houses of Regiomontanus and Campanus can run backwards through the signs
  const wide = (i: number, way: number) => turn(way * (cusps[(i + 1) % 12]! - cusps[i]!)), way = cusps.reduce((sum, _, i) => sum + wide(i, 1), 0) > 361 ? -1 : 1;
  for (let i = 0; i < 12; i++) if (turn(way * (lon - cusps[i]!)) < wide(i, way)) return i + 1;
  return 12;
};

/** Whole degrees and minutes in the sign. Minutes are cut off, not rounded: 29°59′ never becomes the next sign. */
export const inSign = (lon: number): { sign: SignKey; degrees: number; minutes: number } => {
  // A hair more, so that 12.5 kept as 12.499999999 is still 30 minutes
  const within = Math.min(turn(lon) % 30 + 1e-9, 30 - 1e-9), degrees = Math.floor(within);
  return { sign: signOf(lon), degrees, minutes: Math.floor((within - degrees) * 60) };
};
