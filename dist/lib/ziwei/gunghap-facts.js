const STEM_ELEMENT = {
    甲: "木",
    乙: "木",
    丙: "火",
    丁: "火",
    戊: "土",
    己: "土",
    庚: "金",
    辛: "金",
    壬: "水",
    癸: "水",
};
const GENERATES = {
    木: "火",
    火: "土",
    土: "金",
    金: "水",
    水: "木",
};
const CONTROLS = {
    木: "土",
    土: "水",
    水: "火",
    火: "金",
    金: "木",
};
const STEM_COMBINE = [
    ["甲", "己", "土"],
    ["乙", "庚", "金"],
    ["丙", "辛", "水"],
    ["丁", "壬", "木"],
    ["戊", "癸", "火"],
];
const STEM_CLASH = [
    ["甲", "庚"],
    ["乙", "辛"],
    ["丙", "壬"],
    ["丁", "癸"],
];
const SIX_HARMONY = [
    ["子", "丑"],
    ["寅", "亥"],
    ["卯", "戌"],
    ["辰", "酉"],
    ["巳", "申"],
    ["午", "未"],
];
const TRINES = [
    ["申", "子", "辰"],
    ["亥", "卯", "未"],
    ["寅", "午", "戌"],
    ["巳", "酉", "丑"],
];
const BRANCH_CLASH = [
    ["子", "午"],
    ["丑", "未"],
    ["寅", "申"],
    ["卯", "酉"],
    ["辰", "戌"],
    ["巳", "亥"],
];
const RESENTMENT = [
    ["子", "未"],
    ["丑", "午"],
    ["寅", "酉"],
    ["卯", "申"],
    ["辰", "亥"],
    ["巳", "戌"],
];
const PUNISHMENT = [
    ["寅", "巳"],
    ["巳", "申"],
    ["寅", "申"],
    ["丑", "戌"],
    ["戌", "未"],
    ["丑", "未"],
    ["子", "卯"],
    ["辰", "辰"],
    ["午", "午"],
    ["酉", "酉"],
    ["亥", "亥"],
];
const HARM = [
    ["子", "未"],
    ["丑", "午"],
    ["寅", "巳"],
    ["卯", "辰"],
    ["申", "亥"],
    ["酉", "戌"],
];
function pairIn(list, x, y) {
    return list.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
}
export function stemRelation(a, b) {
    const combine = STEM_COMBINE.find(([p, q]) => (p === a && q === b) || (p === b && q === a));
    if (combine)
        return { kind: "combine", element: combine[2] };
    if (pairIn(STEM_CLASH, a, b))
        return { kind: "clash" };
    const ea = STEM_ELEMENT[a];
    const eb = STEM_ELEMENT[b];
    if (!ea || !eb)
        throw new Error(`unknown stem ${a} or ${b}`);
    if (ea === eb)
        return { kind: "same" };
    if (GENERATES[ea] === eb)
        return { kind: "generates", from: "a" };
    if (GENERATES[eb] === ea)
        return { kind: "generates", from: "b" };
    if (CONTROLS[ea] === eb)
        return { kind: "controls", from: "a" };
    return { kind: "controls", from: "b" };
}
export function branchRelations(a, b) {
    const out = [];
    if (a === b)
        out.push("same");
    if (pairIn(SIX_HARMONY, a, b))
        out.push("harmony");
    if (a !== b && TRINES.some((trine) => trine.includes(a) && trine.includes(b)))
        out.push("trine");
    if (pairIn(BRANCH_CLASH, a, b))
        out.push("clash");
    if (pairIn(RESENTMENT, a, b))
        out.push("resentment");
    if (pairIn(PUNISHMENT, a, b))
        out.push("punishment");
    if (pairIn(HARM, a, b))
        out.push("harm");
    return out;
}
