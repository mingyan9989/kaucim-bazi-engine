import * as z from "zod/v4";
import { type SolarTermInstant } from "../solar-terms.js";
import type { ZiweiInput } from "../ziwei/types.js";
export declare const BIRTH_YEAR_MIN = 1901;
export declare const birthSchema: z.ZodObject<{
    date: z.ZodString;
    calendar: z.ZodDefault<z.ZodEnum<{
        solar: "solar";
        lunar: "lunar";
    }>>;
    lunar_leap_month: z.ZodDefault<z.ZodBoolean>;
    time: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    timezone: z.ZodString;
    gender: z.ZodEnum<{
        male: "male";
        female: "female";
    }>;
    longitude: z.ZodOptional<z.ZodNumber>;
    use_true_solar_time: z.ZodDefault<z.ZodBoolean>;
    utc_offset_minutes: z.ZodOptional<z.ZodNumber>;
    late_zi: z.ZodDefault<z.ZodEnum<{
        same_day: "same_day";
        next_day: "next_day";
    }>>;
    hemisphere: z.ZodDefault<z.ZodEnum<{
        north: "north";
        south: "south";
    }>>;
}, z.core.$strict>;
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
export declare function resolveBirth(args: BirthArgs, now?: number): BirthResolution;
