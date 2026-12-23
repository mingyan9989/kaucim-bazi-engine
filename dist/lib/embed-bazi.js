import { LunarUtil } from "lunar-typescript";
const TRADITIONAL_REPLACEMENTS = [
    [/财/g, "財"],
    [/杀/g, "殺"],
    [/伤/g, "傷"],
    [/蜡/g, "蠟"],
];
function toTraditional(term) {
    return TRADITIONAL_REPLACEMENTS.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), term);
}
function stemElement(stem) {
    return toTraditional(LunarUtil.WU_XING_GAN[stem] || "");
}
function branchElement(branch) {
    return toTraditional(LunarUtil.WU_XING_ZHI[branch] || "");
}
