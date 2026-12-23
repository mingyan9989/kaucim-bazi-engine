import { minuteBazi } from "./bazi-minute.js";
import { pillarSolarFor, timeIndexToHour, UNKNOWN_TIME_FALLBACK_INDEX } from "./bazi-branch.js";
import { LunarUtil, Solar } from "lunar-typescript";
import { toTraditionalNayin } from "../almanac.js";
import { normalizeZiweiInput } from "./chart.js";
import { computeBaziShenSha } from "./bazi-shensha.js";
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

type EightCharLike = ReturnType<ReturnType<Solar["getLunar"]>["getEightChar"]>;

export { LATE_ZI_TIME_INDEX } from "./bazi-branch.js";

const ELEMENTS: BaziFiveElement[] = ["金", "木", "水", "火", "土"];

const PILLAR_LABELS: Record<BaziPillarKey, BaziPillar["label"]> = {
    year: "年柱",
    month: "月柱",
    day: "日柱",
    time: "時柱",
};

const TRADITIONAL_REPLACEMENTS: Array<[
    RegExp,
    string
]> = [
    [/财/g, "財"],
    [/杀/g, "殺"],
    [/伤/g, "傷"],
    [/蜡/g, "蠟"],
];

const LIFE_STAGE_S2T: Record<string, string> = {
    长生: "長生",
    冠带: "冠帶",
    临官: "臨官",
    绝: "絕",
    养: "養",
};

function toTraditionalLifeStage(stage: string): string {
    return LIFE_STAGE_S2T[stage] ?? stage;
}

const YANG_STEMS = new Set(["甲", "丙", "戊", "庚", "壬"]);

const BRANCH_ORDER = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

export function lifeStageOf(stem: string | null, branch: string | null): string | null {
    if (!stem || !branch)
        return null;
    const offset = (LunarUtil.CHANG_SHENG_OFFSET as Record<string, number>)[stem];
    const branchIndex = BRANCH_ORDER.indexOf(branch);
    if (offset === undefined || branchIndex < 0)
        return null;
    let index = offset + (YANG_STEMS.has(stem) ? branchIndex : -branchIndex);
    index = ((index % 12) + 12) % 12;
    const stage = (LunarUtil.CHANG_SHENG as string[])[index];
    return stage ? toTraditionalLifeStage(stage) : null;
}

function ganzhiPoint(ganzhi: string, nayin: string): BaziGanzhiPoint {
    return { ganzhi, nayin: toTraditionalNayin(nayin) };
}

function classicalExtras(eightChar: EightCharLike, pillars: Record<BaziPillarKey, BaziPillar>, timeUnknown: boolean, gender: "男" | "女"): BaziClassicalExtras {
    const stageDayMaster: Record<BaziPillarKey, string> = {
        year: eightChar.getYearDiShi(),
        month: eightChar.getMonthDiShi(),
        day: eightChar.getDayDiShi(),
        time: eightChar.getTimeDiShi(),
    };
    const xunKongRaw: Record<BaziPillarKey, string> = {
        year: eightChar.getYearXunKong(),
        month: eightChar.getMonthXunKong(),
        day: eightChar.getDayXunKong(),
        time: eightChar.getTimeXunKong(),
    };
    const keys: BaziPillarKey[] = ["year", "month", "day", "time"];
    const lifeStages = {} as BaziClassicalExtras["lifeStages"];
    const xunKong = {} as BaziClassicalExtras["xunKong"];
    for (const key of keys) {
        const available = pillars[key].available;
        lifeStages[key] = {
            dayMaster: available ? toTraditionalLifeStage(stageDayMaster[key]) : null,
            self: available ? lifeStageOf(pillars[key].heavenlyStem, pillars[key].earthlyBranch) : null,
        };
        xunKong[key] = available ? xunKongRaw[key] : null;
    }
    const shenShaResult = computeBaziShenSha({
        pillars: {
            year: { stem: pillars.year.heavenlyStem as string, branch: pillars.year.earthlyBranch as string },
            month: { stem: pillars.month.heavenlyStem as string, branch: pillars.month.earthlyBranch as string },
            day: { stem: pillars.day.heavenlyStem as string, branch: pillars.day.earthlyBranch as string },
            time: pillars.time.available && pillars.time.heavenlyStem && pillars.time.earthlyBranch
                ? { stem: pillars.time.heavenlyStem, branch: pillars.time.earthlyBranch }
                : null,
        },
        gender,
    });
    return {
        lifeStages,
        xunKong,
        taiYuan: ganzhiPoint(eightChar.getTaiYuan(), eightChar.getTaiYuanNaYin()),
        taiXi: ganzhiPoint(eightChar.getTaiXi(), eightChar.getTaiXiNaYin()),
        mingGong: timeUnknown ? null : ganzhiPoint(eightChar.getMingGong(), eightChar.getMingGongNaYin()),
        shenGong: timeUnknown ? null : ganzhiPoint(eightChar.getShenGong(), eightChar.getShenGongNaYin()),
        shenSha: { byPillar: shenShaResult.surfaced.byPillar, global: shenShaResult.surfaced.global },
    };
}

