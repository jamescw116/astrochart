// The words of the site. The package itself has none.
import type { Region } from "./places.ts";
import type { AspectKind, BodyKey, Dignity, HouseSystem, SignKey, StarKey } from "../src/types.ts";

export const LANGS = ["zh-Hant", "zh-Hans", "en"] as const;
export type Lang = (typeof LANGS)[number];

export interface Words {
  title: string; intro: string; language: string; lang: string; scheme: string; failed: string; failedHint: string;
  form: string; date: string; time: string; noTime: string; place: string; houses: string; zone: string; more: string; showAsteroids: string; showStars: string; draw: string; now: string; change: string;
  emptyTitle: string; emptyHint: string;
  views: string; tabChart: string; tabFacts: string; tabText: string;
  wheel: string; larger: string; smaller: string; whole: string;
  planets: string; others: string; stars: string; aspects: string; noAspects: string; retrograde: string; retrogradeShort: string;
  body: string; position: string; house: string; speed: string; begins: string; aspect: string; off: string; phase: string; applying: string; separating: string;
  /** For the chart as text. */
  marks: { comma: string; colon: string; and: string }; moment: string; noonInstead: string; orb: string; ruler: string; rules: string; inHouse: (house: number) => string;
  dignity: string; receptions: string; helps: string; hinders: string; standing: Record<Dignity, string>;
  easy: string; tense: string; joined: string;
  orbs: string; orbsHint: string; orbMost: string; orbFar: string; orbOthers: string; done: string; defaults: string;
  textHint: string; copy: string; copied: string;
  twice: string; twiceHint: string; first: string; second: string; skipped: string; skippedHint: string; poles: string; polesHint: string;
  nth: (house: number) => string;
  bodies: Record<BodyKey, string>; star: Record<StarKey, string>; sign: Record<SignKey, string>; kind: Record<AspectKind, string>; system: Record<HouseSystem, string>; region: Record<Region, string>;
}

const HAN = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];

