import { Lunar, Solar } from "lunar-typescript";

export type BirthDateFields = {
    year: number;
    month: number;
    day: number;
};

export type LunarBirthDateFields = BirthDateFields & {
    leapMonth: boolean;
};

function assertIntegerInRange(value: number, min: number, max: number, code: string): void {
    if (!Number.isInteger(value) || value < min || value > max) {
        throw new Error(code);
    }
}

export function solarToLunarBirthDate(input: BirthDateFields): LunarBirthDateFields {
    assertIntegerInRange(input.year, 1900, 2100, "invalid_solar_year");
    assertIntegerInRange(input.month, 1, 12, "invalid_solar_month");
    assertIntegerInRange(input.day, 1, 31, "invalid_solar_day");
    const solar = Solar.fromYmd(input.year, input.month, input.day);
    if (solar.getYear() !== input.year ||
        solar.getMonth() !== input.month ||
        solar.getDay() !== input.day) {
        throw new Error("invalid_solar_day");
    }
    const lunar = solar.getLunar();
    return {
        year: lunar.getYear(),
        month: Math.abs(lunar.getMonth()),
        day: lunar.getDay(),
        leapMonth: lunar.getMonth() < 0,
    };
}

export function lunarToSolarBirthDate(input: LunarBirthDateFields): BirthDateFields {
    assertIntegerInRange(input.year, 1900, 2100, "invalid_lunar_year");
    assertIntegerInRange(input.month, 1, 12, "invalid_lunar_month");
    assertIntegerInRange(input.day, 1, 30, "invalid_lunar_day");
    const lunarMonth = input.leapMonth ? -input.month : input.month;
    const lunar = Lunar.fromYmd(input.year, lunarMonth, input.day);
    if (lunar.getYear() !== input.year ||
        lunar.getMonth() !== lunarMonth ||
        lunar.getDay() !== input.day) {
        throw new Error("invalid_lunar_date");
    }
    const solar = lunar.getSolar();
    return {
        year: solar.getYear(),
        month: solar.getMonth(),
        day: solar.getDay(),
    };
}
