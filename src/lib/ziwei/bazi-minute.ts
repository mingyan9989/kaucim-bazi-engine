import { EightChar, Lunar, Solar, Yun } from "lunar-typescript";
import type { ZiweiInput } from "./types.js";

export function minuteBazi(input: ZiweiInput, localSolar: Solar) {
    const clock = input.baziClock!;
    const instant = new Date(clock.utcMillis + 8 * 3600000);
    const termSolar = Solar.fromYmdHms(instant.getUTCFullYear(), instant.getUTCMonth() + 1, instant.getUTCDate(), instant.getUTCHours(), instant.getUTCMinutes(), instant.getUTCSeconds());
    const termLunar = termSolar.getLunar();
    const pillarSolar = input.timeIndex === 12
        ? Solar.fromYmdHms(input.solarYear, input.solarMonth, input.solarDay, 0, 0, 0) : localSolar;
    const combined = new Proxy(pillarSolar.getLunar(), {
        get(target, key) {
            const source = typeof key === "string" && /^get(?:Year|Month).*Exact$/.test(key) ? termLunar : target;
            const value = Reflect.get(source, key);
            return typeof value === "function" ? value.bind(source) : value;
        },
    });
    const eightChar = EightChar.fromLunar(combined);
    const yun = new Yun(termLunar, input.gender === "男" ? 1 : 0, 2);
    const localStart = () => localSolar.nextYear(yun.getStartYear()).nextMonth(yun.getStartMonth())
        .next(yun.getStartDay()).nextHour(yun.getStartHour());
    const cycleLunar = new Proxy(combined, {
        get(target, key) {
            if (key === "getSolar")
                return () => localSolar;
            return Reflect.get(target, key);
        },
    }) as Lunar;
    const localYun = new Proxy(yun, {
        get(target, key, receiver) {
            if (key === "getStartSolar")
                return localStart;
            if (key === "getLunar")
                return () => cycleLunar;
            return Reflect.get(target, key, receiver);
        },
    });
    return { eightChar, yun: localYun };
}
