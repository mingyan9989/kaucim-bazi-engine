# Calculation rules

Rules set version: `kaucim-bazi-2026-11-22` (returned as `versions.rules`).

"Choice" means schools or calculators differ and this is the one Kaucim takes. "Calendar" means it follows from the calendar or time-zone data. "Traditional" means the schools agree. Vector names are `file/id` under `vectors/`. Function paths are under `dist/`; the repository has the TypeScript under the same names in `src/`.

## Input and time

| ID | Rule | Kind | Function | Vectors |
|---|---|---|---|---|
| LUNAR-INPUT | A lunar date is converted to a Gregorian date first, and a leap month must be stated with `lunar_leap_month`. | Calendar | `lunarToSolarBirthDate`, `lib/ziwei/birth-calendar.js` | day-boundary/hk-noon-entered-as-lunar-date, day-boundary/hk-noon-resolved |
| INSTANT | The clock time and IANA zone give one absolute instant, and solar terms are compared with that instant wherever the birth was. | Calendar | `resolveBirth`, `lib/mcp/birth.js`; `minuteBazi`, `lib/ziwei/bazi-minute.js` | solar-terms/ny-jingzhe-2122, solar-terms/ny-jingzhe-2123, solar-terms/ny-jingzhe-second-45 |
| DST-GAP | A clock time skipped by a daylight-saving change is refused. | Calendar | `civilTimeOffsets`, `lib/birth-time.js` | clock-changes/ny-skipped-hour |
| DST-REPEAT | A clock time that happened twice is refused until `utc_offset_minutes` names one of the two readings. | Choice | `resolveBirth`, `lib/mcp/birth.js` | clock-changes/ny-repeated-hour-refused, -240, -300 |
| TRUE-SOLAR | On request, the day and hour pillars use apparent solar time: clock time plus 4 minutes per degree of longitude, minus the UTC offset, plus the equation of time. Year, month and luck start keep the clock instant. | Choice | `equationOfTime`, `lib/birth-time.js`; `resolveBirth` | day-boundary/hk-2300-true-solar, hour-and-hemisphere/sydney-southern-hemisphere |
| HOUR-UNKNOWN | With no birth time the hour pillar is left out, and if a 節 falls on the birth date the month (at 立春 also the year) is listed as uncertain. | Choice | `resolveBirth`; `buildBaziChart`, `lib/mcp/bazi.js` | hour-and-hemisphere/hk-no-hour-on-lichun, strength-and-relations/strength-without-hour |
| SOUTH | Southern-hemisphere births keep the same month pillar, and the reversed month some schools use is listed beside it. | Choice | `southernMonthPillar`, `lib/mcp/bazi.js` | hour-and-hemisphere/sydney-southern-hemisphere |

## Pillars

