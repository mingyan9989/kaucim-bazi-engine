import * as z from "zod/v4";
import { civilTimeOffsets, equationOfTime, standardOffsetMinutes, timeIndexFromMinutes } from "../birth-time.js";
import { lunarToSolarBirthDate, solarToLunarBirthDate } from "../ziwei/birth-calendar.js";
import { instants, type SolarTermInstant } from "../solar-terms.js";
import type { ZiweiInput } from "../ziwei/types.js";
import { isValidTimeZone, offsetMinutesAt, parseYmd, todayInZone, wallText, ymd } from "./format.js";

export const BIRTH_YEAR_MIN = 1901;

export const birthSchema = z
    .object({
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .describe("Birth date as YYYY-MM-DD. Gregorian unless calendar is lunar."),
    calendar: z.enum(["solar", "lunar"]).default("solar").describe("solar (Gregorian, default) or lunar (Chinese calendar)."),
    lunar_leap_month: z.boolean().default(false).describe("Lunar dates only: the month is a leap month (閏月)."),
    time: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
        .nullable()
        .optional()
        .describe("Local clock time at the birthplace, HH:MM, 24-hour. Omit or null when unknown. Never guess it."),
    timezone: z
        .string()
        .min(1)
        .max(64)
        .describe("IANA time zone of the birthplace, e.g. Asia/Hong_Kong, Asia/Taipei, America/New_York."),
    gender: z.enum(["male", "female"]).describe("Sets the direction of the luck pillars."),
    longitude: z.number().min(-180).max(180).optional().describe("Birthplace longitude in degrees, east positive. Needed for true solar time."),
    use_true_solar_time: z.boolean().default(false).describe("Convert the clock time to apparent solar time at the given longitude before casting."),
    utc_offset_minutes: z
        .number()
        .int()
        .min(-720)
        .max(840)
        .optional()
        .describe("Only to settle a clock time that occurred twice at a daylight-saving change; the error lists the two values."),
    late_zi: z
        .enum(["same_day", "next_day"])
        .default("same_day")
        .describe("Births from 23:00 to 23:59. same_day (Kaucim default) keeps that date's day pillar; next_day starts the next day's pillar at 23:00, as many calculators do."),
    hemisphere: z
        .enum(["north", "south"])
        .default("north")
        .describe("Kaucim never reverses the month pillar. With south, the result also lists the reversed month pillar some schools use."),
})
    .strict();

export type BirthArgs = z.infer<typeof birthSchema>;

export type BirthErrorCode = "invalid_date" | "invalid_lunar_date" | "out_of_range" | "future_birth" | "invalid_timezone" | "nonexistent_local_time" | "ambiguous_local_time" | "invalid_utc_offset";

export interface BirthError {
    code: BirthErrorCode;
    message: string;
    options?: Array<{
        utc_offset_minutes: number;
        utc: string;
    }>;
}

export interface ResolvedBirth {
    input: ZiweiInput;
    gender: "male" | "female";
    timezone: string;
    hemisphere: "north" | "south";
    lateZi: "same_day" | "next_day";
    calendar: "solar" | "lunar";
    solarDate: string;
    lunarDate: {
        year: number;
        month: number;
        day: number;
        leap_month: boolean;
    };
    time: string | null;
    utcOffsetMinutes: number;
    daylightSavingMinutes: number | null;
    instantMs: number;
    instantApproximate: boolean;
    trueSolar: {
        requested: boolean;
        applied: boolean;
        longitude: number | null;
        correctionMinutes: number | null;
        equationOfTimeMinutes: number | null;
    };
    chartDateTime: string | null;
    lateZiShifted: boolean;
    jieOnBirthDate: SolarTermInstant | null;
    notes: string[];
}

export type BirthResolution = {
    ok: true;
    birth: ResolvedBirth;
} | {
    ok: false;
    error: BirthError;
};

const fail = (code: BirthErrorCode, message: string, options?: BirthError["options"]): BirthResolution => ({
    ok: false,
    error: { code, message, ...(options ? { options } : {}) },
});

