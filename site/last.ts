import { HOUSE_SYSTEMS } from "../src/types.ts";
import type { FormState } from "./page.ts";
import { PLACES } from "./places.ts";

export interface Last { form: FormState; which: "first" | "second" | undefined }

export const lastToText = ({ form, which }: Last): string => JSON.stringify({ ...form, which });

/** What was sent last time, or nothing when it cannot be used: anything can stand in the storage of a browser. */
export function lastFromText(text: string | null): Last | undefined {
  try {
    const v = JSON.parse(text ?? "null") as Record<string, unknown> | null, houses = HOUSE_SYSTEMS.find((h) => h === v?.houses), place = PLACES.find((p) => p.key === v?.place);
    if (!v || !houses || !place || typeof v.date !== "string" || !/^\d{4}-\d\d-\d\d$/.test(v.date) || typeof v.time !== "string" || !/^\d\d:\d\d$/.test(v.time)) return undefined;
    return { form: { date: v.date, time: v.time, noTime: v.noTime === true, place: place.key, houses, asteroids: v.asteroids !== false, stars: v.stars !== false }, which: v.which === "first" || v.which === "second" ? v.which : undefined };
  } catch { return undefined; }
}
