export type BaziShenShaPillarKey = "year" | "month" | "day" | "time";

export interface BaziShenShaInput {
    pillars: Record<BaziShenShaPillarKey, {
        stem: string;
        branch: string;
    } | null>;
    gender: "男" | "女";
}

export interface BaziShenShaResult {
    method: "classical";
    surfaced: {
        byPillar: Record<BaziShenShaPillarKey, string[]>;
        global: string[];
    };
    heldBack: {
        byPillar: Record<BaziShenShaPillarKey, string[]>;
        global: string[];
    };
}

const PILLAR_KEYS: BaziShenShaPillarKey[] = ["year", "month", "day", "time"];

const PILLAR_INDEX: Record<BaziShenShaPillarKey, number> = { year: 0, month: 1, day: 2, time: 3 };

const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;

const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;

function zhiIdx(zhi: string): number {
    return BRANCHES.indexOf(zhi as (typeof BRANCHES)[number]);
}

function forwardBranch(branch: string | undefined, offset: number): string {
    if (!branch)
        return "";
    const idx = zhiIdx(branch);
    if (idx < 0)
        return "";
    return BRANCHES[(idx + offset + 1200) % 12];
}

const STEM_WUXING: Record<string, string> = {
    甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土", 庚: "金", 辛: "金", 壬: "水", 癸: "水",
};

const HE_GAN_MAP: Record<string, string> = {
    甲: "己", 乙: "庚", 丙: "辛", 丁: "壬", 戊: "癸", 己: "甲", 庚: "乙", 辛: "丙", 壬: "丁", 癸: "戊",
};

const SEASON_BY_MONTH_BRANCH: Record<string, string> = {
    寅: "春", 卯: "春", 辰: "春",
    巳: "夏", 午: "夏", 未: "夏",
    申: "秋", 酉: "秋", 戌: "秋",
    亥: "冬", 子: "冬", 丑: "冬",
};

const LU_BRANCH_BY_STEM: Record<string, string> = {
    甲: "寅", 乙: "卯", 丙: "巳", 丁: "午", 戊: "巳", 己: "午", 庚: "申", 辛: "酉", 壬: "亥", 癸: "子",
};

const CHANGSHENG_BRANCH_BY_STEM: Record<string, string> = {
    甲: "亥", 乙: "午", 丙: "寅", 丁: "酉", 戊: "寅", 己: "酉", 庚: "巳", 辛: "子", 壬: "申", 癸: "卯",
};

const YANG_REN_BRANCH_BY_STEM: Record<string, string> = {
    甲: "卯", 丙: "午", 戊: "午", 庚: "酉", 壬: "子",
};

const CLASH_BRANCH: Record<string, string> = {
    子: "午", 丑: "未", 寅: "申", 卯: "酉", 辰: "戌", 巳: "亥",
    午: "子", 未: "丑", 申: "寅", 酉: "卯", 戌: "辰", 亥: "巳",
};

const YI_MA_BY_BRANCH: Record<string, string> = {
    申: "寅", 子: "寅", 辰: "寅",
    亥: "巳", 卯: "巳", 未: "巳",
    寅: "申", 午: "申", 戌: "申",
    巳: "亥", 酉: "亥", 丑: "亥",
};

const JIANG_XING_BY_BRANCH: Record<string, string> = {
    申: "子", 子: "子", 辰: "子",
    亥: "卯", 卯: "卯", 未: "卯",
    寅: "午", 午: "午", 戌: "午",
    巳: "酉", 酉: "酉", 丑: "酉",
};

const HUA_GAI_BY_BRANCH: Record<string, string> = {
    申: "辰", 子: "辰", 辰: "辰",
    亥: "未", 卯: "未", 未: "未",
    寅: "戌", 午: "戌", 戌: "戌",
    巳: "丑", 酉: "丑", 丑: "丑",
};

