import { Solar } from "lunar-typescript";

export const UNKNOWN_TIME_FALLBACK_INDEX = 6;

export const TIME_INDEX_TO_HOUR = [0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23] as const;

export const LATE_ZI_TIME_INDEX = 12;

export function timeIndexToHour(timeIndex: number): number {
    return TIME_INDEX_TO_HOUR[timeIndex] ?? TIME_INDEX_TO_HOUR[UNKNOWN_TIME_FALLBACK_INDEX];
}

export function pillarSolarFor(input: {
    solarYear: number;
    solarMonth: number;
    solarDay: number;
}, timeIndex: number, trueSolar: Solar): Solar {
    if (timeIndex !== LATE_ZI_TIME_INDEX)
        return trueSolar;
    return Solar.fromYmdHms(input.solarYear, input.solarMonth, input.solarDay, 0, 0, 0);
}
