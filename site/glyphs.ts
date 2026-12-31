// Drawn here, not written as characters: those look different on every device, and some phones turn them into emoji.
// Every glyph is one path of lines in a square of 24, without a fill. The style sheet gives colour and width.
import { elementOf } from "../src/angles.ts";
import { ASPECTS, ASTEROIDS, PLANETS, POINTS, SIGNS } from "../src/types.ts";
import type { AspectKind, BodyKey, Element, PlanetKey, SignKey } from "../src/types.ts";

/** A circle as part of a path. */
const o = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export type GlyphKey = BodyKey | SignKey | AspectKind | "star";

export const PATHS: Record<GlyphKey, string> = {
  sun: `${o(12, 12, 8)}${o(12, 12, 0.7)}`,
  moon: "M15.5 4.5a8 8 0 1 0 0 15a9.5 9.5 0 0 1 0-15z",
  mercury: `${o(12, 10.5, 4)}M7.5 3a4.5 3.5 0 0 0 9 0M12 14.5v7M9 18.2h6`,
  venus: `${o(12, 8.3, 5)}M12 13.3v8.2M8.5 17.4h7`,
  mars: `${o(10, 14, 5.7)}M14.1 9.9L20 4M14.8 4H20v5.2`,
  jupiter: "M5.5 8a4 4 0 1 1 7.2 2.3C11 12.8 8.5 14.5 5 16h14.5M15.8 4.5v16.5",
  saturn: "M9 3v12.5M5.8 6.3h7M9 11.5c1.5-2.8 7.2-2.6 7.2 1.3c0 3-3 3.8-3 6c0 1.7 1.7 2.3 3.2 1.3",
  uranus: `M6.5 3.5v9.5M17.5 3.5v9.5M6.5 8.3h11M12 3.5v11.3${o(12, 17.8, 3)}`,
  neptune: "M5 4.5v3.5a7 7 0 0 0 14 0V4.5M12 3v18.5M8.5 18h7",
  pluto: `${o(12, 6, 3)}M6 6.5a6 6 0 0 0 12 0M12 12.5v9M8.5 17.3h7`,
  ceres: "M8.3 5.2a5 5 0 1 1 .7 8.2M12 14v7.5M8.5 18h7",
  pallas: "M12 2.8l4.8 5.7L12 14.2L7.2 8.5zM12 14.2v7.3M8.5 18h7",
  juno: "M12 2.5v19M8.5 17.5h7M7 7.5h10M8.5 4l7 7M15.5 4l-7 7",
  vesta: "M4 12h3l2 8.5h6L17 12h3M9.3 13c0-4 2.7-5 2.7-9.5c0 4.5 2.7 5.5 2.7 9.5",
  chiron: `${o(12, 17.8, 3.5)}M12 14.3V3M17 3.5L12 8.3l5 4.5`,
  northNode: `${o(6.8, 18, 2.4)}${o(17.2, 18, 2.4)}M7.8 15.8C3.5 10.5 6 4 12 4s8.5 6.5 4.2 11.8`,
  lilith: "M14.5 3a6 6 0 1 0 0 11a7.5 7.5 0 0 1 0-11zM11.5 14.5v7M8.3 18.2h6.4",
  aries: "M12 20.5V10c0-4-2-6-4.2-6S4.5 5.6 4.5 7.5S5.7 10 7 10M12 10c0-4 2-6 4.2-6s3.3 1.6 3.3 3.5S18.3 10 17 10",
  taurus: `${o(12, 15, 5.5)}M4.5 3.5c1.5 4 4.3 6 7.5 6s6-2 7.5-6`,
  gemini: "M5 3.8c4.5 2 9.5 2 14 0M5 20.2c4.5-2 9.5-2 14 0M9 5.2v13.6M15 5.2v13.6",
  cancer: `${o(7, 9.8, 2.5)}${o(17, 14.2, 2.5)}M4.5 9.8C5 4.5 14 4 19.8 7.3M19.5 14.2C19 19.5 10 20 4.2 16.7`,
  leo: `${o(7, 14.2, 2.8)}M9.3 12.6C8.3 10.3 7 8.8 7 6.9C7 4.6 9 3.3 11.5 3.3s5 1.8 5 4.8c0 3.5-3 6-3 9.3c0 2 1.2 3.1 2.7 3.1s2.5-.9 2.5-2.3`,
  virgo: "M3.5 5c1.5 0 2 1 2 2.5V17M5.5 7.5C5.5 6 6.5 5 7.8 5S10 6 10 7.5V17M10 7.5C10 6 11 5 12.3 5s2.2 1 2.2 2.5V16c0 2.7 1.5 4.3 5 4.8M14.5 10.5c1-1.9 5-2 5 1.2c0 3.3-3.8 6.3-8 8.5",
  libra: "M4 20h16M4 16h5.2a5.5 5.5 0 1 1 5.6 0H20",
  scorpio: "M3 5c1.5 0 2 1 2 2.5V17M5 7.5C5 6 6 5 7.3 5S9.5 6 9.5 7.5V17M9.5 7.5C9.5 6 10.5 5 11.8 5S14 6 14 7.5V16c0 2.3 1.2 3.3 3 3.3h4M18.7 17l2.3 2.3l-2.3 2.3",
  sagittarius: "M4.5 19.5l15-15M12 4.5h7.5V12M7 11.3l5.7 5.7",
  capricorn: "M3.5 5c2 0 3 1.5 3 4v7M6.5 9c0-2.6 1.2-4 3-4s3 1.4 3 4v8c0 2.6-1.3 4-3.5 4M12.5 15.3a3.3 3.3 0 1 1 3.3 3.3c-1.9 0-3.3-1.3-3.3-3.3",
  aquarius: "M3.5 10.5L7 7l3.3 3.5L13.7 7l3.3 3.5L20.5 7M3.5 17L7 13.5l3.3 3.5l3.4-3.5l3.3 3.5l3.5-3.5",
  pisces: "M6 3.5c4 5 4 12 0 17M18 3.5c-4 5-4 12 0 17M4.5 12h15",
  conjunction: `${o(9.5, 14.5, 4.8)}M13 11l6.5-6.5`,
  sextile: "M12 4v16M5 8l14 8M19 8L5 16",
  square: "M5 5h14v14H5z",
  trine: "M12 4.5L20.5 19h-17z",
  opposition: `${o(6.8, 17.2, 3.4)}${o(17.2, 6.8, 3.4)}M9.3 14.7l5.4-5.4`,
  star: "M12 3l2 7l7 2l-7 2l-2 7l-2-7l-7-2l7-2z",
};

