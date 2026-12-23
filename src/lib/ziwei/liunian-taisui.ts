export const BREAK: Record<string, string> = {
    子: "酉", 酉: "子", 丑: "辰", 辰: "丑", 寅: "亥", 亥: "寅",
    卯: "午", 午: "卯", 巳: "申", 申: "巳", 未: "戌", 戌: "未",
};

export const PUNISH_GROUPS: readonly (readonly string[])[] = [
    ["寅", "巳", "申"],
    ["丑", "戌", "未"],
    ["子", "卯"],
];
