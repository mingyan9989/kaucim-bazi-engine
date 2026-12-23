export type BirthDateFields = {
    year: number;
    month: number;
    day: number;
};
export type LunarBirthDateFields = BirthDateFields & {
    leapMonth: boolean;
};
export declare function solarToLunarBirthDate(input: BirthDateFields): LunarBirthDateFields;
export declare function lunarToSolarBirthDate(input: LunarBirthDateFields): BirthDateFields;