const JIN_YU_BY_STEM: Record<string, string> = {
    甲: "辰", 乙: "巳", 丙: "未", 丁: "申", 戊: "未", 己: "申", 庚: "戌", 辛: "亥", 壬: "丑", 癸: "寅",
};

const TAO_HUA_BY_BRANCH: Record<string, string> = {
    寅: "卯", 午: "卯", 戌: "卯",
    亥: "子", 卯: "子", 未: "子",
    申: "酉", 子: "酉", 辰: "酉",
    巳: "午", 酉: "午", 丑: "午",
};

const HONG_LUAN_BY_BRANCH: Record<string, string> = {
    子: "卯", 丑: "寅", 寅: "丑", 卯: "子", 辰: "亥", 巳: "戌",
    午: "酉", 未: "申", 申: "未", 酉: "午", 戌: "巳", 亥: "辰",
};

const TIAN_XI_BY_BRANCH: Record<string, string> = {
    子: "酉", 丑: "申", 寅: "未", 卯: "午", 辰: "巳", 巳: "辰",
    午: "卯", 未: "寅", 申: "丑", 酉: "子", 戌: "亥", 亥: "戌",
};

export function hongLuanBranchOf(branch: string): string | undefined {
    return HONG_LUAN_BY_BRANCH[branch];
}

export function tianXiBranchOf(branch: string): string | undefined {
    return TIAN_XI_BY_BRANCH[branch];
}

const GU_CHEN_BY_YEAR_BRANCH: Record<string, string> = {
    亥: "寅", 子: "寅", 丑: "寅",
    寅: "巳", 卯: "巳", 辰: "巳",
    巳: "申", 午: "申", 未: "申",
    申: "亥", 酉: "亥", 戌: "亥",
};

const GUA_SU_BY_YEAR_BRANCH: Record<string, string> = {
    亥: "戌", 子: "戌", 丑: "戌",
    寅: "丑", 卯: "丑", 辰: "丑",
    巳: "辰", 午: "辰", 未: "辰",
    申: "未", 酉: "未", 戌: "未",
};

const HONG_YAN_BY_STEM: Record<string, string> = {
    甲: "午", 乙: "申", 丙: "寅", 丁: "未", 戊: "辰", 己: "辰", 庚: "戌", 辛: "酉", 壬: "子", 癸: "申",
};

const WANG_SHEN_BY_BRANCH: Record<string, string> = {
    申: "亥", 子: "亥", 辰: "亥",
    亥: "申", 卯: "申", 未: "申",
    寅: "巳", 午: "巳", 戌: "巳",
    巳: "寅", 酉: "寅", 丑: "寅",
};

const JIE_SHA_BY_BRANCH: Record<string, string> = {
    申: "巳", 子: "巳", 辰: "巳",
    亥: "寅", 卯: "寅", 未: "寅",
    寅: "亥", 午: "亥", 戌: "亥",
    巳: "申", 酉: "申", 丑: "申",
};

const ZAI_SHA_BY_BRANCH: Record<string, string> = {
    申: "午", 子: "午", 辰: "午",
    亥: "酉", 卯: "酉", 未: "酉",
    寅: "子", 午: "子", 戌: "子",
    巳: "卯", 酉: "卯", 丑: "卯",
};

const XUE_REN_BY_MONTH_BRANCH: Record<string, string> = {
    寅: "丑", 卯: "寅", 辰: "卯", 巳: "辰", 午: "巳", 未: "午",
    申: "未", 酉: "申", 戌: "酉", 亥: "戌", 子: "亥", 丑: "子",
};

const LIU_XIA_BY_STEM: Record<string, string> = {
    甲: "酉", 乙: "戌", 丙: "未", 丁: "申", 戊: "巳", 己: "午", 庚: "辰", 辛: "卯", 壬: "亥", 癸: "寅",
};

