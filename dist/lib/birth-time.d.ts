export type BirthTimeDate = {
    year: number;
    month: number;
    day: number;
};
export declare function timeIndexFromMinutes(minutes: number): number;
export declare function equationOfTime(date: BirthTimeDate, hour: number): number;
export declare function standardOffsetMinutes(year: number, zone: string): number;
export declare function civilTimeOffsets(wall: number, zone: string): number[];
