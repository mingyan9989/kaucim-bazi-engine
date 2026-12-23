export declare function birthCalendar(date: string): import("lunar-typescript").Lunar;
export declare const BONE_YEAR_WEIGHTS: readonly [12, 9, 6, 7, 12, 5, 9, 8, 7, 8, 15, 9, 16, 8, 8, 19, 12, 6, 8, 7, 5, 15, 6, 16, 15, 7, 9, 12, 10, 7, 15, 6, 5, 14, 14, 9, 7, 7, 9, 12, 8, 7, 13, 5, 14, 5, 9, 17, 5, 7, 12, 8, 8, 6, 19, 6, 8, 16, 10, 7];
export declare const BONE_MONTH_WEIGHTS: readonly [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5];
export declare const BONE_DAY_WEIGHTS: readonly [5, 10, 8, 15, 16, 15, 8, 16, 8, 16, 9, 17, 8, 17, 10, 8, 9, 18, 5, 15, 10, 9, 8, 9, 15, 18, 7, 8, 16, 6];
export declare const BONE_HOUR_WEIGHTS: readonly [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6];
export declare const BONE_HOURS: readonly ["子時 23 至 01", "丑時 01 至 03", "寅時 03 至 05", "卯時 05 至 07", "辰時 07 至 09", "巳時 09 至 11", "午時 11 至 13", "未時 13 至 15", "申時 15 至 17", "酉時 17 至 19", "戌時 19 至 21", "亥時 21 至 23"];
export declare const STEMS: string[];
export declare const BRANCHES: string[];
export declare const boneYearName: (index: number) => string;
export type LunarBirthDate = {
    year: number;
    month: number;
    isLeap: boolean;
    day: number;
};
export declare function calculateBoneWeightFromLunar(date: LunarBirthDate, hour: number | null, guiHai?: 6 | 7): {
    yearName: string;
    lunarYear: number;
    lunarMonth: number;
    lunarDay: number;
    yearWeight: 8 | 12 | 6 | 5 | 7 | 9 | 13 | 15 | 17 | 19 | 10 | 16 | 14;
    monthWeight: 18 | 8 | 6 | 5 | 7 | 9 | 15 | 16;
    dayWeight: 18 | 8 | 6 | 5 | 7 | 9 | 15 | 17 | 10 | 16;
    hourWeight: 8 | 6 | 7 | 9 | 10 | 16 | null;
    total: number | null;
    min: number;
    max: number;
    possibilities: {
        hour: "子時 23 至 01" | "丑時 01 至 03" | "寅時 03 至 05" | "卯時 05 至 07" | "辰時 07 至 09" | "巳時 09 至 11" | "午時 11 至 13" | "未時 13 至 15" | "申時 15 至 17" | "酉時 17 至 19" | "戌時 19 至 21" | "亥時 21 至 23";
        weight: 8 | 6 | 7 | 9 | 10 | 16;
        total: number;
    }[];
    hasYearVariant: boolean;
};
export declare function calculateBoneWeight(date: string, hour: number | null, guiHai?: 6 | 7): {
    yearName: string;
    lunarYear: number;
    lunarMonth: number;
    lunarDay: number;
    yearWeight: 8 | 12 | 6 | 5 | 7 | 9 | 13 | 15 | 17 | 19 | 10 | 16 | 14;
    monthWeight: 18 | 8 | 6 | 5 | 7 | 9 | 15 | 16;
    dayWeight: 18 | 8 | 6 | 5 | 7 | 9 | 15 | 17 | 10 | 16;
    hourWeight: 8 | 6 | 7 | 9 | 10 | 16 | null;
    total: number | null;
    min: number;
    max: number;
    possibilities: {
        hour: "子時 23 至 01" | "丑時 01 至 03" | "寅時 03 至 05" | "卯時 05 至 07" | "辰時 07 至 09" | "巳時 09 至 11" | "午時 11 至 13" | "未時 13 至 15" | "申時 15 至 17" | "酉時 17 至 19" | "戌時 19 至 21" | "亥時 21 至 23";
        weight: 8 | 6 | 7 | 9 | 10 | 16;
        total: number;
    }[];
    hasYearVariant: boolean;
};