export const TIAN_YI_GUI_REN_BY_STEM: Record<string, string[]> = {
    甲: ["丑", "未"], 戊: ["丑", "未"], 庚: ["丑", "未"],
    己: ["子", "申"], 乙: ["子", "申"],
    丙: ["亥", "酉"], 丁: ["亥", "酉"],
    壬: ["卯", "巳"], 癸: ["卯", "巳"],
    辛: ["寅", "午"],
};

const TAI_JI_GUI_REN_BY_STEM: Record<string, string[]> = {
    甲: ["子", "午"], 乙: ["子", "午"],
    丙: ["卯", "酉"], 丁: ["卯", "酉"],
    戊: ["辰", "戌", "丑", "未"], 己: ["辰", "戌", "丑", "未"],
    庚: ["寅", "亥"], 辛: ["寅", "亥"],
    壬: ["巳", "申"], 癸: ["巳", "申"],
};

const MONTH_NUM_BY_BRANCH: Record<string, number> = {
    寅: 1, 卯: 2, 辰: 3, 巳: 4, 午: 5, 未: 6, 申: 7, 酉: 8, 戌: 9, 亥: 10, 子: 11, 丑: 12,
};

const TIAN_DE_GUI_REN_BY_MONTH_NUM: Record<number, string> = {
    1: "丁", 2: "申", 3: "壬", 4: "辛", 5: "亥", 6: "甲",
    7: "癸", 8: "寅", 9: "丙", 10: "乙", 11: "巳", 12: "庚",
};

const TIAN_DE_HE_BY_MONTH_NUM: Record<number, string> = {
    1: "壬", 2: "巳", 3: "丁", 4: "丙", 5: "寅", 6: "己",
    7: "戊", 8: "亥", 9: "辛", 10: "庚", 11: "申", 12: "乙",
};

const YUE_DE_GAN_BY_MONTH_BRANCH: Record<string, string> = {
    寅: "丙", 午: "丙", 戌: "丙",
    申: "壬", 子: "壬", 辰: "壬",
    亥: "甲", 卯: "甲", 未: "甲",
    巳: "庚", 酉: "庚", 丑: "庚",
};

const FU_XING_GUI_REN_BY_STEM: Record<string, string[]> = {
    甲: ["丙寅", "丙子"], 乙: ["丁丑", "丁亥"], 丙: ["戊子", "戊戌"], 丁: ["己亥", "己酉"],
    戊: ["庚戌", "庚申"], 己: ["辛酉", "辛未"], 庚: ["壬申", "壬午"], 辛: ["癸未", "癸巳"],
    壬: ["甲午", "甲辰"], 癸: ["乙巳", "乙卯"],
};

const WEN_CHANG_GUI_REN_BY_STEM: Record<string, string> = {
    甲: "巳", 乙: "午", 丙: "申", 丁: "酉", 戊: "申", 己: "酉", 庚: "亥", 辛: "子", 壬: "寅", 癸: "卯",
};

const GUO_YIN_GUI_REN_BY_STEM: Record<string, string> = {
    甲: "戌", 乙: "亥", 丙: "丑", 丁: "寅", 戊: "丑", 己: "寅", 庚: "辰", 辛: "巳", 壬: "未", 癸: "申",
};

const FOOD_GOD_BY_STEM: Record<string, string> = {
    甲: "丙", 乙: "丁", 丙: "戊", 丁: "己", 戊: "庚", 己: "辛", 庚: "壬", 辛: "癸", 壬: "甲", 癸: "乙",
};

