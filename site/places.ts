/** Rounded to a few kilometres, which moves the ascendant by some minutes of arc at most. Any other place can be given by its coordinates. */
export interface Place { key: string; name: readonly [zhHant: string, zhHans: string, en: string]; lat: number; lon: number; zone: string }

export const PLACES: readonly Place[] = [
  { key: "hong-kong", name: ["香港", "香港", "Hong Kong"], lat: 22.3, lon: 114.167, zone: "Asia/Hong_Kong" },
  { key: "macau", name: ["澳門", "澳门", "Macau"], lat: 22.2, lon: 113.55, zone: "Asia/Macau" },
  { key: "taipei", name: ["台北", "台北", "Taipei"], lat: 25.033, lon: 121.517, zone: "Asia/Taipei" },
  { key: "shanghai", name: ["上海", "上海", "Shanghai"], lat: 31.233, lon: 121.467, zone: "Asia/Shanghai" },
  { key: "beijing", name: ["北京", "北京", "Beijing"], lat: 39.9, lon: 116.4, zone: "Asia/Shanghai" },
  { key: "singapore", name: ["新加坡", "新加坡", "Singapore"], lat: 1.283, lon: 103.85, zone: "Asia/Singapore" },
  { key: "kuala-lumpur", name: ["吉隆坡", "吉隆坡", "Kuala Lumpur"], lat: 3.15, lon: 101.7, zone: "Asia/Kuala_Lumpur" },
  { key: "tokyo", name: ["東京", "东京", "Tokyo"], lat: 35.683, lon: 139.683, zone: "Asia/Tokyo" },
  { key: "seoul", name: ["首爾", "首尔", "Seoul"], lat: 37.567, lon: 126.983, zone: "Asia/Seoul" },
  { key: "bangkok", name: ["曼谷", "曼谷", "Bangkok"], lat: 13.75, lon: 100.5, zone: "Asia/Bangkok" },
  { key: "delhi", name: ["德里", "德里", "Delhi"], lat: 28.617, lon: 77.217, zone: "Asia/Kolkata" },
  { key: "dubai", name: ["杜拜", "迪拜", "Dubai"], lat: 25.267, lon: 55.267, zone: "Asia/Dubai" },
  { key: "london", name: ["倫敦", "伦敦", "London"], lat: 51.5, lon: -0.117, zone: "Europe/London" },
  { key: "paris", name: ["巴黎", "巴黎", "Paris"], lat: 48.85, lon: 2.35, zone: "Europe/Paris" },
  { key: "berlin", name: ["柏林", "柏林", "Berlin"], lat: 52.517, lon: 13.4, zone: "Europe/Berlin" },
  { key: "new-york", name: ["紐約", "纽约", "New York"], lat: 40.717, lon: -74, zone: "America/New_York" },
  { key: "toronto", name: ["多倫多", "多伦多", "Toronto"], lat: 43.65, lon: -79.383, zone: "America/Toronto" },
  { key: "los-angeles", name: ["洛杉磯", "洛杉矶", "Los Angeles"], lat: 34.05, lon: -118.25, zone: "America/Los_Angeles" },
  { key: "vancouver", name: ["溫哥華", "温哥华", "Vancouver"], lat: 49.267, lon: -123.117, zone: "America/Vancouver" },
  { key: "sydney", name: ["悉尼", "悉尼", "Sydney"], lat: -33.867, lon: 151.2, zone: "Australia/Sydney" },
  { key: "auckland", name: ["奧克蘭", "奥克兰", "Auckland"], lat: -36.85, lon: 174.767, zone: "Pacific/Auckland" },
];
