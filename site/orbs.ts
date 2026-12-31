import { DEFAULT_ASPECT_RULES } from "../src/aspects.ts";
import type { AspectRules } from "../src/aspects.ts";
import { ASPECTS, ASTEROIDS, POINTS } from "../src/types.ts";

/** How far each kind of aspect may be off, and the most that the far planets and the asteroids and points allow. */
export const ORBS = [...ASPECTS, "far", "others"] as const;
export type OrbKey = (typeof ORBS)[number];
export type Orbs = Record<OrbKey, number>;

/** With more than half of the 30° between two kinds, one pair could have both. */
export const MOST_ORB = 15;
const FAR = ["uranus", "neptune", "pluto"] as const;

const { orbs, most } = DEFAULT_ASPECT_RULES;
export const DEFAULT_ORBS: Orbs = { ...orbs, far: most.pluto!, others: most.ceres! };

export const rulesOf = ({ far, others, ...kinds }: Orbs): AspectRules => ({
  orbs: kinds,
  most: Object.fromEntries([...FAR.map((key) => [key, far]), ...[...ASTEROIDS, ...POINTS].map((key) => [key, others])]) as AspectRules["most"],
});

/** What was typed as an orb, in halves of a degree, or what it was before when it is no number. */
export const orbFrom = (typed: string, before: number): number => {
  const value = typed.trim() === "" ? NaN : Number(typed);
  return Number.isFinite(value) ? Math.min(MOST_ORB, Math.max(0, Math.round(value * 2) / 2)) : before;
};

/** The orbs that were kept; each one that cannot be used is as it is without a choice. */
export function orbsFromText(text: string | null): Orbs {
  let kept: Partial<Record<string, unknown>> = {};
  try { kept = (JSON.parse(text ?? "null") as typeof kept | null) ?? {}; } catch { /* As if there were none */ }
  return Object.fromEntries(ORBS.map((key) => [key, typeof kept[key] === "number" ? orbFrom(String(kept[key]), DEFAULT_ORBS[key]) : DEFAULT_ORBS[key]])) as Orbs;
}
