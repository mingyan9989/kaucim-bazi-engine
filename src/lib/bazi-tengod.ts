export const STEM_ELEMENT: Record<string, string> = {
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

export const STEM_YANG: Record<string, boolean> = {
    甲: true,
    乙: false,
    丙: true,
    丁: false,
    戊: true,
    己: false,
    庚: true,
    辛: false,
    壬: true,
    癸: false,
};

export const GENERATES: Record<string, string> = {
    木: "火",
    火: "土",
    土: "金",
    金: "水",
    水: "木",
};

export const CONTROLS: Record<string, string> = {
    木: "土",
    土: "水",
    水: "火",
    火: "金",
    金: "木",
};

export const BRANCH_MAIN_QI: Record<string, string> = {
    子: "癸",
    丑: "己",
    寅: "甲",
    卯: "乙",
    辰: "戊",
    巳: "丙",
    午: "丁",
    未: "己",
    申: "庚",
    酉: "辛",
    戌: "戊",
    亥: "壬",
};

export type TenGod = "比肩" | "劫財" | "食神" | "傷官" | "偏財" | "正財" | "七殺" | "正官" | "偏印" | "正印";

export function tenGod(dayMaster: string, stem: string): TenGod | "" {
    const dayElement = STEM_ELEMENT[dayMaster];
    const stemElement = STEM_ELEMENT[stem];
    if (!dayElement || !stemElement)
        return "";
    const samePolarity = STEM_YANG[dayMaster] === STEM_YANG[stem];
    if (GENERATES[stemElement] === dayElement) {
        return samePolarity ? "偏印" : "正印";
    }
    if (dayElement === stemElement) {
        return samePolarity ? "比肩" : "劫財";
    }
    if (GENERATES[dayElement] === stemElement) {
        return samePolarity ? "食神" : "傷官";
    }
    if (CONTROLS[dayElement] === stemElement) {
        return samePolarity ? "偏財" : "正財";
    }
    if (CONTROLS[stemElement] === dayElement) {
        return samePolarity ? "七殺" : "正官";
    }
    return "";
}

export function branchMainQiTenGod(dayMaster: string, branch: string | null | undefined): TenGod | "" | null {
    if (!branch)
        return null;
    const mainQi = BRANCH_MAIN_QI[branch];
    return mainQi ? tenGod(dayMaster, mainQi) : null;
}
