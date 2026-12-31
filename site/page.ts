import { houseOf, inSign, signOf } from "../src/angles.ts";
import { FIRST_YEAR, LAST_YEAR } from "../src/time.ts";
import { dignitiesOf } from "../src/dignity.ts";
import { HOUSE_SYSTEMS, PLANETS } from "../src/types.ts";
import type { Aspect, BodyKey, Chart, Dignity, HouseSystem, PlacedBody } from "../src/types.ts";
import { glyph } from "./glyphs.ts";
import { esc, when } from "./html.ts";
import { MOST_ORB, ORBS } from "./orbs.ts";
import type { OrbKey, Orbs } from "./orbs.ts";
import { PLACES, REGIONS } from "./places.ts";
import { textOf } from "./text.ts";
import { wheel } from "./wheel.ts";
import type { View } from "./wheel.ts";
import { LANGS, WORDS } from "./words.ts";
import type { Lang, Words } from "./words.ts";

export const TABS = ["chart", "facts", "text"] as const;
export type Tab = (typeof TABS)[number];
export const SCHEMES = ["", "light", "dark"] as const;
export type Scheme = (typeof SCHEMES)[number];

export interface FormState {
  date: string;
  time: string;
  noTime: boolean;
  /** A key of PLACES, or "" for coordinates of one's own. */
  place: string;
  houses: HouseSystem;
  asteroids: boolean;
  stars: boolean;
}

export interface Shown {
  /** As it is read, and as it stands in the form. */
  date: string;
  time: string;
  clock: { date: string; time: string };
  place: string;
  zone: string;
  at?: { lat: number; lon: number } | undefined;
  chart: Chart;
}

export interface AppState {
  lang: Lang;
  scheme: Scheme;
  /** What it is now, also when it follows the system. */
  dark?: boolean | undefined;
  form: FormState;
  orbs: Orbs;
  /** The orbs are shown in place of the form. */
  settings?: boolean | undefined;
  tab: Tab;
  shown?: Shown | undefined;
  chosen?: BodyKey | undefined;
  view?: View | undefined;
  /** The chart is new and may come in slowly. */
  comes?: boolean | undefined;
  /** What is wrong with the time of the form. */
  clock?: "twice" | "skipped" | undefined;
  /** Which of the two, when clocks showed it twice. */
  which?: "first" | "second" | undefined;
  /** Something else went wrong. */
  failed?: boolean | undefined;
}

