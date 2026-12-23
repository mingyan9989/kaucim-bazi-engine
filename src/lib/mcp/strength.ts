import type { BaziChart } from "../ziwei/bazi.js";
import { computeYongshen, yongshenChartFromBazi, YONGSHEN_METHOD_ID } from "../xingming/yongshen.js";
import { elementLabel, type McpLocale } from "./format.js";

const VERDICT_EN: Record<string, string> = { 身強: "Strong", 身弱: "Weak", 中和: "Balanced" };

const GROUP_EN: Record<string, string> = {
    比劫: "Companion (Friend, Rob Wealth)",
    印: "Resource",
    食傷: "Output (Eating God, Hurting Officer)",
    財: "Wealth",
    官殺: "Power (Officer, Seven Killings)",
};

export const STRENGTH_METHOD = {
    id: YONGSHEN_METHOD_ID,
    name: { zh: "扶抑法計分", en: "Support-and-restrain scoring" },
    weights: {
        month_branch: 3,
        day_branch: 2,
        year_branch: 1,
        hour_branch: 1,
        year_month_hour_stems: 1,
        secondary_hidden_stems: 0.5,
    },
    thresholds: { strong_at_or_above: 0.6, weak_at_or_below: 0.4 },
    rule: {
        zh: "同五行（比劫）與生日主者（印）算助力。助力比 ≥ 60% 判身強，喜剋洩耗（官殺、食傷、財）；≤ 40% 判身弱，喜生扶（印、比劫）；其餘判中和，以八字裡最少的兩個五行為喜、最多的一個為忌。喜用按盤中加權分由少到多排序。冬生（亥子丑月）另提示調候喜火，夏生（巳午未月）提示喜水，提示不改動喜忌排序。",
        en: "The Day Master's own element and the element that produces it count as support. A support ratio at or above 60% reads Strong and favours the controlling, draining and spending elements; at or below 40% reads Weak and favours support; anything between reads Balanced and favours the two scarcest elements against the most plentiful. Favourable elements are ranked from the least to the most present by weighted score. Winter births (亥子丑 months) carry a seasonal hint for Fire and summer births (巳午未) one for Water; the hint does not reorder the list.",
    },
    not_covered: {
        zh: ["從強、從弱等從格", "化氣格", "通關用神", "以格局取用神"],
        en: ["Follow (從) structures", "Transformation (化氣) structures", "Bridging (通關) elements", "Structure-based (格局) selection"],
    },
} as const;

export function buildStrength(chart: BaziChart, opts: {
    locale: McpLocale;
}) {
    const result = computeYongshen(yongshenChartFromBazi(chart));
    if (!result)
        throw new Error("strength_unavailable");
    const ratio = Math.round(result.supportRatio * 10000) / 10000;
    const verdict = { zh: result.strength, en: VERDICT_EN[result.strength] ?? result.strength };
    const favorable = result.favorable.map((element, i) => ({ element: elementLabel(element), rank: i + 1 }));
    const unfavorable = result.unfavorable.map((element) => ({ element: elementLabel(element) }));
    const seasonal = result.tiaohou
        ? {
            element: elementLabel(result.tiaohou.element),
            reason: {
                zh: result.tiaohou.why,
                en: result.tiaohou.element === "火"
                    ? "Born in a winter month; the chart runs cold, so the seasonal (調候) method adds Fire."
                    : "Born in a summer month; the chart runs hot and dry, so the seasonal (調候) method adds Water.",
            },
        }
        : null;
    const conflict = result.conflict
        ? {
            zh: result.conflict,
            en: `Support-and-restrain lists ${elementLabel(result.tiaohou!.element).en} as unfavourable while the seasonal method asks for it. Schools disagree on charts like this; say which method you follow.`,
        }
        : null;
    const pillarText = ["year", "month", "day", "time"]
        .map((k) => chart.pillars[k as keyof BaziChart["pillars"]].ganzhi)
        .filter(Boolean)
        .join(" ");
    const percent = Math.round(ratio * 100);
    const summary = opts.locale === "en"
        ? `${pillarText}. Day Master ${chart.dayMaster.heavenlyStem} ${elementLabel(chart.dayMaster.element).en}: support ratio ${percent}%, ${verdict.en.toLowerCase()} by ${STRENGTH_METHOD.name.en} (${STRENGTH_METHOD.id}). Favourable: ${favorable.map((f) => f.element.en).join(", ")}. Unfavourable: ${unfavorable.map((f) => f.element.en).join(", ")}.${chart.timeUnknown ? " Hour unknown: scored on three pillars." : ""}`
        : `${pillarText}。${result.summary}${chart.timeUnknown ? "時辰不詳，只用三柱計分。" : ""}`;
    const structured = {
        schema: "kaucim.bazi_strength/1",
        method: STRENGTH_METHOD,
        pillars: pillarText,
        day_master: { stem: chart.dayMaster.heavenlyStem, element: elementLabel(chart.dayMaster.element) },
        verdict,
        support_ratio: ratio,
        scored_on: chart.timeUnknown ? "three_pillars_hour_unknown" : "four_pillars",
        breakdown: result.breakdown.map((b) => ({
            slot: b.slot,
            text: b.text,
            element: elementLabel(b.element),
            group: { zh: b.group, en: GROUP_EN[b.group] ?? b.group },
            weight: b.weight,
            supports_day_master: b.helps,
        })),
        favorable,
        unfavorable,
        seasonal_hint: seasonal,
        method_conflict: conflict,
        disclaimer: opts.locale === "en"
            ? "One school's scoring, published so it can be checked. Other schools can reach a different verdict for the same chart."
            : "這是一派的計分法，公開權重方便核對；其他派別對同一張盤可以得出不同結論。",
    };
    return { summary, structured };
}
