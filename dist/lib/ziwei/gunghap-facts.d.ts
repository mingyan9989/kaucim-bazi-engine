import type { BaziFiveElement } from "./bazi.js";
export type GunghapStemRelation = {
    kind: "combine";
    element: BaziFiveElement;
} | {
    kind: "clash";
} | {
    kind: "same";
} | {
    kind: "generates";
    from: "a" | "b";
} | {
    kind: "controls";
    from: "a" | "b";
};
export type GunghapBranchRelation = "same" | "harmony" | "trine" | "clash" | "resentment" | "punishment" | "harm";
export declare function stemRelation(a: string, b: string): GunghapStemRelation;
export declare function branchRelations(a: string, b: string): GunghapBranchRelation[];
