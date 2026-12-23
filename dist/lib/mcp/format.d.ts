export type McpLocale = "zh-Hant" | "en";
export interface Label {
    zh: string;
    en: string;
}
export declare const pad2: (n: number) => string;
export declare function ymd(year: number, month: number, day: number): string;
export declare function isValidTimeZone(zone: string): boolean;
export declare function wallClockAt(ms: number, zone: string): number;
export declare function offsetMinutesAt(ms: number, zone: string): number;
export declare function isoInZone(ms: number, zone: string): string;
export declare function wallText(wall: number, seconds?: boolean): string;
export declare function todayInZone(zone: string, now?: number): string;
export declare function parseYmd(value: string): {
    year: number;
    month: number;
    day: number;
} | null;
export declare const ELEMENT_EN: Record<string, string>;
export declare function elementLabel(zh: string): Label;
export declare const TEN_GOD_EN: Record<string, string>;
export declare function tenGodLabel(zh: string | null | undefined): Label | null;
export declare const LIFE_STAGE_EN: Record<string, string>;
export declare function lifeStageLabel(zh: string | null | undefined): Label | null;
