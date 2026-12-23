import { z } from "zod";
export const baziClockSchema = z.object({
    version: z.literal(2),
    hour: z.number().int().min(0).max(23),
    minute: z.number().int().min(0).max(59),
    utcMillis: z.number().int().finite(),
}).strict();
export function normalizeBaziClock(raw, input) {
    const parsed = baziClockSchema.safeParse(raw);
    if (!parsed.success)
        throw new Error("invalid_bazi_clock");
    const clock = parsed.data;
    const local = Date.UTC(input.solarYear, input.solarMonth - 1, input.solarDay, clock.hour, clock.minute);
    if (input.timeIndex !== Math.floor((clock.hour * 60 + clock.minute + 60) / 120) ||
        Math.abs(local - clock.utcMillis) > 18 * 3600000)
        throw new Error("invalid_bazi_clock");
    return clock;
}
