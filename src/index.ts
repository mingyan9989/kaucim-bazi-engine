import { buildBaziChart } from "./lib/mcp/bazi.js";
import { birthSchema, resolveBirth as resolveParsedBirth, type BirthError } from "./lib/mcp/birth.js";
import { buildStrength } from "./lib/mcp/strength.js";
import type { McpLocale } from "./lib/mcp/format.js";
import type { BaziChart as EngineChart, BaziFiveElement, BaziPillarKey } from "./lib/ziwei/bazi.js";
import { natalRelations, type NatalRelation } from "./lib/ziwei/ganzhi-relations.js";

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

export type InputError = BirthError | { code: "invalid_input" | "internal_error"; message: string };
export type BaziResult = ReturnType<typeof buildBaziChart>["structured"];
export type StrengthResult = ReturnType<typeof buildStrength>["structured"];

function asOfDate(asOf: Options["asOf"]): Date {
  const date = asOf === undefined ? new Date() : new Date(asOf);
  if (Number.isNaN(date.getTime())) throw new RangeError("asOf must be a Date or an ISO 8601 string");
  return date;
}

export function resolveBirth(input: BirthInput, options: Options = {}) {
  const now = asOfDate(options.asOf).getTime();
  const parsed = birthSchema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; ");
    return { ok: false as const, error: { code: "invalid_input" as const, message } };
  }
  return resolveParsedBirth(parsed.data, now);
}

/** The chart Kaucim's `cast_bazi_chart` returns, without its website links. */
export function calculateBazi(
  input: BirthInput,
  options: Options = {},
): { ok: true; summary: string; chart: BaziResult } | { ok: false; error: InputError } {
  const asOf = asOfDate(options.asOf);
  try {
    const resolved = resolveBirth(input, { asOf });
    if (!resolved.ok) return resolved;
    const { summary, structured } = buildBaziChart(resolved.birth, { locale: options.locale ?? "zh-Hant", asOf });
    return { ok: true, summary, chart: structured };
  } catch {
    return {
      ok: false,
      error: { code: "internal_error", message: "The calculation failed for this input. Check the date and time." },
    };
  }
}

/** Stem and branch relations among the pillars of one chart. */
export function explainRelations(chart: BaziResult) {
  const uncertain = new Set(chart.uncertain_pillars);
  const relations: NatalRelation[] = natalRelations({
    year: chart.pillars.year?.ganzhi,
    month: chart.pillars.month?.ganzhi,
    day: chart.pillars.day?.ganzhi,
    time: chart.pillars.hour?.ganzhi,
  });
  const name = (key: BaziPillarKey) => (key === "time" ? ("hour" as const) : key);
  return relations.map((relation) => {
    const members = relation.members.map((member) => ({ pillar: name(member.pillar), char: member.char }));
    return {
      ruleId: `REL-${relation.kind.toUpperCase()}`,
      kind: relation.kind,
      relations: relation.kind === "branch" ? relation.relations : [relation.relation],
      label: relation.label,
      members,
      uncertain: members.some((member) => uncertain.has(member.pillar)),
    };
  });
}

/** The judgement Kaucim's `get_bazi_strength` returns, computed from a chart of `calculateBazi`. */
export function scoreStrength(
  chart: BaziResult,
  options: Pick<Options, "locale"> = {},
): { summary: string; strength: StrengthResult } {
  const pillar = (value: BaziResult["pillars"]["hour"]) => ({
    available: value !== null,
    ganzhi: value?.ganzhi ?? null,
    heavenlyStem: value?.stem ?? null,
    earthlyBranch: value?.branch ?? null,
    stemElement: value?.stem_element.zh ?? null,
    branchElement: value?.branch_element.zh ?? null,
  });
  const engineChart = {
    solarDate: chart.birth.solar_date,
    timeUnknown: chart.pillars.hour === null,
    dayMaster: { heavenlyStem: chart.day_master.stem, element: chart.day_master.element.zh as BaziFiveElement },
    pillars: {
      year: pillar(chart.pillars.year),
      month: pillar(chart.pillars.month),
      day: pillar(chart.pillars.day),
      time: pillar(chart.pillars.hour),
    },
  } as unknown as EngineChart;
  const { summary, structured } = buildStrength(engineChart, { locale: options.locale ?? "zh-Hant" });
  return { summary, strength: structured };
}
