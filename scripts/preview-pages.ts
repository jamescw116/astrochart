// Writes the page in each of its states as plain HTML into site/preview, to work on the style sheet without the calculation:
//   npm run preview-pages [path of astrochart.css]
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { aspectsOf } from "../src/aspects.ts";
import { receptionsOf } from "../src/dignity.ts";
import type { BodyKey, Chart, StarKey } from "../src/types.ts";
import { DEFAULT_ORBS } from "../site/orbs.ts";
import { app } from "../site/page.ts";
import type { AppState } from "../site/page.ts";
import type { Lang } from "../site/words.ts";

// Made up: 15 June 1990, 14:30 in Hong Kong. Near enough to look at; the package works it out properly
const BODIES: [BodyKey, number, number][] = [
  ["sun", 83.9105, 0.9552], ["moon", 342.3055, 13.2829], ["mercury", 65.2987, 1.7055], ["venus", 48.5079, 1.1758], ["mars", 10.8763, 0.7192], ["jupiter", 105.8399, 0.2165], ["saturn", 294.0453, -0.0584], ["uranus", 278.1729, -0.0389], ["neptune", 283.7226, -0.025], ["pluto", 225.4068, -0.0203],
  ["ceres", 117.7797, 0.4258], ["pallas", 75.8445, 0.5794], ["juno", 220.35, -0.1035], ["vesta", 34.7148, 0.404], ["chiron", 106.0373, 0.1011], ["northNode", 308.118, 0.0164], ["lilith", 234.8637, 0.1114],
];
const STARS: [StarKey, number][] = [["algol", 56.03], ["aldebaran", 69.65], ["sirius", 103.95], ["regulus", 149.69], ["arcturus", 204.1], ["antares", 249.62], ["vega", 285.18], ["fomalhaut", 333.72]];
const cusps = [202.9768, 232.1658, 262.2619, 293.1175, 324.5167, 355.0831, 22.9768, 52.1658, 82.2619, 113.1175, 144.5167, 175.0831];
const bodies = BODIES.map(([key, lon, speed]) => ({ key, lon, speed }));
const chart: Chart = { bodies, stars: STARS.map(([key, lon]) => ({ key, lon })), houses: { system: "P", asked: "P", cusps, ascendant: cusps[0]!, midheaven: cusps[9]! }, aspects: aspectsOf(bodies), receptions: receptionsOf(bodies) };

const form: AppState["form"] = { date: "1990-06-15", time: "14:30", noTime: false, place: "hong-kong", houses: "P", asteroids: true, stars: true };
const base = (lang: Lang): AppState => ({ lang, scheme: "", form, orbs: DEFAULT_ORBS, tab: "chart" });
const shown = (lang: Lang, of = chart): NonNullable<AppState["shown"]> => ({ date: lang === "en" ? "15 June 1990" : "1990年6月15日", time: "14:30", clock: { date: "1990-06-15", time: "14:30" }, at: { lat: 22.3, lon: 114.167 }, place: lang === "en" ? "Hong Kong" : "香港", zone: "UTC+8", chart: of });
const STATES: Record<string, (lang: Lang) => AppState> = {
  empty: base,
  chart: (l) => ({ ...base(l), shown: shown(l) }),
  chosen: (l) => ({ ...base(l), shown: shown(l), chosen: "sun" }),
  close: (l) => ({ ...base(l), shown: shown(l), view: { zoom: 2.4, x: 60, y: 170 } }),
  facts: (l) => ({ ...base(l), shown: shown(l), tab: "facts" }),
  text: (l) => ({ ...base(l), shown: shown(l), tab: "text" }),
  orbs: (l) => ({ ...base(l), shown: shown(l), settings: true }),
  twice: (l) => ({ ...base(l), clock: "twice", form: { ...form, date: "1976-10-17", time: "03:00" } }),
  skipped: (l) => ({ ...base(l), clock: "skipped", form: { ...form, date: "1976-04-18", time: "03:45" } }),
  poles: (l) => ({ ...base(l), shown: shown(l, { ...chart, houses: { ...chart.houses!, system: "O" } }) }),
  "no-time": (l) => ({ ...base(l), form: { ...form, noTime: true }, shown: { ...shown(l, { ...chart, houses: null }), time: "", clock: { date: "1990-06-15", time: "" }, at: undefined } }),
};

const out = join(import.meta.dirname, "../site/preview"), css = process.argv[2];
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
if (css) copyFileSync(css, join(out, "astrochart.css"));
const files: string[] = [];
for (const lang of ["zh-Hant", "en"] as const) {
  for (const [name, state] of Object.entries(STATES)) {
    const file = `${name}.${lang}.html`;
    files.push(file);
    writeFileSync(join(out, file), `<!doctype html>\n<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title><link rel="stylesheet" href="astrochart.css"></head>\n<body style="margin:0;font:15px/1.5 system-ui,sans-serif">${app(state(lang))}</body></html>\n`);
  }
}
writeFileSync(join(out, "index.html"), `<!doctype html><meta charset="utf-8"><title>Preview</title><ul>${files.map((f) => `<li><a href="${f}">${f}</a></li>`).join("")}</ul>\n`);
console.log(`${files.length} pages in ${out}`);
