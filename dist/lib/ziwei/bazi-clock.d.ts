import { z } from "zod";
import type { ZiweiInput } from "./types.js";
export declare const baziClockSchema: z.ZodObject<{
    version: z.ZodLiteral<2>;
    hour: z.ZodNumber;
    minute: z.ZodNumber;
    utcMillis: z.ZodNumber;
}, z.core.$strict>;
export type BaziClock = z.infer<typeof baziClockSchema>;
export declare function normalizeBaziClock(raw: unknown, input: Pick<ZiweiInput, "solarYear" | "solarMonth" | "solarDay" | "timeIndex" | "lunarCalendar">): BaziClock;
