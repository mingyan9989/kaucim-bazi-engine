import { Solar } from "lunar-typescript";

export type SolarTermKind = "jie" | "zhongqi";

export const SOLAR_TERMS = [
    { id: "xiaohan", longitude: 285, zh: "小寒", en: "Minor Cold", pinyin: "Xiǎohán", kind: "jie" },
    { id: "dahan", longitude: 300, zh: "大寒", en: "Major Cold", pinyin: "Dàhán", kind: "zhongqi" },
    { id: "lichun", longitude: 315, zh: "立春", en: "Start of Spring", pinyin: "Lìchūn", kind: "jie" },
    { id: "yushui", longitude: 330, zh: "雨水", en: "Rain Water", pinyin: "Yǔshuǐ", kind: "zhongqi" },
    { id: "jingzhe", longitude: 345, zh: "驚蟄", en: "Awakening of Insects", pinyin: "Jīngzhé", kind: "jie" },
    { id: "chunfen", longitude: 0, zh: "春分", en: "Spring Equinox", pinyin: "Chūnfēn", kind: "zhongqi" },
    { id: "qingming", longitude: 15, zh: "清明", en: "Clear and Bright", pinyin: "Qīngmíng", kind: "jie" },
    { id: "guyu", longitude: 30, zh: "穀雨", en: "Grain Rain", pinyin: "Gǔyǔ", kind: "zhongqi" },
    { id: "lixia", longitude: 45, zh: "立夏", en: "Start of Summer", pinyin: "Lìxià", kind: "jie" },
    { id: "xiaoman", longitude: 60, zh: "小滿", en: "Grain Buds", pinyin: "Xiǎomǎn", kind: "zhongqi" },
    { id: "mangzhong", longitude: 75, zh: "芒種", en: "Grain in Ear", pinyin: "Mángzhòng", kind: "jie" },
    { id: "xiazhi", longitude: 90, zh: "夏至", en: "Summer Solstice", pinyin: "Xiàzhì", kind: "zhongqi" },
    { id: "xiaoshu", longitude: 105, zh: "小暑", en: "Minor Heat", pinyin: "Xiǎoshǔ", kind: "jie" },
    { id: "dashu", longitude: 120, zh: "大暑", en: "Major Heat", pinyin: "Dàshǔ", kind: "zhongqi" },
    { id: "liqiu", longitude: 135, zh: "立秋", en: "Start of Autumn", pinyin: "Lìqiū", kind: "jie" },
    { id: "chushu", longitude: 150, zh: "處暑", en: "End of Heat", pinyin: "Chǔshǔ", kind: "zhongqi" },
    { id: "bailu", longitude: 165, zh: "白露", en: "White Dew", pinyin: "Báilù", kind: "jie" },
    { id: "qiufen", longitude: 180, zh: "秋分", en: "Autumn Equinox", pinyin: "Qiūfēn", kind: "zhongqi" },
    { id: "hanlu", longitude: 195, zh: "寒露", en: "Cold Dew", pinyin: "Hánlù", kind: "jie" },
    { id: "shuangjiang", longitude: 210, zh: "霜降", en: "Frost's Descent", pinyin: "Shuāngjiàng", kind: "zhongqi" },
    { id: "lidong", longitude: 225, zh: "立冬", en: "Start of Winter", pinyin: "Lìdōng", kind: "jie" },
    { id: "xiaoxue", longitude: 240, zh: "小雪", en: "Minor Snow", pinyin: "Xiǎoxuě", kind: "zhongqi" },
    { id: "daxue", longitude: 255, zh: "大雪", en: "Major Snow", pinyin: "Dàxuě", kind: "jie" },
    { id: "dongzhi", longitude: 270, zh: "冬至", en: "Winter Solstice", pinyin: "Dōngzhì", kind: "zhongqi" },
] as const satisfies readonly {
    id: string;
    longitude: number;
    zh: string;
    en: string;
    pinyin: string;
    kind: SolarTermKind;
}[];

export type SolarTerm = (typeof SOLAR_TERMS)[number];

export type SolarTermId = SolarTerm["id"];