const ICONS = {
  down: "M6 9l6 6l6-6", plus: "M12 5v14M5 12h14", minus: "M5 12h14", sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5", moon: "M19.5 14.6A8 8 0 1 1 9.4 4.5a6.5 6.5 0 0 0 10.1 10.1z",
  gear: "M10.3 5.2L10.6 2.5L13.4 2.5L13.7 5.2L15.6 6L17.7 4.3L19.7 6.3L18 8.4L18.8 10.3L21.5 10.6L21.5 13.4L18.8 13.7L18 15.6L19.7 17.7L17.7 19.7L15.6 18L13.7 18.8L13.4 21.5L10.6 21.5L10.3 18.8L8.4 18L6.3 19.7L4.3 17.7L6 15.6L5.2 13.7L2.5 13.4L2.5 10.6L5.2 10.3L6 8.4L4.3 6.3L6.3 4.3L8.4 6zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6",
  warn: "M12 4L21 19.5H3zM12 10v4.5M12 17v.2", wrong: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M12 8v5M12 16v.2",
};
const icon = (name: keyof typeof ICONS) => `<svg class="astro-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
const two = (value: number) => String(value).padStart(2, "0");
/** For an amount, e.g. how far off an aspect is. */
const minutesOf = (degrees: number) => { const all = Math.round(Math.abs(degrees) * 60); return `${Math.floor(all / 60)}°${two(all % 60)}′`; };
const isPlanet = (b: PlacedBody) => (PLANETS as readonly string[]).includes(b.key);

const field = (id: string, label: string, body: string) => `<div class="astro-field"><label class="astro-label" for="${id}">${esc(label)}</label><div class="astro-field-body">${body}</div></div>`;
const options = (all: readonly (readonly [value: string, name: string])[], chosen: string) => all.map(([value, name]) => `<option value="${esc(value)}"${when(value === chosen, "selected")}>${esc(name)}</option>`).join("");
const selectOf = (id: string, inside: string) => `<span class="astro-select"><select class="astro-input astro-md" id="${id}" name="${id}">${inside}</select>${icon("down")}</span>`;
const select = (id: string, all: readonly (readonly [string, string])[], chosen: string) => selectOf(id, options(all, chosen));
const check = (name: string, words: string, on: boolean, type = "checkbox", value = "") => `<label class="astro-check"><input type="${type}" name="${name}"${value && ` value="${value}"`}${when(on, "checked")}>${esc(words)}</label>`;
const alertBox = (kind: "warning" | "error", title: string, hint: string, more = "") => `<div class="astro-alert${kind === "warning" ? " astro-alert-warning" : ""}" role="alert">${icon(kind === "warning" ? "warn" : "wrong")}<div class="astro-alert-text"><strong>${esc(title)}</strong><div>${esc(hint)}</div>${more}</div></div>`;

function orbsPart({ lang, orbs }: AppState): string {
  const w = WORDS[lang], names: Record<OrbKey, string> = { ...w.kind, far: w.orbFar, others: w.orbOthers };
  const row = (key: OrbKey) => `<div class="astro-orb"><label class="astro-named" for="orb-${key}">${key === "far" || key === "others" ? "" : glyph(key)}${esc(names[key])}</label><input class="astro-input astro-md" id="orb-${key}" name="${key}" type="number" inputmode="decimal" min="0" max="${MOST_ORB}" step="0.5" value="${orbs[key]}"><span aria-hidden="true">°</span></div>`;
  return `<form aria-label="${esc(w.orbs)}" data-form="orbs" novalidate><div class="astro-field"><div class="astro-hint">${esc(w.orbsHint)}</div></div>`
    + `<div class="astro-orbs">${ORBS.slice(0, -2).map(row).join("")}</div>`
    + `<div class="astro-orbs"><div class="astro-hint">${esc(w.orbMost)}</div>${ORBS.slice(-2).map(row).join("")}</div>`
    + `<div class="astro-send"><button class="astro-button astro-lg astro-button-primary" type="submit">${esc(w.done)}</button><button class="astro-button astro-lg astro-button-quiet" type="button" data-do="defaults">${esc(w.defaults)}</button></div></form>`;
}

/** What is in the panel: the form, or the orbs, and the button that changes between them. */
export function panelPart(state: AppState): string {
  const w = WORDS[state.lang];
  return `<div class="astro-head"><h2>${esc(state.settings ? w.orbs : w.form)}</h2><button class="astro-button astro-md astro-button-quiet astro-icon-button astro-gear" type="button" data-do="settings" aria-pressed="${state.settings === true}" aria-label="${esc(w.orbs)}" title="${esc(w.orbs)}">${icon("gear")}</button></div>${state.settings ? orbsPart(state) : formPart(state)}`;
}

function formPart({ lang, form, clock, which = "first", failed }: AppState): string {
  const w = WORDS[lang], at = LANGS.indexOf(lang);
  return `<form aria-label="${esc(w.form)}">`
    + `<div class="astro-field-row" style="--astro-least:118px">`
    + field("date", w.date, `<input class="astro-input astro-md" id="date" name="date" type="date" min="${FIRST_YEAR}-01-01" max="${LAST_YEAR}-12-31" required value="${esc(form.date)}">`)
    + field("time", w.time, `<input class="astro-input astro-md" id="time" name="time" type="time"${when(!form.noTime, "required")}${when(form.noTime, "disabled")}${when(clock === "skipped", `aria-invalid="true"`)} value="${esc(form.time)}">`)
    + `</div><div>${check("noTime", w.noTime, form.noTime)}</div>`
    + (clock === "twice" ? alertBox("warning", w.twice, w.twiceHint, check("which", w.first, which === "first", "radio", "first") + check("which", w.second, which === "second", "radio", "second")) : clock === "skipped" ? alertBox("error", w.skipped, w.skippedHint) : "")
    + field("place", w.place, selectOf("place", REGIONS.map((r) => `<optgroup label="${esc(w.region[r])}">${options(PLACES.filter((p) => p.region === r).map((p) => [p.key, p.name[at]!] as const), form.place)}</optgroup>`).join("")))
    + field("houses", w.houses, select("houses", HOUSE_SYSTEMS.map((s) => [s, w.system[s]] as const), form.houses))
    + `<div class="astro-field" role="group" aria-label="${esc(w.more)}"><span class="astro-label">${esc(w.more)}</span><div class="astro-field-body">${check("asteroids", w.showAsteroids, form.asteroids)}${check("stars", w.showStars, form.stars)}</div></div>`
    + (failed ? alertBox("error", w.failed, w.failedHint) : "")
    + `<div class="astro-send"><button class="astro-button astro-lg astro-button-primary" type="submit">${esc(w.draw)}</button><button class="astro-button astro-lg astro-button-quiet" type="button" data-do="now">${esc(w.now)}</button></div></form>`;
}

const signNamed = (w: Words, lon: number) => `<span class="astro-named">${glyph(signOf(lon))}${esc(w.sign[signOf(lon)])}</span>`;
const inSignText = (lon: number) => { const { degrees, minutes } = inSign(lon); return `${degrees}°${two(minutes)}′`; };
const retro = (w: Words, b: PlacedBody) => (b.speed < 0 ? `<abbr title="${esc(w.retrograde)}">${esc(w.retrogradeShort)}</abbr>` : "");
const phase = (w: Words, a: Aspect) => esc(a.phase === "applying" ? w.applying : w.separating);

export function listPart({ lang, shown, chosen }: AppState): string {
  if (!shown) return "";
  const w = WORDS[lang], { bodies, houses, aspects } = shown.chart;
  const row = (b: PlacedBody) => {
    const open = b.key === chosen, own = aspects.filter((a) => a.between.includes(b.key));
    const under = !open ? "" : own.length === 0 ? `<p>${esc(w.noAspects)}</p>` : `<ul>${own.map((a) => { const other = a.between[0] === b.key ? a.between[1] : a.between[0]; return `<li><span class="astro-named">${glyph(a.kind)}${esc(w.kind[a.kind])}</span><span class="astro-named">${glyph(other)}${esc(w.bodies[other])}</span><span class="astro-angle">${phase(w, a)} ${minutesOf(a.off)}</span></li>`; }).join("")}</ul>`;
    return `<li${when(open, "data-open")}><button type="button" data-key="${b.key}" aria-expanded="${open}">${glyph(b.key)}<b>${esc(w.bodies[b.key])}${retro(w, b)}</b>${signNamed(w, b.lon)}<span class="astro-angle">${inSignText(b.lon)}</span><span class="astro-house">${houses ? esc(w.nth(houseOf(b.lon, houses.cusps))) : ""}</span></button>${under}</li>`;
  };
  const others = bodies.filter((b) => !isPlanet(b));
  return `<h2>${esc(w.planets)}</h2><ul class="astro-list">${bodies.filter(isPlanet).map(row).join("")}</ul>` + (others.length ? `<h2>${esc(w.others)}</h2><ul class="astro-list">${others.map(row).join("")}</ul>` : "");
}

const card = (title: string, inside: string) => `<section class="astro-card"><div class="astro-card-head"><h2>${esc(title)}</h2></div><div class="astro-card-body"><div class="astro-card-content">${inside}</div></div></section>`;
const table = (heads: string[], rows: string[][]) => `<table class="astro-table"><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const angle = (text: string) => `<span class="astro-angle">${text}</span>`;

