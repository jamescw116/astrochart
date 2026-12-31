import { ASTEROIDS } from "./types.ts";
import type { AsteroidKey } from "./types.ts";

/**
 * Where the asteroids are around the Sun, for some years. Each path is cut into pieces of the same length, and each piece kept as Chebyshev polynomials for x, y and z.
 * Made from JPL Horizons by scripts/pack-asteroids.ts.
 */
export interface AsteroidData {
  /** Days since noon of 1 January 2000, in even time. */
  from: number;
  to: number;
  /** One step of the whole numbers, in astronomical units. */
  step: number;
  /** Days in a piece, the degree of its polynomials, and the numbers in base64. */
  paths: Record<AsteroidKey, readonly [span: number, degree: number, packed: string]>;
}

const opened = new WeakMap<AsteroidData, Map<AsteroidKey, Int32Array>>();

function numbersOf(data: AsteroidData, key: AsteroidKey): Int32Array {
  let all = opened.get(data);
  if (!all) opened.set(data, (all = new Map()));
  let numbers = all.get(key);
  if (!numbers) {
    const bytes = atob(data.paths[key][2]), out: number[] = [];
    // Seven bits in a byte, the eighth says that more follow. The lowest bit of a number is its sign
    for (let i = 0, value = 0, shift = 1; i < bytes.length; i++) {
      const b = bytes.charCodeAt(i);
      value += (b & 127) * shift;
      if (b & 128) shift *= 128;
      else { out.push(value % 2 ? -(value + 1) / 2 : value / 2); value = 0; shift = 1; }
    }
    all.set(key, (numbers = Int32Array.from(out)));
  }
  return numbers;
}

/** Around the Sun, in astronomical units along the axes of J2000 (equator). */
export function asteroidAt(data: AsteroidData, key: AsteroidKey, tt: number): [number, number, number] {
  if (!(tt >= data.from && tt <= data.to)) throw new RangeError(`No data of ${key} for this time`);
  const [span, degree] = data.paths[key], numbers = numbersOf(data, key), size = degree + 1, pieces = numbers.length / (3 * size);
  const piece = Math.min(Math.floor((tt - data.from) / span), pieces - 1), x = ((tt - data.from - piece * span) / span) * 2 - 1;
  const at = (axis: number) => {
    // Clenshaw's way to add up Chebyshev polynomials. The numbers lie by axis, then degree, then piece: like beside like packs better
    let b1 = 0, b2 = 0;
    for (let k = degree; k > 0; k--) { const b = 2 * x * b1 - b2 + numbers[(axis * size + k) * pieces + piece]!; b2 = b1; b1 = b; }
    return (x * b1 - b2 + numbers[axis * size * pieces + piece]!) * data.step;
  };
  return [at(0), at(1), at(2)];
}

export const isAsteroid = (key: string): key is AsteroidKey => (ASTEROIDS as readonly string[]).includes(key);
