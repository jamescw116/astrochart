import { AstroTime } from "astronomy-engine";

const DAY = 86400000, J2000 = Date.UTC(2000, 0, 1, 12);

/** The years this package was made and compared for. */
export const FIRST_YEAR = 1600, LAST_YEAR = 2200;

/** Why a time on a clock does not say one moment. */
export class ClockError extends Error {
  override name = "ClockError";
  /** `skipped`: clocks went forward over it. `twice`: clocks went back, and showed it two times. */
  readonly code: "skipped" | "twice";
  /** The moments it can be: none, or two. */
  readonly moments: readonly Date[];
  constructor(code: "skipped" | "twice", moments: readonly Date[], message: string) {
    super(message);
    this.code = code;
    this.moments = moments;
  }
}

const formats = new Map<string, Intl.DateTimeFormat>();
/** How many milliseconds the clocks of a time zone are ahead of UTC at a moment. Throws a RangeError when there is no such zone. */
export function offsetAt(moment: Date, zone: string): number {
  let format = formats.get(zone);
  if (!format) formats.set(zone, (format = new Intl.DateTimeFormat("en-US", { timeZone: zone, calendar: "iso8601", numberingSystem: "latn", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })));
  const p: Record<string, number> = {};
  for (const { type, value } of format.formatToParts(moment)) p[type] = Number(value);
  const ms = moment.getTime();
  return Date.UTC(p.year!, p.month! - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

function wallOf(local: string): number {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?$/.exec(local);
  if (m) {
    const [y, mo, d, h, mi, s] = m.slice(1).map((v) => Number(v ?? 0)) as [number, number, number, number, number, number];
    const ms = Date.UTC(y, mo - 1, d, h, mi, s), back = new Date(ms);
    // 30 February would become 1 or 2 March
    if (back.getUTCMonth() === mo - 1 && back.getUTCDate() === d && h < 24 && mi < 60 && s < 60) return ms;
  }
  throw new RangeError(`Not a time like 1990-06-15T14:30: ${local}`);
}

/**
 * The moments at which clocks showed this time: one, none when they were put forward over it, two when they were put back.
 * `zone` is a name such as `Asia/Hong_Kong`, or the hours ahead of UTC.
 */
export function momentsOf(local: string, zone: string | number): Date[] {
  const wall = wallOf(local);
  if (typeof zone === "number") {
    if (!(Math.abs(zone) <= 24)) throw new RangeError(`Not hours ahead of UTC: ${zone}`);
    return [new Date(wall - zone * 3600000)];
  }
  // Every offset that was in use around then, and of these the ones that lead back to the same clock
  const offsets = new Set([-1, 0, 1].map((days) => offsetAt(new Date(wall + days * DAY), zone)));
  return [...offsets].map((o) => new Date(wall - o)).filter((t) => t.getTime() + offsetAt(t, zone) === wall).sort((a, b) => a.getTime() - b.getTime());
}

/** The one moment at which clocks showed this time. Throws a ClockError when there is none, or when there are two and `which` does not choose. */
export function momentOf(local: string, zone: string | number, which?: "first" | "second"): Date {
  const all = momentsOf(local, zone);
  if (all.length === 0) throw new ClockError("skipped", all, `Clocks in ${zone} never showed ${local}`);
  if (all.length === 2 && !which) throw new ClockError("twice", all, `Clocks in ${zone} showed ${local} two times`);
  return all[which === "second" ? all.length - 1 : 0]!;
}

/**
 * Seconds that even time is ahead of the time of clocks, which follow the turning of the Earth.
 * Until 2005 after Espenak and Meeus, "Polynomial Expressions for Delta T". From then to 2026 through measured values.
 * Later it can only be guessed: as fast as since 2000, and getting faster by the 65 seconds a century squared that Stephenson, Morrison and Hohenkerk (2016) found over the long run.
 */
export function deltaT(year: number): number {
  const p = (t: number, ...c: number[]) => c.reduceRight((sum, k) => sum * t + k, 0);
  if (year < 1700) return p(year - 1600, 120, -0.9808, -0.01532, 1 / 7129);
  if (year < 1800) return p(year - 1700, 8.83, 0.1603, -0.0059285, 0.00013336, -1 / 1174000);
  if (year < 1860) return p(year - 1800, 13.72, -0.332447, 0.0068612, 0.0041116, -0.00037436, 0.0000121272, -0.0000001699, 0.000000000875);
  if (year < 1900) return p(year - 1860, 7.62, 0.5737, -0.251754, 0.01680668, -0.0004473624, 1 / 233174);
  if (year < 1920) return p(year - 1900, -2.79, 1.494119, -0.0598939, 0.0061966, -0.000197);
  if (year < 1941) return p(year - 1920, 21.2, 0.84493, -0.0761, 0.0020936);
  if (year < 1961) return p(year - 1950, 29.07, 0.407, -1 / 233, 1 / 2547);
  if (year < 1986) return p(year - 1975, 45.45, 1.067, -1 / 260, -1 / 718);
  if (year < 2005) return p(year - 2000, 63.86, 0.3345, -0.060374, 0.0017275, 0.000651814, 0.00002373599);
  const known = [[2005, 64.69], [2010, 66.07], [2015, 67.64], [2020, 69.36], [2026, 69.1]] as const;
  for (let i = 1; i < known.length; i++) { const [y0, d0] = known[i - 1]!, [y1, d1] = known[i]!; if (year < y1) return d0 + ((year - y0) / (y1 - y0)) * (d1 - d0); }
  return p(year - 2026, 69.1, 0.2, 0.00325);
}

export interface Instant {
  /** Days since noon of 1 January 2000, by the turning of the Earth and by even time. */
  ut: number;
  tt: number;
}

export function instantOf(moment: Date): Instant {
  const ut = (moment.getTime() - J2000) / DAY;
  return { ut, tt: ut + deltaT(2000 + ut / 365.2425) / 86400 };
}

/** For Astronomy Engine. It has its own delta T; this way it gets our even time without a setting that would change for everyone who uses it. */
export const evenTime = (tt: number): AstroTime => AstroTime.FromTerrestrialTime(tt);
/** The same, where the turning of the Earth counts as well. */
export const turningTime = ({ ut, tt }: Instant): AstroTime => Object.assign(new AstroTime(ut), { tt });
