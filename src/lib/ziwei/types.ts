export type ZiweiGender = "男" | "女";

export interface ZiweiInput {
    baziClock?: import("./bazi-clock.js").BaziClock;
    timeBasis?: "apparent-solar";
    lunarCalendar?: "kasi";
    solarYear: number;
    solarMonth: number;
    solarDay: number;
    timeIndex: number | null;
    gender: ZiweiGender;
}
