import { Solar } from "lunar-typescript";
export declare const UNKNOWN_TIME_FALLBACK_INDEX = 6;
export declare const TIME_INDEX_TO_HOUR: readonly [0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23];
export declare const LATE_ZI_TIME_INDEX = 12;
export declare function timeIndexToHour(timeIndex: number): number;
export declare function pillarSolarFor(input: {
    solarYear: number;
    solarMonth: number;
    solarDay: number;
}, timeIndex: number, trueSolar: Solar): Solar;
