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
export declare function hongLuanBranchOf(branch: string): string | undefined;
export declare function tianXiBranchOf(branch: string): string | undefined;
export declare const TIAN_YI_GUI_REN_BY_STEM: Record<string, string[]>;
export declare const SURFACED_SHENSHA: readonly ["天乙貴人", "天德貴人", "月德貴人", "天德合", "月德合", "天赦日", "祿神", "驛馬", "太極貴人", "將星", "學堂", "詞館", "國印貴人", "三奇貴人", "文昌貴人", "華蓋", "天醫", "金輿", "空亡", "羊刃", "桃花", "紅鸞", "天喜", "孤辰", "寡宿", "魁罡", "紅豔煞", "十靈日", "六秀日", "天廚貴人", "福星貴人", "德秀貴人"];
export declare const HELD_BACK_SHENSHA: readonly ["災煞", "劫煞", "亡神", "飛刃", "血刃", "流霞", "四廢日", "天羅地網", "陰差陽錯", "孤鸞煞", "勾絞煞", "十惡大敗", "元辰", "金神", "天轉", "地轉", "喪門", "吊客", "披麻", "八專", "九醜", "童子煞"];
export declare function computeBaziShenSha(input: BaziShenShaInput): BaziShenShaResult;