const DE_XIU_BY_MONTH_BRANCH: Record<string, {
    de: string[];
    xiu: string[];
}> = {
    寅: { de: ["丙", "丁"], xiu: ["戊", "癸"] },
    午: { de: ["丙", "丁"], xiu: ["戊", "癸"] },
    戌: { de: ["丙", "丁"], xiu: ["戊", "癸"] },
    申: { de: ["壬", "癸", "戊", "己"], xiu: ["丙", "辛", "甲", "己"] },
    子: { de: ["壬", "癸", "戊", "己"], xiu: ["丙", "辛", "甲", "己"] },
    辰: { de: ["壬", "癸", "戊", "己"], xiu: ["丙", "辛", "甲", "己"] },
    巳: { de: ["庚", "辛"], xiu: ["乙", "庚"] },
    酉: { de: ["庚", "辛"], xiu: ["乙", "庚"] },
    丑: { de: ["庚", "辛"], xiu: ["乙", "庚"] },
    亥: { de: ["甲", "乙"], xiu: ["丁", "壬"] },
    卯: { de: ["甲", "乙"], xiu: ["丁", "壬"] },
    未: { de: ["甲", "乙"], xiu: ["丁", "壬"] },
};

const KUI_GANG_RI_GZ = new Set(["庚辰", "壬辰", "戊戌", "庚戌"]);

const TIAN_SHE_RI_GZ_BY_SEASON: Record<string, string> = { 春: "戊寅", 夏: "甲午", 秋: "戊申", 冬: "甲子" };

const YIN_CHA_YANG_CUO_RI_GZ = new Set([
    "丙子", "丁丑", "戊寅", "辛卯", "壬辰", "癸巳", "丙午", "丁未", "戊申", "辛酉", "壬戌", "癸亥",
]);

const GU_LUAN_SHA_RI_GZ = new Set([
    "乙巳", "丁巳", "辛亥", "戊申", "甲寅", "壬子", "丙午", "戊午", "己未", "癸丑",
]);

const SHI_LING_RI_RI_GZ = new Set([
    "甲辰", "乙亥", "丙辰", "丁酉", "戊午", "庚寅", "庚戌", "辛亥", "壬寅", "癸未",
]);

const LIU_XIU_RI_RI_GZ = new Set(["丙午", "丁未", "戊子", "戊午", "己丑", "己未"]);

const BA_ZHUAN_RI_GZ = new Set(["甲寅", "乙卯", "丁未", "戊戌", "己未", "庚申", "辛酉", "癸丑"]);

const JIU_CHOU_RI_GZ = new Set(["乙卯", "戊子", "戊午", "己卯", "己酉", "辛卯", "辛酉", "壬子", "壬午"]);

const SI_FEI_RI_GZ_BY_SEASON: Record<string, string[]> = {
    春: ["庚申", "辛酉"], 夏: ["壬子", "癸亥"], 秋: ["甲寅", "乙卯"], 冬: ["丙午", "丁巳"],
};

const SI_FEI_BRANCH_BY_SEASON: Record<string, string[]> = {
    春: ["申", "酉"], 夏: ["亥", "子"], 秋: ["寅", "卯"], 冬: ["巳", "午"],
};

const SHI_E_DA_BAI_RI_GZ = new Set([
    "甲辰", "乙巳", "丙申", "丁亥", "戊戌", "己丑", "庚辰", "辛巳", "壬申", "癸亥",
]);

const TIAN_ZHUAN_BY_SEASON: Record<string, string> = { 春: "乙卯", 夏: "戊午", 秋: "辛酉", 冬: "壬子" };

const DI_ZHUAN_BY_SEASON: Record<string, string> = { 春: "甲寅", 夏: "丁巳", 秋: "庚申", 冬: "癸亥" };

const FEI_REN_PILLARS = new Set(["丙子", "丁丑", "戊子", "己丑", "壬午", "癸未"]);

const JIN_SHEN_PILLARS = new Set(["乙丑", "己巳", "癸酉"]);

interface PillarCtx {
    gan: string;
    zhi: string;
    pillarIndex: number;
    pillarGZ: string;
}

interface ChartCtx {
    nianGan: string;
    nianZhi: string;
    yueZhi: string;
    riGan: string;
    riZhi: string;
    riGZ: string;
    isMan: boolean;
    allBranches: string[];
    allGans: string[];
    kongWangBranches: string[];
}