const PLANET_ELEMENT: Record<PlanetKey, Element> = { sun: "fire", moon: "water", mercury: "air", venus: "air", mars: "fire", jupiter: "fire", saturn: "earth", uranus: "air", neptune: "water", pluto: "water" };
const MOOD: Record<AspectKind, string> = { conjunction: "joined", sextile: "easy", trine: "easy", square: "tense", opposition: "tense" };
const has = <T extends string>(list: readonly T[], key: string): key is T => (list as readonly string[]).includes(key);

/** What gives a glyph its colour. It stands on the glyph itself, so that the colour is the same wherever it is drawn. */
export function toneOf(key: GlyphKey): string {
  if (has(PLANETS, key)) return `data-kind="planet" data-element="${PLANET_ELEMENT[key]}"`;
  if (has(SIGNS, key)) return `data-kind="sign" data-element="${elementOf(key)}"`;
  if (has(ASTEROIDS, key)) return `data-kind="asteroid"`;
  if (has(POINTS, key)) return `data-kind="point"`;
  if (has(ASPECTS, key)) return `data-kind="aspect" data-mood="${MOOD[key]}"`;
  return `data-kind="star"`;
}

/** Among words. The words beside it say the same, so it is hidden from screen readers. */
export const glyph = (key: GlyphKey): string => `<svg class="astro-glyph" ${toneOf(key)} viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[key]}"/></svg>`;

/** In the wheel, with its middle at 0,0. */
export const wheelGlyph = (key: GlyphKey, size = 1): string => `<path class="astro-sign" ${toneOf(key)} transform="${size === 1 ? "" : `scale(${size}) `}translate(-12 -12)" d="${PATHS[key]}"/>`;
