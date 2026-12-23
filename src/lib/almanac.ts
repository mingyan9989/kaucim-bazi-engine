const NAYIN_S2T: Record<string, string> = {
    剑锋金: "劍鋒金",
    城头土: "城頭土",
    大驿土: "大驛土",
    山头火: "山頭火",
    杨柳木: "楊柳木",
    涧下水: "澗下水",
    炉中火: "爐中火",
    白蜡金: "白蠟金",
    覆灯火: "覆燈火",
    钗钏金: "釵釧金",
    长流水: "長流水",
    霹雳火: "霹靂火",
};

export function toTraditionalNayin(value: string): string {
    return NAYIN_S2T[value] ?? value;
}