export const LUNAR_TABLE_KEY: {
    readonly [Id in SolarTermId]: string;
} = {
    xiaohan: "小寒",
    dahan: "大寒",
    lichun: "立春",
    yushui: "雨水",
    jingzhe: "惊蛰",
    chunfen: "春分",
    qingming: "清明",
    guyu: "谷雨",
    lixia: "立夏",
    xiaoman: "小满",
    mangzhong: "芒种",
    xiazhi: "夏至",
    xiaoshu: "小暑",
    dashu: "大暑",
    liqiu: "立秋",
    chushu: "处暑",
    bailu: "白露",
    qiufen: "秋分",
    hanlu: "寒露",
    shuangjiang: "霜降",
    lidong: "立冬",
    xiaoxue: "小雪",
    daxue: "大雪",
    dongzhi: "DONG_ZHI",
};

export const MIN_YEAR = 1901;

export const MAX_YEAR = 2099;

const UTC8_MS = 8 * 60 * 60 * 1000;

const MINUTE_MS = 60 * 1000;

const HKO_MINUTE_OVERRIDES: Readonly<Record<string, string>> = {
    "2027-qingming": "2027-04-05T08:17:00+08:00",
};

export interface SolarTermInstant {
    readonly term: SolarTerm;
    readonly year: number;
    readonly at: Date;
    readonly minute: Date;
}

function assertYear(year: number): void {
    if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) {
        throw new RangeError(`solar term year must be an integer from ${MIN_YEAR} to ${MAX_YEAR}; received ${year}`);
    }
}

const yearCache = new Map<number, readonly {
    at: number;
    minute: number;
}[]>();

function computeYear(year: number): readonly {
    at: number;
    minute: number;
}[] {
    const table = Solar.fromYmd(year, 7, 1).getLunar().getJieQiTable();
    return SOLAR_TERMS.map((term) => {
        const key = LUNAR_TABLE_KEY[term.id];
        const solar = table[key];
        if (!solar) {
            throw new Error(`lunar-typescript's ${year} table has no "${key}" (${term.zh})`);
        }
        if (solar.getYear() !== year) {
            throw new Error(`"${key}" in the ${year} table is ${solar.toYmdHms()}, outside ${year}`);
        }
        const at = Date.UTC(solar.getYear(), solar.getMonth() - 1, solar.getDay(), solar.getHour(), solar.getMinute(), solar.getSecond()) - UTC8_MS;
        const override = HKO_MINUTE_OVERRIDES[`${year}-${term.id}`];
        const minute = override ? Date.parse(override) : Math.round(at / MINUTE_MS) * MINUTE_MS;
        return { at, minute };
    });
}

export function instants(year: number): SolarTermInstant[] {
    assertYear(year);
    let cached = yearCache.get(year);
    if (!cached) {
        cached = computeYear(year);
        yearCache.set(year, cached);
    }
    return cached.map((entry, index) => ({
        term: SOLAR_TERMS[index],
        year,
        at: new Date(entry.at),
        minute: new Date(entry.minute),
    }));
}

function utc8Year(epochMs: number): number {
    return new Date(epochMs + UTC8_MS).getUTCFullYear();
}

export function nextAfter(now: Date, accept: (term: SolarTerm) => boolean = () => true): SolarTermInstant {
    const t = now.getTime();
    const year = utc8Year(t);
    for (const candidate of [year, year + 1, year + 2]) {
        if (candidate < MIN_YEAR || candidate > MAX_YEAR)
            continue;
        const found = instants(candidate).find((instant) => instant.at.getTime() > t && accept(instant.term));
        if (found)
            return found;
    }
    throw new RangeError(`no matching solar term after ${now.toISOString()} before ${MAX_YEAR}`);
}

export function lastAtOrBefore(now: Date, accept: (term: SolarTerm) => boolean = () => true): SolarTermInstant {
    const t = now.getTime();
    const year = utc8Year(t);
    for (const candidate of [year, year - 1, year - 2]) {
        if (candidate < MIN_YEAR || candidate > MAX_YEAR)
            continue;
        const found = instants(candidate)
            .reverse()
            .find((instant) => instant.at.getTime() <= t && accept(instant.term));
        if (found)
            return found;
    }
    throw new RangeError(`no matching solar term at or before ${now.toISOString()} after ${MIN_YEAR}`);
}
