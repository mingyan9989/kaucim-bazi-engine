import { Solar } from "lunar-typescript";

export function birthCalendar(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
        throw new Error("invalid_birth_date");
    const [year, month, day] = date.split("-").map(Number);
    const check = new Date(Date.UTC(year, month - 1, day));
    if (year < 1901 || year > 2099 || check.getUTCFullYear() !== year ||
        check.getUTCMonth() + 1 !== month || check.getUTCDate() !== day) {
        throw new Error("invalid_birth_date");
    }
    return Solar.fromYmd(year, month, day).getLunar();
}

export const BONE_YEAR_WEIGHTS = [12, 9, 6, 7, 12, 5, 9, 8, 7, 8, 15, 9, 16, 8, 8, 19, 12, 6, 8, 7, 5, 15, 6, 16, 15, 7, 9, 12, 10, 7, 15, 6, 5, 14, 14, 9, 7, 7, 9, 12, 8, 7, 13, 5, 14, 5, 9, 17, 5, 7, 12, 8, 8, 6, 19, 6, 8, 16, 10, 7] as const;

export const BONE_MONTH_WEIGHTS = [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5] as const;

export const BONE_DAY_WEIGHTS = [5, 10, 8, 15, 16, 15, 8, 16, 8, 16, 9, 17, 8, 17, 10, 8, 9, 18, 5, 15, 10, 9, 8, 9, 15, 18, 7, 8, 16, 6] as const;

export const BONE_HOUR_WEIGHTS = [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6] as const;

export const BONE_HOURS = ["子時 23 至 01", "丑時 01 至 03", "寅時 03 至 05", "卯時 05 至 07", "辰時 07 至 09", "巳時 09 至 11", "午時 11 至 13", "未時 13 至 15", "申時 15 至 17", "酉時 17 至 19", "戌時 19 至 21", "亥時 21 至 23"] as const;

export const STEMS = [..."甲乙丙丁戊己庚辛壬癸"];

export const BRANCHES = [..."子丑寅卯辰巳午未申酉戌亥"];

export const boneYearName = (index: number) => STEMS[index % 10] + BRANCHES[index % 12];

export type LunarBirthDate = {
    year: number;
    month: number;
    isLeap: boolean;
    day: number;
};

function assertBoneChoices(hour: number | null, guiHai: number) {
    if (hour !== null && (!Number.isInteger(hour) || hour < 0 || hour > 11))
        throw new Error("invalid_hour");
    if (guiHai !== 6 && guiHai !== 7)
        throw new Error("invalid_table");
}

export function calculateBoneWeightFromLunar(date: LunarBirthDate, hour: number | null, guiHai: 6 | 7 = 7) {
    assertBoneChoices(hour, guiHai);
    if (![date.year, date.month, date.day].every(Number.isInteger) || date.month < 1 || date.month > 12 || date.day < 1 || date.day > 30) {
        throw new Error("invalid_lunar_date");
    }
    const yearIndex = ((date.year - 4) % 60 + 60) % 60;
    const yearWeight = yearIndex === 59 ? guiHai : BONE_YEAR_WEIGHTS[yearIndex];
    const monthWeight = BONE_MONTH_WEIGHTS[date.month - 1];
    const dayWeight = BONE_DAY_WEIGHTS[date.day - 1];
    const base = yearWeight + monthWeight + dayWeight;
    const possibilities = BONE_HOUR_WEIGHTS.map((weight, index) => ({ hour: BONE_HOURS[index], weight, total: base + weight }));
    return {
        yearName: boneYearName(yearIndex), lunarYear: date.year,
        lunarMonth: date.isLeap ? -date.month : date.month, lunarDay: date.day,
        yearWeight, monthWeight, dayWeight,
        hourWeight: hour === null ? null : BONE_HOUR_WEIGHTS[hour],
        total: hour === null ? null : base + BONE_HOUR_WEIGHTS[hour],
        min: base + Math.min(...BONE_HOUR_WEIGHTS), max: base + Math.max(...BONE_HOUR_WEIGHTS),
        possibilities, hasYearVariant: yearIndex === 59,
    };
}

export function calculateBoneWeight(date: string, hour: number | null, guiHai: 6 | 7 = 7) {
    assertBoneChoices(hour, guiHai);
    const lunar = birthCalendar(date);
    return calculateBoneWeightFromLunar({ year: lunar.getYear(), month: Math.abs(lunar.getMonth()), isLeap: lunar.getMonth() < 0, day: lunar.getDay() }, hour, guiHai);
}