function jieOnLocalDate(year: number, month: number, day: number, offset: number): SolarTermInstant | null {
    const start = Date.UTC(year, month - 1, day) - offset * 60000;
    const end = start + 86400000;
    for (const y of [year - 1, year, year + 1]) {
        if (y < 1901 || y > 2099)
            continue;
        const hit = instants(y).find((t) => t.term.kind === "jie" && t.at.getTime() >= start && t.at.getTime() < end);
        if (hit)
            return hit;
    }
    return null;
}

export function resolveBirth(args: BirthArgs, now: number = Date.now()): BirthResolution {
    const notes: string[] = [];
    const parsed = parseYmd(args.date);
    if (!parsed && args.calendar === "solar")
        return fail("invalid_date", "date must be a real calendar date written YYYY-MM-DD.");
    if (!isValidTimeZone(args.timezone)) {
        return fail("invalid_timezone", "timezone must be an IANA zone name such as Asia/Hong_Kong or America/Los_Angeles.");
    }
    let solar: {
        year: number;
        month: number;
        day: number;
    };
    if (args.calendar === "lunar") {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(args.date);
        if (!match)
            return fail("invalid_lunar_date", "A lunar date is written YYYY-MM-DD with the lunar month and day.");
        try {
            solar = lunarToSolarBirthDate({
                year: Number(match[1]),
                month: Number(match[2]),
                day: Number(match[3]),
                leapMonth: args.lunar_leap_month,
            });
        }
        catch {
            return fail("invalid_lunar_date", args.lunar_leap_month
                ? "That lunar year has no such leap month, or the day is past the end of the month."
                : "That lunar month has no such day.");
        }
        notes.push("lunar_date_converted");
    }
    else {
        solar = parsed!;
        if (args.lunar_leap_month)
            notes.push("leap_month_ignored_for_solar_date");
    }
    if (solar.year < BIRTH_YEAR_MIN) {
        return fail("out_of_range", `Births from ${BIRTH_YEAR_MIN} onwards are supported.`);
    }
    if (ymd(solar.year, solar.month, solar.day) > todayInZone(args.timezone, now)) {
        return fail("future_birth", "The birth date is after today at the birthplace.");
    }
    const lunar = solarToLunarBirthDate(solar);
    const gender = args.gender === "male" ? "男" : "女";
    const base = {
        gender: args.gender,
        timezone: args.timezone,
        hemisphere: args.hemisphere,
        lateZi: args.late_zi,
        calendar: args.calendar,
        solarDate: ymd(solar.year, solar.month, solar.day),
        lunarDate: { year: lunar.year, month: lunar.month, day: lunar.day, leap_month: lunar.leapMonth },
    } as const;
    if (args.time == null) {
        const noon = Date.UTC(solar.year, solar.month - 1, solar.day, 12);
        const offsets = civilTimeOffsets(noon, args.timezone);
        const offset = offsets[0] ?? offsetMinutesAt(noon, args.timezone);
        if (args.use_true_solar_time)
            notes.push("true_solar_skipped_no_time");
        notes.push("hour_unknown_hour_pillar_omitted");
        const jie = jieOnLocalDate(solar.year, solar.month, solar.day, offset);
        if (jie)
            notes.push(jie.term.id === "lichun" ? "lichun_on_birth_date" : "jie_on_birth_date");
        return {
            ok: true,
            birth: {
                ...base,
                input: { solarYear: solar.year, solarMonth: solar.month, solarDay: solar.day, timeIndex: null, gender },
                time: null,
                utcOffsetMinutes: offset,
                daylightSavingMinutes: null,
                instantMs: noon - offset * 60000,
                instantApproximate: true,
                trueSolar: { requested: args.use_true_solar_time, applied: false, longitude: args.longitude ?? null, correctionMinutes: null, equationOfTimeMinutes: null },
                chartDateTime: null,
                lateZiShifted: false,
                jieOnBirthDate: jie,
                notes,
            },
        };
    }
    const [hour, minute] = args.time.split(":").map(Number);
    const wall = Date.UTC(solar.year, solar.month - 1, solar.day, hour, minute);
    const offsets = civilTimeOffsets(wall, args.timezone).sort((a, b) => b - a);
    if (!offsets.length) {
        return fail("nonexistent_local_time", `${args.time} did not occur on ${base.solarDate} in ${args.timezone}: the clocks skipped it at a daylight-saving change. Check the time with the person.`);
    }
    let offset = offsets[0];
    if (offsets.length > 1) {
        if (args.utc_offset_minutes === undefined) {
            return fail("ambiguous_local_time", `${args.time} occurred twice on ${base.solarDate} in ${args.timezone} because the clocks went back. Resend with utc_offset_minutes set to one of the options.`, offsets.map((o) => ({ utc_offset_minutes: o, utc: new Date(wall - o * 60000).toISOString() })));
        }
        if (!offsets.includes(args.utc_offset_minutes)) {
            return fail("invalid_utc_offset", "utc_offset_minutes must be one of the offsets in force at that clock time.", offsets.map((o) => ({ utc_offset_minutes: o, utc: new Date(wall - o * 60000).toISOString() })));
        }
        offset = args.utc_offset_minutes;
    }
    else if (args.utc_offset_minutes !== undefined && args.utc_offset_minutes !== offset) {
        notes.push("utc_offset_ignored_single_reading");
    }
    const utcMillis = wall - offset * 60000;
    if (utcMillis > now)
        return fail("future_birth", "The birth time is in the future.");
    let daylightSavingMinutes: number | null = null;
    try {
        daylightSavingMinutes = Math.max(0, offset - standardOffsetMinutes(solar.year, args.timezone));
    }
    catch {
        daylightSavingMinutes = null;
    }
    let chartWall = wall;
    const trueSolar: ResolvedBirth["trueSolar"] = {
        requested: args.use_true_solar_time,
        applied: false,
        longitude: args.longitude ?? null,
        correctionMinutes: null,
        equationOfTimeMinutes: null,
    };
    if (args.use_true_solar_time) {
        if (args.longitude === undefined) {
            notes.push("true_solar_skipped_no_longitude");
        }
        else {
            const equation = equationOfTime(solar, hour + minute / 60);
            const correction = equation + 4 * args.longitude - offset;
            chartWall = Math.round((wall + correction * 60000) / 1000) * 1000;
            trueSolar.applied = true;
            trueSolar.correctionMinutes = Math.round(correction * 100) / 100;
            trueSolar.equationOfTimeMinutes = Math.round(equation * 100) / 100;
            if (new Date(chartWall).getUTCDate() !== solar.day)
                notes.push("true_solar_changed_date");
        }
    }
    let lateZiShifted = false;
    if (new Date(chartWall).getUTCHours() === 23 && args.late_zi === "next_day") {
        const shifted = new Date(chartWall);
        chartWall = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate() + 1, 0, shifted.getUTCMinutes(), shifted.getUTCSeconds());
        lateZiShifted = true;
        notes.push("late_zi_next_day_applied");
    }
    else if (new Date(chartWall).getUTCHours() === 23) {
        notes.push("late_zi_same_day_applied");
    }
    const chart = new Date(chartWall);
    const chartHour = chart.getUTCHours();
    const chartMinute = chart.getUTCMinutes();
    const timeIndex = timeIndexFromMinutes(chartHour * 60 + chartMinute);
    const input: ZiweiInput = {
        ...(trueSolar.applied ? { timeBasis: "apparent-solar" as const } : {}),
        solarYear: chart.getUTCFullYear(),
        solarMonth: chart.getUTCMonth() + 1,
        solarDay: chart.getUTCDate(),
        timeIndex,
        gender,
        baziClock: { version: 2, hour: chartHour, minute: chartMinute, utcMillis },
    };
    return {
        ok: true,
        birth: {
            ...base,
            input,
            time: args.time,
            utcOffsetMinutes: offset,
            daylightSavingMinutes,
            instantMs: utcMillis,
            instantApproximate: false,
            trueSolar,
            chartDateTime: wallText(chartWall, true),
            lateZiShifted,
            jieOnBirthDate: null,
            notes,
        },
    };
}
