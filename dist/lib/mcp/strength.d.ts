import type { BaziChart } from "../ziwei/bazi.js";
import { type McpLocale } from "./format.js";
export declare const STRENGTH_METHOD: {
    readonly id: "fuyi-v1";
    readonly name: {
        readonly zh: "扶抑法計分";
        readonly en: "Support-and-restrain scoring";
    };
    readonly weights: {
        readonly month_branch: 3;
        readonly day_branch: 2;
        readonly year_branch: 1;
        readonly hour_branch: 1;
        readonly year_month_hour_stems: 1;
        readonly secondary_hidden_stems: 0.5;
    };
    readonly thresholds: {
        readonly strong_at_or_above: 0.6;
        readonly weak_at_or_below: 0.4;
    };
    readonly rule: {
        readonly zh: "同五行（比劫）與生日主者（印）算助力。助力比 ≥ 60% 判身強，喜剋洩耗（官殺、食傷、財）；≤ 40% 判身弱，喜生扶（印、比劫）；其餘判中和，以八字裡最少的兩個五行為喜、最多的一個為忌。喜用按盤中加權分由少到多排序。冬生（亥子丑月）另提示調候喜火，夏生（巳午未月）提示喜水，提示不改動喜忌排序。";
        readonly en: "The Day Master's own element and the element that produces it count as support. A support ratio at or above 60% reads Strong and favours the controlling, draining and spending elements; at or below 40% reads Weak and favours support; anything between reads Balanced and favours the two scarcest elements against the most plentiful. Favourable elements are ranked from the least to the most present by weighted score. Winter births (亥子丑 months) carry a seasonal hint for Fire and summer births (巳午未) one for Water; the hint does not reorder the list.";
    };
    readonly not_covered: {
        readonly zh: readonly ["從強、從弱等從格", "化氣格", "通關用神", "以格局取用神"];
        readonly en: readonly ["Follow (從) structures", "Transformation (化氣) structures", "Bridging (通關) elements", "Structure-based (格局) selection"];
    };
};
export declare function buildStrength(chart: BaziChart, opts: {
    locale: McpLocale;
}): {
    summary: string;
    structured: {
        schema: string;
        method: {
            readonly id: "fuyi-v1";
            readonly name: {
                readonly zh: "扶抑法計分";
                readonly en: "Support-and-restrain scoring";
            };
            readonly weights: {
                readonly month_branch: 3;
                readonly day_branch: 2;
                readonly year_branch: 1;
                readonly hour_branch: 1;
                readonly year_month_hour_stems: 1;
                readonly secondary_hidden_stems: 0.5;
            };
            readonly thresholds: {
                readonly strong_at_or_above: 0.6;
                readonly weak_at_or_below: 0.4;
            };
            readonly rule: {
                readonly zh: "同五行（比劫）與生日主者（印）算助力。助力比 ≥ 60% 判身強，喜剋洩耗（官殺、食傷、財）；≤ 40% 判身弱，喜生扶（印、比劫）；其餘判中和，以八字裡最少的兩個五行為喜、最多的一個為忌。喜用按盤中加權分由少到多排序。冬生（亥子丑月）另提示調候喜火，夏生（巳午未月）提示喜水，提示不改動喜忌排序。";
                readonly en: "The Day Master's own element and the element that produces it count as support. A support ratio at or above 60% reads Strong and favours the controlling, draining and spending elements; at or below 40% reads Weak and favours support; anything between reads Balanced and favours the two scarcest elements against the most plentiful. Favourable elements are ranked from the least to the most present by weighted score. Winter births (亥子丑 months) carry a seasonal hint for Fire and summer births (巳午未) one for Water; the hint does not reorder the list.";
            };
            readonly not_covered: {
                readonly zh: readonly ["從強、從弱等從格", "化氣格", "通關用神", "以格局取用神"];
                readonly en: readonly ["Follow (從) structures", "Transformation (化氣) structures", "Bridging (通關) elements", "Structure-based (格局) selection"];
            };
        };
        pillars: string;
        day_master: {
            stem: string;
            element: import("./format.js").Label;
        };
        verdict: {
            zh: import("../xingming/yongshen.js").Strength;
            en: string;
        };
        support_ratio: number;
        scored_on: string;
        breakdown: {
            slot: string;
            text: string;
            element: import("./format.js").Label;
            group: {
                zh: import("../xingming/yongshen.js").TenGodGroup;
                en: string;
            };
            weight: number;
            supports_day_master: boolean;
        }[];
        favorable: {
            element: import("./format.js").Label;
            rank: number;
        }[];
        unfavorable: {
            element: import("./format.js").Label;
        }[];
        seasonal_hint: {
            element: import("./format.js").Label;
            reason: {
                zh: string;
                en: string;
            };
        } | null;
        method_conflict: {
            zh: string;
            en: string;
        } | null;
        disclaimer: string;
    };
};