function toTraditionalBaziTerm(term: string): string {
    return TRADITIONAL_REPLACEMENTS.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), term);
}

function asFiveElement(value: string): BaziFiveElement {
    if (ELEMENTS.includes(value as BaziFiveElement))
        return value as BaziFiveElement;
    throw new Error(`invalid_bazi_element:${value}`);
}

function stemElement(gan: string): BaziFiveElement {
    const value = (LunarUtil.WU_XING_GAN as Record<string, string>)[gan];
    return asFiveElement(toTraditionalBaziTerm(value || ""));
}

function branchElement(zhi: string): BaziFiveElement {
    const value = (LunarUtil.WU_XING_ZHI as Record<string, string>)[zhi];
    return asFiveElement(toTraditionalBaziTerm(value || ""));
}

function hktDateParts(date: Date): {
    year: number;
    ymd: string;
} {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Hong_Kong",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(date);
    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = parts.find((p) => p.type === "month")?.value || "01";
    const day = parts.find((p) => p.type === "day")?.value || "01";
    return { year, ymd: `${year}-${month}-${day}` };
}

function pillarRaw(eightChar: EightCharLike, key: BaziPillarKey) {
    switch (key) {
        case "year":
            return {
                ganzhi: eightChar.getYear(),
                gan: eightChar.getYearGan(),
                zhi: eightChar.getYearZhi(),
                hiddenStems: eightChar.getYearHideGan(),
                tenGodStem: eightChar.getYearShiShenGan(),
                tenGodHidden: eightChar.getYearShiShenZhi(),
                nayin: eightChar.getYearNaYin(),
            };
        case "month":
            return {
                ganzhi: eightChar.getMonth(),
                gan: eightChar.getMonthGan(),
                zhi: eightChar.getMonthZhi(),
                hiddenStems: eightChar.getMonthHideGan(),
                tenGodStem: eightChar.getMonthShiShenGan(),
                tenGodHidden: eightChar.getMonthShiShenZhi(),
                nayin: eightChar.getMonthNaYin(),
            };
        case "day":
            return {
                ganzhi: eightChar.getDay(),
                gan: eightChar.getDayGan(),
                zhi: eightChar.getDayZhi(),
                hiddenStems: eightChar.getDayHideGan(),
                tenGodStem: eightChar.getDayShiShenGan(),
                tenGodHidden: eightChar.getDayShiShenZhi(),
                nayin: eightChar.getDayNaYin(),
            };
        case "time":
            return {
                ganzhi: eightChar.getTime(),
                gan: eightChar.getTimeGan(),
                zhi: eightChar.getTimeZhi(),
                hiddenStems: eightChar.getTimeHideGan(),
                tenGodStem: eightChar.getTimeShiShenGan(),
                tenGodHidden: eightChar.getTimeShiShenZhi(),
                nayin: eightChar.getTimeNaYin(),
            };
    }
}

function unavailablePillar(key: BaziPillarKey): BaziPillar {
    return {
        key,
        label: PILLAR_LABELS[key],
        available: false,
        ganzhi: null,
        heavenlyStem: null,
        earthlyBranch: null,
        stemElement: null,
        branchElement: null,
        hiddenStems: [],
        tenGodStem: null,
        tenGodHidden: [],
        nayin: null,
    };
}

function buildPillar(eightChar: EightCharLike, key: BaziPillarKey, available = true): BaziPillar {
    if (!available)
        return unavailablePillar(key);
    const raw = pillarRaw(eightChar, key);
    return {
        key,
        label: PILLAR_LABELS[key],
        available: true,
        ganzhi: raw.ganzhi,
        heavenlyStem: raw.gan,
        earthlyBranch: raw.zhi,
        stemElement: stemElement(raw.gan),
        branchElement: branchElement(raw.zhi),
        hiddenStems: raw.hiddenStems,
        tenGodStem: toTraditionalBaziTerm(raw.tenGodStem),
        tenGodHidden: raw.tenGodHidden.map(toTraditionalBaziTerm),
        nayin: toTraditionalNayin(toTraditionalBaziTerm(raw.nayin)),
    };
}

function elementTendency(count: number): BaziElementTendency {
    if (count === 0)
        return "缺";
    if (count === 1)
        return "偏弱";
    if (count === 2)
        return "平衡";
    if (count === 3)
        return "偏強";
    return "過旺";
}

