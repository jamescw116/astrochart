/** Angles are in degrees. A longitude is measured along the ecliptic of date, from 0 (the start of Aries) up to 360. */

export const PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"] as const;
export const ASTEROIDS = ["ceres", "pallas", "juno", "vesta", "chiron"] as const;
export const POINTS = ["northNode", "lilith"] as const;
export const STARS = ["algol", "aldebaran", "sirius", "regulus", "arcturus", "antares", "vega", "fomalhaut"] as const;
export const SIGNS = ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"] as const;
export const ELEMENTS = ["fire", "earth", "air", "water"] as const;
export const ASPECTS = ["conjunction", "sextile", "square", "trine", "opposition"] as const;
/** Placidus, Koch, Porphyry, Regiomontanus, Campanus, Equal, Whole Sign. */
export const HOUSE_SYSTEMS = ["P", "K", "O", "R", "C", "E", "W"] as const;

export type PlanetKey = (typeof PLANETS)[number];
export type AsteroidKey = (typeof ASTEROIDS)[number];
export type PointKey = (typeof POINTS)[number];
export type BodyKey = PlanetKey | AsteroidKey | PointKey;
export type StarKey = (typeof STARS)[number];
export type SignKey = (typeof SIGNS)[number];
export type Element = (typeof ELEMENTS)[number];
export type AspectKind = (typeof ASPECTS)[number];
export type HouseSystem = (typeof HOUSE_SYSTEMS)[number];

export interface PlacedBody {
  key: BodyKey;
  lon: number;
  /** Degrees in one day. Below 0 it is retrograde. */
  speed: number;
}

export interface PlacedStar {
  key: StarKey;
  lon: number;
}

export interface Houses {
  /** The system the cusps are really in. It differs from `asked` where that one has no answer, near the poles. */
  system: HouseSystem;
  asked: HouseSystem;
  /** Twelve longitudes, the first house first. */
  cusps: number[];
  ascendant: number;
  midheaven: number;
}

export interface Aspect {
  between: readonly [BodyKey, BodyKey];
  kind: AspectKind;
  /** How far it is from exact, and how far it may be. */
  off: number;
  orb: number;
  /** Applying: still getting closer to exact. */
  phase: "applying" | "separating";
}

export type Dignity = "domicile" | "exaltation" | "detriment" | "fall";

/** Mutual reception. */
export interface Reception {
  between: readonly [BodyKey, BodyKey];
  /** What the sign of the second is to the first, and the sign of the first to the second. */
  by: readonly [Dignity[], Dignity[]];
  /** Through domicile and exaltation. Otherwise through detriment and fall. */
  helps: boolean;
}

export interface Chart {
  bodies: PlacedBody[];
  stars: PlacedStar[];
  /** Without a time or a place there are none. */
  houses: Houses | null;
  aspects: Aspect[];
  receptions: Reception[];
}