function kongWangBranchesOf(stem: string, branch: string): string[] {
    const s = STEMS.indexOf(stem as (typeof STEMS)[number]);
    const b = zhiIdx(branch);
    if (s < 0 || b < 0)
        return [];
    const xunStart = ((b - s) % 12 + 12) % 12;
    return [BRANCHES[(xunStart + 10) % 12], BRANCHES[(xunStart + 11) % 12]];
}

function buildRules(pillar: PillarCtx, chart: ChartCtx): Record<string, boolean> {
    const { gan, zhi, pillarIndex, pillarGZ } = pillar;
    const { nianGan, nianZhi, yueZhi, riGan, riZhi, riGZ, isMan, allBranches, kongWangBranches } = chart;
    const season = SEASON_BY_MONTH_BRANCH[yueZhi];
    const monthNum = MONTH_NUM_BY_BRANCH[yueZhi];
    const yangRenZhi = YANG_REN_BRANCH_BY_STEM[riGan];
    const hasYangRenFeiRen = yangRenZhi ? CLASH_BRANCH[yangRenZhi] === zhi : false;
    const nianGanIsYang = STEMS.indexOf(nianGan as (typeof STEMS)[number]) % 2 === 0;
    const yuanChenOffset = (nianGanIsYang && isMan) || (!nianGanIsYang && !isMan) ? 5 : 7;
    const yuanChenBranch = forwardBranch(nianZhi, yuanChenOffset);
    const deXiu = DE_XIU_BY_MONTH_BRANCH[yueZhi];
    const hasDe = deXiu ? deXiu.de.some((d) => chart.allGans.includes(d) || chart.allGans.includes(HE_GAN_MAP[d])) : false;
    const hasXiu = deXiu ? deXiu.xiu.some((s) => chart.allGans.includes(s) || chart.allGans.includes(HE_GAN_MAP[s])) : false;
    const isDeOrXiu = deXiu
        ? deXiu.de.includes(gan) ||
            deXiu.xiu.includes(gan) ||
            deXiu.de.some((d) => HE_GAN_MAP[d] === gan) ||
            deXiu.xiu.some((s) => HE_GAN_MAP[s] === gan)
        : false;
    const riFoodGod = FOOD_GOD_BY_STEM[riGan];
    const riLuBranch = riFoodGod ? LU_BRANCH_BY_STEM[riFoodGod] : undefined;
    const nianFoodGod = FOOD_GOD_BY_STEM[nianGan];
    const nianLuBranch = nianFoodGod ? LU_BRANCH_BY_STEM[nianFoodGod] : undefined;
    const hasXu = allBranches.includes("戌");
    const hasHai = allBranches.includes("亥");
    const hasChen = allBranches.includes("辰");
    const hasSi = allBranches.includes("巳");
    return {
        天乙貴人: (TIAN_YI_GUI_REN_BY_STEM[nianGan]?.includes(zhi) ?? false) ||
            (TIAN_YI_GUI_REN_BY_STEM[riGan]?.includes(zhi) ?? false),
        太極貴人: (TAI_JI_GUI_REN_BY_STEM[nianGan]?.includes(zhi) ?? false) ||
            (TAI_JI_GUI_REN_BY_STEM[riGan]?.includes(zhi) ?? false),
        天德貴人: monthNum !== undefined && TIAN_DE_GUI_REN_BY_MONTH_NUM[monthNum] !== undefined &&
            (TIAN_DE_GUI_REN_BY_MONTH_NUM[monthNum] === gan || TIAN_DE_GUI_REN_BY_MONTH_NUM[monthNum] === zhi),
        天德合: monthNum !== undefined && TIAN_DE_HE_BY_MONTH_NUM[monthNum] !== undefined &&
            (TIAN_DE_HE_BY_MONTH_NUM[monthNum] === gan || TIAN_DE_HE_BY_MONTH_NUM[monthNum] === zhi),
        月德貴人: YUE_DE_GAN_BY_MONTH_BRANCH[yueZhi] === gan,
        月德合: HE_GAN_MAP[YUE_DE_GAN_BY_MONTH_BRANCH[yueZhi]] === gan,
        福星貴人: (FU_XING_GUI_REN_BY_STEM[nianGan]?.includes(pillarGZ) ?? false) ||
            (FU_XING_GUI_REN_BY_STEM[riGan]?.includes(pillarGZ) ?? false),
        文昌貴人: WEN_CHANG_GUI_REN_BY_STEM[nianGan] === zhi || WEN_CHANG_GUI_REN_BY_STEM[riGan] === zhi,
        國印貴人: GUO_YIN_GUI_REN_BY_STEM[nianGan] === zhi || GUO_YIN_GUI_REN_BY_STEM[riGan] === zhi,
        學堂: CHANGSHENG_BRANCH_BY_STEM[riGan] === zhi || CHANGSHENG_BRANCH_BY_STEM[nianGan] === zhi,
        詞館: LU_BRANCH_BY_STEM[riGan] === zhi || LU_BRANCH_BY_STEM[nianGan] === zhi,
        天廚貴人: riLuBranch === zhi || nianLuBranch === zhi,
        德秀貴人: Boolean(deXiu) && hasDe && hasXiu && isDeOrXiu,
        祿神: LU_BRANCH_BY_STEM[riGan] === zhi,
        羊刃: YANG_REN_BRANCH_BY_STEM[riGan] === zhi,
        驛馬: YI_MA_BY_BRANCH[nianZhi] === zhi || YI_MA_BY_BRANCH[riZhi] === zhi,
        將星: (pillarIndex !== 0 && JIANG_XING_BY_BRANCH[nianZhi] === zhi) || (pillarIndex !== 2 && JIANG_XING_BY_BRANCH[riZhi] === zhi),
        華蓋: (pillarIndex !== 0 && HUA_GAI_BY_BRANCH[nianZhi] === zhi) || (pillarIndex !== 2 && HUA_GAI_BY_BRANCH[riZhi] === zhi),
        金輿: JIN_YU_BY_STEM[riGan] === zhi || JIN_YU_BY_STEM[nianGan] === zhi,
        桃花: TAO_HUA_BY_BRANCH[nianZhi] === zhi || TAO_HUA_BY_BRANCH[riZhi] === zhi,
        紅鸞: (pillarIndex !== 0 && HONG_LUAN_BY_BRANCH[nianZhi] === zhi) || (pillarIndex !== 2 && HONG_LUAN_BY_BRANCH[riZhi] === zhi),
        天喜: (pillarIndex !== 0 && TIAN_XI_BY_BRANCH[nianZhi] === zhi) || (pillarIndex !== 2 && TIAN_XI_BY_BRANCH[riZhi] === zhi),
        孤辰: GU_CHEN_BY_YEAR_BRANCH[nianZhi] === zhi,
        寡宿: GUA_SU_BY_YEAR_BRANCH[nianZhi] === zhi,
        紅豔煞: HONG_YAN_BY_STEM[riGan] === zhi,
        空亡: kongWangBranches.includes(zhi),
        天醫: (() => {
            const monthIdx = zhiIdx(yueZhi);
            if (monthIdx < 0)
                return false;
            return BRANCHES[(monthIdx - 1 + 12) % 12] === zhi;
        })(),
        天赦日: pillarIndex === 2 && season !== undefined && TIAN_SHE_RI_GZ_BY_SEASON[season] === riGZ,
        魁罡: pillarIndex === 2 && KUI_GANG_RI_GZ.has(riGZ),
        十靈日: pillarIndex === 2 && SHI_LING_RI_RI_GZ.has(riGZ),
        六秀日: pillarIndex === 2 && LIU_XIU_RI_RI_GZ.has(riGZ),
        三奇貴人: false,
        亡神: WANG_SHEN_BY_BRANCH[nianZhi] === zhi || WANG_SHEN_BY_BRANCH[riZhi] === zhi,
        劫煞: JIE_SHA_BY_BRANCH[nianZhi] === zhi || JIE_SHA_BY_BRANCH[riZhi] === zhi,
        災煞: (pillarIndex !== 0 && ZAI_SHA_BY_BRANCH[nianZhi] === zhi) || (pillarIndex !== 2 && ZAI_SHA_BY_BRANCH[riZhi] === zhi),
        元辰: yuanChenBranch === zhi,
        血刃: XUE_REN_BY_MONTH_BRANCH[yueZhi] === zhi,
        流霞: LIU_XIA_BY_STEM[riGan] === zhi,
        飛刃: hasYangRenFeiRen || ((pillarIndex === 2 || pillarIndex === 3) && FEI_REN_PILLARS.has(pillarGZ)),
        天羅地網: (hasXu && hasHai && (zhi === "戌" || zhi === "亥")) || (hasChen && hasSi && (zhi === "辰" || zhi === "巳")),
        陰差陽錯: pillarIndex === 2 && YIN_CHA_YANG_CUO_RI_GZ.has(riGZ),
        孤鸞煞: pillarIndex === 2 && GU_LUAN_SHA_RI_GZ.has(riGZ),
        勾絞煞: (() => {
            const gouIdx = (zhiIdx(nianZhi) + 3) % 12;
            const jiaoIdx = (zhiIdx(nianZhi) - 3 + 12) % 12;
            return zhi === BRANCHES[gouIdx] || zhi === BRANCHES[jiaoIdx];
        })(),
        十惡大敗: pillarIndex === 2 && SHI_E_DA_BAI_RI_GZ.has(riGZ),
        金神: (pillarIndex === 2 || pillarIndex === 3) && JIN_SHEN_PILLARS.has(pillarGZ),
        天轉: (pillarIndex === 2 || pillarIndex === 3) && season !== undefined && TIAN_ZHUAN_BY_SEASON[season] === pillarGZ,
        地轉: (pillarIndex === 2 || pillarIndex === 3) && season !== undefined && DI_ZHUAN_BY_SEASON[season] === pillarGZ,
        喪門: forwardBranch(nianZhi, 2) === zhi,
        吊客: forwardBranch(nianZhi, -2) === zhi,
        披麻: forwardBranch(nianZhi, -3) === zhi,
        八專: pillarIndex === 2 && BA_ZHUAN_RI_GZ.has(riGZ),
        九醜: pillarIndex === 2 && JIU_CHOU_RI_GZ.has(riGZ),
        四廢日: pillarIndex === 2 &&
            season !== undefined &&
            (SI_FEI_RI_GZ_BY_SEASON[season].includes(riGZ) || SI_FEI_BRANCH_BY_SEASON[season].includes(riZhi)),
        童子煞: (() => {
            if (pillarIndex !== 2 && pillarIndex !== 3)
                return false;
            if (!season)
                return false;
            if ((season === "春" || season === "秋") && (zhi === "寅" || zhi === "子"))
                return true;
            if ((season === "夏" || season === "冬") && (zhi === "卯" || zhi === "未" || zhi === "辰"))
                return true;
            const riGanWuxing = STEM_WUXING[riGan];
            if ((riGanWuxing === "木" || riGanWuxing === "火") && (zhi === "丑" || zhi === "辰"))
                return true;
            if ((riGanWuxing === "金" || riGanWuxing === "水") && (zhi === "午" || zhi === "戌" || zhi === "辰"))
                return true;
            if (riGanWuxing === "土" && (zhi === "辰" || zhi === "巳"))
                return true;
            return false;
        })(),
    };
}

