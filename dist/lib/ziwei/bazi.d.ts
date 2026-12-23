import type { ZiweiInput } from "./types.js";
export type BaziPillarKey = "year" | "month" | "day" | "time";
export type BaziFiveElement = "木" | "火" | "土" | "金" | "水";
export type BaziElementTendency = "缺" | "偏弱" | "平衡" | "偏強" | "過旺";
export interface BaziPillar {
    key: BaziPillarKey;
    label: "年柱" | "月柱" | "日柱" | "時柱";
    available: boolean;
    ganzhi: string | null;
    heavenlyStem: string | null;
    earthlyBranch: string | null;
    stemElement: BaziFiveElement | null;
    branchElement: BaziFiveElement | null;
    hiddenStems: string[];
    tenGodStem: string | null;
    tenGodHidden: string[];
    nayin: string | null;
}
export interface BaziTenGodPillar {
    available: boolean;
    stem: string | null;
    hidden: string[];
}
export interface BaziFiveElementDistribution {
    count: number;
    tendency: BaziElementTendency;
}
export interface BaziDaYun {
    index: number;
    ganzhi: string;
    startAge: number;
    endAge: number;
    startYear: number;
    endYear: number;
    xun: string;
    xunKong: string;
}
export interface BaziCurrentDaYun extends BaziDaYun {
    nominalAge: number;
    asOfDate: string;
}
export interface BaziGanzhiPoint {
    ganzhi: string;
    nayin: string;
}
export interface BaziClassicalExtras {
    lifeStages: Record<BaziPillarKey, {
        dayMaster: string | null;
        self: string | null;
    }>;
    xunKong: Record<BaziPillarKey, string | null>;
    taiYuan: BaziGanzhiPoint;
    taiXi: BaziGanzhiPoint;
    mingGong: BaziGanzhiPoint | null;
    shenGong: BaziGanzhiPoint | null;
    shenSha: {
        byPillar: Record<BaziPillarKey, string[]>;
        global: string[];
    };
}
export interface BaziChart {
    input: ZiweiInput;
    timeUnknown: boolean;
    calculatedTimeIndex: number;
    solarDate: string;
    solarDateTime: string;
    dayMaster: {
        heavenlyStem: string;
        element: BaziFiveElement;
    };
    pillars: Record<BaziPillarKey, BaziPillar>;
    fiveElements: {
        total: number;
        source: "eight_chars" | "six_chars_time_unknown";
        distribution: Record<BaziFiveElement, BaziFiveElementDistribution>;
    };
    tenGods: Record<BaziPillarKey, BaziTenGodPillar>;
    nayin: Record<BaziPillarKey, string | null>;
    yun: {
        forward: boolean;
        startYears: number;
        startMonths: number;
        startDays: number;
        startHours: number;
        startSolar: string;
    };
    daYun: BaziDaYun[];
    currentDaYun: BaziCurrentDaYun | null;
    classical: BaziClassicalExtras;
}
export { LATE_ZI_TIME_INDEX } from "./bazi-branch.js";
export declare function lifeStageOf(stem: string | null, branch: string | null): string | null;
export declare function computeBazi(inputRaw: ZiweiInput, asOf?: Date): BaziChart;
