import { signOf } from "./angles.ts";
import { PLANETS, SIGNS } from "./types.ts";
import type { BodyKey, Dignity, PlacedBody, PlanetKey, Reception, SignKey } from "./types.ts";

/** Where a planet is at home, and where it is exalted. The other two follow: detriment is across from home, fall across from exaltation. */
export type DignityRules = Partial<Record<PlanetKey, { domicile: readonly SignKey[]; exaltation: readonly SignKey[] }>>;

/** After Ptolemy, Tetrabiblos I, 17 and 19. Uranus, Neptune and Pluto were not known then, and have none. */
export const DEFAULT_DIGNITY_RULES: DignityRules = {
  sun: { domicile: ["leo"], exaltation: ["aries"] },
  moon: { domicile: ["cancer"], exaltation: ["taurus"] },
  mercury: { domicile: ["gemini", "virgo"], exaltation: ["virgo"] },
  venus: { domicile: ["taurus", "libra"], exaltation: ["pisces"] },
  mars: { domicile: ["aries", "scorpio"], exaltation: ["capricorn"] },
  jupiter: { domicile: ["sagittarius", "pisces"], exaltation: ["cancer"] },
  saturn: { domicile: ["capricorn", "aquarius"], exaltation: ["libra"] },
};

const across = (sign: SignKey): SignKey => SIGNS[(SIGNS.indexOf(sign) + 6) % 12]!;

/** The planet that is at home in a sign, and so rules a house that begins there. */
export const rulerOf = (sign: SignKey, rules: DignityRules = DEFAULT_DIGNITY_RULES): PlanetKey | undefined => PLANETS.find((key) => rules[key]?.domicile.includes(sign));

/** How a body stands in a sign. Mostly none or one; Mercury in Virgo has two. */
export function dignitiesOf(key: BodyKey, sign: SignKey, rules: DignityRules = DEFAULT_DIGNITY_RULES): Dignity[] {
  const own = rules[key as PlanetKey];
  if (!own) return [];
  const all: [Dignity, boolean][] = [["domicile", own.domicile.includes(sign)], ["exaltation", own.exaltation.includes(sign)], ["detriment", own.domicile.includes(across(sign))], ["fall", own.exaltation.includes(across(sign))]];
  return all.flatMap(([name, is]) => (is ? [name] : []));
}

/** Pairs of planets of which each stands in a sign that means something to the other: to both something good, or to both something bad. */
export function receptionsOf(bodies: readonly PlacedBody[], rules: DignityRules = DEFAULT_DIGNITY_RULES): Reception[] {
  const planets = bodies.filter((b) => (PLANETS as readonly string[]).includes(b.key));
  const good = (d: Dignity) => d === "domicile" || d === "exaltation";
  return planets.flatMap((a, i) => planets.slice(i + 1).flatMap((b) => [true, false].flatMap((helps): Reception[] => {
    const first = dignitiesOf(a.key, signOf(b.lon), rules).filter((d) => good(d) === helps), second = dignitiesOf(b.key, signOf(a.lon), rules).filter((d) => good(d) === helps);
    return first.length && second.length ? [{ between: [a.key, b.key], by: [first, second], helps }] : [];
  })));
}
