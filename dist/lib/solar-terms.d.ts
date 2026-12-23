export type SolarTermKind = "jie" | "zhongqi";
export declare const SOLAR_TERMS: readonly [{
    readonly id: "xiaohan";
    readonly longitude: 285;
    readonly zh: "小寒";
    readonly en: "Minor Cold";
    readonly pinyin: "Xiǎohán";
    readonly kind: "jie";
}, {
    readonly id: "dahan";
    readonly longitude: 300;
    readonly zh: "大寒";
    readonly en: "Major Cold";
    readonly pinyin: "Dàhán";
    readonly kind: "zhongqi";
}, {
    readonly id: "lichun";
    readonly longitude: 315;
    readonly zh: "立春";
    readonly en: "Start of Spring";
    readonly pinyin: "Lìchūn";
    readonly kind: "jie";
}, {
    readonly id: "yushui";
    readonly longitude: 330;
    readonly zh: "雨水";
    readonly en: "Rain Water";
    readonly pinyin: "Yǔshuǐ";
    readonly kind: "zhongqi";
}, {
    readonly id: "jingzhe";
    readonly longitude: 345;
    readonly zh: "驚蟄";
    readonly en: "Awakening of Insects";
    readonly pinyin: "Jīngzhé";
    readonly kind: "jie";
}, {
    readonly id: "chunfen";
    readonly longitude: 0;
    readonly zh: "春分";
    readonly en: "Spring Equinox";
    readonly pinyin: "Chūnfēn";
    readonly kind: "zhongqi";
}, {
    readonly id: "qingming";
    readonly longitude: 15;
    readonly zh: "清明";
    readonly en: "Clear and Bright";
    readonly pinyin: "Qīngmíng";
    readonly kind: "jie";
}, {
    readonly id: "guyu";
    readonly longitude: 30;
    readonly zh: "穀雨";
    readonly en: "Grain Rain";
    readonly pinyin: "Gǔyǔ";
    readonly kind: "zhongqi";
}, {
    readonly id: "lixia";
    readonly longitude: 45;
    readonly zh: "立夏";
    readonly en: "Start of Summer";
    readonly pinyin: "Lìxià";
    readonly kind: "jie";
}, {
    readonly id: "xiaoman";
    readonly longitude: 60;
    readonly zh: "小滿";
    readonly en: "Grain Buds";
    readonly pinyin: "Xiǎomǎn";
    readonly kind: "zhongqi";
}, {
    readonly id: "mangzhong";
    readonly longitude: 75;
    readonly zh: "芒種";
    readonly en: "Grain in Ear";
    readonly pinyin: "Mángzhòng";
    readonly kind: "jie";
}, {
    readonly id: "xiazhi";
    readonly longitude: 90;
    readonly zh: "夏至";
    readonly en: "Summer Solstice";
    readonly pinyin: "Xiàzhì";
    readonly kind: "zhongqi";
}, {
    readonly id: "xiaoshu";
    readonly longitude: 105;
    readonly zh: "小暑";
    readonly en: "Minor Heat";
    readonly pinyin: "Xiǎoshǔ";
    readonly kind: "jie";
}, {
    readonly id: "dashu";
    readonly longitude: 120;
    readonly zh: "大暑";
    readonly en: "Major Heat";
    readonly pinyin: "Dàshǔ";
    readonly kind: "zhongqi";
}, {
    readonly id: "liqiu";
    readonly longitude: 135;
    readonly zh: "立秋";
    readonly en: "Start of Autumn";
    readonly pinyin: "Lìqiū";
    readonly kind: "jie";
}, {
    readonly id: "chushu";
    readonly longitude: 150;
    readonly zh: "處暑";
    readonly en: "End of Heat";
    readonly pinyin: "Chǔshǔ";
    readonly kind: "zhongqi";
}, {
    readonly id: "bailu";
    readonly longitude: 165;
    readonly zh: "白露";
    readonly en: "White Dew";
    readonly pinyin: "Báilù";
    readonly kind: "jie";
}, {
    readonly id: "qiufen";
    readonly longitude: 180;
    readonly zh: "秋分";
    readonly en: "Autumn Equinox";
    readonly pinyin: "Qiūfēn";
    readonly kind: "zhongqi";
}, {
    readonly id: "hanlu";
    readonly longitude: 195;
    readonly zh: "寒露";
    readonly en: "Cold Dew";
    readonly pinyin: "Hánlù";
    readonly kind: "jie";
}, {
    readonly id: "shuangjiang";
    readonly longitude: 210;
    readonly zh: "霜降";
    readonly en: "Frost's Descent";
    readonly pinyin: "Shuāngjiàng";
    readonly kind: "zhongqi";
}, {
    readonly id: "lidong";
    readonly longitude: 225;
    readonly zh: "立冬";
    readonly en: "Start of Winter";
    readonly pinyin: "Lìdōng";
    readonly kind: "jie";
}, {
    readonly id: "xiaoxue";
    readonly longitude: 240;
    readonly zh: "小雪";
    readonly en: "Minor Snow";
    readonly pinyin: "Xiǎoxuě";
    readonly kind: "zhongqi";
}, {
    readonly id: "daxue";
    readonly longitude: 255;
    readonly zh: "大雪";
    readonly en: "Major Snow";
    readonly pinyin: "Dàxuě";
    readonly kind: "jie";
}, {
    readonly id: "dongzhi";
    readonly longitude: 270;
    readonly zh: "冬至";
    readonly en: "Winter Solstice";
    readonly pinyin: "Dōngzhì";
    readonly kind: "zhongqi";
}];
export type SolarTerm = (typeof SOLAR_TERMS)[number];
export type SolarTermId = SolarTerm["id"];
export declare const LUNAR_TABLE_KEY: {
    readonly [Id in SolarTermId]: string;
};
export declare const MIN_YEAR = 1901;
export declare const MAX_YEAR = 2099;
export interface SolarTermInstant {
    readonly term: SolarTerm;
    readonly year: number;
    readonly at: Date;
    readonly minute: Date;
}
export declare function instants(year: number): SolarTermInstant[];
export declare function nextAfter(now: Date, accept?: (term: SolarTerm) => boolean): SolarTermInstant;
export declare function lastAtOrBefore(now: Date, accept?: (term: SolarTerm) => boolean): SolarTermInstant;
