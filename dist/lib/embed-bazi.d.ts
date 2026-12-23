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
