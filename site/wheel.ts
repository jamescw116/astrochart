import { arc, elementOf, inSign, turn } from "../src/angles.ts";
import { PLANETS, SIGNS } from "../src/types.ts";
import type { BodyKey, Chart } from "../src/types.ts";
import { toneOf, wheelGlyph } from "./glyphs.ts";
import { esc, when } from "./html.ts";
import { spread } from "./spread.ts";
import type { Words } from "./words.ts";

/** Distances from the middle. The style sheet counts on them. */
const R = { ends: 304, starName: 318, star: 298.5, edge: 292, band: 250, body: 217, degree: 187, house: 170, aspect: 144 };
/** Half the width of the picture when all of it is seen. */
export const HALF = 342;

export interface View { zoom: number; x: number; y: number }
export const WHOLE: View = { zoom: 1, x: 0, y: 0 };
export const viewBox = ({ zoom, x, y }: View): string => { const half = HALF / zoom; return [x - half, y - half, 2 * half, 2 * half].map((v) => +v.toFixed(3)).join(" "); };
/** Signs and lines grow slower than the picture, so that it opens up. */
export const keepOf = (zoom: number): number => +(1 / Math.sqrt(zoom)).toFixed(4);
/** Close enough to write minutes too, not only degrees. */
export const isExact = (zoom: number): boolean => zoom >= 1.7;

export interface WheelOptions {
  words: Words;
  chart?: Chart | undefined;
  /** The body that is looked at: its aspects stay clear, all others step back. */
  chosen?: BodyKey | undefined;
  view?: View;
  /** Newly drawn: what is inside the ring fades in. */
  comes?: boolean;
}

/** How far the ring of the signs is turned, so that the ascendant is on the left: from -180 to 180. */
export const turnedBy = (chart: Chart | undefined): number => n(arc(0, chart?.houses?.ascendant ?? 0));

const n = (value: number) => +value.toFixed(2);
/** Where an angle of the picture is. 0 is on the left, and they go against the clock. */
const spot = (angle: number, far: number) => { const a = ((180 + angle) * Math.PI) / 180; return { x: n(Math.cos(a) * far), y: n(-Math.sin(a) * far) }; };
const xy = (angle: number, far: number) => { const p = spot(angle, far); return `${p.x} ${p.y}`; };
const ring = (far: number, fine = false) => `<circle class="astro-line${fine ? " astro-fine" : ""}" r="${far}"/>`;
const isPlanet = (key: BodyKey) => (PLANETS as readonly string[]).includes(key);
/** About how wide a word is at 12px: Chinese characters are square, letters about half of that. */
const widthOf = (word: string) => [...word].reduce((w, c) => w + (c > "\u2e80" ? 12 : 6.6), 0);

function signs(turned: number): string {
  const ticks = Array.from({ length: 360 }, (_, i) => `M${xy(i, R.band)}L${xy(i, R.band - (i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4))}`).join("");
  const pieces = SIGNS.map((sign, i) => {
    const from = i * 30, to = from + 30, at = spot(from + 15, (R.edge + R.band) / 2);
    return `<path class="astro-piece" data-element="${elementOf(sign)}" d="M${xy(from, R.edge)}A${R.edge} ${R.edge} 0 0 0 ${xy(to, R.edge)}L${xy(to, R.band)}A${R.band} ${R.band} 0 0 1 ${xy(from, R.band)}Z"/>`
      // Upright again after the ring was turned
      + `<g transform="translate(${at.x} ${at.y})"><g class="astro-turns" style="transform:rotate(${-turned}deg)"><g class="astro-big">${wheelGlyph(sign, 1.05)}</g></g></g>`;
  }).join("");
  return `<g class="astro-turns" style="transform:rotate(${turned}deg)">${pieces}<path class="astro-tick" d="${ticks}"/></g>${ring(R.edge)}${ring(R.band)}`;
}

