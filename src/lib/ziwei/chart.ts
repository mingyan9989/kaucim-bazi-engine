import { normalizeBaziClock } from "./bazi-clock.js";
import type { ZiweiInput } from "./types.js";

const MIN_YEAR = 1900;

const MAX_YEAR = 2100;

function isValidSolarDate(year: number, month: number, day: number): boolean {
    const d = new Date(Date.UTC(year, month - 1, day));
    return (d.getUTCFullYear() === year &&
        d.getUTCMonth() === month - 1 &&
        d.getUTCDate() === day);
}

export function normalizeZiweiInput(raw: ZiweiInput): ZiweiInput {
    const input = {
        ...(raw.timeBasis === "apparent-solar" ? { timeBasis: "apparent-solar" as const } : {}),
        ...(raw.lunarCalendar === "kasi" ? { lunarCalendar: "kasi" as const } : {}),
        solarYear: Number(raw.solarYear),
        solarMonth: Number(raw.solarMonth),
        solarDay: Number(raw.solarDay),
        timeIndex: raw.timeIndex == null ? null : Number(raw.timeIndex),
        gender: raw.gender,
    };
    if (!Number.isInteger(input.solarYear) ||
        input.solarYear < MIN_YEAR ||
        input.solarYear > MAX_YEAR) {
        throw new Error("invalid_solar_year");
    }
    if (!Number.isInteger(input.solarMonth) ||
        input.solarMonth < 1 ||
        input.solarMonth > 12) {
        throw new Error("invalid_solar_month");
    }
    if (!Number.isInteger(input.solarDay) ||
        input.solarDay < 1 ||
        input.solarDay > 31 ||
        !isValidSolarDate(input.solarYear, input.solarMonth, input.solarDay)) {
        throw new Error("invalid_solar_day");
    }
    if (input.timeIndex !== null &&
        (!Number.isInteger(input.timeIndex) ||
            input.timeIndex < 0 ||
            input.timeIndex > 12)) {
        throw new Error("invalid_time_index");
    }
    if (input.gender !== "男" && input.gender !== "女") {
        throw new Error("invalid_gender");
    }
    return { ...input, ...(raw.baziClock === undefined ? {} : { baziClock: normalizeBaziClock(raw.baziClock, input as ZiweiInput) }) } as ZiweiInput;
}