| ID | Rule | Kind | Function | Vectors |
|---|---|---|---|---|
| YEAR-LICHUN | The year pillar changes at the instant of 立春, not on 1 January or lunar new year. | Choice (the common BaZi one) | `minuteBazi`, `lib/ziwei/bazi-minute.js` | day-boundary/hk-noon, hour-and-hemisphere/hk-no-hour-on-lichun |
| MONTH-JIE | The month pillar changes at the instant of each of the twelve 節. | Choice (the common BaZi one) | `minuteBazi` | solar-terms/* |
| DAY-CIVIL | The day pillar follows the civil date at the birthplace (the apparent solar date when true solar time is on). | Choice | `computeBazi`, `lib/ziwei/bazi.js` | day-boundary/hk-noon |
| DAY-23 | A birth from 23:00 to 23:59 keeps that date's day pillar by default; `late_zi: "next_day"` starts the next day at 23:00. | Choice between schools | `resolveBirth`; `computeBazi` | day-boundary/hk-2300-*, hk-2330-* |
| ZI-HOUR-STEM | With `same_day`, the 子 hour stem at 23:00 is taken from that same day's stem, the same pillar as 00:00 of that date. | Choice between schools | `minuteBazi` | day-boundary/hk-2300-same-day, hk-2330-same-day |
| HIDDEN-STEMS | Each branch carries the common table of one to three hidden stems, main qi first. | Choice (the common table) | `lunar-typescript`, read by `computeBazi` | day-boundary/hk-noon |

## What each pillar carries

| ID | Rule | Kind | Function | Vectors |
|---|---|---|---|---|
| TEN-GODS | Every other stem and every hidden stem is named by its relation to the day stem. | Traditional | `tenGod`, `lib/bazi-tengod.js`; `lunar-typescript` | pillar-details/hk-noon-details |
| NAYIN | The 納音 of each pair comes from the standard table of sixty. | Traditional | `lunar-typescript`, read by `computeBazi` | pillar-details/hk-noon-details |
| VOID | `xun_kong` gives the two branches missing from that pillar's own run of ten. 空亡 in `shensha` uses the day pillar's pair. | Traditional | `lunar-typescript`; `computeBaziShenSha`, `lib/ziwei/bazi-shensha.js` | pillar-details/hk-noon-details |
| LIFE-STAGES | `life_stage` is the stage (十二長生) of the day stem at each branch, `self_stage` that of the pillar's own stem. Yang stems count forward and yin stems backward. 戊 starts where 丙 does, 己 where 丁 does. | Choice between schools | `lifeStageOf`, `lib/ziwei/bazi.js` | pillar-details/hk-noon-details |
| PALACES | 胎元 is one stem and three branches after the month pillar. 胎息 joins the 合 partners of the day stem and day branch. For 命宮, count month and hour from 寅 = 1 and take their sum from 14, or from 26 when the sum is 14 or more. For 身宮, add the month from 寅 = 1 to the hour from 子 = 1, less 12 when above 12. Both results count from 寅 = 1 and take their stem from the year stem. Months are 節 months. Without an hour, 命宮 and 身宮 are null. | Choice between methods | `lunar-typescript`, read by `computeBazi` | pillar-details/hk-noon-details |
| SHENSHA | 32 names are returned, looked up by the common classical tables, which are written out in the function's file. Names found from a stem are checked from both the year stem and the day stem, except 祿神, 羊刃 and 紅豔煞, which use the day stem only. Another 22 names, mostly ill omens such as 災煞 and 十惡大敗, are worked out in the same file and left out of the result on purpose. | Choice between schools | `computeBaziShenSha`, `lib/ziwei/bazi-shensha.js` | pillar-details/hk-noon-details |
| ELEMENT-COUNT | `five_elements` counts the visible characters only, without hidden stems: 0 is 缺, 1 偏弱, 2 平衡, 3 偏強, 4 or more 過旺. | Kaucim's labels | `computeBazi` | pillar-details/hk-noon-details |

## Luck pillars

| ID | Rule | Kind | Function | Vectors |
|---|---|---|---|---|
| LUCK-DIRECTION | Yang-year men and Yin-year women run forward; the others run backward. | Traditional | `lunar-typescript` `Yun` | day-boundary/hk-noon |
| LUCK-START | Three days between birth and the adjacent 節 count as one year, measured in minutes. | Choice between methods | `minuteBazi` | day-boundary/hk-noon, clock-changes/ny-repeated-hour-240, -300 |

`alternatives.luck_start_month_proportional` shows the other method (the share of the solar month scaled to ten years) for comparison. Ages in `steps` are nominal ages (虛歲). `current` is chosen by the Hong Kong date of `asOf`.

## Strength and relations

| ID | Rule | Kind | Function | Vectors |
|---|---|---|---|---|
| STRENGTH-SCORE | Month branch 3, day branch 2, year and hour branch 1, year, month and hour stem 1, each secondary hidden stem 0.5; support (same element or the producing element) of 60% or more reads 身強, 40% or less 身弱, otherwise 中和. | Kaucim's method (`fuyi-v1`), one school | `computeYongshen`, `lib/xingming/yongshen.js` | strength-and-relations/strength-* |
| RELATIONS | Pairs of stems (合, 沖), complete 三合, 三會 and 三刑, and pairs of branches (六合, 半合, 沖, 刑, 害, 破); a half combination needs 子, 午, 卯 or 酉. | Choice | `natalRelations`, `lib/ziwei/ganzhi-relations.js` | strength-and-relations/relations-hk-noon |

`explainRelations` tags each entry `REL-STEM`, `REL-TRIO` or `REL-BRANCH`. A stem pair is reported as 合 without judging whether it transforms. Follow (從) and transformation (化氣) structures are not scored.

## Bone weight (稱骨)

| ID | Rule | Kind | Function | Vectors |
|---|---|---|---|---|
| BONE-DATE | The Gregorian date is converted to the lunar date; the year changes at lunar new year and the day at civil midnight. | Choice | `calculateBoneWeight`, `lib/birth-date-tools.js` | bone-weight/last-day-before-lunar-new-year, lunar-new-year-1971 |
| BONE-LEAP | A leap month takes the weight of the month with the same number. | Choice | `calculateBoneWeight` | bone-weight/leap-second-month-15, -16, ordinary-second-month-15 |
| BONE-HOUR | The hour is given as a branch index, 0 for 子 to 11 for 亥, and the 子 hour does not move the date. | Choice | `calculateBoneWeight` | bone-weight/new-year-eve-zi-hour |
| BONE-GUIHAI | The year 癸亥 weighs 7 qian (0.7 liang) by default, or 6 with `guiHai = 6`, because published tables differ. | Choice between tables | `calculateBoneWeight` | bone-weight/gui-hai-seven, gui-hai-six |

Where the numbers come from, and the one other entry on which published tables disagree, is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
