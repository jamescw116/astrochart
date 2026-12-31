import { arc } from "./angles.ts";
import { ASPECTS, PLANETS } from "./types.ts";
import type { Aspect, AspectKind, BodyKey, PlacedBody, PlanetKey } from "./types.ts";

export const ASPECT_ANGLES: Record<AspectKind, number> = { conjunction: 0, sextile: 60, square: 90, trine: 120, opposition: 180 };

/** Schools differ in how far an aspect may be from exact, so all of it can be changed. */
export interface AspectRules {
  /** For each kind, how far it may be off. */
  orbs: Record<AspectKind, number>;
  /** A body that allows less than that. With two of them, the smaller counts. */
  most: Partial<Record<BodyKey, number>>;
}

export const DEFAULT_ASPECT_RULES: AspectRules = {
  orbs: { conjunction: 8, sextile: 6, square: 6, trine: 6, opposition: 8 },
  most: { uranus: 3, neptune: 3, pluto: 3, ceres: 1, pallas: 1, juno: 1, vesta: 1, chiron: 1, northNode: 1, lilith: 1 },
};

const isPlanet = (key: BodyKey): key is PlanetKey => (PLANETS as readonly string[]).includes(key);

/** The aspects between planets, and from planets to asteroids and points. */
export function aspectsOf(bodies: readonly PlacedBody[], rules: AspectRules = DEFAULT_ASPECT_RULES): Aspect[] {
  const found: Aspect[] = [];
  bodies.forEach((a, i) => {
    for (const b of bodies.slice(i + 1)) {
      if (!isPlanet(a.key) && !isPlanet(b.key)) continue;
      const apart = arc(a.lon, b.lon), gap = Math.abs(apart);
      for (const kind of ASPECTS) {
        const orb = Math.min(rules.orbs[kind], rules.most[a.key] ?? Infinity, rules.most[b.key] ?? Infinity), more = gap - ASPECT_ANGLES[kind];
        if (Math.abs(more) > orb) continue;
        // How fast the gap grows. It gets closer to exact when it shrinks while too wide, or grows while too narrow
        const grows = (b.speed - a.speed) * (apart < 0 ? -1 : 1);
        found.push({ between: [a.key, b.key], kind, off: Math.abs(more), orb, phase: more * grows < 0 ? "applying" : "separating" });
      }
    }
  });
  return found;
}
