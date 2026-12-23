import type { EmbedBaziChart } from "../embed-bazi.js";
import type { Element } from "./engine.js";
import type { BaziChart } from "../ziwei/bazi.js";

export const YONGSHEN_METHOD_ID = "fuyi-v1";

const STEM_ELEMENT: Record<string, Element> = {
    甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};

const BRANCH_ELEMENT: Record<string, Element> = {
    寅: "木", 卯: "木", 巳: "火", 午: "火", 辰: "土", 戌: "土", 丑: "土", 未: "土", 申: "金", 酉: "金", 亥: "水", 子: "水",
};

const HIDDEN: Record<string, string[]> = {
    子: ["癸"], 丑: ["己", "癸", "辛"], 寅: ["甲", "丙", "戊"], 卯: ["乙"], 辰: ["戊", "乙", "癸"], 巳: ["丙", "戊", "庚"],
    午: ["丁", "己"], 未: ["己", "丁", "乙"], 申: ["庚", "壬", "戊"], 酉: ["辛"], 戌: ["戊", "辛", "丁"], 亥: ["壬", "甲"],
};

const GENERATES: Record<Element, Element> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };

const CONTROLS: Record<Element, Element> = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };

const ELEMENTS: Element[] = ["木", "火", "土", "金", "水"];

export type TenGodGroup = "比劫" | "印" | "食傷" | "財" | "官殺";

export function tenGodGroup(dayMaster: Element, other: Element): TenGodGroup {
    if (other === dayMaster)
        return "比劫";
    if (GENERATES[other] === dayMaster)
        return "印";
    if (GENERATES[dayMaster] === other)
        return "食傷";
    if (CONTROLS[dayMaster] === other)
        return "財";
    return "官殺";
}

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

export function yongshenChartFromBazi(chart: BaziChart): EmbedBaziChart {
    const rows: Array<[
        keyof BaziChart["pillars"],
        string
    ]> = [
        ["year", "Year"],
        ["month", "Month"],
        ["day", "Day"],
        ["time", "Hour"],
    ];
    return {
        solarDate: chart.solarDate,
        lunarDate: "",
        timeUnknown: chart.timeUnknown,
        dayMaster: { stem: chart.dayMaster.heavenlyStem, element: chart.dayMaster.element },
        pillars: rows.map(([key, label]) => {
            const p = chart.pillars[key];
            return {
                label,
                ganzhi: p.available ? p.ganzhi : null,
                stem: p.available ? p.heavenlyStem : null,
                branch: p.available ? p.earthlyBranch : null,
                stemElement: p.available ? p.stemElement : null,
                branchElement: p.available ? p.branchElement : null,
            };
        }),
        fiveElements: [],
        luck: { direction: "forward", startsAt: "", firstCycles: [] },
    };
}

function pillar(chart: EmbedBaziChart, label: "Year" | "Month" | "Day" | "Hour") {
    return chart.pillars.find((p) => p.label === label) ?? null;
}

export function computeYongshen(chart: EmbedBaziChart): YongshenResult | null {
    const day = pillar(chart, "Day");
    if (!day?.stem || !STEM_ELEMENT[day.stem])
        return null;
    const dm = STEM_ELEMENT[day.stem];
    const helps = (e: Element) => e === dm || GENERATES[e] === dm;
    const breakdown: YongshenResult["breakdown"] = [];
    const add = (slot: string, text: string, element: Element, weight: number) => {
        breakdown.push({ slot, text, element, group: tenGodGroup(dm, element), weight, helps: helps(element) });
    };
    const month = pillar(chart, "Month");
    const year = pillar(chart, "Year");
    const hour = pillar(chart, "Hour");
    const branchWeights: Array<[
        string,
        typeof month,
        number
    ]> = [
        ["月支", month, 3],
        ["日支", day, 2],
        ["年支", year, 1],
        ["時支", hour, 1],
    ];
    for (const [slot, p, w] of branchWeights) {
        if (!p?.branch || !BRANCH_ELEMENT[p.branch])
            continue;
        add(slot, `${p.branch}（本氣${HIDDEN[p.branch][0]}）`, BRANCH_ELEMENT[p.branch], w);
        for (const h of HIDDEN[p.branch].slice(1))
            add(`${slot}藏干`, h, STEM_ELEMENT[h], 0.5);
    }
    for (const [slot, p] of [["年干", year], ["月干", month], ["時干", hour]] as const) {
        if (!p?.stem || !STEM_ELEMENT[p.stem])
            continue;
        add(slot, p.stem, STEM_ELEMENT[p.stem], 1);
    }
    const total = breakdown.reduce((s, b) => s + b.weight, 0);
    const support = breakdown.filter((b) => b.helps).reduce((s, b) => s + b.weight, 0);
    const ratio = total ? support / total : 0.5;
    const strength: Strength = ratio >= 0.6 ? "身強" : ratio <= 0.4 ? "身弱" : "中和";
    const counts = new Map<Element, number>(ELEMENTS.map((e) => [e, 0]));
    for (const b of breakdown)
        counts.set(b.element, (counts.get(b.element) ?? 0) + b.weight);
    const byScarcity = (xs: Element[]) => [...xs].sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0));
    const drainers = ELEMENTS.filter((e) => !helps(e));
    const supporters = ELEMENTS.filter((e) => helps(e));
    let favorable: Element[];
    let unfavorable: Element[];
    if (strength === "身強") {
        favorable = byScarcity(drainers);
        unfavorable = supporters;
    }
    else if (strength === "身弱") {
        favorable = byScarcity(supporters);
        unfavorable = drainers;
    }
    else {
        const sorted = byScarcity(ELEMENTS);
        favorable = sorted.slice(0, 2);
        unfavorable = sorted.slice(-1);
    }
    let tiaohou: YongshenResult["tiaohou"] = null;
    const mb = month?.branch ?? "";
    if ("亥子丑".includes(mb) && mb)
        tiaohou = { element: "火", why: `生於${mb}月（冬），八字偏寒，調候喜火。` };
    if ("巳午未".includes(mb) && mb)
        tiaohou = { element: "水", why: `生於${mb}月（夏），八字偏燥，調候喜水。` };
    let conflict: string | null = null;
    if (tiaohou && unfavorable.includes(tiaohou.element)) {
        conflict = `扶抑法把${tiaohou.element}列為忌神，調候卻要${tiaohou.element}。兩派在這種八字上本來就會分歧，名字補${tiaohou.element}前要先定主從。`;
    }
    const groupWord = strength === "身強" ? "剋洩耗（官殺、食傷、財）" : strength === "身弱" ? "生扶（印、比劫）" : "補八字裡少的五行";
    const summary = `日主${day.stem}${dm}，助力比 ${Math.round(ratio * 100)}%，判${strength}，要的是${groupWord}。喜用${favorable.join("、")}，忌${unfavorable.join("、")}。`;
    return {
        methodId: YONGSHEN_METHOD_ID,
        dayMaster: { stem: day.stem, element: dm },
        strength,
        supportRatio: ratio,
        breakdown,
        favorable,
        unfavorable,
        tiaohou,
        conflict,
        summary,
        convention: "喜用神採扶抑法計分（月支 3、日支 2、年時支各 1、天干各 1、中氣藏干 0.5；助力比 ≥60% 身強、≤40% 身弱），另附調候提示。這是 Kaucim 採用的一種算法版本，不是行內唯一答案；格局、通關、調候為主的派別可能得出不同喜用。",
    };
}
