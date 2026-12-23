# Kaucim BaZi engine

`@kaucim/bazi-engine` is a BaZi (Four Pillars, 八字) calculator in TypeScript. Give it a birth date, clock time, time zone and gender. It returns the four pillars with hidden stems, ten gods and Shen Sha, the solar terms on either side of the birth, the luck pillars, the relations between stems and branches, and a strength score. A second entry point works out the Chinese bone weight (稱骨).

It runs on your machine and makes no network request. It is built from the modules that [kaucim.ai](https://www.kaucim.ai/en/bazi) runs, so anyone can use it to check the site's charts. It contains no interpretation text.

The calendar work underneath is done by [lunar-typescript](https://github.com/6tail/lunar-typescript): stems and branches, hidden stems, Na Yin, the palaces, the instants of solar terms and the luck pillars. This package turns a clock time and time zone into one instant, handles daylight-saving gaps and repeats, true solar time and births after 23:00, and compares births with solar terms by that instant. It then adds the relations, the strength score and the bone weight. The Shen Sha tables are adapted from [mingyu](https://github.com/Brhiza/mingyu).

[繁體中文說明](#繁體中文)

## Install

You need Node 20 or later. The package is not on npm yet, so install the release file:

```sh
curl -LO https://github.com/mingyan9989/kaucim-bazi-engine/releases/download/v0.1.0/kaucim-bazi-engine-0.1.0.tgz
npm install ./kaucim-bazi-engine-0.1.0.tgz
```

Until this section says otherwise, a package with this name on npm is not ours.

## Use

The BaZi month changes at the instant of a solar term, not at midnight. On 4 March 2024, 驚蟄 fell at 21:22:45 in New York, so two births 45 minutes apart get different month pillars:

```js
import { calculateBazi } from "@kaucim/bazi-engine";

const birth = { date: "2024-03-04", timezone: "America/New_York", gender: "female" };
for (const time of ["21:00", "21:45"]) {
  const result = calculateBazi({ ...birth, time });
  if (!result.ok) throw new Error(result.error.message);
  console.log(time, result.chart.pillars.month.ganzhi);
}
```

```
21:00 丙寅
21:45 丁卯
```

A whole chart, its relations, strength and bone weight:

```js
import { calculateBazi, scoreStrength, explainRelations } from "@kaucim/bazi-engine";
import { calculateBoneWeight } from "@kaucim/bazi-engine/bone-weight";

const birth = { date: "2023-03-22", time: "12:00", timezone: "Asia/Hong_Kong", gender: "female" };
const result = calculateBazi(birth, { asOf: "2026-12-23T00:00:00Z" });
if (!result.ok) throw new Error(result.error.code);
const { pillars } = result.chart;
console.log(Object.values(pillars).map((p) => p?.ganzhi ?? "??").join(" "));
console.log(scoreStrength(result.chart).strength.verdict.en, explainRelations(result.chart).map((r) => r.label));
console.log(calculateBoneWeight(birth.date, 6).total, "qian");
```

```
癸卯 乙卯 己卯 庚午
Weak [ '乙庚合', '卯午相破', '卯午相破', '卯午相破' ]
34 qian
```

## Births that calculators often get wrong

| Case | What this engine does |
|---|---|
| Near a solar term | Compares the birth with the instant of the term, wherever the birth was. |
| Clocks went forward | Refuses a time that never happened, such as 02:30 in New York on 10 March 2024. |
| Clocks went back | Refuses a time that happened twice and returns both UTC offsets to choose from. |
| 23:00 to 23:59 | Keeps that date's day pillar. `late_zi: "next_day"` starts the next day at 23:00. |
| Birth time unknown | Leaves the hour pillar out and never assumes noon. It also lists the month or year pillar as uncertain when a term falls on that date. |
| True solar time | On request, corrects the day and hour pillars for longitude and the equation of time. |
| Southern hemisphere | Keeps the month pillar and lists the reversed one some schools use beside it. |

## Functions

| Function | What it returns |
|---|---|
| `resolveBirth(input, { asOf })` | The birth as an instant, offset, lunar date and chart time, or an error |
| `calculateBazi(input, { asOf, locale })` | `{ ok, summary, chart }` or `{ ok: false, error }` |
| `explainRelations(chart)` | 合, 沖, 刑, 害, 破, 三合, 三會 among the pillars |
| `scoreStrength(chart, { locale })` | `{ summary, strength }` with every scored slot and weight |
| `calculateBoneWeight(date, hourIndex, guiHai)` | 稱骨 weights in qian (10 qian = 1 liang), no verses |

The input fields are `date`, `time`, `timezone`, `gender`, `calendar`, `lunar_leap_month`, `longitude`, `use_true_solar_time`, `utc_offset_minutes`, `late_zi` and `hemisphere`. Unknown fields are rejected. `asOf` is the moment treated as now; set it when you need the same output later.

`chart` and `strength` carry the same fields as the `cast_bazi_chart` and `get_bazi_strength` tools of [Kaucim's MCP server](https://www.kaucim.ai/en/mcp). Website links are left out, a few notes are reworded, and `versions` describes this package and your runtime.

## Checking it

```sh
cd node_modules/@kaucim/bazi-engine
node verify.mjs
```

Each file in `vectors/` holds inputs, expected values, rule IDs and a note on where the value can be checked. [RULES.md](RULES.md) lists the rule behind each part of the result and marks the ones on which schools differ.

To rebuild `dist/` from the TypeScript in `src/`, clone this repository and run `npm install && npm run build`. Git should show no change.

If a chart looks wrong, open an issue with the input, the value you expected and where it comes from.

## Limits

- Births from 1901. Solar terms cover 1901 to 2099. A birth before 小寒 in early January 1901 returns `internal_error`.
- Birth time is given to the minute.
- Historical time-zone offsets come from the tzdata inside your Node build (`versions.tzdata`), so two Node versions can differ for old dates.
- Solar term instants are computed by lunar-typescript. Public almanacs print them to the minute, so the second cannot be checked against them.
- The equation of time is an approximation.
- The strength score is one method and does not handle follow or transformation structures.
- A chart is a traditional cultural reference. It does not predict anything.

## Related

- [Kaucim MCP server](https://www.kaucim.ai/en/mcp): the same calculation as hosted tools for Claude, ChatGPT and other MCP clients. No key needed.
- [AI BaZi chart check](https://www.kaucim.ai/en/bazi/ai-chart-check): 60 archived chatbot answers compared with the reference pillars.
- [How Kaucim builds its charts and readings](https://www.kaucim.ai/en/methodology)
- [Developer page](https://www.kaucim.ai/developers)

## 繁體中文

這是 [kaucim.ai](https://www.kaucim.ai/bazi) 所用的八字排盤程式，以 TypeScript 寫成，在你的電腦上離線運算。輸入出生日期、鐘錶時間、時區和性別，它會算出四柱、藏干、十神、神煞、前後節氣、大運、干支合沖刑害和身強身弱的計分，另附稱骨重量。套件只負責計算，不含解讀文字。

底層曆法用開源庫 [lunar-typescript](https://github.com/6tail/lunar-typescript)，干支、藏干、納音、命宮、節氣時刻和大運由它推算。這個套件把鐘錶時間連時區換算成實際時刻，處理夏令時間、真太陽時和晚上 23 時後的換日，再算干支關係、旺衰計分和稱骨重量。神煞表改寫自開源庫 [mingyu](https://github.com/Brhiza/mingyu)。

年柱在立春那一刻換，月柱在每個節那一刻換，在哪個時區出生都按同一瞬間比較。夏令時間跳過的鐘點會拒收，重複出現的鐘點會請你指明是哪一次。不知道出生時間便不排時柱，也不會拿中午代替。要用真太陽時，把 `use_true_solar_time` 設為 `true`，再填上出生地的經度。

晚上 23 時後換不換日、起運怎樣折算、癸亥年稱骨算七錢還是六錢，各派做法不同。[RULES.md](RULES.md) 逐條寫明這裡採用哪一種，也標出哪些屬於門派分歧。

套件還沒有放上 npm。安裝時先下載[壓縮檔](https://github.com/mingyan9989/kaucim-bazi-engine/releases/download/v0.1.0/kaucim-bazi-engine-0.1.0.tgz)，再執行 `npm install ./kaucim-bazi-engine-0.1.0.tgz`，需要 Node 20 或以上。要核對結果，進入套件目錄執行 `node verify.mjs`。公曆 1901 年起的出生日期可以計算。

想直接在 Claude 或 ChatGPT 裡排盤，可以接上 [Kaucim MCP 伺服器](https://www.kaucim.ai/mcp)，計算規則相同。

## Licence

MIT, see [LICENSE](LICENSE). Third-party work is listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
