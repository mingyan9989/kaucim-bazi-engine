import { LunarUtil } from "lunar-typescript";

export interface EmbedBaziPillar {
    label: string;
    ganzhi: string | null;
    stem: string | null;
    branch: string | null;
    stemElement: string | null;
    branchElement: string | null;
}

export interface EmbedBaziChart {
    solarDate: string;
    lunarDate: string;
    timeUnknown: boolean;
    dayMaster: {
        stem: string;
        element: string;
    };
    pillars: EmbedBaziPillar[];
    fiveElements: Array<{
        element: string;
        count: number;
    }>;
    luck: {
        direction: "forward" | "reverse";
        startsAt: string;
        firstCycles: string[];
    };
}

const TRADITIONAL_REPLACEMENTS: Array<[
    RegExp,
    string
]> = [
    [/财/g, "財"],
    [/杀/g, "殺"],
    [/伤/g, "傷"],
    [/蜡/g, "蠟"],
];

function toTraditional(term: string) {
    return TRADITIONAL_REPLACEMENTS.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), term);
}

function stemElement(stem: string) {
    return toTraditional((LunarUtil.WU_XING_GAN as Record<string, string>)[stem] || "");
}

function branchElement(branch: string) {
    return toTraditional((LunarUtil.WU_XING_ZHI as Record<string, string>)[branch] || "");
}
