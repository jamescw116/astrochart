export const REGIONS = ["asia", "northAmerica", "europe", "oceania", "elsewhere"] as const;
export type Region = (typeof REGIONS)[number];
/** Rounded to a few kilometres, which moves the ascendant by some minutes of arc at most. */
export interface Place { key: string; region: Region; name: readonly [zhHant: string, zhHans: string, en: string]; lat: number; lon: number; zone: string }

const of = (region: Region, all: readonly (readonly [name: Place["name"], lat: number, lon: number, zone: string])[]): Place[] =>
  // São Paulo and Montréal without their accents
  all.map(([name, lat, lon, zone]) => ({ key: name[2].normalize("NFD").replace(/[^A-Za-z ]/g, "").toLowerCase().replaceAll(" ", "-"), region, name, lat, lon, zone }));

export const PLACES: readonly Place[] = [
  ...of("asia", [
    [["香港", "香港", "Hong Kong"], 22.3, 114.167, "Asia/Hong_Kong"],
    [["澳門", "澳门", "Macau"], 22.2, 113.55, "Asia/Macau"],
    [["台北", "台北", "Taipei"], 25.033, 121.517, "Asia/Taipei"],
    [["台中", "台中", "Taichung"], 24.15, 120.667, "Asia/Taipei"],
    [["高雄", "高雄", "Kaohsiung"], 22.633, 120.3, "Asia/Taipei"],
    [["上海", "上海", "Shanghai"], 31.233, 121.467, "Asia/Shanghai"],
    [["北京", "北京", "Beijing"], 39.9, 116.4, "Asia/Shanghai"],
    [["廣州", "广州", "Guangzhou"], 23.133, 113.267, "Asia/Shanghai"],
    [["深圳", "深圳", "Shenzhen"], 22.55, 114.05, "Asia/Shanghai"],
    [["新加坡", "新加坡", "Singapore"], 1.283, 103.85, "Asia/Singapore"],
    [["吉隆坡", "吉隆坡", "Kuala Lumpur"], 3.15, 101.7, "Asia/Kuala_Lumpur"],
    [["東京", "东京", "Tokyo"], 35.683, 139.683, "Asia/Tokyo"],
    [["大阪", "大阪", "Osaka"], 34.7, 135.5, "Asia/Tokyo"],
    [["首爾", "首尔", "Seoul"], 37.567, 126.983, "Asia/Seoul"],
    [["曼谷", "曼谷", "Bangkok"], 13.75, 100.5, "Asia/Bangkok"],
    [["馬尼拉", "马尼拉", "Manila"], 14.6, 120.983, "Asia/Manila"],
    [["雅加達", "雅加达", "Jakarta"], -6.2, 106.817, "Asia/Jakarta"],
    [["胡志明市", "胡志明市", "Ho Chi Minh City"], 10.783, 106.7, "Asia/Ho_Chi_Minh"],
    [["德里", "德里", "Delhi"], 28.617, 77.217, "Asia/Kolkata"],
    [["孟買", "孟买", "Mumbai"], 19.083, 72.883, "Asia/Kolkata"],
    [["杜拜", "迪拜", "Dubai"], 25.267, 55.267, "Asia/Dubai"],
  ]),
  ...of("northAmerica", [
    [["溫哥華", "温哥华", "Vancouver"], 49.267, -123.117, "America/Vancouver"],
    [["本拿比", "本拿比", "Burnaby"], 49.25, -122.967, "America/Vancouver"],
    [["列治文", "列治文", "Richmond"], 49.167, -123.133, "America/Vancouver"],
    [["維多利亞", "维多利亚", "Victoria"], 48.433, -123.367, "America/Vancouver"],
    [["卡加利", "卡尔加里", "Calgary"], 51.05, -114.067, "America/Edmonton"],
    [["愛民頓", "埃德蒙顿", "Edmonton"], 53.55, -113.5, "America/Edmonton"],
    [["多倫多", "多伦多", "Toronto"], 43.65, -79.383, "America/Toronto"],
    [["渥太華", "渥太华", "Ottawa"], 45.417, -75.7, "America/Toronto"],
    [["蒙特利爾", "蒙特利尔", "Montréal"], 45.5, -73.567, "America/Toronto"],
    [["紐約", "纽约", "New York"], 40.717, -74, "America/New_York"],
    [["波士頓", "波士顿", "Boston"], 42.367, -71.067, "America/New_York"],
    [["芝加哥", "芝加哥", "Chicago"], 41.883, -87.633, "America/Chicago"],
    [["西雅圖", "西雅图", "Seattle"], 47.6, -122.333, "America/Los_Angeles"],
    [["三藩市", "旧金山", "San Francisco"], 37.783, -122.417, "America/Los_Angeles"],
    [["洛杉磯", "洛杉矶", "Los Angeles"], 34.05, -118.25, "America/Los_Angeles"],
    [["檀香山", "檀香山", "Honolulu"], 21.3, -157.867, "Pacific/Honolulu"],
    [["墨西哥城", "墨西哥城", "Mexico City"], 19.433, -99.133, "America/Mexico_City"],
  ]),
  ...of("europe", [
    [["倫敦", "伦敦", "London"], 51.5, -0.117, "Europe/London"],
    [["曼徹斯特", "曼彻斯特", "Manchester"], 53.483, -2.25, "Europe/London"],
    [["巴黎", "巴黎", "Paris"], 48.85, 2.35, "Europe/Paris"],
    [["柏林", "柏林", "Berlin"], 52.517, 13.4, "Europe/Berlin"],
    [["阿姆斯特丹", "阿姆斯特丹", "Amsterdam"], 52.367, 4.9, "Europe/Amsterdam"],
    [["馬德里", "马德里", "Madrid"], 40.417, -3.7, "Europe/Madrid"],
    [["羅馬", "罗马", "Rome"], 41.9, 12.5, "Europe/Rome"],
    [["伊斯坦堡", "伊斯坦布尔", "Istanbul"], 41.017, 28.967, "Europe/Istanbul"],
    [["莫斯科", "莫斯科", "Moscow"], 55.75, 37.617, "Europe/Moscow"],
  ]),
  ...of("oceania", [
    [["悉尼", "悉尼", "Sydney"], -33.867, 151.2, "Australia/Sydney"],
    [["墨爾本", "墨尔本", "Melbourne"], -37.817, 144.967, "Australia/Melbourne"],
    [["布里斯本", "布里斯班", "Brisbane"], -27.467, 153.033, "Australia/Brisbane"],
    [["珀斯", "珀斯", "Perth"], -31.95, 115.85, "Australia/Perth"],
    [["奧克蘭", "奥克兰", "Auckland"], -36.85, 174.767, "Pacific/Auckland"],
  ]),
  ...of("elsewhere", [
    [["開羅", "开罗", "Cairo"], 30.05, 31.25, "Africa/Cairo"],
    [["約翰內斯堡", "约翰内斯堡", "Johannesburg"], -26.2, 28.05, "Africa/Johannesburg"],
    [["聖保羅", "圣保罗", "São Paulo"], -23.55, -46.633, "America/Sao_Paulo"],
  ]),
];
