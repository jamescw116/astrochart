import "./astrochart.css";
import "./site.css";
import { ClockError, HOUSE_SYSTEMS, aspectsOf, chartOf, momentOf, offsetAt } from "../src/index.ts";
import type { BodyKey, HouseSystem } from "../src/index.ts";
import { lookCloser, moved } from "./closer.ts";
import { lastFromText, lastToText } from "./last.ts";
import { DEFAULT_ORBS, ORBS, orbFrom, orbsFromText, rulesOf } from "./orbs.ts";
import type { Orbs } from "./orbs.ts";
import { TABS, app, panelPart, listPart, mainPart, schemeIcon } from "./page.ts";
import type { AppState, FormState, Tab } from "./page.ts";
import { PLACES } from "./places.ts";
import { textOf } from "./text.ts";
import { WHOLE, lookAt, turnFrom, turnedBy, wheelInside } from "./wheel.ts";
import { LANGS, WORDS } from "./words.ts";
import type { Lang } from "./words.ts";

const root = document.querySelector<HTMLElement>("#app")!;
const find = <T extends Element>(selector: string) => root.querySelector<T>(selector);

/** Kept in this browser alone: the language, light or dark, the orbs, and what was sent last. Not cookies: those would go to the server with every visit. */
const memory = {
  get: (key: string) => { try { return localStorage.getItem(`astrochart.${key}`); } catch { return null; } },
  set: (key: string, value: string) => { try { localStorage.setItem(`astrochart.${key}`, value); } catch { /* It is only forgotten then */ } },
};
function firstLang(): Lang {
  const kept = LANGS.find((l) => l === memory.get("lang"));
  if (kept) return kept;
  for (const tag of navigator.languages) {
    if (/^zh/i.test(tag)) return /hans|-(cn|sg|my)\b/i.test(tag) ? "zh-Hans" : "zh-Hant";
    if (/^en/i.test(tag)) return "en";
  }
  return "en";
}
const placeOf = (key: string) => PLACES.find((p) => p.key === key) ?? PLACES[0]!;

/** What a clock at a place shows now. */
function clockAt(zone: string): { date: string; time: string } {
  const now = new Date(), wall = new Date(now.getTime() + offsetAt(now, zone)).toISOString();
  return { date: wall.slice(0, 10), time: wall.slice(11, 16) };
}

const kept = memory.get("scheme"), here = PLACES.find((p) => p.zone === Intl.DateTimeFormat().resolvedOptions().timeZone) ?? PLACES[0]!;
const last = lastFromText(memory.get("last")), night = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => state.scheme === "dark" || (state.scheme === "" && night.matches);
const state: AppState = {
  lang: firstLang(), scheme: kept === "light" || kept === "dark" ? kept : "", tab: "chart",
  which: last?.which, orbs: orbsFromText(memory.get("orbs")),
  form: last?.form ?? { ...clockAt(here.zone), noTime: false, place: here.key, houses: "P", asteroids: true, stars: true },
};
/** What the chart that is shown was made from; the form can be ahead of it. */
let drawn: { form: FormState; which: AppState["which"]; keep: boolean } | undefined;

function draw(): void {
  document.documentElement.lang = state.lang;
  document.documentElement.style.colorScheme = state.scheme || "light dark";
  document.title = WORDS[state.lang].title;
  state.dark = isDark();
  root.innerHTML = app(state);
}
const drawForm = () => { find(".astro-panel")!.innerHTML = panelPart(state); };
const drawMain = () => { find("main")!.innerHTML = mainPart(state); };
/** Only what a choice or the zoom changes, so that the lists stay scrolled where they are. */
function drawWheel(): void {
  const svg = find(".astro-both .astro-wheel");
  if (!svg || !state.shown) return;
  svg.innerHTML = wheelInside({ words: WORDS[state.lang], chart: state.shown.chart, chosen: near ?? state.chosen, view: state.view ?? WHOLE });
}
/** The body the mouse is over: it is looked at for as long as it is. */
let near: BodyKey | undefined;
function look(): void {
  const svg = find(".astro-both .astro-wheel");
  if (svg && state.shown) lookAt(svg, state.shown.chart, near ?? state.chosen);
}
function drawZoom(): void {
  const zoom = state.view?.zoom ?? 1, whole = find('[data-do="whole"]'), smaller = find<HTMLButtonElement>('[data-do="smaller"]');
  if (whole) whole.textContent = `${Math.round(zoom * 100)}%`;
  if (smaller) smaller.disabled = zoom <= 1;
}