export const SURFACED_SHENSHA = [
    "天乙貴人", "天德貴人", "月德貴人", "天德合", "月德合", "天赦日", "祿神", "驛馬",
    "太極貴人", "將星", "學堂", "詞館", "國印貴人", "三奇貴人", "文昌貴人", "華蓋",
    "天醫", "金輿", "空亡", "羊刃", "桃花", "紅鸞", "天喜", "孤辰", "寡宿", "魁罡",
    "紅豔煞", "十靈日", "六秀日", "天廚貴人", "福星貴人", "德秀貴人",
] as const;

export const HELD_BACK_SHENSHA = [
    "災煞", "劫煞", "亡神", "飛刃", "血刃", "流霞", "四廢日", "天羅地網", "陰差陽錯",
    "孤鸞煞", "勾絞煞", "十惡大敗", "元辰", "金神", "天轉", "地轉", "喪門", "吊客",
    "披麻", "八專", "九醜", "童子煞",
] as const;

const SURFACED_SET = new Set<string>(SURFACED_SHENSHA);

const HELD_BACK_SET = new Set<string>(HELD_BACK_SHENSHA);

function emptyByPillar(): Record<BaziShenShaPillarKey, string[]> {
    return { year: [], month: [], day: [], time: [] };
}

function hasThreeRarities(gans: string[]): boolean {
    const sequences = [
        ["甲", "戊", "庚"],
        ["乙", "丙", "丁"],
        ["辛", "壬", "癸"],
    ];
    return sequences.some((sequence) => {
        let i = 0;
        for (const gan of gans) {
            if (gan === sequence[i])
                i += 1;
            if (i === sequence.length)
                return true;
        }
        return false;
    });
}

