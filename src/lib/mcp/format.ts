export type McpLocale = "zh-Hant" | "en";

export interface Label {
    zh: string;
    en: string;
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

export function ymd(year: number, month: number, day: number): string {
    return `${year}-${pad2(month)}-${pad2(day)}`;
}

const wallFormatters = new Map<string, Intl.DateTimeFormat>();

function wallFormatter(zone: string): Intl.DateTimeFormat {
    let fmt = wallFormatters.get(zone);
    if (!fmt) {
        fmt = new Intl.DateTimeFormat("en-GB", {
            timeZone: zone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        });
        wallFormatters.set(zone, fmt);
    }
    return fmt;
}

export function isValidTimeZone(zone: string): boolean {
    try {
        wallFormatter(zone);
        return true;
    }
    catch {
        return false;
    }
}

export function wallClockAt(ms: number, zone: string): number {
    const p = Object.fromEntries(wallFormatter(zone).formatToParts(ms).map((part) => [part.type, part.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
}

export function offsetMinutesAt(ms: number, zone: string): number {
    const whole = Math.floor(ms / 1000) * 1000;
    return Math.round((wallClockAt(whole, zone) - whole) / 60000);
}

function offsetText(minutes: number): string {
    const sign = minutes >= 0 ? "+" : "-";
    const abs = Math.abs(minutes);
    return `${sign}${pad2(Math.floor(abs / 60))}:${pad2(abs % 60)}`;
}

export function isoInZone(ms: number, zone: string): string {
    const whole = Math.floor(ms / 1000) * 1000;
    const offset = offsetMinutesAt(whole, zone);
    return `${new Date(whole + offset * 60000).toISOString().slice(0, 19)}${offsetText(offset)}`;
}

export function wallText(wall: number, seconds = false): string {
    const iso = new Date(wall).toISOString();
    return `${iso.slice(0, 10)} ${iso.slice(11, seconds ? 19 : 16)}`;
}

export function todayInZone(zone: string, now: number = Date.now()): string {
    return new Date(wallClockAt(now, zone)).toISOString().slice(0, 10);
}

export function parseYmd(value: string): {
    year: number;
    month: number;
    day: number;
} | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match)
        return null;
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const d = new Date(Date.UTC(year, month - 1, day));
    if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day)
        return null;
    return { year, month, day };
}

export const ELEMENT_EN: Record<string, string> = { 金: "Metal", 木: "Wood", 水: "Water", 火: "Fire", 土: "Earth" };

export function elementLabel(zh: string): Label {
    return { zh, en: ELEMENT_EN[zh] ?? zh };
}

export const TEN_GOD_EN: Record<string, string> = {
    比肩: "Friend",
    劫財: "Rob Wealth",
    食神: "Eating God",
    傷官: "Hurting Officer",
    偏財: "Indirect Wealth",
    正財: "Direct Wealth",
    七殺: "Seven Killings",
    正官: "Direct Officer",
    偏印: "Indirect Resource",
    正印: "Direct Resource",
};

export function tenGodLabel(zh: string | null | undefined): Label | null {
    if (!zh)
        return null;
    return { zh, en: TEN_GOD_EN[zh] ?? zh };
}

export const LIFE_STAGE_EN: Record<string, string> = {
    長生: "Growth",
    沐浴: "Bath",
    冠帶: "Crown and Belt",
    臨官: "Coming of Age",
    帝旺: "Peak",
    衰: "Decline",
    病: "Sickness",
    死: "Death",
    墓: "Tomb",
    絕: "Severance",
    胎: "Conception",
    養: "Nurture",
};

export function lifeStageLabel(zh: string | null | undefined): Label | null {
    if (!zh)
        return null;
    return { zh, en: LIFE_STAGE_EN[zh] ?? zh };
}
