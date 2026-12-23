import { branchRelations, stemRelation } from "./gunghap-facts.js";
import { BREAK, PUNISH_GROUPS } from "./liunian-taisui.js";
const PILLAR_ORDER = ["year", "month", "day", "time"];
const STEMS = Array.from("甲乙丙丁戊己庚辛壬癸");
const BRANCHES = Array.from("子丑寅卯辰巳午未申酉戌亥");
const CARDINAL = new Set(["子", "午", "卯", "酉"]);
const trio = (relation, branches, element) => ({
    relation,
    branches: Array.from(branches),
    element,
    label: relation === "三刑" ? `${branches}三刑` : `${branches}${relation}${element}局`,
});
const TRIOS = [
    trio("三合", "申子辰", "水"),
    trio("三合", "亥卯未", "木"),
    trio("三合", "寅午戌", "火"),
    trio("三合", "巳酉丑", "金"),
    trio("三會", "寅卯辰", "木"),
    trio("三會", "巳午未", "火"),
    trio("三會", "申酉戌", "金"),
    trio("三會", "亥子丑", "水"),
    ...PUNISH_GROUPS.filter((group) => group.length === 3).map((group) => trio("三刑", group.join(""))),
];
function readGanzhi(value) {
    const chars = Array.from(value ?? "");
    if (chars.length !== 2 || !STEMS.includes(chars[0]) || !BRANCHES.includes(chars[1]))
        return null;
    return [chars[0], chars[1]];
}
function readPillars(pillars) {
    return PILLAR_ORDER.flatMap((pillar) => {
        const ganzhi = readGanzhi(pillars[pillar]);
        return ganzhi ? [{ pillar, stem: ganzhi[0], branch: ganzhi[1] }] : [];
    });
}
function stemPair(a, b) {
    const relation = stemRelation(a, b);
    if (relation.kind === "combine")
        return "合";
    if (relation.kind === "clash")
        return "沖";
    return null;
}
function stemPairLabel(a, b, relation) {
    const pair = [a, b].sort((x, y) => STEMS.indexOf(x) - STEMS.indexOf(y)).join("");
    return `${pair}${relation}`;
}
function branchPair(a, b) {
    const found = branchRelations(a, b);
    const out = [];
    if (found.includes("harmony"))
        out.push("六合");
    if (found.includes("trine") && (CARDINAL.has(a) || CARDINAL.has(b)))
        out.push("半合");
    if (found.includes("clash"))
        out.push("沖");
    if (found.includes("punishment"))
        out.push("刑");
    if (found.includes("harm"))
        out.push("害");
    if (BREAK[a] === b)
        out.push("破");
    return out;
}
function frameOf(a, b) {
    return TRIOS.find((t) => t.relation === "三合" && t.branches.includes(a) && t.branches.includes(b));
}
function relationNamesZh(a, b, relations) {
    return relations.map((relation) => {
        if (relation === "六合")
            return "六合";
        if (relation === "半合")
            return `半合${frameOf(a, b)?.element ?? ""}局`;
        if (relation === "刑" && a === b)
            return "自刑";
        return `相${relation}`;
    });
}
function branchPairLabel(a, b, relations) {
    const frame = relations.includes("半合") ? frameOf(a, b) : undefined;
    const order = frame ? frame.branches : BRANCHES;
    const pair = [a, b].sort((x, y) => order.indexOf(x) - order.indexOf(y)).join("");
    return `${pair}${relationNamesZh(a, b, relations).join("、")}`;
}
function coveredByTrio(relation, a, b, complete) {
    if (a === b)
        return false;
    const kind = relation === "半合" ? "三合" : relation === "刑" ? "三刑" : null;
    return kind !== null && complete.some((t) => t.relation === kind && t.branches.includes(a) && t.branches.includes(b));
}
function eachPair(items, visit) {
    for (let i = 0; i < items.length; i += 1) {
        for (let j = i + 1; j < items.length; j += 1)
            visit(items[i], items[j]);
    }
}
export function natalRelations(pillars) {
    const present = readPillars(pillars);
    const out = [];
    eachPair(present, (a, b) => {
        const relation = stemPair(a.stem, b.stem);
        if (!relation)
            return;
        out.push({
            kind: "stem",
            relation,
            members: [
                { pillar: a.pillar, char: a.stem },
                { pillar: b.pillar, char: b.stem },
            ],
            label: stemPairLabel(a.stem, b.stem, relation),
        });
    });
    const complete = TRIOS.filter((t) => t.branches.every((branch) => present.some((p) => p.branch === branch)));
    for (const t of complete) {
        out.push({
            kind: "trio",
            relation: t.relation,
            members: present
                .filter((p) => t.branches.includes(p.branch))
                .map((p) => ({ pillar: p.pillar, char: p.branch })),
            label: t.label,
        });
    }
    eachPair(present, (a, b) => {
        const relations = branchPair(a.branch, b.branch).filter((relation) => !coveredByTrio(relation, a.branch, b.branch, complete));
        if (!relations.length)
            return;
        out.push({
            kind: "branch",
            relations,
            members: [
                { pillar: a.pillar, char: a.branch },
                { pillar: b.pillar, char: b.branch },
            ],
            label: branchPairLabel(a.branch, b.branch, relations),
        });
    });
    return out;
}
