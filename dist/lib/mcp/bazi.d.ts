import { type BaziChart } from "../ziwei/bazi.js";
import type { ResolvedBirth } from "./birth.js";
import { type Label, type McpLocale } from "./format.js";
export declare const RULES_VERSION = "kaucim-bazi-2026-11-22";
export declare function southernMonthPillar(yearStem: string, monthBranch: string): string;
export declare function buildBaziChart(birth: ResolvedBirth, opts: {
    locale: McpLocale;
    asOf?: Date;
}): {
    summary: string;
    structured: {
        schema: string;
        versions: {
            rules: string;
            package: string;
            calendar_library: string;
            tzdata: string;
            icu: string;
            node: string;
        };
        birth: {
            calendar: "solar" | "lunar";
            solar_date: string;
            lunar_date: {
                year: number;
                month: number;
                day: number;
                leap_month: boolean;
            };
            time: string | null;
            hour_known: boolean;
            timezone: string;
            utc_offset_minutes: number;
            daylight_saving_minutes: number | null;
            moment_used: string | null;
            chart_time: string | null;
            true_solar_time: {
                requested: boolean;
                applied: boolean;
                longitude: number | null;
                correctionMinutes: number | null;
                equationOfTimeMinutes: number | null;
            };
            gender: "male" | "female";
        };
        conventions: {
            year_boundary: string;
            month_boundary: string;
            late_zi: "same_day" | "next_day";
            late_zi_shifted: boolean;
            unknown_hour: string;
            southern_hemisphere: string;
            luck_start: string;
            luck_start_note: {
                zh: string;
                en: string;
            };
            luck_age: string;
        };
        day_master: {
            stem: string;
            element: Label;
            polarity: string;
        };
        pillars: Record<"hour" | "year" | "month" | "day", {
            ganzhi: string | null;
            stem: string;
            branch: string;
            stem_element: Label;
            branch_element: Label;
            ten_god: Label | null;
            hidden_stems: {
                stem: string;
                element: Label;
                ten_god: Label | null;
            }[];
            nayin: string | null;
            life_stage: Label | null;
            self_stage: Label | null;
            xun_kong: string | null;
            shensha: string[];
        } | null>;
        uncertain_pillars: string[];
        five_elements: {
            counted: string;
            counts: {
                element: Label;
                count: number;
                tendency: {
                    zh: import("../ziwei/bazi.js").BaziElementTendency;
                    en: string;
                };
            }[];
            note: {
                zh: string;
                en: string;
            };
        };
        palaces: {
            tai_yuan: import("../ziwei/bazi.js").BaziGanzhiPoint;
            tai_xi: import("../ziwei/bazi.js").BaziGanzhiPoint;
            ming_gong: import("../ziwei/bazi.js").BaziGanzhiPoint | null;
            shen_gong: import("../ziwei/bazi.js").BaziGanzhiPoint | null;
            note: {
                zh: string;
                en: string;
            };
        };
        shensha: {
            global: string[];
        };
        solar_terms: {
            on_birth_date?: {
                name: Label;
                at: string;
            } | undefined;
            previous: {
                name: Label;
                at: string;
            };
            next: {
                name: Label;
                at: string;
            };
        };
        luck_pillars: {
            direction: string;
            starts_after: {
                years: number;
                months: number;
                days: number;
                hours: number;
            };
            starts_at_local: string;
            timing_approximate: boolean;
            steps: {
                ganzhi: string;
                stem_ten_god: Label | null;
                start_age: number;
                end_age: number;
                start_year: number;
                end_year: number;
                xun_kong: string;
            }[];
            current: {
                ganzhi: string;
                start_age: number;
                end_age: number;
                nominal_age_now: number;
                as_of: string;
            } | null;
        };
        alternatives: {
            luck_start_month_proportional?: {
                decimal_years: number;
                starts_after: {
                    years: number;
                    months: number;
                    days: number;
                };
                starts_at: string;
                note: {
                    zh: string;
                    en: string;
                };
            } | undefined;
            southern_month_pillar?: {
                month_pillar: string;
                note: {
                    zh: string;
                    en: string;
                };
            } | undefined;
        };
        notes: string[];
        disclaimer: string;
    };
    chart: BaziChart;
};
export declare const ENGINE_VERSIONS: {
    rules: string;
    package: string;
    calendar_library: string;
    tzdata: string;
    icu: string;
    node: string;
};