function factsPart({ lang, shown }: AppState): string {
  const w = WORDS[lang], { bodies, stars, houses, aspects, receptions } = shown!.chart, named = (key: BodyKey) => `<span class="astro-named">${glyph(key)}${esc(w.bodies[key])}</span>`;
  const place = (lon: number) => angle(`${signNamed(w, lon)} ${inSignText(lon)}`);
  const heads = [w.body, w.position, ...(houses ? [w.house] : []), w.speed];
  const rows = (of: PlacedBody[]) => of.map((b) => [angle(named(b.key) + retro(w, b)), place(b.lon), ...(houses ? [String(houseOf(b.lon, houses.cusps))] : []), angle(`${b.speed < 0 ? "−" : ""}${minutesOf(b.speed)}`)]);
  const others = bodies.filter((b) => !isPlanet(b)), stand = (all: Dignity[]) => esc(all.map((d) => w.standing[d]).join(w.standing.fall === "Fall" ? ", " : "、"));
  const strong = bodies.flatMap((b) => { const all = dignitiesOf(b.key, signOf(b.lon)); return all.length ? [[named(b.key), signNamed(w, b.lon), stand(all)]] : []; });
  return `<div class="astro-facts">${card(w.planets, table(heads, rows(bodies.filter(isPlanet))))}`
    + (others.length ? card(w.others, table(heads, rows(others))) : "")
    + (houses ? card(`${w.houses}: ${w.system[houses.system]}`, table([w.house, w.begins], houses.cusps.map((c, i) => [esc(w.nth(i + 1)), place(c)]))) : "")
    + card(w.aspects, aspects.length === 0 ? `<p>${esc(w.noAspects)}</p>` : table([w.body, w.aspect, w.body, w.off, w.phase], aspects.map((a) => [named(a.between[0]), `<span class="astro-named">${glyph(a.kind)}${esc(w.kind[a.kind])}</span>`, named(a.between[1]), angle(minutesOf(a.off)), angle(phase(w, a))])))
    + (strong.length ? card(w.dignity, table([w.body, w.position, w.dignity], strong)) : "")
    + (receptions.length ? card(w.receptions, table([w.body, w.body, w.receptions], receptions.map((r) => [named(r.between[0]), named(r.between[1]), `${esc(r.helps ? w.helps : w.hinders)} (${stand(r.by[0])} / ${stand(r.by[1])})`]))) : "")
    + (stars.length ? card(w.stars, table([w.body, w.position], stars.map((s) => [`<span class="astro-named">${glyph("star")}${esc(w.star[s.key])}</span>`, place(s.lon)]))) : "") + `</div>`;
}

