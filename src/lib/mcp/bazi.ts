import { engineVersions } from "../../versions.js";
import { computeBazi, type BaziChart, type BaziPillar, type BaziPillarKey } from "../ziwei/bazi.js";
import { tenGod } from "../bazi-tengod.js";
import { lastAtOrBefore, nextAfter, type SolarTermInstant } from "../solar-terms.js";
import type { ResolvedBirth } from "./birth.js";
import { elementLabel, isoInZone, lifeStageLabel, tenGodLabel, type Label, type McpLocale } from "./format.js";

export const RULES_VERSION = "kaucim-bazi-2026-11-22";

const PILLAR_KEYS: ReadonlyArray<[
    BaziPillarKey,
    "year" | "month" | "day" | "hour"
]> = [
    ["year", "year"],
    ["month", "month"],
    ["day", "day"],
    ["time", "hour"],
];

const YANG_STEMS = new Set(["甲", "丙", "戊", "庚", "壬"]);

const STEMS = "甲乙丙丁戊己庚辛壬癸";

const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";

const STEM_ELEMENT: Record<string, string> = {
    甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};

const TENDENCY_EN: Record<string, string> = { 缺: "Missing", 偏弱: "Low", 平衡: "Balanced", 偏強: "High", 過旺: "Excess" };

function termName(t: SolarTermInstant): Label {
    return { zh: t.term.zh, en: t.term.en };
}

export function southernMonthPillar(yearStem: string, monthBranch: string): string {
    const opposite = BRANCHES[(BRANCHES.indexOf(monthBranch) + 6) % 12];
    const yinStem = ((STEMS.indexOf(yearStem) % 5) * 2 + 2) % 10;
    const fromYin = (BRANCHES.indexOf(opposite) - 2 + 12) % 12;
    return STEMS[(yinStem + fromYin) % 10] + opposite;
}

function monthProportionalStart(birth: ResolvedBirth, previous: SolarTermInstant, next: SolarTermInstant, forward: boolean) {
    const moment = birth.instantMs + (birth.trueSolar.applied ? (birth.trueSolar.correctionMinutes ?? 0) * 60000 : 0);
    const span = next.at.getTime() - previous.at.getTime();
    const elapsed = forward ? next.at.getTime() - moment : moment - previous.at.getTime();
    const decimal = (elapsed / span) * 10;
    const years = Math.floor(decimal);
    const months = Math.floor((decimal - years) * 12);
    const days = Math.floor((decimal - years - months / 12) * 365.2422);
    const seconds = Math.round(((years + months / 12) * 365.2422 + days) * 86400);
    return {
        decimal_years: Math.round(decimal * 10000) / 10000,
        starts_after: { years, months, days },
        starts_at: isoInZone(moment + seconds * 1000, birth.timezone),
        note: {
            zh: "另一種起運算法：按出生時刻在該節氣月中所佔比例折成十年。Kaucim 的大運起點用三天折一歲，這一項只供對照。",
            en: "The other common rule: the share of the solar month, scaled to ten years. Kaucim's luck pillars start by three days to a year; this is for comparison only.",
        },
    };
}

function pillarOut(chart: BaziChart, key: BaziPillarKey, p: BaziPillar) {
    if (!p.available || !p.heavenlyStem || !p.earthlyBranch)
        return null;
    const dayStem = chart.dayMaster.heavenlyStem;
    return {
        ganzhi: p.ganzhi,
        stem: p.heavenlyStem,
        branch: p.earthlyBranch,
        stem_element: elementLabel(p.stemElement!),
        branch_element: elementLabel(p.branchElement!),
        ten_god: key === "day" ? null : tenGodLabel(p.tenGodStem),
        hidden_stems: p.hiddenStems.map((stem, i) => ({
            stem,
            element: elementLabel(STEM_ELEMENT[stem] ?? ""),
            ten_god: tenGodLabel(p.tenGodHidden[i] ?? tenGod(dayStem, stem)),
        })),
        nayin: p.nayin,
        life_stage: lifeStageLabel(chart.classical.lifeStages[key].dayMaster),
        self_stage: lifeStageLabel(chart.classical.lifeStages[key].self),
        xun_kong: chart.classical.xunKong[key],
        shensha: chart.classical.shenSha.byPillar[key] ?? [],
    };
}