/** What the wheel is without its frame: drawn again when a chart, a choice or the zoom changes. */
export function wheelInside({ words, chart, chosen, view = WHOLE, comes = false }: WheelOptions): string {
  const asc = chart?.houses?.ascendant ?? 0, turned = turnedBy(chart);
  if (!chart) return signs(0) + `<g class="astro-inner">${ring(R.house, true)}${ring(R.aspect)}</g>`;
  const exact = isExact(view.zoom), keep = keepOf(view.zoom);
  const bodies = chart.bodies.map((b) => ({ ...b, angle: turn(b.lon - asc), small: !isPlanet(b.key) }));
  // The degrees below a body are what needs the room, most of all with minutes and the mark of a retrograde one
  const room = bodies.map((b) => ((exact ? 18 : b.small ? 8.5 : 10) + (b.speed < 0 ? (exact ? 5 : 2.5) : 0)) * keep), drawn = spread(bodies.map((b) => b.angle), room);
  /** Whether a body stands where a line would go. */
  const taken = (angle: number) => drawn.some((d, i) => Math.abs(arc(d, angle)) < room[i]! * 0.48);

  let houses = "";
  if (chart.houses) {
    const { cusps, ascendant, midheaven } = chart.houses;
    houses += cusps.map((cusp, i) => {
      const angle = turn(cusp - asc), wide = turn(cusps[(i + 1) % 12]! - cusp), number = spot(angle + wide / 2, (R.house + R.aspect) / 2);
      // Where a planet stands on the line, the line leaves it free
      const free = taken(angle), line = free ? `M${xy(angle, R.aspect)}L${xy(angle, R.degree - 14)}M${xy(angle, R.body + 17)}L${xy(angle, R.band)}` : `M${xy(angle, R.aspect)}L${xy(angle, R.band)}`;
      return `<path class="astro-line astro-fine" d="${line}"/><text class="astro-house-number" x="${number.x}" y="${number.y}">${i + 1}</text>`;
    }).join("");
    // The two axes on their own: in some house systems no house begins at the midheaven
    houses += ([["ASC", ascendant], ["DSC", ascendant + 180], ["MC", midheaven], ["IC", midheaven + 180]] as const).map(([name, lon]) => {
      const angle = turn(lon - asc), star = chart.stars.map((s) => arc(angle, turn(s.lon - asc))).find((far) => Math.abs(far) < 4);
      // The name makes room for the mark of a star that stands beside it
      const named = star === undefined ? angle : angle + (star < 0 ? 4 : -4), tilt = (named * Math.PI) / 180, at = spot(named, R.ends + 17 * Math.abs(Math.cos(tilt)) + 9 * Math.abs(Math.sin(tilt)));
      // Strong where it crosses the two rings. Between them stand the planets, and the fine line of the house is enough
      return `<path class="astro-line astro-axis" d="M${xy(angle, R.aspect)}L${xy(angle, R.house)}M${xy(angle, R.band)}L${xy(angle, R.edge + 5)}"/><text class="astro-end" x="${at.x}" y="${at.y}">${name}</text>`;
    }).join("");
  }

  const near = new Set<BodyKey>(chosen ? [chosen, ...chart.aspects.flatMap(({ between: [a, b] }) => (a === chosen ? [b] : b === chosen ? [a] : []))] : []);
  const angleOf = new Map(bodies.map((b) => [b.key, b.angle]));
  const aspects = chart.aspects.flatMap(({ between: [a, b], kind, off, orb, phase }) => {
    const from = angleOf.get(a), to = angleOf.get(b);
    if (from === undefined || to === undefined) return [];
    const p = spot(from, R.aspect), q = spot(to, R.aspect), back = chosen !== undefined && a !== chosen && b !== chosen, close = 1 - off / orb;
    return [`<line class="astro-aspect" ${toneOf(kind)} data-phase="${phase}" data-between="${a} ${b}"${when(back, "data-back")} x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" style="stroke-width:calc(${n(0.9 + 1.1 * close)}px * var(--astro-keep, 1));stroke-opacity:${n(0.5 + 0.5 * close)}"/>`];
  }).join("");

  const placed = bodies.map((b, i) => {
    const { degrees, minutes } = inSign(b.lon), at = spot(drawn[i]!, R.body), label = spot(drawn[i]!, R.degree), dot = spot(b.angle, R.aspect);
    return `<g class="astro-planet" ${toneOf(b.key)} data-key="${b.key}"${when(b.key === chosen, "data-on")}${when(chosen !== undefined && !near.has(b.key), "data-back")}><title>${esc(words.bodies[b.key])}</title>`
      + `<path class="astro-stem" d="M${xy(b.angle, R.band)}L${xy(b.angle, R.band - 9)}L${xy(drawn[i]!, R.body + (b.small ? 14 : 18))}"/><g transform="translate(${dot.x} ${dot.y})"><circle class="astro-dot astro-kept" r="${b.small ? 2 : 2.8}"/></g>`
      + `<g transform="translate(${at.x} ${at.y})"><g class="astro-big"><circle class="astro-press" r="${b.small ? 14 : 17}"/>${wheelGlyph(b.key, b.small ? 0.8 : 1.05)}</g></g>`
      + `<text class="astro-degree" x="${label.x}" y="${label.y}">${degrees}°${exact ? `${String(minutes).padStart(2, "0")}′` : ""}${b.speed < 0 ? `<tspan dx="1">${esc(words.retrogradeShort)}</tspan>` : ""}</text></g>`;
  }).join("");

  const ends = chart.houses ? [0, 180, turn(chart.houses.midheaven - asc), turn(chart.houses.midheaven + 180 - asc)] : [];
  const stars = chart.stars.map(({ key, lon }) => {
    const angle = turn(lon - asc), name = words.star[key], at = spot(angle, R.star);
    // The mark stands where the star is. Its name moves along the ring where one of the axes has its own name
    const room = ((widthOf(name) / 2 + 20) / R.starName) * (180 / Math.PI), end = ends.find((e) => Math.abs(arc(e, angle)) < room), side = end === undefined ? angle : end + (arc(end, angle) < 0 ? -room : room);
    // Along the ring, and never upside down
    const p = spot(side, R.starName), up = turn(side) > 180, tilt = n(turn(-side + (up ? -90 : 90)));
    return `<g data-kind="star"><title>${esc(name)}</title><g transform="translate(${at.x} ${at.y})"><g class="astro-kept"><path class="astro-star" data-kind="star" d="M0 -5L1.4 -1.4L5 0L1.4 1.4L0 5L-1.4 1.4L-5 0L-1.4 -1.4Z"/></g></g><text class="astro-star-name" data-kind="star" transform="translate(${p.x} ${p.y}) rotate(${tilt})">${esc(name)}</text></g>`;
  }).join("");

  return signs(turned) + `<g class="astro-inner${comes ? " astro-comes" : ""}">${ring(R.house, true)}${ring(R.aspect)}${houses}${aspects}${stars}${placed}</g>`;
}