const zoneText = (ms: number) => {
  const all = Math.abs(ms) / 1000, parts = [Math.floor(all / 3600), Math.floor(all / 60) % 60, Math.round(all % 60)], used = parts[2] ? 3 : parts[1] ? 2 : 1;
  return `UTC${ms < 0 ? "−" : "+"}${parts.slice(0, used).map((v, i) => (i ? String(v).padStart(2, "0") : v)).join(":")}`;
};
let turnOf = 0;
/** Works out a chart and shows it. With `keep` it is there again at the next visit. When something is wrong with the time, the form says so and the last chart stays. */
async function calculate(form: FormState, which: AppState["which"], fresh: boolean, keep: boolean): Promise<void> {
  const mine = ++turnOf, place = placeOf(form.place), local = `${form.date}T${form.noTime ? "12:00" : form.time}`;
  // Without the time of day it is noon, and it does not matter which noon
  const chosen = form.noTime ? "first" : which;
  try {
    const moment = momentOf(local, place.zone, chosen);
    const chart = await chartOf({ time: moment, houses: form.houses, asteroids: form.asteroids, points: form.asteroids, stars: form.stars, aspects: rulesOf(state.orbs), ...(!form.noTime && { place: { lat: place.lat, lon: place.lon } }) });
    if (mine !== turnOf) return;
    const before = turnedBy(state.shown?.chart);
    const [y, m, d] = form.date.split("-").map(Number) as [number, number, number], zone = zoneText(offsetAt(moment, place.zone));
    const date = new Intl.DateTimeFormat(state.lang === "en" ? "en-GB" : state.lang, { dateStyle: "long", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
    state.shown = { date, time: form.noTime ? "" : form.time, clock: { date: form.date, time: form.noTime ? "" : form.time }, place: place.name[LANGS.indexOf(state.lang)]!, zone, at: form.noTime ? undefined : { lat: place.lat, lon: place.lon }, chart };
    drawn = { form, which, keep };
    if (keep) memory.set("last", lastToText({ form, which }));
    state.clock = which ? "twice" : undefined;
    state.failed = false;
    if (fresh) { state.view = undefined; state.chosen = undefined; }
    if (state.chosen && !chart.bodies.some((b) => b.key === state.chosen)) state.chosen = undefined;
    near = undefined;
    state.comes = fresh;
    draw();
    state.comes = false;
    const svg = find(".astro-both .astro-wheel");
    if (svg) turnFrom(svg, before, turnedBy(chart));
  } catch (error) {
    if (mine !== turnOf) return;
    // The form has something to say
    state.settings = false;
    if (error instanceof ClockError) state.clock = error.code;
    else { state.failed = true; console.error(error); }
    if (state.clock === "twice") state.which ??= "first";
    drawForm();
  }
}

function readForm(form: HTMLFormElement): FormState {
  const data = new FormData(form), text = (name: string) => String(data.get(name) ?? "");
  // A field that is switched off is not in the data
  const noTime = data.has("noTime"), houses = HOUSE_SYSTEMS.find((h) => h === text("houses")) ?? "P";
  return { date: text("date"), time: text("time") || state.form.time, noTime, place: text("place"), houses: houses satisfies HouseSystem, asteroids: data.has("asteroids"), stars: data.has("stars") };
}

/** Keeps other orbs and shows the aspects by them. Only they change, so the panel and what is typed in it stay. */
function setOrbs(orbs: Orbs): void {
  state.orbs = orbs;
  memory.set("orbs", JSON.stringify(orbs));
  for (const key of ORBS) { const field = find<HTMLInputElement>(`#orb-${key}`); if (field) field.value = String(orbs[key]); }
  if (!state.shown) return;
  const { chart } = state.shown, top = find(".astro-lists")?.scrollTop ?? 0;
  state.shown = { ...state.shown, chart: { ...chart, aspects: aspectsOf(chart.bodies, rulesOf(orbs)) } };
  drawMain();
  const lists = find(".astro-lists");
  if (lists) lists.scrollTop = top;
}
function openSettings(open: boolean): void {
  // What is in the form but was not sent is there again afterwards
  const form = find<HTMLFormElement>(".astro-panel form:not([data-form])");
  if (form) state.form = readForm(form);
  state.settings = open;
  drawForm();
  find<HTMLElement>('[data-do="settings"]')?.focus();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  find(".astro-panel form")?.animate({ opacity: [0, 1] }, { duration: 250, easing: "ease" });
  find('[data-do="settings"] svg')?.animate({ transform: [`rotate(${open ? -90 : 90}deg)`, "none"] }, { duration: 400, easing: "ease" });
}

root.addEventListener("submit", (e) => {
  e.preventDefault();
  if ((e.target as HTMLElement).dataset.form === "orbs") { openSettings(false); return; }
  state.form = readForm(e.target as HTMLFormElement);
  // The first time the form only asks which of the two it was; the answer counts from the next press
  void calculate(state.form, state.clock === "twice" ? state.which : undefined, true, true).then(() => { if (state.shown && !state.clock) window.scrollTo({ top: 0 }); });
});

root.addEventListener("change", (e) => {
  const field = e.target as HTMLInputElement | HTMLSelectElement;
  if (field.name === "lang") {
    state.lang = LANGS.find((l) => l === field.value) ?? "en";
    memory.set("lang", state.lang);
    if (drawn) void calculate(drawn.form, drawn.which, false, drawn.keep); else draw();
    return;
  }
  const form = field.form;
  if (!form) return;
  if (form.dataset.form === "orbs") {
    const key = ORBS.find((k) => k === field.name);
    if (key) setOrbs({ ...state.orbs, [key]: orbFrom(field.value, state.orbs[key]) });
    return;
  }
  if (field.name === "which") { state.which = field.value === "second" ? "second" : "first"; return; }
  state.form = readForm(form);
  if (["date", "time", "place", "noTime"].includes(field.name)) {
    const said = state.clock !== undefined || state.failed;
    state.clock = state.which = undefined;
    state.failed = false;
    if (said || field.name === "noTime") { drawForm(); find<HTMLElement>(`form [name="${field.name}"]`)?.focus(); }
  } else if (drawn) {
    // How it is shown changes at once, for the moment that is shown
    const { houses, asteroids, stars } = state.form;
    void calculate({ ...drawn.form, houses, asteroids, stars }, drawn.which, false, drawn.keep).then(() => find<HTMLElement>(`form [name="${field.name}"]`)?.focus());
  }
});

function openTab(tab: Tab): void {
  state.tab = tab;
  drawMain();
  find<HTMLElement>(`#tab-${tab}`)?.focus();
}
function choose(key: BodyKey | undefined): void {
  state.chosen = key === state.chosen ? undefined : key;
  const lists = find<HTMLElement>(".astro-lists");
  if (!lists) return;
  const inList = lists.contains(document.activeElement), top = lists.scrollTop;
  lists.innerHTML = listPart(state);
  lists.scrollTop = top;
  look();
  if (key && inList) find<HTMLElement>(`.astro-list [data-key="${key}"]`)?.focus({ preventScroll: true });
}
const goTo = lookCloser(root, () => state.view ?? WHOLE, (view) => { state.view = view; drawZoom(); }, drawWheel);

const actions: Record<string, (button: HTMLElement) => void> = {
  now: () => {
    state.form = { ...state.form, ...clockAt(placeOf(state.form.place).zone), noTime: false };
    state.which = state.clock = undefined;
    // Not kept: a look at this moment should not push out what was typed in
    void calculate(state.form, undefined, true, false);
  },
  scheme: (button) => {
    state.scheme = isDark() ? "light" : "dark";
    memory.set("scheme", state.scheme);
    button.innerHTML = schemeIcon(isDark());
    find(".astro")!.setAttribute("data-scheme", state.scheme);
    document.documentElement.style.colorScheme = state.scheme;
  },
  settings: () => openSettings(!state.settings),
  defaults: () => setOrbs(DEFAULT_ORBS),
  change: () => {
    // On a phone the form is only there while no chart is
    state.shown = drawn = undefined;
    state.settings = false;
    draw();
    find<HTMLElement>("#date")?.focus();
  },
  larger: () => goTo(moved(state.view ?? WHOLE, 1.4, { x: 0, y: 0 })),
  smaller: () => goTo(moved(state.view ?? WHOLE, 1 / 1.4, { x: 0, y: 0 })),
  whole: () => goTo(WHOLE),
  copy: (button) => {
    const words = WORDS[state.lang];
    navigator.clipboard.writeText(state.shown ? textOf(words, state.shown) : "").then(() => { button.textContent = words.copied; setTimeout(() => { button.textContent = words.copy; }, 1600); }, () => {
      // Not allowed: then it is marked, to copy by hand
      const code = find(".astro-code code");
      if (code) getSelection()?.selectAllChildren(code);
    });
  },
};

root.addEventListener("click", (e) => {
  const target = e.target as Element, button = target.closest<HTMLElement>("[data-do]"), tab = target.closest('[role="tab"]'), body = target.closest("[data-key]");
  if (button) actions[button.dataset.do!]?.(button);
  else if (tab) openTab(TABS.find((t) => tab.id === `tab-${t}`)!);
  else if (body) choose(body.getAttribute("data-key") as BodyKey);
  else if (state.chosen && target.closest(".astro-both .astro-wheel")) choose(undefined);
});

const planetOf = (target: EventTarget | null) => (target instanceof Element ? (target.closest(".astro-both .astro-planet")?.getAttribute("data-key") as BodyKey | null | undefined) ?? undefined : undefined);
root.addEventListener("pointerover", (e) => {
  // A finger does not hover, and while the wheel is dragged nothing should light up
  const over = e.pointerType === "touch" || e.buttons ? undefined : planetOf(e.target);
  if (over !== near) { near = over; look(); }
});
root.addEventListener("pointerleave", () => { if (near) { near = undefined; look(); } });

root.addEventListener("keydown", (e) => {
  if (!(e.target as Element).matches('[role="tab"]')) return;
  const at = TABS.indexOf(state.tab), next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: TABS.length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  openTab(TABS.at(next % TABS.length)!);
});

night.addEventListener("change", () => { const button = find('[data-do="scheme"]'); if (button) button.innerHTML = schemeIcon(isDark()); });

draw();
if (last) void calculate(last.form, last.which, true, true);
