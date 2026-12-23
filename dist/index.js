import { buildBaziChart } from "./lib/mcp/bazi.js";
import { birthSchema, resolveBirth as resolveParsedBirth } from "./lib/mcp/birth.js";
import { buildStrength } from "./lib/mcp/strength.js";
import { natalRelations } from "./lib/ziwei/ganzhi-relations.js";
function asOfDate(asOf) {
    const date = asOf === undefined ? new Date() : new Date(asOf);
    if (Number.isNaN(date.getTime()))
        throw new RangeError("asOf must be a Date or an ISO 8601 string");
    return date;
}
export function resolveBirth(input, options = {}) {
    const now = asOfDate(options.asOf).getTime();
    const parsed = birthSchema.safeParse(input);
    if (!parsed.success) {
        const message = parsed.error.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; ");
        return { ok: false, error: { code: "invalid_input", message } };
    }
    return resolveParsedBirth(parsed.data, now);
}
/** The chart Kaucim's `cast_bazi_chart` returns, without its website links. */
export function calculateBazi(input, options = {}) {
    const asOf = asOfDate(options.asOf);
    try {
        const resolved = resolveBirth(input, { asOf });
        if (!resolved.ok)
            return resolved;
        const { summary, structured } = buildBaziChart(resolved.birth, { locale: options.locale ?? "zh-Hant", asOf });
        return { ok: true, summary, chart: structured };
    }
    catch {
        return {
            ok: false,
            error: { code: "internal_error", message: "The calculation failed for this input. Check the date and time." },
        };
    }
}
/** Stem and branch relations among the pillars of one chart. */
export function explainRelations(chart) {
    const uncertain = new Set(chart.uncertain_pillars);
    const relations = natalRelations({
        year: chart.pillars.year?.ganzhi,
        month: chart.pillars.month?.ganzhi,
        day: chart.pillars.day?.ganzhi,
        time: chart.pillars.hour?.ganzhi,
    });
    const name = (key) => (key === "time" ? "hour" : key);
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
export function scoreStrength(chart, options = {}) {
    const pillar = (value) => ({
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
        dayMaster: { heavenlyStem: chart.day_master.stem, element: chart.day_master.element.zh },
        pillars: {
            year: pillar(chart.pillars.year),
            month: pillar(chart.pillars.month),
            day: pillar(chart.pillars.day),
            time: pillar(chart.pillars.hour),
        },
    };
    const { summary, structured } = buildStrength(engineChart, { locale: options.locale ?? "zh-Hant" });
    return { summary, strength: structured };
}