export function buildBaziChart(birth: ResolvedBirth, opts: {
    locale: McpLocale;
    asOf?: Date;
}) {
    const chart = computeBazi(birth.input, opts.asOf);
    const dayStem = chart.dayMaster.heavenlyStem;
    const pillars = Object.fromEntries(PILLAR_KEYS.map(([key, out]) => [out, pillarOut(chart, key, chart.pillars[key])])) as Record<"year" | "month" | "day" | "hour", ReturnType<typeof pillarOut>>;
    const at = new Date(birth.instantMs);
    const previous = lastAtOrBefore(at, (t) => t.kind === "jie");
    const next = nextAfter(at, (t) => t.kind === "jie");
    const uncertain: string[] = [];
    if (!birth.time)
        uncertain.push("hour");
    if (birth.jieOnBirthDate) {
        uncertain.push("month");
        if (birth.jieOnBirthDate.term.id === "lichun")
            uncertain.push("year");
    }
    const steps = chart.daYun.slice(0, 10).map((d) => ({
        ganzhi: d.ganzhi,
        stem_ten_god: tenGodLabel(tenGod(dayStem, d.ganzhi.charAt(0)) || null),
        start_age: d.startAge,
        end_age: d.endAge,
        start_year: d.startYear,
        end_year: d.endYear,
        xun_kong: d.xunKong,
    }));
    const southern = birth.hemisphere === "south" && pillars.year && pillars.month
        ? {
            month_pillar: southernMonthPillar(pillars.year.stem, pillars.month.branch),
            note: {
                zh: "部分南半球命理師把月份隔六個月讀，月支取對沖支，月干按年干五虎遁重推。Kaucim 不採用，這裡只列出來對照。",
                en: "Some practitioners read southern-hemisphere months six months apart: the opposite branch, with the stem recomputed from the year stem. Kaucim does not; it is listed for comparison only.",
            },
        }
        : null;
    const dayMasterElement = chart.dayMaster.element;
    const knownPillars = PILLAR_KEYS.map(([, out]) => pillars[out]?.ganzhi).filter((g): g is string => Boolean(g));
    const hourKnown = Boolean(pillars.hour);
    const luckDirection = chart.yun.forward ? "forward" : "backward";
    const startAfter = {
        years: chart.yun.startYears,
        months: chart.yun.startMonths,
        days: chart.yun.startDays,
        hours: chart.yun.startHours,
    };
    const proportional = birth.time ? monthProportionalStart(birth, previous, next, chart.yun.forward) : null;
    const summary = opts.locale === "en"
        ? [
            hourKnown
                ? `Four Pillars (year, month, day, hour): ${knownPillars.join(" ")}.`
                : `Pillars (year, month, day; hour unknown): ${knownPillars.join(" ")}.`,
            `Day Master ${dayStem} ${elementLabel(dayMasterElement).en} (${YANG_STEMS.has(dayStem) ? "yang" : "yin"}).`,
            `Luck pillars run ${luckDirection}, the first starting ${startAfter.years}y ${startAfter.months}m ${startAfter.days}d after birth${birth.time ? "" : " (approximate: hour unknown)"}.`,
            uncertain.length ? `Uncertain: ${uncertain.join(", ")} pillar.` : "",
            "Conventions: year turns at the exact 立春 instant, months at each 節; see conventions.",
        ].filter(Boolean).join(" ")
        : [
            `八字為${knownPillars.join("、")}（${hourKnown ? "年月日時" : "年月日，時辰不詳"}）。`,
            `日主${dayStem}${dayMasterElement}，屬${YANG_STEMS.has(dayStem) ? "陽" : "陰"}。`,
            `大運${chart.yun.forward ? "順行" : "逆行"}，出生後約 ${startAfter.years} 年 ${startAfter.months} 個月 ${startAfter.days} 日起運${birth.time ? "" : "，時辰不詳，起運時間只作約數"}。`,
            uncertain.length ? `${uncertain.map((u) => ({ hour: "時柱", month: "月柱", year: "年柱" })[u]).join("、")}未能確定。` : "",
            "立春按交節時刻換年，各節換月，其餘口徑見 conventions。",
        ].filter(Boolean).join("");
    const structured = {
        schema: "kaucim.bazi_chart/1",
        versions: ENGINE_VERSIONS,
        birth: {
            calendar: birth.calendar,
            solar_date: birth.solarDate,
            lunar_date: birth.lunarDate,
            time: birth.time,
            hour_known: Boolean(birth.time),
            timezone: birth.timezone,
            utc_offset_minutes: birth.utcOffsetMinutes,
            daylight_saving_minutes: birth.daylightSavingMinutes,
            moment_used: birth.time ? isoInZone(birth.instantMs, birth.timezone) : null,
            chart_time: birth.chartDateTime,
            true_solar_time: birth.trueSolar,
            gender: birth.gender,
        },
        conventions: {
            year_boundary: "lichun_instant",
            month_boundary: "jie_instant",
            late_zi: birth.lateZi,
            late_zi_shifted: birth.lateZiShifted,
            unknown_hour: "hour_pillar_omitted",
            southern_hemisphere: "month_pillar_not_reversed",
            luck_start: "three_days_per_year",
            luck_start_note: {
                zh: "起運按古法三天折一歲，以出生到前後一節的實際分鐘數計。另有一派按該節氣月長度的比例折成十年，兩法相差可達兩個月。",
                en: "The first luck pillar starts by the classical rule of three days to a year, counted in minutes to the adjacent 節. Some calculators scale by the length of that solar month instead; the two can differ by up to two months.",
            },
            luck_age: "nominal_age",
        },
        day_master: {
            stem: dayStem,
            element: elementLabel(dayMasterElement),
            polarity: YANG_STEMS.has(dayStem) ? "yang" : "yin",
        },
        pillars,
        uncertain_pillars: uncertain,
        five_elements: {
            counted: chart.fiveElements.source === "eight_chars" ? "eight_characters" : "six_characters_hour_unknown",
            counts: Object.entries(chart.fiveElements.distribution).map(([el, d]) => ({
                element: elementLabel(el),
                count: d.count,
                tendency: { zh: d.tendency, en: TENDENCY_EN[d.tendency] ?? d.tendency },
            })),
            note: {
                zh: "只數天干地支本身的五行，不計藏干與月令輕重；旺衰判斷用 scoreStrength。",
                en: "Counts the visible stems and branches only, without hidden stems or seasonal weight. Use scoreStrength for a weighted judgement.",
            },
        },
        palaces: {
            tai_yuan: chart.classical.taiYuan,
            tai_xi: chart.classical.taiXi,
            ming_gong: chart.classical.mingGong,
            shen_gong: chart.classical.shenGong,
            note: {
                zh: "這是八字命宮、身宮，與紫微斗數的命宮是兩回事。",
                en: "These are the BaZi Life and Body Palaces, a different object from the Zi Wei Life Palace.",
            },
        },
        shensha: { global: chart.classical.shenSha.global },
        solar_terms: {
            previous: { name: termName(previous), at: isoInZone(previous.at.getTime(), birth.timezone) },
            next: { name: termName(next), at: isoInZone(next.at.getTime(), birth.timezone) },
            ...(birth.jieOnBirthDate
                ? { on_birth_date: { name: termName(birth.jieOnBirthDate), at: isoInZone(birth.jieOnBirthDate.at.getTime(), birth.timezone) } }
                : {}),
        },
        luck_pillars: {
            direction: luckDirection,
            starts_after: startAfter,
            starts_at_local: chart.yun.startSolar,
            timing_approximate: !birth.time,
            steps,
            current: chart.currentDaYun
                ? {
                    ganzhi: chart.currentDaYun.ganzhi,
                    start_age: chart.currentDaYun.startAge,
                    end_age: chart.currentDaYun.endAge,
                    nominal_age_now: chart.currentDaYun.nominalAge,
                    as_of: chart.currentDaYun.asOfDate,
                }
                : null,
        },
        alternatives: {
            ...(southern ? { southern_month_pillar: southern } : {}),
            ...(proportional ? { luck_start_month_proportional: proportional } : {}),
        },
        notes: birth.notes,
        disclaimer: opts.locale === "en"
            ? "The chart is computed by fixed calendar rules. Reading it is a cultural practice for reflection; it is not a prediction and not medical, legal or financial advice."
            : "命盤按固定曆法規則算出。解讀屬傳統文化與自省用途，不是預測，也不是醫療、法律或投資意見。",
    };
    return { summary, structured, chart };
}

export const ENGINE_VERSIONS = engineVersions(RULES_VERSION);