export function mainPart(state: AppState): string {
  const w = WORDS[state.lang], { shown, chosen, view, tab } = state;
  if (!shown) return `<div class="astro-none">${wheel({ words: w })}<div><h1>${esc(w.emptyTitle)}</h1><p>${esc(w.emptyHint)}</p></div></div>`;
  const { houses } = shown.chart, zoom = view?.zoom ?? 1;
  const name: Record<Tab, string> = { chart: w.tabChart, facts: w.tabFacts, text: w.tabText };
  const inside: Record<Tab, () => string> = {
    chart: () => `<div class="astro-both"><div class="astro-sky">${wheel({ words: w, chart: shown.chart, chosen, comes: state.comes ?? false, ...(view && { view }) })}<div class="astro-under"><div class="astro-moods"><span data-mood="easy">${esc(w.easy)}</span><span data-mood="tense">${esc(w.tense)}</span><span data-mood="joined">${esc(w.joined)}</span><span data-phase="applying">${esc(w.applying)}</span><span data-phase="separating">${esc(w.separating)}</span></div>`
      + `<div role="group" aria-label="${esc(w.wheel)}"><button class="astro-button astro-md astro-button-quiet astro-icon-button" type="button" data-do="smaller" aria-label="${esc(w.smaller)}"${when(zoom <= 1, "disabled")}>${icon("minus")}</button><button class="astro-button astro-md astro-button-quiet" type="button" data-do="whole" title="${esc(w.whole)}">${Math.round(zoom * 100)}%</button><button class="astro-button astro-md astro-button-quiet astro-icon-button" type="button" data-do="larger" aria-label="${esc(w.larger)}">${icon("plus")}</button></div></div></div>`
      + `<div class="astro-lists">${listPart(state)}</div></div>`,
    facts: () => factsPart(state),
    text: () => `<p>${esc(w.textHint)}</p><div class="astro-code"><pre tabindex="0"><code>${esc(textOf(w, shown))}</code></pre><button class="astro-button astro-sm" type="button" data-do="copy">${esc(w.copy)}</button></div>`,
  };
  return (houses && houses.system !== houses.asked ? alertBox("warning", w.poles, w.polesHint) : "")
    + `<div class="astro-tabbar"><div class="astro-tablist" role="tablist" aria-label="${esc(w.views)}">${TABS.map((t) => `<button type="button" role="tab" id="tab-${t}" aria-controls="panel-${t}" aria-selected="${t === tab}" tabindex="${t === tab ? 0 : -1}">${esc(name[t])}</button>`).join("")}</div></div>`
    + TABS.map((t) => `<div class="astro-tabpanel" role="tabpanel" id="panel-${t}" aria-labelledby="tab-${t}"${when(t !== tab, "hidden")}>${t === tab ? inside[t]() : ""}</div>`).join("");
}

/** The Sun by day and the Moon by night. */
export const schemeIcon = (dark = false): string => icon(dark ? "moon" : "sun");

/** The whole page inside the body. */
export function app(state: AppState): string {
  const { lang, scheme, shown } = state, w = WORDS[lang];
  return `<div class="astro"${when(scheme !== "", `data-scheme="${scheme}"`)}${when(shown !== undefined, "data-chart")}><div class="astro-page">`
    + `<header class="astro-brand">${glyph("star")}${esc(w.title)}</header>`
    + `<div class="astro-tools"><span class="astro-select"><select class="astro-input astro-md" name="lang" aria-label="${esc(w.language)}">${options(LANGS.map((l) => [l, WORDS[l].lang] as const), lang)}</select>${icon("down")}</span><button class="astro-button astro-md astro-button-quiet astro-icon-button" type="button" data-do="scheme" aria-label="${esc(w.scheme)}">${schemeIcon(state.dark)}</button></div>`
    + (shown ? `<div class="astro-of"><h1>${esc(shown.date)} <span>${esc(shown.time)}</span></h1><p>${esc(shown.place)} · ${esc(shown.zone)}${shown.chart.houses ? ` · ${esc(w.system[shown.chart.houses.system])}` : ""}</p><button class="astro-button astro-md astro-change" type="button" data-do="change">${esc(w.change)}</button></div>` : "")
    + `<aside class="astro-panel">${panelPart(state)}</aside><main>${mainPart(state)}</main></div></div>`;
}
