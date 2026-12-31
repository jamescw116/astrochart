import { houseOf, inSign, signOf } from "../src/angles.ts";
import { dignitiesOf, rulerOf } from "../src/dignity.ts";
import { PLANETS } from "../src/types.ts";
import type { Shown } from "./page.ts";
import type { Words } from "./words.ts";

const two = (value: number) => String(value).padStart(2, "0");
const amount = (degrees: number) => { const all = Math.round(Math.abs(degrees) * 60); return `${Math.floor(all / 60)}°${two(all % 60)}'`; };

/** The whole chart as words, one thing in a line: to copy to somebody, or to an AI. */
export function textOf(w: Words, { clock, place, zone, at, chart }: Shown): string {
  const { bodies, houses, aspects, receptions, stars } = chart, { comma, colon, and } = w.marks;
  const line = (...parts: (string | false)[]) => parts.filter(Boolean).join(comma), part = (title: string, lines: string[]) => (lines.length ? [`\n[${title}]`, ...lines] : []);
  const position = (lon: number) => { const { sign, degrees, minutes } = inSign(lon); return `${w.sign[sign]} ${two(degrees)}°${two(minutes)}'`; };
  const rows = (of: typeof bodies) => of.map((b) => {
    const rules = houses ? houses.cusps.flatMap((c, i) => (rulerOf(signOf(c)) === b.key ? [w.nth(i + 1)] : [])) : [];
    return line(w.bodies[b.key], position(b.lon), b.speed < 0 && w.retrograde, houses !== null && w.inHouse(houseOf(b.lon, houses.cusps)), ...dignitiesOf(b.key, signOf(b.lon)).map((d) => w.standing[d]), rules.length > 0 && `${w.rules}${colon}${rules.join(and)}`);
  });
  const isPlanet = (key: string) => (PLANETS as readonly string[]).includes(key);
  return [
    `${w.moment}${colon}${clock.date} ${clock.time || w.noonInstead} (${zone})`,
    `${w.place}${colon}${place}${at ? ` (${Math.abs(at.lat)}°${at.lat < 0 ? "S" : "N"}, ${Math.abs(at.lon)}°${at.lon < 0 ? "W" : "E"})` : ""}`,
    ...(houses ? [`${w.houses}${colon}${w.system[houses.system]}`] : []),
    ...part(w.planets, rows(bodies.filter((b) => isPlanet(b.key)))),
    ...part(w.others, rows(bodies.filter((b) => !isPlanet(b.key)))),
    ...part(w.receptions, receptions.map((r) => line(w.bodies[r.between[0]], w.bodies[r.between[1]], `${r.helps ? w.helps : w.hinders} (${r.by.map((all) => all.map((d) => w.standing[d]).join(and)).join(" / ")})`))),
    ...part(w.aspects, aspects.map((a) => line(w.bodies[a.between[0]], w.kind[a.kind], w.bodies[a.between[1]], `${w.off} ${amount(a.off)}`, `${w.orb} ${a.orb}°`, a.phase === "applying" ? w.applying : w.separating))),
    ...part(w.house, houses ? houses.cusps.map((c, i) => line(w.nth(i + 1), position(c), `${w.ruler}${colon}${w.bodies[rulerOf(signOf(c))!]}`)) : []),
    ...part(w.stars, stars.map((s) => line(w.star[s.key], position(s.lon)))),
  ].join("\n");
}
