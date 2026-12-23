export declare const STEM_ELEMENT: Record<string, string>;
export declare const STEM_YANG: Record<string, boolean>;
export declare const GENERATES: Record<string, string>;
export declare const CONTROLS: Record<string, string>;
export declare const BRANCH_MAIN_QI: Record<string, string>;
export type TenGod = "比肩" | "劫財" | "食神" | "傷官" | "偏財" | "正財" | "七殺" | "正官" | "偏印" | "正印";
export declare function tenGod(dayMaster: string, stem: string): TenGod | "";
export declare function branchMainQiTenGod(dayMaster: string, branch: string | null | undefined): TenGod | "" | null;
