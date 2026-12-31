import { expect, test } from "vitest";
import { chartOf } from "../src/index.ts";
import { lastFromText, lastToText } from "../site/last.ts";
import { textOf } from "../site/text.ts";
import { WORDS } from "../site/words.ts";

const at = { lat: 22.3, lon: 114.167 }, clock = { date: "1990-06-15", time: "14:30" }, about = { date: "", time: "14:30", clock, place: "香港", zone: "UTC+8" };
const ask = { time: "1990-06-15T14:30", zone: "Asia/Hong_Kong" };

test("the chart as text", async () => {
  const text = textOf(WORDS["zh-Hant"], { ...about, at, chart: await chartOf({ ...ask, place: at }) });
  for (const line of ["時刻：1990-06-15 14:30 (UTC+8)", "地點：香港 (22.3°N, 114.167°E)", "水星，雙子 05°17'，在第八宮，廟，守護：第九宮、第十二宮", "土星，摩羯 24°02'，逆行，在第四宮，廟，守護：第四宮、第五宮", "月亮，三分相，木星，差距 3°32'，容許度 6°，入相", "第一宮，天秤 22°58'，宮主星：金星"]) expect(text.split("\n")).toContain(line);
  expect(text).not.toMatch(/undefined|NaN/);
});

test("what was not asked for is not in it, the node and Lilith too", async () => {
  const chart = await chartOf({ ...ask, asteroids: false, points: false, stars: false });
  expect(chart.bodies).toHaveLength(10);
  const text = textOf(WORDS.en, { ...about, clock: { ...clock, time: "" }, chart });
  expect(text).toContain("time not known");
  expect(text).not.toMatch(/North Node|Lilith|Ceres|Fixed stars|house/i);
});

test("the last form comes back, and nothing that is broken", () => {
  const last = { form: { date: "1976-10-17", time: "03:00", noTime: false, place: "hong-kong", houses: "R", asteroids: false, stars: true }, which: "second" } as const;
  expect(lastFromText(lastToText(last))).toEqual(last);
  for (const wrong of [null, "", "{", "7", "{}", '{"date":"<b>","time":"03:00","place":"hong-kong","houses":"R"}', lastToText({ ...last, form: { ...last.form, place: "nowhere" } })]) expect(lastFromText(wrong)).toBeUndefined();
});
