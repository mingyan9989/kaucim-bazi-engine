import type { BaziPillarKey } from "./bazi.js";
export type PillarGanzhi = Partial<Record<BaziPillarKey, string | null | undefined>>;
export type BranchPairRelation = "六合" | "半合" | "沖" | "刑" | "害" | "破";
export type TrioRelation = "三合" | "三會" | "三刑";
export interface RelationMember {
    pillar: BaziPillarKey;
    char: string;
}
export type NatalRelation = {
    kind: "stem";
    relation: "合" | "沖";
    members: [
        RelationMember,
        RelationMember
    ];
    label: string;
} | {
    kind: "branch";
    relations: BranchPairRelation[];
    members: [
        RelationMember,
        RelationMember
    ];
    label: string;
} | {
    kind: "trio";
    relation: TrioRelation;
    members: RelationMember[];
    label: string;
};
export declare function natalRelations(pillars: PillarGanzhi): NatalRelation[];
