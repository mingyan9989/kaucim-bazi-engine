import type { EmbedBaziChart } from "../embed-bazi.js";
import type { Element } from "./engine.js";
import type { BaziChart } from "../ziwei/bazi.js";
export declare const YONGSHEN_METHOD_ID = "fuyi-v1";
export type TenGodGroup = "比劫" | "印" | "食傷" | "財" | "官殺";
export declare function tenGodGroup(dayMaster: Element, other: Element): TenGodGroup;
export type Strength = "身強" | "身弱" | "中和";
export interface YongshenResult {
    methodId: typeof YONGSHEN_METHOD_ID;
    dayMaster: {
        stem: string;
        element: Element;
    };
    strength: Strength;
    supportRatio: number;
    breakdown: Array<{
        slot: string;
        text: string;
        element: Element;
        group: TenGodGroup;
        weight: number;
        helps: boolean;
    }>;
    favorable: Element[];
    unfavorable: Element[];
    tiaohou: {
        element: Element;
        why: string;
    } | null;
    conflict: string | null;
    summary: string;
    convention: string;
}
export declare function yongshenChartFromBazi(chart: BaziChart): EmbedBaziChart;
export declare function computeYongshen(chart: EmbedBaziChart): YongshenResult | null;