/** Makes one body stand out, or none, by changing only what is drawn already: so the style sheet can fade between the two. */
export function lookAt(svg: Element, chart: Chart, key: BodyKey | undefined): void {
  const near = new Set<BodyKey>(key ? [key, ...chart.aspects.flatMap(({ between: [a, b] }) => (a === key ? [b] : b === key ? [a] : []))] : []);
  for (const planet of svg.querySelectorAll(".astro-planet")) {
    const own = planet.getAttribute("data-key") as BodyKey;
    planet.toggleAttribute("data-on", own === key);
    planet.toggleAttribute("data-back", key !== undefined && !near.has(own));
  }
  for (const line of svg.querySelectorAll(".astro-aspect")) line.toggleAttribute("data-back", key !== undefined && !line.getAttribute("data-between")!.split(" ").includes(key));
}

/** Turns the ring of the signs from where it was to where it is drawn, the shorter way. */
export function turnFrom(svg: Element, before: number, now: number): void {
  const start = now - arc(before, now), parts = [...svg.querySelectorAll<SVGElement>(".astro-turns")];
  if (Math.abs(start - now) < 0.01) return;
  // The signs are turned back by as much, to stay upright
  const put = (by: number) => { for (const p of parts) p.style.transform = `rotate(${p.querySelector(".astro-piece") ? by : -by}deg)`; };
  for (const p of parts) p.style.transition = "none";
  put(start);
  svg.getBoundingClientRect(); // Has it drawn there first
  for (const p of parts) p.style.transition = "";
  put(now);
}

export function wheel(options: WheelOptions): string {
  const { words, view = WHOLE } = options;
  return `<svg class="astro-wheel" viewBox="${viewBox(view)}" style="--astro-keep:${keepOf(view.zoom)}"${when(view.zoom > 1, "data-close")}${when(view.zoom >= 1.4, "data-exact")} role="img" aria-label="${esc(words.wheel)}">${wheelInside(options)}</svg>`;
}