export function computeBaziShenSha(input: BaziShenShaInput): BaziShenShaResult {
    const { pillars, gender } = input;
    const yearPillar = pillars.year;
    const monthPillar = pillars.month;
    const dayPillar = pillars.day;
    if (!yearPillar || !monthPillar || !dayPillar) {
        throw new Error("bazi_shensha_requires_year_month_day_pillars");
    }
    const timePillar = pillars.time;
    const allBranches = PILLAR_KEYS.map((key) => pillars[key]?.branch).filter((b): b is string => Boolean(b));
    const allGans = PILLAR_KEYS.map((key) => pillars[key]?.stem).filter((g): g is string => Boolean(g));
    const chart: ChartCtx = {
        nianGan: yearPillar.stem,
        nianZhi: yearPillar.branch,
        yueZhi: monthPillar.branch,
        riGan: dayPillar.stem,
        riZhi: dayPillar.branch,
        riGZ: `${dayPillar.stem}${dayPillar.branch}`,
        isMan: gender === "男",
        allBranches,
        allGans,
        kongWangBranches: kongWangBranchesOf(dayPillar.stem, dayPillar.branch),
    };
    const surfacedByPillar = emptyByPillar();
    const heldBackByPillar = emptyByPillar();
    for (const key of PILLAR_KEYS) {
        const p = pillars[key];
        if (!p)
            continue;
        const pillarCtx: PillarCtx = {
            gan: p.stem,
            zhi: p.branch,
            pillarIndex: PILLAR_INDEX[key],
            pillarGZ: `${p.stem}${p.branch}`,
        };
        const hits = buildRules(pillarCtx, chart);
        for (const name of Object.keys(hits)) {
            if (!hits[name])
                continue;
            if (SURFACED_SET.has(name))
                surfacedByPillar[key].push(name);
            else if (HELD_BACK_SET.has(name))
                heldBackByPillar[key].push(name);
        }
    }
    const surfacedGlobal: string[] = [];
    if (hasThreeRarities(allGans))
        surfacedGlobal.push("三奇貴人");
    return {
        method: "classical",
        surfaced: { byPillar: surfacedByPillar, global: surfacedGlobal },
        heldBack: { byPillar: heldBackByPillar, global: [] },
    };
}