export const WORDS: Record<Lang, Words> = {
  "zh-Hant": {
    title: "星盤", intro: "任何時刻的星盤，全部在瀏覽器內計算", language: "語言", lang: "繁體中文", scheme: "切換深色或淺色", failed: "未能排盤", failedHint: "請檢查日期及網絡，然後再試。",
    form: "起盤資料", date: "日期", time: "時間", noTime: "不知道時間", place: "地點", houses: "宮位制", zone: "時區", more: "顯示項目", showAsteroids: "小行星及計算點", showStars: "恆星", draw: "排盤", now: "此刻", change: "更改",
    emptyTitle: "一個時刻的天空", emptyHint: "填寫日期、時間及地點，便可看到當時的星盤。",
    views: "檢視內容", tabChart: "星盤", tabFacts: "資料", tabText: "文字版",
    wheel: "星盤圖", larger: "放大", smaller: "縮小", whole: "顯示整個星盤",
    planets: "行星", others: "小行星及計算點", stars: "恆星", aspects: "相位", noAspects: "沒有相位", retrograde: "逆行", retrogradeShort: "逆",
    body: "星體", position: "位置", house: "宮位", speed: "每日移動", begins: "宮頭", aspect: "相位", off: "差距", phase: "狀態", applying: "入相", separating: "出相",
    marks: { comma: "，", colon: "：", and: "、" }, moment: "時刻", noonInstead: "時間不詳，以正午計算", orb: "容許度", ruler: "宮主星", rules: "守護", inHouse: (n) => `在第${HAN[n - 1] ?? n}宮`,
    dignity: "廟旺落陷", receptions: "互融", helps: "吉", hinders: "凶", standing: { domicile: "廟", exaltation: "旺", detriment: "陷", fall: "落" },
    easy: "和諧", tense: "緊張", joined: "合相",
    orbs: "相位容許度", orbsHint: "與準確角度相差在此度數之內，便算是相位。0\u00a0即不計。", orbMost: "以下星體最多只容許：", orbFar: "天王、海王、冥王星", orbOthers: "小行星及計算點", done: "完成", defaults: "還原預設",
    textHint: "整個星盤的文字版，可以複製給 AI 或其他人。", copy: "複製", copied: "已複製",
    twice: "這個時間出現過兩次", twiceHint: "當晚夏令時間結束，時鐘撥慢了一小時。請選擇是哪一次。", first: "第一次（夏令時間）", second: "第二次（標準時間）",
    skipped: "這個時間不存在", skippedHint: "當晚夏令時間開始，時鐘撥快了一小時。請檢查時間。",
    poles: "此宮位制不適用於這個緯度", polesHint: "太接近極點，已改用 Porphyry。",
    nth: (n) => `第${HAN[n - 1] ?? n}宮`,
    bodies: { sun: "太陽", moon: "月亮", mercury: "水星", venus: "金星", mars: "火星", jupiter: "木星", saturn: "土星", uranus: "天王星", neptune: "海王星", pluto: "冥王星", ceres: "穀神星", pallas: "智神星", juno: "婚神星", vesta: "灶神星", chiron: "凱龍星", northNode: "北交點", lilith: "莉莉絲" },
    star: { algol: "大陵五", aldebaran: "畢宿五", sirius: "天狼星", regulus: "軒轅十四", arcturus: "大角星", antares: "心宿二", vega: "織女星", fomalhaut: "北落師門" },
    sign: { aries: "白羊", taurus: "金牛", gemini: "雙子", cancer: "巨蟹", leo: "獅子", virgo: "處女", libra: "天秤", scorpio: "天蠍", sagittarius: "射手", capricorn: "摩羯", aquarius: "水瓶", pisces: "雙魚" },
    kind: { conjunction: "合相", sextile: "六分相", square: "四分相", trine: "三分相", opposition: "對分相" },
    system: { P: "Placidus", K: "Koch", O: "Porphyry", R: "Regiomontanus", C: "Campanus", E: "等宮制", W: "整宮制" },
    region: { asia: "亞洲", northAmerica: "北美洲", europe: "歐洲", oceania: "大洋洲", elsewhere: "其他地區" },
  },
  "zh-Hans": {
    title: "星盘", intro: "任何时刻的星盘，全部在浏览器内计算", language: "语言", lang: "简体中文", scheme: "切换深色或浅色", failed: "未能排盘", failedHint: "请检查日期及网络，然后再试。",
    form: "起盘资料", date: "日期", time: "时间", noTime: "不知道时间", place: "地点", houses: "宫位制", zone: "时区", more: "显示项目", showAsteroids: "小行星及计算点", showStars: "恒星", draw: "排盘", now: "此刻", change: "更改",
    emptyTitle: "一个时刻的天空", emptyHint: "填写日期、时间及地点，便可看到当时的星盘。",
    views: "查看内容", tabChart: "星盘", tabFacts: "资料", tabText: "文字版",
    wheel: "星盘图", larger: "放大", smaller: "缩小", whole: "显示整个星盘",
    planets: "行星", others: "小行星及计算点", stars: "恒星", aspects: "相位", noAspects: "没有相位", retrograde: "逆行", retrogradeShort: "逆",
    body: "星体", position: "位置", house: "宫位", speed: "每日移动", begins: "宫头", aspect: "相位", off: "差距", phase: "状态", applying: "入相", separating: "出相",
    marks: { comma: "，", colon: "：", and: "、" }, moment: "时刻", noonInstead: "时间不详，以正午计算", orb: "容许度", ruler: "宫主星", rules: "守护", inHouse: (n) => `在第${HAN[n - 1] ?? n}宫`,
    dignity: "庙旺落陷", receptions: "互融", helps: "吉", hinders: "凶", standing: { domicile: "庙", exaltation: "旺", detriment: "陷", fall: "落" },
    easy: "和谐", tense: "紧张", joined: "合相",
    orbs: "相位容许度", orbsHint: "与准确角度相差在此度数之内，便算是相位。0\u00a0即不计。", orbMost: "以下星体最多只容许：", orbFar: "天王、海王、冥王星", orbOthers: "小行星及计算点", done: "完成", defaults: "恢复默认",
    textHint: "整个星盘的文字版，可以复制给 AI 或其他人。", copy: "复制", copied: "已复制",
    twice: "这个时间出现过两次", twiceHint: "当晚夏令时结束，时钟拨慢了一小时。请选择是哪一次。", first: "第一次（夏令时）", second: "第二次（标准时间）",
    skipped: "这个时间不存在", skippedHint: "当晚夏令时开始，时钟拨快了一小时。请检查时间。",
    poles: "此宫位制不适用于这个纬度", polesHint: "太接近极点，已改用 Porphyry。",
    nth: (n) => `第${HAN[n - 1] ?? n}宫`,
    bodies: { sun: "太阳", moon: "月亮", mercury: "水星", venus: "金星", mars: "火星", jupiter: "木星", saturn: "土星", uranus: "天王星", neptune: "海王星", pluto: "冥王星", ceres: "谷神星", pallas: "智神星", juno: "婚神星", vesta: "灶神星", chiron: "凯龙星", northNode: "北交点", lilith: "莉莉丝" },
    star: { algol: "大陵五", aldebaran: "毕宿五", sirius: "天狼星", regulus: "轩辕十四", arcturus: "大角星", antares: "心宿二", vega: "织女星", fomalhaut: "北落师门" },
    sign: { aries: "白羊", taurus: "金牛", gemini: "双子", cancer: "巨蟹", leo: "狮子", virgo: "处女", libra: "天秤", scorpio: "天蝎", sagittarius: "射手", capricorn: "摩羯", aquarius: "水瓶", pisces: "双鱼" },
    kind: { conjunction: "合相", sextile: "六分相", square: "四分相", trine: "三分相", opposition: "对分相" },
    system: { P: "Placidus", K: "Koch", O: "Porphyry", R: "Regiomontanus", C: "Campanus", E: "等宫制", W: "整宫制" },
    region: { asia: "亚洲", northAmerica: "北美洲", europe: "欧洲", oceania: "大洋洲", elsewhere: "其他地区" },
  },
  en: {
    title: "Astrochart", intro: "A chart for any moment, worked out in your browser", language: "Language", lang: "English", scheme: "Light or dark", failed: "The chart could not be drawn", failedHint: "Check the date and the connection, and try again.",
    form: "Moment and place", date: "Date", time: "Time", noTime: "Time not known", place: "Place", houses: "Houses", zone: "Time zone", more: "What to show", showAsteroids: "Asteroids and points", showStars: "Fixed stars", draw: "Draw the chart", now: "Now", change: "Change",
    emptyTitle: "The sky at one moment", emptyHint: "Give a date, a time and a place to see the chart of that moment.",
    views: "What to look at", tabChart: "Chart", tabFacts: "Details", tabText: "Text",
    wheel: "Chart wheel", larger: "Larger", smaller: "Smaller", whole: "Show the whole wheel",
    planets: "Planets", others: "Asteroids and points", stars: "Fixed stars", aspects: "Aspects", noAspects: "No aspects", retrograde: "Retrograde", retrogradeShort: "R",
    body: "Body", position: "Position", house: "House", speed: "A day", begins: "Begins at", aspect: "Aspect", off: "Off by", phase: "Phase", applying: "Applying", separating: "Separating",
    marks: { comma: ", ", colon: ": ", and: " and " }, moment: "Moment", noonInstead: "time not known, noon is used", orb: "orb", ruler: "ruler", rules: "rules", inHouse: (n) => `in the ${n}${["th", "st", "nd", "rd"][n] ?? "th"} house`,
    dignity: "Dignity", receptions: "Mutual receptions", helps: "Helps", hinders: "Hinders", standing: { domicile: "Domicile", exaltation: "Exaltation", detriment: "Detriment", fall: "Fall" },
    easy: "Flowing", tense: "Tense", joined: "Together",
    orbs: "Orbs of the aspects", orbsHint: "How many degrees an aspect may be off from exact. With 0 it is left out.", orbMost: "These bodies allow no more than:", orbFar: "Uranus, Neptune, Pluto", orbOthers: "Asteroids and points", done: "Done", defaults: "Defaults",
    textHint: "The whole chart as words, to copy to an AI or to somebody.", copy: "Copy", copied: "Copied",
    twice: "This time happened twice", twiceHint: "Summer time ended that night and clocks went back an hour. Choose which one you mean.", first: "The first (summer time)", second: "The second (standard time)",
    skipped: "This time did not exist", skippedHint: "Summer time began that night and clocks went forward an hour. Check the time.",
    poles: "These houses do not work at this latitude", polesHint: "It is too close to the pole. Porphyry is used instead.",
    nth: (n) => `${n}${["th", "st", "nd", "rd"][n] ?? "th"}`,
    bodies: { sun: "Sun", moon: "Moon", mercury: "Mercury", venus: "Venus", mars: "Mars", jupiter: "Jupiter", saturn: "Saturn", uranus: "Uranus", neptune: "Neptune", pluto: "Pluto", ceres: "Ceres", pallas: "Pallas", juno: "Juno", vesta: "Vesta", chiron: "Chiron", northNode: "North Node", lilith: "Lilith" },
    star: { algol: "Algol", aldebaran: "Aldebaran", sirius: "Sirius", regulus: "Regulus", arcturus: "Arcturus", antares: "Antares", vega: "Vega", fomalhaut: "Fomalhaut" },
    sign: { aries: "Aries", taurus: "Taurus", gemini: "Gemini", cancer: "Cancer", leo: "Leo", virgo: "Virgo", libra: "Libra", scorpio: "Scorpio", sagittarius: "Sagittarius", capricorn: "Capricorn", aquarius: "Aquarius", pisces: "Pisces" },
    kind: { conjunction: "Conjunction", sextile: "Sextile", square: "Square", trine: "Trine", opposition: "Opposition" },
    system: { P: "Placidus", K: "Koch", O: "Porphyry", R: "Regiomontanus", C: "Campanus", E: "Equal", W: "Whole Sign" },
    region: { asia: "Asia", northAmerica: "North America", europe: "Europe", oceania: "Oceania", elsewhere: "Elsewhere" },
  },
};
