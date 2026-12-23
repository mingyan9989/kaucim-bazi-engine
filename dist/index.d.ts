import { buildBaziChart } from "./lib/mcp/bazi.js";
import { type BirthError } from "./lib/mcp/birth.js";
import { buildStrength } from "./lib/mcp/strength.js";
import type { McpLocale } from "./lib/mcp/format.js";
export type { BirthError, BirthArgs, ResolvedBirth } from "./lib/mcp/birth.js";
/** One birth. Same fields, defaults and validation as the `birth` argument of Kaucim's MCP tools. */
export type BirthInput = {
    date: string;
    time?: string | null;
    timezone: string;
    gender: "male" | "female";
    calendar?: "solar" | "lunar";
    lunar_leap_month?: boolean;
    longitude?: number;
    use_true_solar_time?: boolean;
    utc_offset_minutes?: number;
    late_zi?: "same_day" | "next_day";
    hemisphere?: "north" | "south";
};
export interface Options {
    /** The moment treated as "now": rejects later births and picks the current luck pillar. Default: the clock. */
    asOf?: Date | string;
    /** Language of the text fields. Default "zh-Hant". */
    locale?: McpLocale;
}
export type InputError = BirthError | {
    code: "invalid_input" | "internal_error";
    message: string;
};
export type BaziResult = ReturnType<typeof buildBaziChart>["structured"];
export type StrengthResult = ReturnType<typeof buildStrength>["structured"];
export declare function resolveBirth(input: BirthInput, options?: Options): {
    ok: true;
    birth: import("./lib/mcp/birth.js").ResolvedBirth;
} | {
    ok: false;
    error: BirthError;
} | {
    ok: false;
    error: {
        code: "invalid_input";
        message: string;
    };
};
/** The chart Kaucim's `cast_bazi_chart` returns, without its website links. */
export declare function calculateBazi(input: BirthInput, options?: Options): {
    ok: true;
    summary: string;
    chart: BaziResult;
} | {
    ok: false;
    error: InputError;
};
/** Stem and branch relations among the pillars of one chart. */
export declare function explainRelations(chart: BaziResult): {
    ruleId: string;
    kind: "stem" | "branch" | "trio";
    relations: import("./lib/ziwei/ganzhi-relations.js").BranchPairRelation[] | ("沖" | import("./lib/ziwei/ganzhi-relations.js").TrioRelation | "合")[];
    label: string;
    members: {
        pillar: "hour" | "year" | "month" | "day";
        char: string;
    }[];
    uncertain: boolean;
}[];
/** The judgement Kaucim's `get_bazi_strength` returns, computed from a chart of `calculateBazi`. */
export declare function scoreStrength(chart: BaziResult, options?: Pick<Options, "locale">): {
    summary: string;
    strength: StrengthResult;
};
