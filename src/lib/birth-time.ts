export type BirthTimeDate = {
    year: number;
    month: number;
    day: number;
};

export function timeIndexFromMinutes(minutes: number): number {
    return Math.floor((minutes + 60) / 120);
}

export function equationOfTime(date: BirthTimeDate, hour: number): number {
    const day = (Date.UTC(date.year, date.month - 1, date.day) -
        Date.UTC(date.year, 0, 1)) /
        86400000 +
        1;
    const days = (Date.UTC(date.year + 1, 0, 1) - Date.UTC(date.year, 0, 1)) / 86400000;
    const g = ((2 * Math.PI) / days) * (day - 1 + (hour - 12) / 24);
    return (229.18 *
        (0.000075 +
            0.001868 * Math.cos(g) -
            0.032077 * Math.sin(g) -
            0.014615 * Math.cos(2 * g) -
            0.040849 * Math.sin(2 * g)));
}

function wallClockReader(zone: string): (instant: number) => number {
    const fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
    });
    return (instant: number) => {
        const p = Object.fromEntries(fmt.formatToParts(instant).map((part) => [part.type, part.value]));
        return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
    };
}

export function standardOffsetMinutes(year: number, zone: string): number {
    const local = wallClockReader(zone);
    return Math.min(...[Date.UTC(year, 0, 15, 12), Date.UTC(year, 6, 15, 12)].map((instant) => (local(instant) - instant) / 60000));
}

export function civilTimeOffsets(wall: number, zone: string): number[] {
    const local = wallClockReader(zone);
    const offsets = new Set<number>();
    for (let h = -48; h <= 48; h += 12) {
        const t = wall + h * 3600000;
        offsets.add((local(t) - t) / 60000);
    }
    return [...offsets].filter((offset) => local(wall - offset * 60000) === wall);
}