function fiveElementDistribution(pillars: BaziPillar[]) {
    const counts = new Map<BaziFiveElement, number>(ELEMENTS.map((e) => [e, 0]));
    let total = 0;
    for (const pillar of pillars) {
        if (!pillar.available)
            continue;
        for (const element of [pillar.stemElement, pillar.branchElement]) {
            if (!element)
                continue;
            counts.set(element, (counts.get(element) || 0) + 1);
            total += 1;
        }
    }
    const distribution = Object.fromEntries(ELEMENTS.map((element) => {
        const count = counts.get(element) || 0;
        return [element, { count, tendency: elementTendency(count) }];
    })) as Record<BaziFiveElement, BaziFiveElementDistribution>;
    return { total, distribution };
}

function toDaYun(raw: ReturnType<ReturnType<EightCharLike["getYun"]>["getDaYun"]>[number]): BaziDaYun | null {
    const ganzhi = raw.getGanZhi();
    if (!ganzhi)
        return null;
    return {
        index: raw.getIndex(),
        ganzhi,
        startAge: raw.getStartAge(),
        endAge: raw.getEndAge(),
        startYear: raw.getStartYear(),
        endYear: raw.getEndYear(),
        xun: raw.getXun(),
        xunKong: raw.getXunKong(),
    };
}

function currentDaYun(daYun: BaziDaYun[], birthYear: number, asOf: Date): BaziCurrentDaYun | null {
    const { year, ymd } = hktDateParts(asOf);
    const nominalAge = year - birthYear + 1;
    const current = daYun.find((entry) => nominalAge >= entry.startAge && nominalAge <= entry.endAge);
    return current ? { ...current, nominalAge, asOfDate: ymd } : null;
}

export function computeBazi(inputRaw: ZiweiInput, asOf: Date = new Date()): BaziChart {
    const input = normalizeZiweiInput(inputRaw);
    const timeUnknown = input.timeIndex === null;
    const calculatedTimeIndex = input.timeIndex ?? UNKNOWN_TIME_FALLBACK_INDEX;
    const hour = input.baziClock?.hour ?? timeIndexToHour(calculatedTimeIndex);
    const solar = Solar.fromYmdHms(input.solarYear, input.solarMonth, input.solarDay, hour, input.baziClock?.minute ?? 0, 0);
    const minute = input.baziClock ? minuteBazi(input, solar) : null;
    const eightChar = minute?.eightChar ?? pillarSolarFor(input, calculatedTimeIndex, solar).getLunar().getEightChar();
    const yun = minute?.yun ?? solar.getLunar().getEightChar().getYun(input.gender === "男" ? 1 : 0);
    const pillars: Record<BaziPillarKey, BaziPillar> = {
        year: buildPillar(eightChar, "year"),
        month: buildPillar(eightChar, "month"),
        day: buildPillar(eightChar, "day"),
        time: buildPillar(eightChar, "time", !timeUnknown),
    };
    const pillarList = [pillars.year, pillars.month, pillars.day, pillars.time];
    const fiveElements = fiveElementDistribution(pillarList);
    const daYun = yun
        .getDaYun(12)
        .map(toDaYun)
        .filter((entry): entry is BaziDaYun => entry !== null);
    return {
        input,
        timeUnknown,
        calculatedTimeIndex,
        solarDate: solar.toYmd(),
        solarDateTime: solar.toYmdHms(),
        dayMaster: {
            heavenlyStem: eightChar.getDayGan(),
            element: stemElement(eightChar.getDayGan()),
        },
        pillars,
        fiveElements: {
            total: fiveElements.total,
            source: timeUnknown ? "six_chars_time_unknown" : "eight_chars",
            distribution: fiveElements.distribution,
        },
        tenGods: {
            year: {
                available: pillars.year.available,
                stem: pillars.year.tenGodStem,
                hidden: pillars.year.tenGodHidden,
            },
            month: {
                available: pillars.month.available,
                stem: pillars.month.tenGodStem,
                hidden: pillars.month.tenGodHidden,
            },
            day: {
                available: pillars.day.available,
                stem: pillars.day.tenGodStem,
                hidden: pillars.day.tenGodHidden,
            },
            time: {
                available: pillars.time.available,
                stem: pillars.time.tenGodStem,
                hidden: pillars.time.tenGodHidden,
            },
        },
        nayin: {
            year: pillars.year.nayin,
            month: pillars.month.nayin,
            day: pillars.day.nayin,
            time: pillars.time.nayin,
        },
        yun: {
            forward: yun.isForward(),
            startYears: yun.getStartYear(),
            startMonths: yun.getStartMonth(),
            startDays: yun.getStartDay(),
            startHours: yun.getStartHour(),
            startSolar: yun.getStartSolar().toYmdHms(),
        },
        daYun,
        currentDaYun: currentDaYun(daYun, input.solarYear, asOf),
        classical: classicalExtras(eightChar, pillars, timeUnknown, input.gender),
    };
}
